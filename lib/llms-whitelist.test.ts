import assert from "node:assert/strict";
import test from "node:test";
import { WHITELIST, isWhitelistedPath, normalizeSitePath } from "../data/routing-whitelist";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { WHITELISTED_TOOLS } from "../data/whitelist-tools";
import {
  SITE_URL,
  buildLlmsCatalog,
  extractToolconvUrls,
  generateLlmsFullTxt,
  generateLlmsTxt,
} from "./llms-generator";

// 已下线或收拢的旧子域正则，llms 输出中严禁出现
const LEGACY_SUBDOMAIN_RE =
  /(?:unit|image|pdf|calc|data|qr|audio|video|web)\.toolconv\.com/i;

// 禁止暴露的非白名单路径前缀
const FORBIDDEN_PATH_PREFIXES = ["/categories/", "/zh/", "/au/", "/us/", "/learn/"];

function assertStrictWhitelistOutput(name: string, content: string) {
  const urls = extractToolconvUrls(content);
  assert.ok(urls.length > 0, `${name} 应包含公开站点 URL`);

  const uniquePaths = new Set<string>();
  for (const rawUrl of urls) {
    assert.ok(
      rawUrl.startsWith(`${SITE_URL}/`),
      `${name} 中存在非规范主域 URL: ${rawUrl}`,
    );
    const parsed = new URL(rawUrl);
    assert.equal(parsed.hostname, "toolconv.com", `${name} 存在非主域 host: ${rawUrl}`);

    const pathname = normalizeSitePath(parsed.pathname);
    assert.equal(
      isWhitelistedPath(pathname),
      true,
      `${name} 泄露了非白名单 URL: ${rawUrl}`,
    );
    uniquePaths.add(pathname);
  }

  // 确认覆盖全部白名单 URL（无遗漏，且精确 1:1 匹配）
  const expectedPaths = new Set(WHITELIST.map((pathname) => normalizeSitePath(pathname)));
  const missing = [...expectedPaths].filter((pathname) => !uniquePaths.has(pathname));
  const extra = [...uniquePaths].filter((pathname) => !expectedPaths.has(pathname));
  assert.deepEqual(missing, [], `${name} 遗漏了白名单路径`);
  assert.deepEqual(extra, [], `${name} 包含白名单之外的路径`);
  assert.equal(uniquePaths.size, expectedPaths.size, `${name} 唯一 URL 数量应与白名单一致`);

  // 确认全文零旧子域、零禁用前缀（含纯文本与链接）
  assert.equal(
    LEGACY_SUBDOMAIN_RE.test(content),
    false,
    `${name} 不应包含任何旧子域名`,
  );
  for (const prefix of FORBIDDEN_PATH_PREFIXES) {
    assert.equal(
      content.includes(prefix),
      false,
      `${name} 不应包含禁用路径前缀 ${prefix}`,
    );
  }

  // 确认不在白名单内的 /tools/ 聚合页与未放行工具均未出现
  if (!isWhitelistedPath("/tools/")) {
    assert.equal(
      content.includes(`${SITE_URL}/tools/)`),
      false,
      `${name} 不应包含未放行的 /tools/ 聚合页`,
    );
  }

  const nonWhitelistedTools = ALL_TOOLS.filter((tool) => !isWhitelistedPath(toolRoutePath(tool.slug)));
  assert.ok(nonWhitelistedTools.length > 0, "测试前提：应存在未放行工具用于负面校验");
  for (const tool of nonWhitelistedTools) {
    const blockedUrl = `${SITE_URL}${toolRoutePath(tool.slug)}`;
    assert.equal(
      content.includes(blockedUrl),
      false,
      `${name} 不应泄露未放行工具 URL: ${blockedUrl}`,
    );
  }
}

test("llms.txt 与 llms-full.txt 中所有 URL 100% 满足白名单且无 410 泄漏", () => {
  const catalog = buildLlmsCatalog();
  const llmsTxt = generateLlmsTxt(catalog);
  const llmsFullTxt = generateLlmsFullTxt(catalog);

  assertStrictWhitelistOutput("llms.txt", llmsTxt);
  assertStrictWhitelistOutput("llms-full.txt", llmsFullTxt);
});

test("动态统计计数与实际白名单目录严格一致", () => {
  const catalog = buildLlmsCatalog();
  const { counts } = catalog;
  const llmsTxt = generateLlmsTxt(catalog);
  const llmsFullTxt = generateLlmsFullTxt(catalog);

  assert.equal(counts.totalUrls, WHITELIST.length);
  assert.equal(counts.totalTools, WHITELISTED_TOOLS.length);
  assert.equal(counts.toolPages + counts.convertPages, counts.totalTools);
  assert.equal(counts.activeCategories, catalog.toolGroups.length);
  assert.equal(
    counts.homePages +
      counts.trustPages +
      counts.totalTools +
      counts.comparePages +
      counts.guidesIndexPages +
      counts.guideArticles,
    counts.totalUrls,
  );

  // 摘要与分节标题中的动态计数应与 counts 完全一致
  assert.ok(llmsTxt.includes(`${counts.totalUrls} pages`), "llms.txt 应输出动态总页数");
  assert.ok(llmsTxt.includes(`${counts.totalTools} tools`), "llms.txt 应输出动态工具数");
  assert.ok(
    llmsTxt.includes(`## Format Comparisons (${counts.comparePages})`),
    "llms.txt 应输出动态对比页数",
  );
  assert.ok(
    llmsTxt.includes(`## Guides (${counts.guideArticles})`),
    "llms.txt 应输出动态指南数",
  );

  assert.ok(
    llmsFullTxt.includes(`all ${counts.totalUrls} currently published toolconv.com pages`),
    "llms-full.txt 应输出动态总页数",
  );
  assert.ok(
    llmsFullTxt.includes(
      `## Tools & Converters (${counts.totalTools} across ${counts.activeCategories} categories)`,
    ),
    "llms-full.txt 应输出动态工具数与活跃分类数",
  );
});

test("白名单动态扩容（例如再新增其余 5 个单位转换器）时自动同步统计与分组，无硬编码", () => {
  const phase2UnitBatch2Paths = [
    "/tools/area-converter/",
    "/tools/speed-converter/",
    "/tools/time-converter/",
    "/tools/pressure-converter/",
    "/tools/energy-converter/",
  ];
  const expandedSet = new Set<string>([
    ...WHITELIST.map((pathname) => normalizeSitePath(pathname)),
    ...phase2UnitBatch2Paths,
  ]);

  const expandedCatalog = buildLlmsCatalog({
    isAllowed: (pathname) => expandedSet.has(normalizeSitePath(pathname)),
  });
  const llmsTxt = generateLlmsTxt(expandedCatalog);
  const llmsFullTxt = generateLlmsFullTxt(expandedCatalog);

  assert.equal(expandedCatalog.counts.totalUrls, WHITELIST.length + phase2UnitBatch2Paths.length);
  assert.equal(expandedCatalog.counts.totalTools, WHITELISTED_TOOLS.length + phase2UnitBatch2Paths.length);
  assert.ok(
    llmsTxt.includes("### Unit Converter (10)"),
    "扩容后应自动更新为 Unit Converter (10) 分组",
  );
  assert.ok(
    llmsFullTxt.includes(`all ${expandedSet.size} currently published toolconv.com pages`),
    "扩容后 llms-full.txt 总页数应自动同步",
  );
  for (const unitPath of phase2UnitBatch2Paths) {
    assert.ok(llmsTxt.includes(`${SITE_URL}${unitPath}`), `llms.txt 应包含扩容路径 ${unitPath}`);
    assert.ok(
      llmsFullTxt.includes(`${SITE_URL}${unitPath}`),
      `llms-full.txt 应包含扩容路径 ${unitPath}`,
    );
  }
  // 即使扩容了单位转换器，仍不应输出 /categories/unit/
  assert.equal(llmsTxt.includes("/categories/"), false);
  assert.equal(llmsFullTxt.includes("/categories/"), false);
});

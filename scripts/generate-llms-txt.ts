// ═══════════════════════════════════════════════════════════
// 生成 public/llms.txt 与 public/llms-full.txt —— GEO 动作 G2
// llms.txt 协议：https://llmstxt.org
// 严格遵循 data/routing-whitelist.ts 白名单动态输出公开 URL，
// 防止向 AI 爬虫泄露 410 / 未放行工具 / /categories/* / 旧子域。
// 运行：npx tsx scripts/generate-llms-txt.ts
// 已纳入 npm run build（见 package.json build 脚本）。
// ═══════════════════════════════════════════════════════════

import { writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WHITELIST_63, isWhitelistedPath, normalizeSitePath } from "../data/routing-whitelist";
import {
  buildLlmsCatalog,
  extractToolconvUrls,
  generateLlmsFullTxt,
  generateLlmsTxt,
} from "../lib/llms-generator";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, "..", "public");

// 写入磁盘前执行严格白名单不变量校验，阻断任何 410 URL 泄漏
function assertWhitelistCompliance(label: string, content: string): void {
  const urls = extractToolconvUrls(content);
  const paths = new Set<string>();

  for (const rawUrl of urls) {
    const parsed = new URL(rawUrl);
    if (parsed.hostname !== "toolconv.com") {
      throw new Error(`${label} contains non-canonical host: ${rawUrl}`);
    }
    const pathname = normalizeSitePath(parsed.pathname);
    if (!isWhitelistedPath(pathname)) {
      throw new Error(`${label} contains non-whitelisted URL: ${rawUrl}`);
    }
    paths.add(pathname);
  }

  for (const expectedPath of WHITELIST_63) {
    if (!paths.has(normalizeSitePath(expectedPath))) {
      throw new Error(`${label} is missing whitelisted path: ${expectedPath}`);
    }
  }
}

function main() {
  const catalog = buildLlmsCatalog();
  const llmsTxt = generateLlmsTxt(catalog);
  const llmsFullTxt = generateLlmsFullTxt(catalog);

  assertWhitelistCompliance("llms.txt", llmsTxt);
  assertWhitelistCompliance("llms-full.txt", llmsFullTxt);

  writeFileSync(resolve(PUBLIC_DIR, "llms.txt"), llmsTxt, "utf-8");
  writeFileSync(resolve(PUBLIC_DIR, "llms-full.txt"), llmsFullTxt, "utf-8");

  console.log(`✓ Generated llms.txt (${llmsTxt.length} bytes)`);
  console.log(`✓ Generated llms-full.txt (${llmsFullTxt.length} bytes)`);
  console.log(
    `  Published URLs: ${catalog.counts.totalUrls} (${catalog.counts.totalTools} tools across ${catalog.counts.activeCategories} categories, ${catalog.counts.comparePages} comparisons, ${catalog.counts.guideArticles} guides, ${catalog.counts.trustPages} trust pages)`,
  );
}

main();

import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { localizedPath, type Locale } from "../lib/locale";

const ROOT = path.resolve(__dirname, "..");
const APP_HTML_DIR = path.join(ROOT, ".next", "server", "app");

// 未压缩 HTML 回归阈值：目标 ≤ 300 KB，阈值按任务建议设为 350 KB。
const MAX_HTML_BYTES = 350 * 1024;
// 单个 RSC flight 段不得重新塞入整包工具数据（修复前约 749 KB）。
const MAX_RSC_SEGMENT_BYTES = 100 * 1024;
const EXPECTED_TOOL_LINKS = 123;

const PAGES: Array<{ pathname: string; file: string; locale: Locale }> = [
  { pathname: "/", file: "index.html", locale: "en" },
  { pathname: "/zh/", file: "zh.html", locale: "zh" },
  { pathname: "/tools/", file: "tools.html", locale: "en" },
  { pathname: "/zh/tools/", file: "zh/tools.html", locale: "zh" },
];

function readPrerenderedHtml(file: string) {
  const fullPath = path.join(APP_HTML_DIR, file);
  assert.ok(existsSync(fullPath), `${file} missing prerendered HTML`);
  return readFileSync(fullPath, "utf8");
}

function rscSegments(html: string) {
  return [...html.matchAll(/self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g)].map((match) => match[1]);
}

function markupLinks(html: string) {
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
  return [...markup.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map((match) => match[1]);
}

test("首页与工具目录预渲染 HTML 保持在体积阈值内，最大 RSC 段不再整包序列化", () => {
  for (const { pathname, file } of PAGES) {
    const fullPath = path.join(APP_HTML_DIR, file);
    const bytes = statSync(fullPath).size;
    assert.ok(bytes <= MAX_HTML_BYTES, `${pathname} HTML ${bytes} bytes exceeds ${MAX_HTML_BYTES}`);

    const html = readFileSync(fullPath, "utf8");
    const maxSegment = Math.max(...rscSegments(html).map((segment) => Buffer.byteLength(segment)));
    assert.ok(maxSegment <= MAX_RSC_SEGMENT_BYTES, `${pathname} max RSC segment ${maxSegment} bytes exceeds ${MAX_RSC_SEGMENT_BYTES}`);
  }
});

test("工具目录仍包含全部 123 个工具链接与 9 个分类入口", () => {
  for (const locale of ["en", "zh"] as const) {
    const file = locale === "zh" ? "zh/tools.html" : "tools.html";
    const html = readPrerenderedHtml(file);
    const links = markupLinks(html);
    const toolLinks = [...new Set(links.filter((href) => {
      const expectedPrefix = locale === "zh" ? "/zh/tools/" : "/tools/";
      return href.startsWith(expectedPrefix) && href !== expectedPrefix;
    }))];
    assert.equal(toolLinks.length, EXPECTED_TOOL_LINKS, `${locale} tool link count`);

    const expectedToolLinks = ALL_TOOLS
      .filter((tool) => toolRoutePath(tool.slug).startsWith("/tools/"))
      .map((tool) => localizedPath(locale, toolRoutePath(tool.slug)))
      .sort();
    assert.equal(expectedToolLinks.length, EXPECTED_TOOL_LINKS, `${locale} registry tool count`);
    assert.deepEqual(toolLinks.sort(), expectedToolLinks, `${locale} tool links`);

    const categoryLinks = new Set(links.filter((href) => href.startsWith(localizedPath(locale, "/categories/"))));
    assert.equal(categoryLinks.size, CATEGORIES.length, `${locale} category link count`);
  }
});

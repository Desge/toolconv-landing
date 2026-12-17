import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import {
  LOCALES,
  absoluteLocalizedUrl,
  localizedAlternates,
  localizedPath,
  type Locale,
} from "../lib/locale";

const ROOT = path.resolve(__dirname, "..");
const APP_HTML_DIR = path.join(ROOT, ".next", "server", "app");
const base = process.env.VERIFY_BASE_URL || "http://127.0.0.1:3197";

// 覆盖全部板块的中英代表路由，用于校验服务端返回的初始 HTML。
const REPRESENTATIVE_ROUTES = [
  "/",
  "/tools/",
  "/tools/image-compress/",
  "/categories/pdf/",
  "/compare/png-vs-jpg/",
  "/learn/what-is-webp/",
  "/au/",
  "/au/eofy-tax-savings-calculator/",
  "/us/",
  "/us/roth-ira-compound-growth/",
  "/about/",
  "/privacy/",
  "/terms/",
  "/contact/",
];

// 构建产物的分片基线：合计 442 条规范网址，不得增删。
const EXPECTED_SHARD_COUNTS: Record<string, number> = {
  "sitemap-pages.xml": 16,
  "sitemap-categories.xml": 18,
  "sitemap-tools.xml": 296,
  "sitemap-compare.xml": 28,
  "sitemap-learn.xml": 40,
  "sitemap-au.xml": 22,
  "sitemap-us.xml": 22,
};

function htmlLang(html: string) {
  return html.match(/<html[^>]*\slang="([^"]+)"/)?.[1];
}

async function readPage(pathname: string) {
  const response = await fetch(new URL(pathname, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(response.status, 200, pathname);
  return response.text();
}

function expectedLang(pathname: string): Locale {
  return pathname.startsWith("/zh/") || pathname === "/zh" ? "zh" : "en";
}

function sitemapShardPaths() {
  const indexXml = readFileSync(path.join(ROOT, "public", "sitemap.xml"), "utf8");
  return [...indexXml.matchAll(/<loc>https:\/\/toolconv\.com\/(sitemap-[^<]+\.xml)<\/loc>/g)].map((match) => match[1]);
}

function sitemapCanonicalPaths() {
  const paths: string[] = [];
  for (const shard of sitemapShardPaths()) {
    const xml = readFileSync(path.join(ROOT, "public", shard), "utf8");
    assert.ok(!xml.includes("<lastmod>"), `${shard} must not contain <lastmod>`);
    for (const match of xml.matchAll(/<loc>(https:\/\/toolconv\.com\/[^<]*)<\/loc>/g)) {
      paths.push(new URL(match[1]).pathname);
    }
  }
  return paths;
}

function prerenderedHtmlPath(pathname: string) {
  const relative = pathname.replace(/^\/+|\/+$/g, "");
  return path.join(APP_HTML_DIR, relative ? `${relative}.html` : "index.html");
}

test("中英代表路由的服务端 HTML 声明正确的 lang，canonical 与 hreflang 保持不变", async () => {
  for (const locale of LOCALES) {
    for (const route of REPRESENTATIVE_ROUTES) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      assert.equal(htmlLang(html), locale, `${pathname} html lang`);

      const canonical = absoluteLocalizedUrl(locale, route);
      assert.ok(html.includes(`rel="canonical" href="${canonical}"`), `${pathname} canonical`);
      for (const [language, url] of Object.entries(localizedAlternates(route))) {
        assert.ok(
          new RegExp(`<link[^>]*rel="alternate"[^>]*hreflang="${language}"[^>]*href="${url}"`, "i").test(html),
          `${pathname} hreflang ${language}`
        );
      }
    }
  }
});

test("442 条规范网址的预渲染 HTML 均按路径前缀声明 lang", () => {
  assert.deepEqual(sitemapShardPaths().sort(), Object.keys(EXPECTED_SHARD_COUNTS).sort());
  for (const [shard, expected] of Object.entries(EXPECTED_SHARD_COUNTS)) {
    const xml = readFileSync(path.join(ROOT, "public", shard), "utf8");
    assert.equal((xml.match(/<url>/g) || []).length, expected, `${shard} url count`);
  }

  const paths = sitemapCanonicalPaths();
  assert.equal(paths.length, 442, "canonical url count");
  assert.equal(new Set(paths).size, 442, "canonical urls must be unique");

  const mismatches: string[] = [];
  for (const pathname of paths) {
    const file = prerenderedHtmlPath(pathname);
    if (!existsSync(file)) {
      mismatches.push(`${pathname} missing prerendered html`);
      continue;
    }
    const lang = htmlLang(readFileSync(file, "utf8"));
    if (lang !== expectedLang(pathname)) mismatches.push(`${pathname} lang=${lang ?? "(missing)"}`);
  }
  assert.deepEqual(mismatches, [], `html lang mismatches: ${mismatches.slice(0, 12).join(", ")}`);
});

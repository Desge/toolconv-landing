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
import { ASSET_STATIC_CACHE_CONTROL, SEO_STATIC_CACHE_CONTROL } from "../lib/static-headers";
import { SITE_SECURITY_HEADERS } from "../lib/security-headers";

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

function assertHeadIcons(html: string, pathname: string) {
  const head = html.match(/<head[^>]*>([\s\S]*?)<\/head>/)?.[1] ?? "";
  assert.match(head, /<link\b[^>]*rel="icon"[^>]*href="\/favicon\.ico"[^>]*>/i, `${pathname} head favicon.ico`);
  assert.match(head, /<link\b[^>]*rel="icon"[^>]*href="\/icon\.svg"[^>]*>/i, `${pathname} head icon.svg`);
}

test("/favicon.ico 返回 200 图标资源，中英页面与 404 的 head 均声明 rel=\"icon\"", async () => {
  const icon = await fetch(new URL("/favicon.ico", base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(icon.status, 200, "/favicon.ico status");
  assert.match(icon.headers.get("content-type") ?? "", /^image\/(x-icon|vnd\.microsoft\.icon)/i, "/favicon.ico content-type");
  const bytes = new Uint8Array(await icon.arrayBuffer());
  assert.deepEqual([...bytes.slice(0, 4)], [0, 0, 1, 0], "/favicon.ico header");
  assert.ok(bytes.length > 0, "/favicon.ico body");

  const svg = await fetch(new URL("/icon.svg", base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(svg.status, 200, "/icon.svg status");
  assert.match(svg.headers.get("content-type") ?? "", /^image\/svg\+xml/i, "/icon.svg content-type");

  for (const locale of LOCALES) {
    for (const route of ["/", "/tools/"]) {
      const pathname = localizedPath(locale, route);
      assertHeadIcons(await readPage(pathname), pathname);
    }
  }

  const missing = await fetch(new URL("/missing-toolconv-favicon-audit/", base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(missing.status, 404, "global not-found status");
  assertHeadIcons(await missing.text(), "/missing-toolconv-favicon-audit/");
});

test("代表路由与静态资源输出基础安全响应头，不暴露 X-Powered-By 且保留静态缓存规则", async () => {
  const expectedHeaders = Object.fromEntries(SITE_SECURITY_HEADERS.map(({ key, value }) => [key.toLowerCase(), value]));

  for (const pathname of ["/", "/zh/", "/tools/image-compress/", "/does-not-exist/", "/api/monitoring"]) {
    const response = await fetch(new URL(pathname, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    for (const [key, value] of Object.entries(expectedHeaders)) {
      assert.equal(response.headers.get(key), value, `${pathname} ${key}`);
    }
    assert.equal(response.headers.get("x-powered-by"), null, `${pathname} x-powered-by`);
    if (pathname === "/does-not-exist/") {
      assert.equal(response.status, 404, pathname);
      assert.equal(
        response.headers.get("cache-control"),
        "private, no-cache, no-store, max-age=0, must-revalidate",
        `${pathname} cache-control`,
      );
    }
  }

  for (const [pathname, cacheControl] of [
    ["/robots.txt", SEO_STATIC_CACHE_CONTROL],
    ["/sitemap.xml", SEO_STATIC_CACHE_CONTROL],
    ["/og-image.png", ASSET_STATIC_CACHE_CONTROL],
  ] as const) {
    const response = await fetch(new URL(pathname, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    assert.equal(response.status, 200, pathname);
    assert.equal(response.headers.get("cache-control"), cacheControl, `${pathname} cache-control`);
    for (const [key, value] of Object.entries(expectedHeaders)) {
      assert.equal(response.headers.get(key), value, `${pathname} ${key}`);
    }
    assert.equal(response.headers.get("x-powered-by"), null, `${pathname} x-powered-by`);
  }

  const redirect = await fetch(new URL("/en/about", base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
  assert.equal(redirect.status, 308, "/en/about status");
  assert.equal(redirect.headers.get("location"), "/about/", "/en/about location");
});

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

test("中英未知路径的 404 文档在服务端声明对应 lang 并输出导航、页脚与搜索入口", async () => {
  const cases = [
    { path: "/zh/does-not-exist/", lang: "zh", heading: "页面未找到", searchLabel: "搜索 ToolConv 工具" },
    { path: "/zh/tools/unknown-tool/", lang: "zh", heading: "页面未找到", searchLabel: "搜索 ToolConv 工具" },
    { path: "/zh/deep/unknown/path/", lang: "zh", heading: "页面未找到", searchLabel: "搜索 ToolConv 工具" },
    { path: "/does-not-exist/", lang: "en", heading: "Page Not Found", searchLabel: "Search ToolConv tools" },
    { path: "/tools/unknown-tool/", lang: "en", heading: "Page Not Found", searchLabel: "Search ToolConv tools" },
  ];
  for (const { path: pathname, lang, heading, searchLabel } of cases) {
    const response = await fetch(new URL(pathname, base), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
    assert.equal(response.status, 404, pathname);
    const html = await response.text();
    assert.doesNotMatch(html, /__next_error__/, pathname);
    assert.match(html, new RegExp(`<html[^>]*\\blang="${lang}"`), `${pathname} html lang`);
    const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, "");
    assert.ok(markup.includes(heading), `${pathname} heading`);
    assert.ok(markup.includes('id="nav-tools-button"'), `${pathname} navbar`);
    assert.ok(markup.includes("<footer"), `${pathname} footer`);
    assert.ok(markup.includes(searchLabel), `${pathname} tool search`);
    assert.match(markup, /name="robots" content="noindex"/i, pathname);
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

const GENERIC_DESCRIPTIONS = new Set([
  "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
  "免费在线工具：单位换算、图片工具、PDF 工具、音频工具、计算器、数据工具、二维码、视频工具、网页工具和澳洲税务计算器。",
]);

function metaContent(html: string, attribute: "name" | "property", key: string) {
  const escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return html.match(new RegExp(`<meta ${attribute}="${escaped}" content="([^"]*)"`))?.[1] ?? null;
}

test("代表路由输出页面级 description 与 Open Graph / Twitter 社交卡片元数据", async () => {
  for (const locale of LOCALES) {
    for (const route of REPRESENTATIVE_ROUTES) {
      const pathname = localizedPath(locale, route);
      const html = await readPage(pathname);
      const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
      const description = metaContent(html, "name", "description");
      assert.ok(title, `${pathname} title`);
      assert.ok(description, `${pathname} description`);
      assert.ok(!GENERIC_DESCRIPTIONS.has(description), `${pathname} description should be page-specific`);

      const ogTitle = metaContent(html, "property", "og:title");
      const ogDescription = metaContent(html, "property", "og:description");
      assert.equal(ogTitle, title, `${pathname} og:title`);
      assert.equal(ogDescription, description, `${pathname} og:description`);
      assert.equal(metaContent(html, "property", "og:type"), "website", `${pathname} og:type`);
      assert.equal(metaContent(html, "property", "og:site_name"), "toolconv", `${pathname} og:site_name`);
      assert.equal(metaContent(html, "property", "og:locale"), locale === "zh" ? "zh_CN" : "en_US", `${pathname} og:locale`);
      assert.equal(metaContent(html, "property", "og:image"), "https://toolconv.com/og-image.png", `${pathname} og:image`);

      assert.equal(metaContent(html, "name", "twitter:card"), "summary_large_image", `${pathname} twitter:card`);
      assert.equal(metaContent(html, "name", "twitter:title"), title, `${pathname} twitter:title`);
      assert.equal(metaContent(html, "name", "twitter:description"), description, `${pathname} twitter:description`);
      assert.equal(metaContent(html, "name", "twitter:image"), "https://toolconv.com/og-image.png", `${pathname} twitter:image`);
    }
  }
});

test("API 请求体按字节上限提前拒绝，超限载荷返回 413 且不进入 JSON 解析", async () => {
  const monitoringUrl = new URL("/api/monitoring/", base);
  const checkUrl = new URL("/api/check/robots/", base);
  const browserHeaders = { "content-type": "application/json", "user-agent": "Mozilla/5.0 integration test" };

  // 超限且不是合法 JSON：返回 413 而不是 400，证明大小校验先于 JSON 解析。
  const oversized = JSON.stringify({ type: "runtime-error", message: "a".repeat(20_000) });
  const monitorLarge = await fetch(monitoringUrl, { method: "POST", headers: browserHeaders, body: oversized });
  assert.equal(monitorLarge.status, 413);
  assert.deepEqual(await monitorLarge.json(), { error: "Monitoring payload is too large." });

  // 无 Content-Length 的分块流式请求：累计超过上限即返回 413。
  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      controller.enqueue(encoder.encode("x".repeat(9_000)));
      controller.enqueue(encoder.encode("x".repeat(9_000)));
      controller.close();
    },
  });
  const monitorStream = await fetch(monitoringUrl, {
    method: "POST",
    headers: browserHeaders,
    body: stream,
    duplex: "half",
  } as RequestInit & { duplex: "half" });
  assert.equal(monitorStream.status, 413);
  assert.deepEqual(await monitorStream.json(), { error: "Monitoring payload is too large." });

  const checkLarge = await fetch(checkUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "not json".repeat(2_000),
  });
  assert.equal(checkLarge.status, 413);
  assert.deepEqual(await checkLarge.json(), { error: "Request body is too large." });

  // 小载荷行为不变：监控事件仍返回 200，非法 URL 仍返回 400。
  const monitorSmall = await fetch(monitoringUrl, {
    method: "POST",
    headers: browserHeaders,
    body: JSON.stringify({ type: "runtime-error", message: "integration probe" }),
  });
  assert.equal(monitorSmall.status, 200);
  const checkSmall = await fetch(checkUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ url: "" }),
  });
  assert.equal(checkSmall.status, 400);
});

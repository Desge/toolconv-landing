import { readFileSync } from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../data/categories";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { LOCALES, localizedPath } from "../lib/locale";

const ROOT = path.resolve(__dirname, "..");
const PRODUCTION_ORIGIN = (process.env.DEPLOY_READINESS_BASE_URL || "https://toolconv.com").replace(/\/+$/, "");
const RUN_LIVE_CHECKS = process.env.DEPLOY_READINESS_LIVE === "1";
const REQUEST_TIMEOUT_MS = Number(process.env.DEPLOY_READINESS_TIMEOUT_MS || 15000);

interface PrerenderManifest {
  routes: Record<string, unknown>;
  notFoundRoutes?: string[];
}

interface RoutesManifest {
  staticRoutes: Array<{ page: string }>;
  dynamicRoutes: Array<{ page: string }>;
  redirects?: Array<{ regex: string; destination: string; statusCode?: number; has?: unknown[] }>;
}

interface CheckResult {
  name: string;
  ok: boolean;
  detail: string;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function readJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(path.join(ROOT, relativePath), "utf8")) as T;
}

function readPublicFile(file: string) {
  return readFileSync(path.join(ROOT, "public", file), "utf8");
}

function normalizePathname(pathname: string) {
  if (pathname === "/") return "/";
  return pathname.replace(/\/+$/, "");
}

function collectSitemapFiles() {
  const sitemapIndex = readPublicFile("sitemap.xml");
  const files = Array.from(sitemapIndex.matchAll(/<loc>https:\/\/toolconv\.com\/([^<]+\.xml)<\/loc>/g), (match) => match[1]);
  assert(files.length > 0, "sitemap.xml must reference child sitemap files.");
  return files;
}

function collectSitemapPaths() {
  const paths = new Set<string>();
  for (const file of collectSitemapFiles()) {
    const xml = readPublicFile(file);
    assert(!xml.includes("https://toolconv.com/en/"), `${file} must not contain default English /en/ URLs.`);
    for (const match of xml.matchAll(/<loc>(https:\/\/toolconv\.com\/[^<]*)<\/loc>/g)) {
      paths.add(normalizePathname(new URL(match[1]).pathname));
    }
  }
  return [...paths].sort();
}

function expectedContentPaths() {
  const paths = new Set<string>([
    "/",
    "/tools",
    "/zh",
    "/zh/tools",
    ...CATEGORIES.map((category) => `/categories/${category.key}`),
    ...CATEGORIES.map((category) => `/zh/categories/${category.key}`),
    ...ALL_TOOLS.flatMap((tool) => LOCALES.map((locale) => localizedPath(locale, toolRoutePath(tool.slug)))),
  ]);
  return [...paths].map(normalizePathname).sort();
}

function verifyLocalArtifacts(): CheckResult[] {
  const prerender = readJson<PrerenderManifest>(".next/prerender-manifest.json");
  const routes = readJson<RoutesManifest>(".next/routes-manifest.json");
  const prerenderRoutes = new Set(Object.keys(prerender.routes).map(normalizePathname));
  const notFoundRoutes = new Set((prerender.notFoundRoutes || []).map(normalizePathname));
  const sitemapPaths = collectSitemapPaths();
  const expectedPaths = expectedContentPaths();
  const results: CheckResult[] = [];

  const missingExpected = expectedPaths.filter((pathname) => !prerenderRoutes.has(pathname));
  results.push({
    name: "expected routes in prerender manifest",
    ok: missingExpected.length === 0,
    detail: missingExpected.length ? missingExpected.slice(0, 12).join(", ") : `${expectedPaths.length} expected content routes present`,
  });

  const missingSitemapRoutes = sitemapPaths.filter((pathname) => !prerenderRoutes.has(pathname));
  results.push({
    name: "sitemap routes in prerender manifest",
    ok: missingSitemapRoutes.length === 0,
    detail: missingSitemapRoutes.length ? missingSitemapRoutes.slice(0, 12).join(", ") : `${sitemapPaths.length} sitemap routes present`,
  });

  const sitemapNotFound = sitemapPaths.filter((pathname) => notFoundRoutes.has(pathname));
  results.push({
    name: "sitemap routes not marked notFound",
    ok: sitemapNotFound.length === 0,
    detail: sitemapNotFound.length ? sitemapNotFound.slice(0, 12).join(", ") : "no sitemap route appears in notFoundRoutes",
  });

  const staticPages = new Set(routes.staticRoutes.map((route) => route.page));
  const dynamicPages = new Set(routes.dynamicRoutes.map((route) => route.page));
  const routeManifestOk = staticPages.has("/") && staticPages.has("/tools")
    && ["/tools/[slug]", "/[locale]/tools/[slug]", "/convert/[slug]", "/[locale]/convert/[slug]"].every((page) => dynamicPages.has(page));
  results.push({
    name: "Next route manifest contains main routes",
    ok: routeManifestOk,
    detail: routeManifestOk ? "root, tools index, bilingual tool and conversion routes are registered" : "main routes missing from routes-manifest.json",
  });

  const redirectFor = (pathname: string) => routes.redirects?.find((redirect) =>
    !redirect.has?.length && new RegExp(redirect.regex).test(pathname));
  const englishHomeRedirect = redirectFor("/en/");
  const conversionRedirect = redirectFor("/en/tools/csv-to-json");
  const knownRedirectsOnly = englishHomeRedirect?.statusCode === 308 && englishHomeRedirect.destination === "/"
    && conversionRedirect?.statusCode === 308 && conversionRedirect.destination === "/convert/:slug/"
    && !redirectFor("/en/unknown-toolconv-page/") && !redirectFor("/de/tools/csv-to-json");
  results.push({
    name: "known legacy path redirects",
    ok: knownRedirectsOnly,
    detail: knownRedirectsOnly ? "known English and conversion aliases resolve directly; unknown paths are excluded" : "legacy redirect manifest does not match the expected routes",
  });

  return results;
}

function livePaths() {
  return [
    "/",
    "/about/",
    "/tools/",
    "/categories/image/",
    "/categories/pdf/",
    "/tools/image-compress/",
    "/tools/json-formatter-validator/",
    "/tools/merge-pdf/",
    "/tools/audio-convert/",
    "/tools/video-convert/",
    "/tools/length-converter/",
    toolRoutePath("csv-to-json"),
    "/zh/",
    "/zh/tools/",
    "/zh/tools/image-compress/",
    localizedPath("zh", toolRoutePath("csv-to-json")),
    "/sitemap.xml",
    "/robots.txt",
  ];
}

function legacyEnglishRedirects() {
  return [
    { oldPath: "/en/", newPath: "/" },
    { oldPath: "/en/tools/", newPath: "/tools/" },
    { oldPath: "/en/tools/image-compress/", newPath: "/tools/image-compress/" },
    { oldPath: "/en/categories/image/", newPath: "/categories/image/" },
    { oldPath: "/en/tools/csv-to-json", newPath: "/convert/csv-to-json/" },
    { oldPath: "/zh/tools/pdf-to-word", newPath: "/zh/convert/pdf-to-word/" },
  ];
}

async function fetchWithTimeout(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    return await fetch(url, { redirect: "manual", signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyLiveDeployment(): Promise<CheckResult[]> {
  const results: CheckResult[] = [];

  for (const pathname of livePaths()) {
    const url = `${PRODUCTION_ORIGIN}${pathname}`;
    try {
      const response = await fetchWithTimeout(url);
      const ok = response.status === 200;
      results.push({
        name: `live ${pathname}`,
        ok,
        detail: ok ? "200" : `${response.status} ${response.headers.get("x-matched-path") || ""}`.trim(),
      });
    } catch (error) {
      results.push({
        name: `live ${pathname}`,
        ok: false,
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }

  for (const redirect of legacyEnglishRedirects()) {
    const url = `${PRODUCTION_ORIGIN}${redirect.oldPath}`;
    try {
      const response = await fetchWithTimeout(url);
      const location = response.headers.get("location");
      const resolvedLocation = location ? new URL(location, url).pathname : "";
      const ok = response.status === 308 && resolvedLocation === redirect.newPath;
      results.push({
        name: `live redirect ${redirect.oldPath}`,
        ok,
        detail: ok ? `${response.status} ${redirect.newPath}` : `${response.status} ${location || "(missing Location)"}`,
      });
    } catch (error) {
      results.push({
        name: `live redirect ${redirect.oldPath}`,
        ok: false,
        detail: error instanceof Error ? error.message : String(error),
      });
    }
  }

  return results;
}

function printResults(title: string, results: CheckResult[]) {
  console.log(`\n${title}`);
  for (const result of results) {
    console.log(`${result.ok ? "PASS" : "FAIL"} ${result.name}: ${result.detail}`);
  }
}

async function main() {
  const localResults = verifyLocalArtifacts();
  printResults("Local deployment artifact checks", localResults);

  const liveResults = RUN_LIVE_CHECKS ? await verifyLiveDeployment() : [];
  if (RUN_LIVE_CHECKS) printResults(`Live deployment checks at ${PRODUCTION_ORIGIN}`, liveResults);

  const failed = [...localResults, ...liveResults].filter((result) => !result.ok);
  if (failed.length > 0) {
    throw new Error(`${failed.length} deployment readiness checks failed.`);
  }

  console.log("\nDeployment readiness checks passed.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};

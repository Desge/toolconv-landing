const DEFAULT_SITE_URL = "https://toolconv.com/";
const DEFAULT_SITEMAP_URL = "https://toolconv.com/sitemap.xml";
const DEFAULT_BASE_URL = "https://toolconv.com";
const SEARCH_CONSOLE_API_ROOT = "https://www.googleapis.com/webmasters/v3";
const URL_INSPECTION_ENDPOINT = "https://searchconsole.googleapis.com/v1/urlInspection/index:inspect";

const DEFAULT_INSPECTION_PATHS = [
  "/",
  "/tools/",
  "/categories/image/",
  "/categories/pdf/",
  "/tools/image-compress/",
  "/tools/json-formatter-validator/",
  "/tools/merge-pdf/",
  "/tools/audio-convert/",
  "/tools/video-convert/",
  "/tools/length-converter/",
  "/zh/tools/image-compress/",
  "/zh/tools/json-formatter-validator/",
];

const BAD_PAGE_FETCH_STATES = new Set([
  "SOFT_404",
  "BLOCKED_ROBOTS_TXT",
  "NOT_FOUND",
  "ACCESS_DENIED",
  "SERVER_ERROR",
  "REDIRECT_ERROR",
  "ACCESS_FORBIDDEN",
  "BLOCKED_4XX",
  "INTERNAL_CRAWL_ERROR",
  "INVALID_URL",
]);

interface SitemapResponse {
  path?: string;
  lastSubmitted?: string;
  lastDownloaded?: string;
  isPending?: boolean;
  warnings?: string | number;
  errors?: string | number;
  contents?: Array<{
    type?: string;
    submitted?: string | number;
    indexed?: string | number;
  }>;
}

interface UrlInspectionResponse {
  inspectionResult?: {
    inspectionResultLink?: string;
    indexStatusResult?: {
      verdict?: string;
      coverageState?: string;
      robotsTxtState?: string;
      indexingState?: string;
      lastCrawlTime?: string;
      pageFetchState?: string;
      googleCanonical?: string;
      userCanonical?: string;
      crawledAs?: string;
    };
    mobileUsabilityResult?: {
      verdict?: string;
    };
  };
}

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Provide an OAuth access token with Search Console API scopes.`);
  return value;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function apiPath(siteUrl: string, sitemapUrl?: string) {
  const site = encodeURIComponent(siteUrl);
  if (!sitemapUrl) return `${SEARCH_CONSOLE_API_ROOT}/sites/${site}/sitemaps`;
  return `${SEARCH_CONSOLE_API_ROOT}/sites/${site}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
}

function buildHeaders(token: string) {
  const headers = new Headers();
  headers.set("authorization", `Bearer ${token}`);
  return headers;
}

async function googleFetch(url: string, token: string, init: RequestInit = {}) {
  const headers = buildHeaders(token);
  for (const [key, value] of new Headers(init.headers)) headers.set(key, value);

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google Search Console API returned ${response.status}: ${body}`);
  }

  return response;
}

function toNumber(value: string | number | undefined) {
  if (value === undefined) return 0;
  const numeric = Number(value);
  return Number.isFinite(numeric) ? numeric : 0;
}

function normalizeUrl(value: string) {
  try {
    const url = new URL(value);
    const pathname = url.pathname === "/" ? "/" : url.pathname.replace(/\/+$/, "");
    return `${url.origin}${pathname}${url.search}`;
  } catch {
    return value.replace(/\/+$/, "");
  }
}

function isCanonicalMatch(actual: string | undefined, expected: string) {
  if (!actual || actual === "INSPECTED_URL") return true;
  return normalizeUrl(actual) === normalizeUrl(expected);
}

function parseInspectionUrls(baseUrl: string) {
  const raw = process.env.SEARCH_CONSOLE_AUDIT_URLS;
  const values = raw ? raw.split(",").map((item) => item.trim()).filter(Boolean) : DEFAULT_INSPECTION_PATHS;
  return values.map((value) => new URL(value, baseUrl).href);
}

async function getSitemap(siteUrl: string, sitemapUrl: string, token: string) {
  const response = await googleFetch(apiPath(siteUrl, sitemapUrl), token);
  return response.json() as Promise<SitemapResponse>;
}

async function listSitemaps(siteUrl: string, token: string) {
  const response = await googleFetch(apiPath(siteUrl), token);
  return response.json() as Promise<{ sitemap?: SitemapResponse[] }>;
}

async function findSitemap(siteUrl: string, sitemapUrl: string, token: string) {
  return getSitemap(siteUrl, sitemapUrl, token).catch(async () => {
    const list = await listSitemaps(siteUrl, token);
    return list.sitemap?.find((item) => item.path === sitemapUrl) || null;
  });
}

function verifySitemap(sitemap: SitemapResponse | null, sitemapUrl: string) {
  assert(sitemap, `Sitemap ${sitemapUrl} is not visible in Search Console.`);
  assert(normalizeUrl(sitemap.path || "") === normalizeUrl(sitemapUrl), `Unexpected sitemap path: ${sitemap.path || "(missing)"}.`);
  assert(toNumber(sitemap.errors) === 0, `Search Console sitemap has ${sitemap.errors} errors.`);

  console.log(JSON.stringify({
    sitemap: sitemap.path,
    lastSubmitted: sitemap.lastSubmitted,
    lastDownloaded: sitemap.lastDownloaded,
    isPending: sitemap.isPending,
    warnings: sitemap.warnings,
    errors: sitemap.errors,
    contents: sitemap.contents,
  }, null, 2));
}

async function inspectUrl(siteUrl: string, inspectionUrl: string, token: string) {
  const response = await googleFetch(URL_INSPECTION_ENDPOINT, token, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify({
      inspectionUrl,
      siteUrl,
      languageCode: "en-US",
    }),
  });

  return response.json() as Promise<UrlInspectionResponse>;
}

function verifyInspection(inspectionUrl: string, result: UrlInspectionResponse, requireIndexed: boolean) {
  const index = result.inspectionResult?.indexStatusResult;
  assert(index, `${inspectionUrl} has no indexStatusResult in URL Inspection API response.`);

  // Google 的 URL Inspection 数据来自索引库，不代表实时抓取；这里专门用于上线后生产验收。
  assert(index.verdict !== "FAIL", `${inspectionUrl} has failing index verdict: ${index.coverageState || index.verdict}.`);
  assert(!BAD_PAGE_FETCH_STATES.has(index.pageFetchState || ""), `${inspectionUrl} pageFetchState is ${index.pageFetchState}.`);
  assert(index.robotsTxtState !== "DISALLOWED", `${inspectionUrl} is blocked by robots.txt.`);
  assert(index.indexingState !== "BLOCKED_BY_META_TAG", `${inspectionUrl} is blocked by meta robots.`);
  assert(index.indexingState !== "BLOCKED_BY_HTTP_HEADER", `${inspectionUrl} is blocked by X-Robots-Tag.`);
  assert(isCanonicalMatch(index.userCanonical, inspectionUrl), `${inspectionUrl} userCanonical is ${index.userCanonical}.`);
  assert(isCanonicalMatch(index.googleCanonical, inspectionUrl), `${inspectionUrl} googleCanonical is ${index.googleCanonical}.`);

  if (requireIndexed) {
    assert(index.verdict === "PASS", `${inspectionUrl} is not fully indexed yet: ${index.coverageState || index.verdict}.`);
  }

  return {
    url: inspectionUrl,
    verdict: index.verdict,
    coverageState: index.coverageState,
    pageFetchState: index.pageFetchState,
    indexingState: index.indexingState,
    robotsTxtState: index.robotsTxtState,
    userCanonical: index.userCanonical,
    googleCanonical: index.googleCanonical,
    lastCrawlTime: index.lastCrawlTime,
    mobileUsability: result.inspectionResult?.mobileUsabilityResult?.verdict,
    inspectionResultLink: result.inspectionResult?.inspectionResultLink,
  };
}

async function main() {
  const siteUrl = process.env.SEARCH_CONSOLE_SITE_URL || DEFAULT_SITE_URL;
  const sitemapUrl = process.env.SEARCH_CONSOLE_SITEMAP_URL || DEFAULT_SITEMAP_URL;
  const baseUrl = (process.env.SEARCH_CONSOLE_BASE_URL || DEFAULT_BASE_URL).replace(/\/+$/, "");
  const dryRun = process.env.SEARCH_CONSOLE_AUDIT_DRY_RUN === "1" || process.env.SEARCH_CONSOLE_DRY_RUN === "1";
  const requireIndexed = process.env.SEARCH_CONSOLE_REQUIRE_INDEXED === "1";
  const inspectionUrls = parseInspectionUrls(baseUrl);

  console.log(`Search Console site: ${siteUrl}`);
  console.log(`Sitemap: ${sitemapUrl}`);
  console.log(`Inspection URLs: ${inspectionUrls.length}`);

  if (dryRun) {
    for (const url of inspectionUrls) console.log(`- ${url}`);
    console.log("Dry run only; Search Console API was not called.");
    return;
  }

  const token = requiredEnv("GOOGLE_SEARCH_CONSOLE_ACCESS_TOKEN");
  const sitemap = await findSitemap(siteUrl, sitemapUrl, token);
  verifySitemap(sitemap, sitemapUrl);

  const summaries = [];
  for (const inspectionUrl of inspectionUrls) {
    const result = await inspectUrl(siteUrl, inspectionUrl, token);
    summaries.push(verifyInspection(inspectionUrl, result, requireIndexed));
  }

  console.log(JSON.stringify({ inspected: summaries.length, urls: summaries }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};

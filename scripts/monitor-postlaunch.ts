import { readFileSync } from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../data/categories";
import { FEATURED_TOOL_SLUGS } from "../data/featured-tools";
import { WHITELIST } from "../data/routing-whitelist";

const ROOT = path.resolve(__dirname, "..");
const WORKSPACE = path.resolve(ROOT, "..");
const REDIRECT_MAP_PATH = path.join(WORKSPACE, "设计", "v0.2-ToolConv主站SEO重构", "ToolConv旧URL收敛映射.csv");
const BASE_URL = (process.env.MONITOR_BASE_URL || "https://toolconv.com").replace(/\/+$/, "");
const PRODUCTION_ORIGIN = "https://toolconv.com";
const OLD_URL_LIMIT = Number(process.env.MONITOR_OLD_URL_LIMIT || 48);
const REQUEST_TIMEOUT_MS = Number(process.env.MONITOR_TIMEOUT_MS || 15000);
const REQUEST_RETRIES = Number(process.env.MONITOR_RETRIES || 1);
const SKIP_OLD_HOSTS = new Set(
  (process.env.MONITOR_SKIP_OLD_HOSTS || "")
    .split(",")
    .map((host) => host.trim().toLowerCase())
    .filter(Boolean),
);

interface RedirectRow {
  toolSlug: string;
  sourceSubsite: string;
  locale: string;
  oldUrl: string;
  newUrl: string;
  statusCode: string;
  strategy: string;
  notes: string;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function normalizeUrl(value: string) {
  return value.replace(/\/+$/, "");
}

function extractAttribute(tag: string, name: string) {
  const match = tag.match(new RegExp(`${name}=["']([^"']+)["']`, "i"));
  return match?.[1] || "";
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url: string, init: RequestInit = {}) {
  let lastError: unknown;

  for (let attempt = 0; attempt <= REQUEST_RETRIES; attempt += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      return await fetch(url, { ...init, signal: controller.signal });
    } catch (error) {
      lastError = error;
      if (attempt < REQUEST_RETRIES) await sleep(300 * (attempt + 1));
    } finally {
      clearTimeout(timer);
    }
  }

  const detail = lastError instanceof Error ? lastError.message : String(lastError);
  throw new Error(`${url} fetch failed after ${REQUEST_RETRIES + 1} attempt(s): ${detail}`);
}

function parseCsvLine(line: string) {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];
    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }
    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
      continue;
    }
    current += char;
  }
  cells.push(current);
  return cells;
}

function readRedirectRows(): RedirectRow[] {
  const csv = readFileSync(REDIRECT_MAP_PATH, "utf8").trim();
  const [headerLine, ...lines] = csv.split(/\r?\n/);
  const headers = parseCsvLine(headerLine) as Array<keyof RedirectRow>;
  return lines.map((line) => {
    const cells = parseCsvLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, cells[index] || ""])) as unknown as RedirectRow;
  });
}

function sampleOldUrlRows(rows: RedirectRow[]) {
  // URL fragment 不会发送到服务器，Unit 的旧聚合锚点由 pair 页 canonical 策略覆盖。
  const buckets = new Map<string, RedirectRow[]>();
  for (const row of rows) {
    if (row.oldUrl.includes("#")) continue;
    if (SKIP_OLD_HOSTS.has(new URL(row.oldUrl).hostname.toLowerCase())) continue;
    const bucket = buckets.get(row.sourceSubsite) || [];
    bucket.push(row);
    buckets.set(row.sourceSubsite, bucket);
  }

  const selected: RedirectRow[] = [];
  while (selected.length < OLD_URL_LIMIT && [...buckets.values()].some((bucket) => bucket.length > 0)) {
    for (const bucket of buckets.values()) {
      const row = bucket.shift();
      if (row) selected.push(row);
      if (selected.length >= OLD_URL_LIMIT) break;
    }
  }
  return selected;
}

function assertCanonical(html: string, expected: string, label: string) {
  const links = html.match(/<link\b[^>]*>/gi) || [];
  const canonical = links.find((tag) => extractAttribute(tag, "rel").toLowerCase() === "canonical");
  assert(canonical && extractAttribute(canonical, "href") === expected, `${label} missing canonical ${expected}.`);
}

function assertMainHreflang(html: string, pathname: string, label: string) {
  const enPath = pathname.startsWith("/zh/") ? pathname.replace(/^\/zh/, "") : pathname;
  const enUrl = `${PRODUCTION_ORIGIN}${enPath}`;
  const zhUrl = `${PRODUCTION_ORIGIN}/zh${enPath}`;
  assert(html.includes(`href="${enUrl}"`) && /href[Ll]ang="en"/.test(html), `${label} missing en hreflang.`);
  assert(html.includes(`href="${zhUrl}"`) && /href[Ll]ang="zh"/.test(html), `${label} missing zh hreflang.`);
  assert(html.includes(`href="${enUrl}"`) && /href[Ll]ang="x-default"/.test(html), `${label} missing x-default hreflang.`);
}

function assertNoLegacySubdomainLinks(html: string, label: string) {
  const legacyLinkPattern = /href="https:\/\/(image|pdf|calc|data|qr|audio|video|web|unit)\.toolconv\.com[^"]*"/;
  assert(!legacyLinkPattern.test(html), `${label} still contains a legacy subdomain href.`);
}

async function verifyMainRoutes() {
  const paths = [
    "/",
    "/tools/",
    "/zh/tools/",
    ...CATEGORIES.slice(0, 6).map((category) => `/categories/${category.key}/`),
    ...FEATURED_TOOL_SLUGS.slice(0, 24).map((slug) => `/tools/${slug}/`),
    "/zh/tools/image-compress/",
    "/zh/tools/json-formatter-validator/",
  ];

  for (const pathname of paths) {
    const response = await fetchWithTimeout(`${BASE_URL}${pathname}`, { redirect: "manual" });
    assert(response.status === 200, `${pathname} returned ${response.status}.`);
    const html = await response.text();
    assertNoLegacySubdomainLinks(html, pathname);
    if (pathname.includes("/tools/") && !pathname.endsWith("/tools/")) {
      const canonical = `${PRODUCTION_ORIGIN}${pathname}`;
      assertCanonical(html, canonical, pathname);
      assertMainHreflang(html, pathname, pathname);
    }
  }
  return paths.length;
}

async function verifyRobotsAndSitemap() {
  const robots = await fetchWithTimeout(`${BASE_URL}/robots.txt`);
  assert(robots.status === 200, `robots.txt returned ${robots.status}.`);
  const robotsText = await robots.text();
  assert(robotsText.includes(`${PRODUCTION_ORIGIN}/sitemap.xml`), "robots.txt must reference the production sitemap.");

  const sitemap = await fetchWithTimeout(`${BASE_URL}/sitemap.xml`);
  assert(sitemap.status === 200, `sitemap.xml returned ${sitemap.status}.`);
  const sitemapText = await sitemap.text();
  const locs = Array.from(sitemapText.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  assert(locs.length === WHITELIST.length, `sitemap.xml must contain ${WHITELIST.length} <loc> entries, got ${locs.length}.`);
  for (const pathname of WHITELIST) {
    assert(locs.includes(`${PRODUCTION_ORIGIN}${pathname}`), `sitemap.xml missing ${pathname}.`);
  }
}

async function verifyOldUrl(row: RedirectRow) {
  const response = await fetchWithTimeout(row.oldUrl, { redirect: "manual" });
  const target = normalizeUrl(row.newUrl);

  if ([301, 308].includes(response.status)) {
    const location = response.headers.get("location");
    assert(location, `${row.oldUrl} redirects without a Location header.`);
    const resolved = normalizeUrl(new URL(location, row.oldUrl).href);
    assert(resolved === target, `${row.oldUrl} redirects to ${resolved}, expected ${target}.`);
    return "redirect";
  }

  if (response.status === 200) {
    const html = await response.text();
    assertCanonical(html, row.newUrl, row.oldUrl);
    return "canonical";
  }

  throw new Error(`${row.oldUrl} returned ${response.status}; expected 301/308 redirect or 200 canonical fallback.`);
}

async function verifyOldUrls() {
  const rows = sampleOldUrlRows(readRedirectRows());
  let redirects = 0;
  let canonicals = 0;

  for (const row of rows) {
    const result = await verifyOldUrl(row);
    if (result === "redirect") redirects += 1;
    if (result === "canonical") canonicals += 1;
  }

  return { checked: rows.length, redirects, canonicals };
}

async function main() {
  await verifyRobotsAndSitemap();
  const routeCount = await verifyMainRoutes();
  const oldUrlStats = await verifyOldUrls();
  console.log(`Verified ${routeCount} production routes at ${BASE_URL}.`);
  console.log(`Verified ${oldUrlStats.checked} old URLs: ${oldUrlStats.redirects} redirects, ${oldUrlStats.canonicals} canonical fallbacks.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

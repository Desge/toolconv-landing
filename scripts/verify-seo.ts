import { readFileSync } from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../data/categories";
import { FEATURED_TOOL_SLUGS } from "../data/featured-tools";
import { ALL_TOOLS, getToolBySlug, toolRoutePath } from "../data/tools-registry";
import { absoluteLocalizedUrl, type Locale } from "../lib/locale";
import { PHASE2_UNIT_BATCH1_ROUTES, WHITELIST } from "../data/routing-whitelist";

const ROOT = path.resolve(__dirname, "..");
const BASE_URL = process.env.VERIFY_BASE_URL || "http://localhost:3000";
const unitBatch1Slugs = PHASE2_UNIT_BATCH1_ROUTES.map((route) =>
  route.replace(/^\/tools\//, "").replace(/\/$/, ""),
);
const sampleSlugs = [
  ...unitBatch1Slugs.filter((slug) => getToolBySlug(slug)),
  ...FEATURED_TOOL_SLUGS.filter((slug) => getToolBySlug(slug)),
  ...ALL_TOOLS.map((tool) => tool.slug),
].filter((slug, index, all) => all.indexOf(slug) === index).slice(0, 25);

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

async function fetchText(pathname: string): Promise<string> {
  const response = await fetch(`${BASE_URL}${pathname}`);
  assert(response.ok, `${pathname} returned ${response.status}`);
  return response.text();
}

function jsonLdTypes(html: string): string[] {
  return Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g), (match) => {
    try {
      const parsed = JSON.parse(match[1]);
      return String(parsed["@type"] ?? "");
    } catch {
      return "";
    }
  }).filter(Boolean);
}

function verifyHead(html: string, canonical: string) {
  assert(html.includes(`rel="canonical" href="${canonical}"`), `Missing canonical ${canonical}`);
  assert(html.includes(`hrefLang="en" href="${canonical.replace("/zh/", "/")}"`) || html.includes(`hreflang="en" href="${canonical.replace("/zh/", "/")}"`), "Missing en hreflang.");
  assert(html.includes('hrefLang="x-default"') || html.includes('hreflang="x-default"'), "Missing x-default hreflang.");
  assert(!html.includes("https://toolconv.com/en/"), "Page head must not contain /en/ canonical or alternate.");
}

async function verifyToolPage(slug: string, locale: Locale) {
  const routePath = toolRoutePath(slug);
  const pathname = locale === "zh" ? `/zh${routePath}` : routePath;
  const html = await fetchText(pathname);
  const canonical = absoluteLocalizedUrl(locale, routePath);
  verifyHead(html, canonical);
  const types = jsonLdTypes(html);
  assert(types.includes("BreadcrumbList"), `${pathname} missing BreadcrumbList JSON-LD.`);
  assert(types.includes("SoftwareApplication"), `${pathname} missing SoftwareApplication JSON-LD.`);
  assert(types.includes("FAQPage"), `${pathname} missing FAQPage JSON-LD.`);
  if (FEATURED_TOOL_SLUGS.includes(slug)) assert(types.includes("HowTo"), `${pathname} missing HowTo JSON-LD.`);
}

async function verifyCategoryPage(key: string, locale: Locale) {
  const pathname = locale === "zh" ? `/zh/categories/${key}/` : `/categories/${key}/`;
  const html = await fetchText(pathname);
  verifyHead(html, absoluteLocalizedUrl(locale, `/categories/${key}/`));
  const types = jsonLdTypes(html);
  assert(types.includes("BreadcrumbList"), `${pathname} missing BreadcrumbList JSON-LD.`);
  assert(types.includes("CollectionPage"), `${pathname} missing CollectionPage JSON-LD.`);
  assert(types.includes("ItemList"), `${pathname} missing ItemList JSON-LD.`);
}

async function verifyRedirect() {
  const response = await fetch(`${BASE_URL}/en/tools/image-compress/`, { redirect: "manual" });
  assert([301, 308].includes(response.status), `/en/tools/image-compress/ should redirect permanently, got ${response.status}.`);
  const location = response.headers.get("location") ?? "";
  assert(location.endsWith("/tools/image-compress/") || location.endsWith("/tools/image-compress"), `Unexpected /en redirect location: ${location}`);
}

function verifyStaticSeoFiles() {
  const robots = readFileSync(path.join(ROOT, "public", "robots.txt"), "utf8");
  assert(robots.includes("Sitemap: https://toolconv.com/sitemap.xml"), "robots.txt missing sitemap reference.");
  const sitemap = readFileSync(path.join(ROOT, "public", "sitemap.xml"), "utf8");
  const locs = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
  assert(locs.length === WHITELIST.length, `sitemap.xml must contain ${WHITELIST.length} locs, got ${locs.length}.`);
  for (const pathname of WHITELIST) {
    assert(locs.includes(`https://toolconv.com${pathname}`), `sitemap.xml missing ${pathname}.`);
  }
}

async function main() {
  verifyStaticSeoFiles();
  await verifyRedirect();
  for (const slug of sampleSlugs) await verifyToolPage(slug, "en");
  for (const slug of sampleSlugs.slice(0, 5)) await verifyToolPage(slug, "zh");
  for (const category of CATEGORIES) await verifyCategoryPage(category.key, "en");
  for (const category of CATEGORIES.slice(0, 3)) await verifyCategoryPage(category.key, "zh");
  console.log(`Verified SEO for ${sampleSlugs.length} English tool pages, 5 Chinese tool pages, and category samples at ${BASE_URL}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

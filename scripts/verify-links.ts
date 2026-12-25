import { readFileSync } from "node:fs";
import path from "node:path";
import { WHITELIST, isWhitelistedPath } from "../data/routing-whitelist";

const ROOT = path.resolve(__dirname, "..");
const BASE_URL = process.env.VERIFY_BASE_URL || "http://localhost:3000";
const staticAssetPattern = /\.(css|js|mjs|json|xml|txt|svg|png|jpg|jpeg|webp|ico|wasm|map)$/i;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function readPublicFile(file: string): string {
  return readFileSync(path.join(ROOT, "public", file), "utf8");
}

function normalizeInternalHref(href: string): string | null {
  if (!href || href.startsWith("#")) return null;
  if (/^(mailto|tel|javascript):/i.test(href)) return null;
  if (href.startsWith("https://toolconv.com/")) return new URL(href).pathname;
  if (href.startsWith("http://localhost:3000/")) return new URL(href).pathname;
  if (!href.startsWith("/")) return null;
  const pathname = href.split("#")[0].split("?")[0];
  if (!pathname || pathname.startsWith("/_next/") || pathname.startsWith("/api/")) return null;
  if (staticAssetPattern.test(pathname)) return null;
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

function collectSitemapPaths(): string[] {
  const sitemap = readPublicFile("sitemap.xml");
  const locs = Array.from(sitemap.matchAll(/<loc>(https:\/\/toolconv\.com\/[^<]*)<\/loc>/g), (match) => new URL(match[1]).pathname);
  assert(
    locs.length === WHITELIST.length,
    `sitemap.xml must contain exactly ${WHITELIST.length} <loc> entries, got ${locs.length}.`,
  );
  const paths = new Set(locs.map((pathname) => (pathname.endsWith("/") ? pathname : `${pathname}/`)));
  for (const pathname of paths) {
    assert(isWhitelistedPath(pathname), `sitemap.xml contains non-whitelisted path: ${pathname}`);
  }
  return [...paths].sort();
}

async function fetchPath(pathname: string) {
  const response = await fetch(`${BASE_URL}${pathname}`, { redirect: "manual" });
  assert(response.ok, `${pathname} returned ${response.status}.`);
  return response.text();
}

function extractInternalLinks(html: string): string[] {
  const links = new Set<string>();
  for (const match of html.matchAll(/\shref="([^"]+)"/g)) {
    const normalized = normalizeInternalHref(match[1]);
    if (normalized) links.add(normalized);
  }
  return [...links].sort();
}

function assertNoLegacySubdomainLinks(pathname: string, html: string) {
  const legacyLinkPattern = /href="https:\/\/(image|pdf|calc|data|qr|audio|video|web|unit)\.toolconv\.com[^"]*"/;
  assert(!legacyLinkPattern.test(html), `${pathname} still contains a legacy subdomain href.`);
}

async function verifySitemapRoutes(paths: string[]) {
  for (const pathname of paths) {
    await fetchPath(pathname);
  }
}

async function verifySampleInternalLinks() {
  const samples = [...WHITELIST];
  const links = new Set<string>();

  for (const pathname of samples) {
    const html = await fetchPath(pathname);
    assertNoLegacySubdomainLinks(pathname, html);
    for (const href of extractInternalLinks(html)) links.add(href);
  }

  for (const pathname of links) {
    assert(isWhitelistedPath(pathname), `Non-whitelisted internal link found: ${pathname}`);
    await fetchPath(pathname);
  }

  return links.size;
}

async function main() {
  const sitemapPaths = collectSitemapPaths();
  await verifySitemapRoutes(sitemapPaths);
  const internalLinkCount = await verifySampleInternalLinks();
  console.log(`Verified ${sitemapPaths.length} sitemap routes and ${internalLinkCount} sampled internal links at ${BASE_URL}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

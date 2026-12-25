// 排毒恢复期 sitemap 生成脚本：严格按 data/routing-whitelist.ts 动态输出全部白名单 URL 到 public/sitemap.xml。
// 旧的 sitemap-*.xml 分片与 sitemap index 逻辑已废弃，避免 build 时把纯净 sitemap 覆盖回旧结构。
import { existsSync, unlinkSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { WHITELIST } from "../data/routing-whitelist";

const SITE = "https://toolconv.com";
const LASTMOD = process.env.SITEMAP_LASTMOD || "2026-12-25";
const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), "..", "public");
const LEGACY_SHARDS = [
  "sitemap-pages.xml",
  "sitemap-categories.xml",
  "sitemap-tools.xml",
  "sitemap-compare.xml",
  "sitemap-learn.xml",
  "sitemap-au.xml",
  "sitemap-us.xml",
];

function priorityFor(pathname: string): string {
  if (pathname === "/") return "1.0";
  if (pathname.startsWith("/tools/") || pathname.startsWith("/convert/")) return "0.9";
  if (pathname.startsWith("/compare/") || pathname.startsWith("/guides/")) return "0.8";
  return "0.4";
}

function buildSitemap(): string {
  const urls = WHITELIST.map(
    (pathname) =>
      `  <url>\n    <loc>${SITE}${pathname}</loc>\n    <lastmod>${LASTMOD}</lastmod>\n    <priority>${priorityFor(pathname)}</priority>\n  </url>`,
  ).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function main() {
  const uniquePaths = new Set<string>(WHITELIST);
  if (uniquePaths.size !== WHITELIST.length) {
    throw new Error(`Duplicate entries detected in WHITELIST (${WHITELIST.length} vs ${uniquePaths.size})`);
  }
  for (const shard of LEGACY_SHARDS) {
    const shardPath = resolve(PUBLIC_DIR, shard);
    if (existsSync(shardPath)) unlinkSync(shardPath);
  }
  const xml = buildSitemap();
  const locCount = (xml.match(/<loc>/g) || []).length;
  if (locCount !== WHITELIST.length) {
    throw new Error(`Expected ${WHITELIST.length} <loc> entries, generated ${locCount}`);
  }
  writeFileSync(resolve(PUBLIC_DIR, "sitemap.xml"), xml, "utf-8");
  console.log(`Generated sitemap.xml (${locCount} locs)`);
}

main();

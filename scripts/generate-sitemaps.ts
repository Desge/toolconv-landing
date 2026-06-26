import { ALL_TOOLS } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { LOCALES } from "../lib/locale";

const SITE = "https://toolconv.com";

function urlEntry(loc: string, changefreq: string = "weekly", priority: string = "0.5") {
  return `  <url>\n    <loc>${loc}</loc>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function hreflangEntries(path: string) {
  return LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${SITE}/${l}${path}"/>`).join("\n");
}

// sitemap-pages.xml — homepage + static pages
const pages = LOCALES.flatMap((l) => [
  urlEntry(`${SITE}/${l}/`, "daily", "1.0"),
  urlEntry(`${SITE}/${l}/about/`, "monthly", "0.3"),
  urlEntry(`${SITE}/${l}/privacy/`, "monthly", "0.2"),
  urlEntry(`${SITE}/${l}/terms/`, "monthly", "0.2"),
  urlEntry(`${SITE}/${l}/contact/`, "monthly", "0.2"),
  urlEntry(`${SITE}/${l}/tools/`, "weekly", "0.8"),
]).join("\n");

// sitemap-categories.xml
const cats = LOCALES.flatMap((l) =>
  CATEGORIES.map((c) => urlEntry(`${SITE}/${l}/categories/${c.key}/`, "weekly", "0.7"))
).join("\n");

// sitemap-tools.xml
const tools = LOCALES.flatMap((l) =>
  ALL_TOOLS.map((t) => urlEntry(`${SITE}/${l}/tools/${t.slug}/`, "monthly", "0.6"))
).join("\n");

// sitemap-au.xml
const AU_SLUGS = [
  "eofy-tax-savings-calculator", "work-from-home-deduction-calculator",
  "tax-return-checklist-2026", "eofy-work-purchase-guide",
  "macbook-tax-deduction-australia", "laptop-tax-deduction-australia",
  "monitor-tax-deduction-australia", "office-chair-tax-deduction-australia",
  "headphones-tax-deduction-australia", "phone-tax-deduction-australia",
];
const au = LOCALES.flatMap((l) => [
  urlEntry(`${SITE}/${l}/au/`, "weekly", "0.8"),
  ...AU_SLUGS.map((s) => urlEntry(`${SITE}/${l}/au/${s}/`, "weekly", "0.7")),
]).join("\n");

function writeSitemap(filename: string, urls: string) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>`;
  const fs = require("fs");
  const path = require("path");
  fs.writeFileSync(path.join(__dirname, "..", "public", filename), xml);
  console.log(`Generated ${filename}`);
}

// sitemap-index.xml
function writeIndex() {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap><loc>${SITE}/sitemap-pages.xml</loc></sitemap>
  <sitemap><loc>${SITE}/sitemap-categories.xml</loc></sitemap>
  <sitemap><loc>${SITE}/sitemap-tools.xml</loc></sitemap>
  <sitemap><loc>${SITE}/sitemap-au.xml</loc></sitemap>
</sitemapindex>`;
  const fs = require("fs");
  const path = require("path");
  fs.writeFileSync(path.join(__dirname, "..", "public", "sitemap.xml"), xml);
  console.log("Generated sitemap.xml (index)");
}

writeSitemap("sitemap-pages.xml", pages);
writeSitemap("sitemap-categories.xml", cats);
writeSitemap("sitemap-tools.xml", tools);
writeSitemap("sitemap-au.xml", au);
writeIndex();

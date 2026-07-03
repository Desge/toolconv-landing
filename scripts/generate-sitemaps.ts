import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { COMPARE_PAIRS } from "../data/compare-pairs";
import { GLOSSARY } from "../data/glossary";
import { DEFAULT_LOCALE, LOCALES, absoluteLocalizedUrl } from "../lib/locale";

const SITE = "https://toolconv.com";
const LASTMOD = process.env.SITEMAP_LASTMOD || new Date().toISOString().slice(0, 10);

function urlEntry(loc: string, changefreq: string = "weekly", priority: string = "0.5", alternatePath?: string) {
  const alternates = alternatePath ? `\n${hreflangEntries(alternatePath)}` : "";
  return `  <url>\n    <loc>${loc}</loc>${alternates}\n    <lastmod>${LASTMOD}</lastmod>\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function hreflangEntries(path: string) {
  return [
    ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteLocalizedUrl(l, path)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteLocalizedUrl(DEFAULT_LOCALE, path)}"/>`,
  ].join("\n");
}

// sitemap-pages.xml — homepage + static pages
const pages = LOCALES.flatMap((l) => [
  urlEntry(absoluteLocalizedUrl(l), "daily", "1.0", "/"),
  urlEntry(absoluteLocalizedUrl(l, "/about/"), "monthly", "0.3", "/about/"),
  urlEntry(absoluteLocalizedUrl(l, "/privacy/"), "monthly", "0.2", "/privacy/"),
  urlEntry(absoluteLocalizedUrl(l, "/terms/"), "monthly", "0.2", "/terms/"),
  urlEntry(absoluteLocalizedUrl(l, "/contact/"), "monthly", "0.2", "/contact/"),
  urlEntry(absoluteLocalizedUrl(l, "/tools/"), "weekly", "0.8", "/tools/"),
  urlEntry(absoluteLocalizedUrl(l, "/compare/"), "weekly", "0.6", "/compare/"),
  urlEntry(absoluteLocalizedUrl(l, "/learn/"), "weekly", "0.6", "/learn/"),
]).join("\n");

// sitemap-categories.xml
const cats = LOCALES.flatMap((l) =>
  CATEGORIES.map((c) => urlEntry(absoluteLocalizedUrl(l, `/categories/${c.key}/`), "weekly", "0.7", `/categories/${c.key}/`))
).join("\n");

// sitemap-tools.xml
const tools = LOCALES.flatMap((l) =>
  ALL_TOOLS.map((t) => urlEntry(absoluteLocalizedUrl(l, toolRoutePath(t.slug)), "monthly", "0.6", toolRoutePath(t.slug)))
).join("\n");

// sitemap-compare.xml — X vs Y 对比页
const compare = LOCALES.flatMap((l) =>
  COMPARE_PAIRS.map((p) => urlEntry(absoluteLocalizedUrl(l, `/compare/${p.slug}/`), "monthly", "0.5", `/compare/${p.slug}/`))
).join("\n");

// sitemap-learn.xml — Glossary 术语页
const learn = LOCALES.flatMap((l) =>
  GLOSSARY.map((g) => urlEntry(absoluteLocalizedUrl(l, `/learn/${g.slug}/`), "monthly", "0.4", `/learn/${g.slug}/`))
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
  urlEntry(absoluteLocalizedUrl(l, "/au/"), "weekly", "0.8", "/au/"),
  ...AU_SLUGS.map((s) => urlEntry(absoluteLocalizedUrl(l, `/au/${s}/`), "weekly", "0.7", `/au/${s}/`)),
]).join("\n");

// sitemap-us.xml — US 金融计算器专区
const US_SLUGS = [
  "roth-ira-compound-growth", "401k-retirement-estimator", "hsa-compound-growth",
  "emergency-fund-calculator", "debt-avalanche-calculator", "mortgage-payoff-calculator",
  "savings-goal-calculator", "net-worth-tracker", "financial-independence-calculator",
  "us-financial-calculators-guide",
];
const us = LOCALES.flatMap((l) => [
  urlEntry(absoluteLocalizedUrl(l, "/us/"), "weekly", "0.8", "/us/"),
  ...US_SLUGS.map((s) => urlEntry(absoluteLocalizedUrl(l, `/us/${s}/`), "weekly", "0.7", `/us/${s}/`)),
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
  <sitemap><loc>${SITE}/sitemap-pages.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-categories.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-tools.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-compare.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-learn.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-au.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
  <sitemap><loc>${SITE}/sitemap-us.xml</loc><lastmod>${LASTMOD}</lastmod></sitemap>
</sitemapindex>`;
  const fs = require("fs");
  const path = require("path");
  fs.writeFileSync(path.join(__dirname, "..", "public", "sitemap.xml"), xml);
  console.log("Generated sitemap.xml (index)");
}

writeSitemap("sitemap-pages.xml", pages);
writeSitemap("sitemap-categories.xml", cats);
writeSitemap("sitemap-tools.xml", tools);
writeSitemap("sitemap-compare.xml", compare);
writeSitemap("sitemap-learn.xml", learn);
writeSitemap("sitemap-au.xml", au);
writeSitemap("sitemap-us.xml", us);
writeIndex();

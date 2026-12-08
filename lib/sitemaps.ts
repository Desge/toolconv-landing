import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { COMPARE_PAIRS } from "../data/compare-pairs";
import { GLOSSARY } from "../data/glossary";
import { AU_PAGE_SLUGS, ROOT_INDEX_PAGES, US_PAGE_SLUGS } from "../data/public-pages";
import { DEFAULT_LOCALE, LOCALES, SITE_URL, absoluteLocalizedUrl } from "./locale";

function urlEntry(loc: string, changefreq: string, priority: string, alternatePath: string) {
  return `  <url>\n    <loc>${loc}</loc>\n${hreflangEntries(alternatePath)}\n    <changefreq>${changefreq}</changefreq>\n    <priority>${priority}</priority>\n  </url>`;
}

function hreflangEntries(path: string) {
  return [
    ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${absoluteLocalizedUrl(l, path)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteLocalizedUrl(DEFAULT_LOCALE, path)}"/>`,
  ].join("\n");
}

function sitemapXml(urls: string[]) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>`;
}

function sitemapIndexXml(filenames: string[]) {
  const entries = filenames.map((name) => `  <sitemap><loc>${SITE_URL}/${name}</loc></sitemap>`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</sitemapindex>`;
}

export function generateSitemaps(): Record<string, string> {
  const urlSets = {
    "sitemap-pages.xml": LOCALES.flatMap((l) => ROOT_INDEX_PAGES.map(({ path, changefreq, priority }) =>
      urlEntry(absoluteLocalizedUrl(l, path), changefreq, priority, path)
    )),
    "sitemap-categories.xml": LOCALES.flatMap((l) =>
      CATEGORIES.map((c) => urlEntry(absoluteLocalizedUrl(l, `/categories/${c.key}/`), "weekly", "0.7", `/categories/${c.key}/`))
    ),
    "sitemap-tools.xml": LOCALES.flatMap((l) =>
      ALL_TOOLS.map((t) => urlEntry(absoluteLocalizedUrl(l, toolRoutePath(t.slug)), "monthly", "0.6", toolRoutePath(t.slug)))
    ),
    "sitemap-compare.xml": LOCALES.flatMap((l) =>
      COMPARE_PAIRS.map((p) => urlEntry(absoluteLocalizedUrl(l, `/compare/${p.slug}/`), "monthly", "0.5", `/compare/${p.slug}/`))
    ),
    "sitemap-learn.xml": LOCALES.flatMap((l) =>
      GLOSSARY.map((g) => urlEntry(absoluteLocalizedUrl(l, `/learn/${g.slug}/`), "monthly", "0.4", `/learn/${g.slug}/`))
    ),
    "sitemap-au.xml": LOCALES.flatMap((l) => [
      urlEntry(absoluteLocalizedUrl(l, "/au/"), "weekly", "0.8", "/au/"),
      ...AU_PAGE_SLUGS.map((s) => urlEntry(absoluteLocalizedUrl(l, `/au/${s}/`), "weekly", "0.7", `/au/${s}/`)),
    ]),
    "sitemap-us.xml": LOCALES.flatMap((l) => [
      urlEntry(absoluteLocalizedUrl(l, "/us/"), "weekly", "0.8", "/us/"),
      ...US_PAGE_SLUGS.map((s) => urlEntry(absoluteLocalizedUrl(l, `/us/${s}/`), "weekly", "0.7", `/us/${s}/`)),
    ]),
  };

  return {
    ...Object.fromEntries(Object.entries(urlSets).map(([name, urls]) => [name, sitemapXml(urls)])),
    "sitemap.xml": sitemapIndexXml(Object.keys(urlSets)),
  };
}

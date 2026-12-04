import { CATEGORIES } from "../data/categories";
import { COMPARE_PAIRS } from "../data/compare-pairs";
import { GLOSSARY } from "../data/glossary";
import { AU_PAGE_SLUGS, ROOT_INDEX_PAGES, US_PAGE_SLUGS } from "../data/public-pages";
import { ALL_TOOLS, isConvertSlug } from "../data/tools-registry";
import { PREFIXED_LOCALES } from "./locale";

const conversionSlugs = ALL_TOOLS.filter(({ slug }) => isConvertSlug(slug)).map(({ slug }) => slug);
const pageGroups = {
  "": [...ROOT_INDEX_PAGES.filter(({ path }) => path !== "/").map(({ path }) => path.slice(1, -1)), "au", "us"],
  "/tools": ALL_TOOLS.filter(({ slug }) => !isConvertSlug(slug)).map(({ slug }) => slug),
  "/convert": conversionSlugs,
  "/categories": CATEGORIES.map(({ key }) => key),
  "/compare": COMPARE_PAIRS.map(({ slug }) => slug),
  "/learn": GLOSSARY.map(({ slug }) => slug),
  "/au": AU_PAGE_SLUGS,
  "/us": US_PAGE_SLUGS,
};

function caseSensitive(pattern: string) {
  // Vercel 的边缘重定向默认忽略大小写。路径匹配分组显式关闭该选项。
  return `(?-i:${pattern})`;
}

function redirect(prefix: string, destination: string, slug?: string) {
  const path = prefix ? `/(${caseSensitive(prefix.slice(1))})` : "";
  const source = slug ? `${path}/${slug}` : path;
  return { source, destination, permanent: true };
}

function slugPattern(slugs: string[], onlyWithoutSlash = false) {
  const alternatives = caseSensitive(slugs.join("|"));
  // Next.js 会允许来源模式末尾带斜线。仅补斜线的规则需排除最终地址。
  return onlyWithoutSlash ? `:slug(${alternatives}(?!/))` : `:slug(${alternatives})`;
}

export function rootRedirects() {
  const supportedPrefixes = ["", ...PREFIXED_LOCALES.map((locale) => `/${locale}`)];
  const redirects = [
    redirect("/en", "/"),
    ...PREFIXED_LOCALES.map((locale) => redirect("", `/${locale}/`, slugPattern([locale], true))),
  ];

  // 旧版主站使用 /en/ 前缀，并在 /tools/ 提供现已迁移至 /convert/ 的工具。
  redirects.push(redirect("/en/tools", "/convert/:slug/", slugPattern(conversionSlugs)));
  for (const prefix of supportedPrefixes) {
    redirects.push(redirect(`${prefix}/tools`, `${prefix}/convert/:slug/`, slugPattern(conversionSlugs)));
  }

  for (const [group, slugs] of Object.entries(pageGroups)) {
    redirects.push(redirect(`/en${group}`, `${group}/:slug/`, slugPattern(slugs)));
    for (const prefix of supportedPrefixes) {
      redirects.push(redirect(`${prefix}${group}`, `${prefix}${group}/:slug/`, slugPattern(slugs, true)));
    }
  }

  return redirects;
}

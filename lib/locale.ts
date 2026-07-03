export const LOCALES = ["en", "zh"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";
export const PREFIXED_LOCALES = ["zh"] as const satisfies readonly Locale[];
export const SITE_URL = "https://toolconv.com";

export const LOCALE_NAMES: Record<Locale, string> = {
  en: "English",
  zh: "中文",
};

export function isValidLocale(locale: string): locale is Locale {
  return LOCALES.includes(locale as Locale);
}

export function getLocaleFromPath(pathname: string): Locale | null {
  const segments = pathname.split("/").filter(Boolean);
  const first = segments[0];
  return isValidLocale(first) ? first : null;
}

export function normalizePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function getLocalePrefix(locale: Locale): string {
  return locale === DEFAULT_LOCALE ? "" : `/${locale}`;
}

export function localizedPath(locale: Locale, pathname = "/"): string {
  const normalized = normalizePath(pathname);
  const prefix = getLocalePrefix(locale);
  if (normalized === "/") return prefix ? `${prefix}/` : "/";
  return `${prefix}${normalized}`;
}

export function absoluteLocalizedUrl(locale: Locale, pathname = "/"): string {
  return `${SITE_URL}${localizedPath(locale, pathname)}`;
}

export function localizedAlternates(pathname = "/"): Record<string, string> {
  const languages = Object.fromEntries(
    LOCALES.map((locale) => [locale, absoluteLocalizedUrl(locale, pathname)])
  );
  return {
    ...languages,
    "x-default": absoluteLocalizedUrl(DEFAULT_LOCALE, pathname),
  };
}

export function switchLocalePath(pathname: string, locale: Locale): string {
  const segments = pathname.split("/").filter(Boolean);
  const current = segments[0];
  const rest = isValidLocale(current) ? segments.slice(1) : segments;
  return localizedPath(locale, rest.join("/"));
}

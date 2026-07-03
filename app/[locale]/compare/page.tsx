import type { Metadata } from "next";
import CompareIndexContent from "@/components/pages/CompareIndexContent";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, type Locale } from "@/lib/locale";

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "格式对比 — X vs Y | toolconv" : "Format Comparisons — X vs Y | toolconv",
    description: isZh
      ? "常见文件格式对比：PNG vs JPG、PDF vs Word、JSON vs YAML 等，含对比表与选用建议。"
      : "Side-by-side format comparisons: PNG vs JPG, PDF vs Word, JSON vs YAML, with comparison tables and when-to-use guidance.",
    alternates: {
      canonical: absoluteLocalizedUrl(locale, "/compare/"),
      languages: localizedAlternates("/compare/"),
    },
  };
}

export default async function CompareIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  return <CompareIndexContent locale={locale} />;
}

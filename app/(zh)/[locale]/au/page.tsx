import type { Metadata } from "next";
import AUHubPageContent from "@/components/pages/AUHubPageContent";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates } from "@/lib/locale";

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "澳洲 EOFY 税务计算器 2026 | toolconv" : "Australian EOFY Tax Calculators 2026 | toolconv",
    description: isZh ? "免费澳洲 EOFY 税务计算器：省税估算、居家办公抵扣、报税清单。" : "Free Australian EOFY tax calculators: savings estimator, WFH deduction, tax return checklist.",
    alternates: { canonical: absoluteLocalizedUrl(locale, "/au/"), languages: localizedAlternates("/au/") },
  };
}

export default async function AUPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  return <AUHubPageContent locale={locale} />;
}

import type { Metadata } from "next";
import USHubPageContent from "@/components/pages/USHubPageContent";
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
    title: isZh ? "美国个人金融计算器 | toolconv" : "US Personal Finance Calculators | toolconv",
    description: isZh
      ? "免费美国金融计算器：Roth IRA、401(k)、HSA 增长、债务雪崩、提前还贷、储蓄目标、FIRE 数字。"
      : "Free US personal finance calculators: Roth IRA, 401(k), HSA growth, debt avalanche, mortgage payoff, savings goals, and FIRE number.",
    alternates: { canonical: absoluteLocalizedUrl(locale, "/us/"), languages: localizedAlternates("/us/") },
  };
}

export default async function USPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  return <USHubPageContent locale={locale} />;
}

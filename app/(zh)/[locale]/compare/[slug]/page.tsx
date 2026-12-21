import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComparePageContent from "@/components/pages/ComparePageContent";
import { COMPARE_PAIRS, getComparePair } from "@/data/compare-pairs";
import { clampMetaDescription } from "@/lib/meta-description";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  type Locale,
} from "@/lib/locale";

// 对比页静态参数：所有对比对 × 所有带前缀 locale
export async function generateStaticParams() {
  return COMPARE_PAIRS.flatMap((pair) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, slug: pair.slug }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const pair = getComparePair(slug);
  if (!pair) return {};

  const comparePath = `/compare/${slug}/`;
  const aName = pair.a.name[locale];
  const bName = pair.b.name[locale];
  const title =
    locale === "zh"
      ? `${aName} vs ${bName} — 该选哪个？ | toolconv`
      : `${aName} vs ${bName} — Which Should You Use? | toolconv`;

  return {
    title,
    description: clampMetaDescription(pair.intro[locale]),
    alternates: {
      canonical: absoluteLocalizedUrl(locale, comparePath),
      languages: localizedAlternates(comparePath),
    },
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const pair = getComparePair(slug);

  if (!pair) notFound();

  return <ComparePageContent pair={pair} locale={locale} />;
}

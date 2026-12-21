import type { Metadata } from "next";
import { notFound } from "next/navigation";
import GlossaryPageContent from "@/components/pages/GlossaryPageContent";
import { GLOSSARY, getGlossaryEntry } from "@/data/glossary";
import { clampMetaDescription } from "@/lib/meta-description";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  type Locale,
} from "@/lib/locale";

// 为每个术语 × PREFIXED_LOCALES 生成静态页
export async function generateStaticParams() {
  return GLOSSARY.flatMap((entry) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, term: entry.slug })),
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; term: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, term } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const entry = getGlossaryEntry(term);
  if (!entry) return {};

  const pagePath = `/learn/${entry.slug}/`;
  const title = locale === "zh"
    ? `什么是 ${entry.term[locale]}？ | toolconv`
    : `What is ${entry.term[locale]}? | toolconv`;

  return {
    title,
    description: clampMetaDescription(entry.definition[locale]),
    alternates: {
      canonical: absoluteLocalizedUrl(locale, pagePath),
      languages: localizedAlternates(pagePath),
    },
  };
}

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ locale: string; term: string }>;
}) {
  const { locale: rawLocale, term } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const entry = getGlossaryEntry(term);

  if (!entry) notFound();

  return <GlossaryPageContent entry={entry} locale={locale} />;
}

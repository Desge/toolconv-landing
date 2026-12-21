import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import GlossaryPageContent from "@/components/pages/GlossaryPageContent";
import { GLOSSARY, getGlossaryEntry } from "@/data/glossary";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";
import { clampMetaDescription } from "@/lib/meta-description";

// en 根级：为每个术语生成静态页（无 locale 前缀）
export const dynamicParams = false;

export async function generateStaticParams() {
  return GLOSSARY.map((entry) => ({ term: entry.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ term: string }>;
}): Promise<Metadata> {
  const { term } = await params;
  const entry = getGlossaryEntry(term);
  if (!entry) return {};

  const pagePath = `/learn/${entry.slug}/`;

  return {
    title: `What is ${entry.term.en}? | toolconv`,
    description: clampMetaDescription(entry.definition.en),
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, pagePath),
      languages: localizedAlternates(pagePath),
    },
  };
}

export default async function GlossaryTermPage({
  params,
}: {
  params: Promise<{ term: string }>;
}) {
  const { term } = await params;
  const entry = getGlossaryEntry(term);

  if (!entry) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <GlossaryPageContent entry={entry} locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

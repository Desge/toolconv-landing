import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import ComparePageContent from "@/components/pages/ComparePageContent";
import { COMPARE_PAIRS, getComparePair } from "@/data/compare-pairs";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";
import { clampMetaDescription } from "@/lib/meta-description";

// en 根级对比页：无 locale 前缀，用 SiteFrame 包装
export const dynamicParams = false;

export async function generateStaticParams() {
  return COMPARE_PAIRS.map((pair) => ({ slug: pair.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const pair = getComparePair(slug);
  if (!pair) return {};

  const comparePath = `/compare/${slug}/`;
  const aName = pair.a.name.en;
  const bName = pair.b.name.en;

  return {
    title: `${aName} vs ${bName} — Which Should You Use? | toolconv`,
    description: clampMetaDescription(pair.intro.en),
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, comparePath),
      languages: localizedAlternates(comparePath),
    },
  };
}

export default async function ComparePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pair = getComparePair(slug);

  if (!pair) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <ComparePageContent pair={pair} locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

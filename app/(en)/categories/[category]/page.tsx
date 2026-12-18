import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import CategoryPageContent from "@/components/pages/CategoryPageContent";
import { CATEGORIES, getCategoryByKey } from "@/data/categories";
import { getToolsByCategory } from "@/data/tools-registry";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const dynamicParams = false;

export async function generateStaticParams() {
  return CATEGORIES.map((cat) => ({ category: cat.key }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  const cat = getCategoryByKey(category);
  if (!cat) return {};

  return {
    title: `${cat.name.en} | toolconv`,
    description: cat.description.en,
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, `/categories/${category}/`),
      languages: localizedAlternates(`/categories/${category}/`),
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const cat = getCategoryByKey(category);

  if (!cat) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <CategoryPageContent category={cat} tools={getToolsByCategory(category)} locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

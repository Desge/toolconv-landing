import type { Metadata } from "next";
import { notFound } from "next/navigation";
import CategoryPageContent from "@/components/pages/CategoryPageContent";
import { CATEGORIES, getCategoryByKey } from "@/data/categories";
import { getToolsByCategory } from "@/data/tools-registry";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  type Locale,
} from "@/lib/locale";

export async function generateStaticParams() {
  return CATEGORIES.flatMap((cat) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, category: cat.key }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale: rawLocale, category } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const cat = getCategoryByKey(category);
  if (!cat) return {};

  return {
    title: `${cat.name[locale]} | toolconv`,
    description: cat.description[locale],
    alternates: {
      canonical: absoluteLocalizedUrl(locale, `/categories/${category}/`),
      languages: localizedAlternates(`/categories/${category}/`),
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale: rawLocale, category } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const cat = getCategoryByKey(category);

  if (!cat) notFound();

  return <CategoryPageContent category={cat} tools={getToolsByCategory(category)} locale={locale} />;
}

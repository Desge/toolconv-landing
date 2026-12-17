import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ToolDetailPageContent from "@/components/pages/ToolDetailPageContent";
import { ALL_TOOLS, getToolBySlug, isConvertSlug, toolRoutePath } from "@/data/tools-registry";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  type Locale,
} from "@/lib/locale";

// 转换工具由 /convert/ 提供，历史入口由根站重定向规则处理。
export async function generateStaticParams() {
  return ALL_TOOLS.filter((t) => !isConvertSlug(t.slug)).flatMap((tool) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, slug: tool.slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const tool = getToolBySlug(slug);
  if (!tool || isConvertSlug(slug)) return {};

  return {
    title: `${tool.title[locale]} | toolconv`,
    description: tool.description[locale],
    alternates: {
      canonical: absoluteLocalizedUrl(locale, toolRoutePath(slug)),
      languages: localizedAlternates(toolRoutePath(slug)),
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const tool = getToolBySlug(slug);

  if (!tool || isConvertSlug(slug)) notFound();

  return <ToolDetailPageContent tool={tool} locale={locale} />;
}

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

// 仅对转换类工具（X-to-Y）生成静态页，canonical 指向 /convert/，避免与 /tools/ 重复
export async function generateStaticParams() {
  return ALL_TOOLS.filter((t) => isConvertSlug(t.slug)).flatMap((tool) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, slug: tool.slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  // 仅转换类工具在此路由；非转换类交给 /tools/ 处理
  if (!isConvertSlug(slug)) return {};
  const tool = getToolBySlug(slug);
  if (!tool) return {};

  return {
    title: `${tool.title[locale]} | toolconv`,
    description: tool.description[locale],
    alternates: {
      canonical: absoluteLocalizedUrl(locale, toolRoutePath(slug)),
      languages: localizedAlternates(toolRoutePath(slug)),
    },
  };
}

export default async function ConvertToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const tool = getToolBySlug(slug);

  if (!tool || !isConvertSlug(slug)) notFound();

  return <ToolDetailPageContent tool={tool} locale={locale} />;
}

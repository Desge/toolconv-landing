import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import ToolDetailPageContent from "@/components/pages/ToolDetailPageContent";
import { ALL_TOOLS, getToolBySlug, isConvertSlug, toolRoutePath } from "@/data/tools-registry";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  localizedPath,
  type Locale,
} from "@/lib/locale";

// 排除转换类工具（X-to-Y）——它们已迁至 /convert/，避免双路径自我蚕食（审计 §2）
export async function generateStaticParams() {
  return ALL_TOOLS.filter((t) => !isConvertSlug(t.slug)).flatMap((tool) =>
    PREFIXED_LOCALES.map((locale) => ({ locale, slug: tool.slug }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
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

export default async function ToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const tool = getToolBySlug(slug);

  if (!tool) notFound();

  // 转换类工具：301 永久重定向到 /convert/（旧 /tools/ URL 的权威迁移）
  if (isConvertSlug(slug)) {
    permanentRedirect(localizedPath(locale, `/convert/${slug}/`));
  }

  return <ToolDetailPageContent tool={tool} locale={locale} />;
}

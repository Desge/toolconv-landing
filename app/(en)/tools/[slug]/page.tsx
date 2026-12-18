import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import ToolDetailPageContent from "@/components/pages/ToolDetailPageContent";
import { ALL_TOOLS, getToolBySlug, isConvertSlug, toolRoutePath } from "@/data/tools-registry";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

// 转换工具由 /convert/ 提供，历史入口由根站重定向规则处理。
export const dynamicParams = false;

export async function generateStaticParams() {
  return ALL_TOOLS.filter((t) => !isConvertSlug(t.slug)).map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || isConvertSlug(slug)) return {};

  return {
    title: `${tool.title.en} | toolconv`,
    description: tool.description.en,
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, toolRoutePath(slug)),
      languages: localizedAlternates(toolRoutePath(slug)),
    },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool || isConvertSlug(slug)) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <ToolDetailPageContent tool={tool} locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

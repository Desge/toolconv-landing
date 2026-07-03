import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import ToolDetailPageContent from "@/components/pages/ToolDetailPageContent";
import { ALL_TOOLS, getToolBySlug, isConvertSlug, toolRoutePath } from "@/data/tools-registry";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

// 排除转换类工具（X-to-Y）——它们已迁至 /convert/，避免双路径自我蚕食（审计 §2）
export async function generateStaticParams() {
  return ALL_TOOLS.filter((t) => !isConvertSlug(t.slug)).map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool) return {};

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

  if (!tool) notFound();

  // 转换类工具：301 永久重定向到 /convert/
  if (isConvertSlug(slug)) {
    permanentRedirect(`/convert/${slug}/`);
  }

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <ToolDetailPageContent tool={tool} locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

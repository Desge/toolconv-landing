import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import GuidePageContent from "@/components/pages/GuidePageContent";
import { GUIDES, getGuide } from "@/data/guides";
import { DEFAULT_LOCALE, SITE_URL, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

// 生成全部 15 篇 T2.3 指南静态页；其余 /guides/... 路径由 Cloudflare Worker 返回 410。
export const dynamicParams = false;

export async function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  const guidePath = `/guides/${guide.slug}/`;
  return {
    title: `${guide.title} | toolconv`,
    description: guide.description,
    authors: [{ name: guide.author }],
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, guidePath),
      languages: localizedAlternates(guidePath),
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      type: "article",
      url: `${SITE_URL}${guidePath}`,
      publishedTime: guide.published,
      modifiedTime: guide.updated,
      authors: [guide.author],
    },
  };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <GuidePageContent guide={guide} />
    </SiteFrame>
  );
}

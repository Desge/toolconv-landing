import type { Metadata } from "next";
import AllToolsPageContent from "@/components/pages/AllToolsPageContent";
import {
  DEFAULT_LOCALE,
  PREFIXED_LOCALES,
  absoluteLocalizedUrl,
  isValidLocale,
  localizedAlternates,
  type Locale,
} from "@/lib/locale";

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";

  return {
    title: isZh ? "全部在线工具 | toolconv" : "All Online Tools | toolconv",
    description: isZh
      ? "浏览 toolconv 全部免费在线工具：图片、PDF、音频、视频、数据、二维码、计算器和单位换算。"
      : "Browse all free toolconv online tools for images, PDF, audio, video, data, QR codes, calculators, and unit conversion.",
    alternates: {
      canonical: absoluteLocalizedUrl(locale, "/tools/"),
      languages: localizedAlternates("/tools/"),
    },
  };
}

export default async function ToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return <AllToolsPageContent locale={locale} />;
}

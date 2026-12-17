import type { Metadata } from "next";
import HomePageContent from "@/components/pages/HomePageContent";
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
    title: isZh ? "toolconv - 免费在线工具和计算器" : "toolconv - Free Online Tools & Calculators",
    description: isZh
      ? "合并 PDF、压缩照片、将 CSV 转成 JSON，或核对计算和单位换算结果。文件工具在浏览器内处理文件。"
      : "Merge PDFs, compress photos, convert CSV to JSON, and check calculations or measurements. File tools process your files locally in the browser.",
    alternates: {
      canonical: absoluteLocalizedUrl(locale),
      languages: localizedAlternates(),
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return <HomePageContent locale={locale} />;
}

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
      ? "免费在线工具目录：图片、PDF、音频、视频、数据格式化、二维码、单位换算和计算器。"
      : "Free online tools directory for images, PDF, audio, video, data formatting, QR, unit conversion, and calculators.",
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

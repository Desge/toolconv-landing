import type { Metadata } from "next";
import HtmlLangSync from "@/components/layout/HtmlLangSync";
import LocalizedSiteFrame from "@/components/layout/LocalizedSiteFrame";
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
      ? "免费在线工具：单位换算、图片工具、PDF 工具、音频工具、计算器、数据工具、二维码、视频工具、网页工具和澳洲税务计算器。"
      : "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
    alternates: {
      canonical: absoluteLocalizedUrl(locale),
      languages: localizedAlternates(),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return (
    <LocalizedSiteFrame locale={locale}>
      <HtmlLangSync locale={locale} />
      {children}
    </LocalizedSiteFrame>
  );
}

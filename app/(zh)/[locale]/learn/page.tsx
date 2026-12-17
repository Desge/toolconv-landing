import type { Metadata } from "next";
import GlossaryIndexContent from "@/components/pages/GlossaryIndexContent";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, type Locale } from "@/lib/locale";

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "术语百科 — 什么是 X | toolconv" : "Glossary — What is X | toolconv",
    description: isZh
      ? "文件格式与技术术语详解：什么是 HEIC、WebP、JSON、OCR、BMI 等，含定义、解释与相关工具。"
      : "Plain-language definitions of file formats and technical terms: what is HEIC, WebP, JSON, OCR, BMI, and more — with related tools.",
    alternates: {
      canonical: absoluteLocalizedUrl(locale, "/learn/"),
      languages: localizedAlternates("/learn/"),
    },
  };
}

export default async function LearnIndexPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  return <GlossaryIndexContent locale={locale} />;
}

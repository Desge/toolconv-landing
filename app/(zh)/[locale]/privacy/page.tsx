import type { Metadata } from "next";
import StaticPageContent, { getStaticPageDescription, getStaticPageTitle } from "@/components/pages/StaticPageContent";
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

  return {
    title: `${getStaticPageTitle("privacy", locale)} | toolconv`,
    description: getStaticPageDescription("privacy", locale),
    alternates: {
      canonical: absoluteLocalizedUrl(locale, "/privacy/"),
      languages: localizedAlternates("/privacy/"),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;

  return <StaticPageContent page="privacy" locale={locale} />;
}

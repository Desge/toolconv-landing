import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import StaticPageContent, { getStaticPageDescription, getStaticPageTitle } from "@/components/pages/StaticPageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: `${getStaticPageTitle("terms", DEFAULT_LOCALE)} | toolconv`,
  description: getStaticPageDescription("terms", DEFAULT_LOCALE),
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/terms/"),
    languages: localizedAlternates("/terms/"),
  },
};

export default async function Page() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <StaticPageContent page="terms" locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

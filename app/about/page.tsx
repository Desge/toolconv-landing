import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import StaticPageContent, { getStaticPageDescription, getStaticPageTitle } from "@/components/pages/StaticPageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: `${getStaticPageTitle("about", DEFAULT_LOCALE)} | toolconv`,
  description: getStaticPageDescription("about", DEFAULT_LOCALE),
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/about/"),
    languages: localizedAlternates("/about/"),
  },
};

export default async function Page() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <StaticPageContent page="about" locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

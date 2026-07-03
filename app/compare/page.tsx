import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import CompareIndexContent from "@/components/pages/CompareIndexContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Format Comparisons — X vs Y | toolconv",
  description: "Side-by-side format comparisons: PNG vs JPG, PDF vs Word, JSON vs YAML, with comparison tables and when-to-use guidance.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/compare/"),
    languages: localizedAlternates("/compare/"),
  },
};

export default async function CompareIndexPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <CompareIndexContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

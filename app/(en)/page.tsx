import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import HomePageContent from "@/components/pages/HomePageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "toolconv - Free Online Tools & Calculators",
  description: "Merge PDFs, compress photos, convert CSV to JSON, and check calculations or measurements. File tools process your files locally in the browser.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE),
    languages: localizedAlternates(),
  },
};

export default async function Page() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <HomePageContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

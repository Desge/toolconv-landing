import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import AllToolsPageContent from "@/components/pages/AllToolsPageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "All Online Tools | toolconv",
  description: "Browse all free toolconv online tools for images, PDF, audio, video, data, QR codes, calculators, and unit conversion.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/tools/"),
    languages: localizedAlternates("/tools/"),
  },
};

export default async function ToolsPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <AllToolsPageContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

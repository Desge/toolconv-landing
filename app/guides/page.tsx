import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import GuidesIndexContent from "@/components/pages/GuidesIndexContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Guides: Practical PDF, Image, Media, and Developer Walkthroughs | toolconv",
  description:
    "Browse all 15 toolconv guides: PDF compression and organization, OCR and PDF-to-Word fixes, image formats and EXIF privacy, favicons and Core Web Vitals, GIF sizing, JSON, CSV, and JWT debugging.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/guides/"),
    languages: localizedAlternates("/guides/"),
  },
};

export default function GuidesIndexPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <GuidesIndexContent />
    </SiteFrame>
  );
}

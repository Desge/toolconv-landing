import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import GlossaryIndexContent from "@/components/pages/GlossaryIndexContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Glossary — What is X | toolconv",
  description: "Plain-language definitions of file formats and technical terms: what is HEIC, WebP, JSON, OCR, BMI, and more — with related tools.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/learn/"),
    languages: localizedAlternates("/learn/"),
  },
};

export default async function LearnIndexPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <GlossaryIndexContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

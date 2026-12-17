import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import AUHubPageContent from "@/components/pages/AUHubPageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Australian EOFY Tax Calculators 2026 | toolconv",
  description: "Free Australian EOFY tax calculators: savings estimator, WFH deduction, tax return checklist.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/au/"),
    languages: localizedAlternates("/au/"),
  },
};

export default async function AUPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <AUHubPageContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import USHubPageContent from "@/components/pages/USHubPageContent";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates } from "@/lib/locale";

export const metadata: Metadata = {
  title: "US Personal Finance Calculators | toolconv",
  description: "Free US personal finance calculators: Roth IRA, 401(k), HSA growth, debt avalanche, mortgage payoff, savings goals, and FIRE number.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/us/"),
    languages: localizedAlternates("/us/"),
  },
};

export default async function USPage() {
  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <USHubPageContent locale={DEFAULT_LOCALE} />
    </SiteFrame>
  );
}

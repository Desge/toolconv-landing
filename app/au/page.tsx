import Link from "next/link";
import type { Metadata } from "next";
import LocalizedSiteFrame from "@/components/layout/LocalizedSiteFrame";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

export const metadata: Metadata = {
  title: "Australian EOFY Tax Calculators 2026 | toolconv",
  description: "Free Australian EOFY tax calculators: savings estimator, WFH deduction, tax return checklist.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/au/"),
    languages: localizedAlternates("/au/"),
  },
};

export default async function AUPage() {
  const locale = DEFAULT_LOCALE;

  return (
    <LocalizedSiteFrame locale={locale}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href={localizedPath(locale)} className="hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-700">AU Tax</span>
        </nav>
        <h1 className="text-3xl font-black tracking-tight text-slate-950">Australian EOFY Tax Tools 2026</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          EOFY work purchase tax savings estimator, work-from-home deduction calculator, and tax return checklist for 2025-26.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {[
            {
              href: "/au/eofy-tax-savings-calculator/",
              title: "EOFY Tax Savings Calculator",
              desc: "Estimate real tax savings on EOFY sale purchases.",
            },
            {
              href: "/au/work-from-home-deduction-calculator/",
              title: "WFH Deduction Calculator",
              desc: "Calculate work-from-home fixed-rate deductions.",
            },
            {
              href: "/au/tax-return-checklist-2026/",
              title: "Tax Return Checklist 2026",
              desc: "Make sure you do not miss important documents and deductions.",
            },
            {
              href: "/au/eofy-work-purchase-guide/",
              title: "EOFY Work Purchase Guide",
              desc: "Learn which work-related purchases may be deductible.",
            },
          ].map((item) => (
            <Link key={item.href} href={localizedPath(locale, item.href)} className="rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50">
              <h2 className="font-black text-slate-950">{item.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.desc}</p>
            </Link>
          ))}
        </div>
        <p className="mt-6 text-xs text-slate-500">Educational estimates only. Not tax advice.</p>
      </div>
    </LocalizedSiteFrame>
  );
}

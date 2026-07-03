import Link from "next/link";
import type { Metadata } from "next";
import SiteFrame from "@/components/layout/SiteFrame";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

export const metadata: Metadata = {
  title: "US Personal Finance Calculators | toolconv",
  description: "Free US personal finance calculators: Roth IRA, 401(k), HSA growth, debt avalanche, mortgage payoff, savings goals, and FIRE number.",
  alternates: {
    canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, "/us/"),
    languages: localizedAlternates("/us/"),
  },
};

const US_TOOLS: { slug: string; emoji: string; title: string; desc: string }[] = [
  { slug: "roth-ira-compound-growth", emoji: "📈", title: "Roth IRA Growth Calculator", desc: "Project Roth IRA compound growth." },
  { slug: "401k-retirement-estimator", emoji: "👴", title: "401(k) Retirement Estimator", desc: "Estimate 401(k) balance with employer match." },
  { slug: "hsa-compound-growth", emoji: "🏥", title: "HSA Growth Calculator", desc: "Project HSA investment growth." },
  { slug: "emergency-fund-calculator", emoji: "🚨", title: "Emergency Fund Calculator", desc: "Calculate your emergency fund target." },
  { slug: "debt-avalanche-calculator", emoji: "❄️", title: "Debt Avalanche Calculator", desc: "Pay off highest-interest debts first." },
  { slug: "mortgage-payoff-calculator", emoji: "🏠", title: "Mortgage Payoff Calculator", desc: "Interest saved by paying extra principal." },
  { slug: "savings-goal-calculator", emoji: "🎯", title: "Savings Goal Calculator", desc: "Find monthly savings to hit your goal." },
  { slug: "net-worth-tracker", emoji: "📊", title: "Net Worth Tracker", desc: "Assets minus liabilities calculator." },
  { slug: "financial-independence-calculator", emoji: "🔥", title: "FIRE Number Calculator", desc: "Annual expenses × 25 (4% rule)." },
  { slug: "us-financial-calculators-guide", emoji: "📘", title: "Calculators Guide", desc: "Overview of US finance calculators." },
];

export default async function USPage() {
  const locale = DEFAULT_LOCALE;
  return (
    <SiteFrame locale={locale}>
      <div className="mx-auto max-w-5xl px-4 py-8">
        <nav className="mb-6 text-sm text-slate-500">
          <Link href={localizedPath(locale)} className="hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-700">US Finance</span>
        </nav>
        <h1 className="text-3xl font-black tracking-tight text-slate-950">🇺🇸 US Personal Finance Calculators</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          Free US personal finance calculators for retirement planning (Roth IRA, 401(k), HSA), debt payoff (avalanche, mortgage), savings goals, net worth, and FIRE. Based on standard finance formulas, not year-specific tax figures.
        </p>
        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          {US_TOOLS.map((item) => (
            <Link key={item.slug} href={localizedPath(locale, `/us/${item.slug}/`)} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50">
              <p className="text-2xl">{item.emoji}</p>
              <h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{item.title}</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">{item.desc}</p>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-xs text-slate-500">⚠️ Educational estimates only. Not financial or tax advice.</p>
      </div>
    </SiteFrame>
  );
}

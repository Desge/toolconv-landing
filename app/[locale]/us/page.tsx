import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, localizedPath } from "@/lib/locale";

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "美国个人金融计算器 | toolconv" : "US Personal Finance Calculators | toolconv",
    description: isZh ? "免费美国金融计算器：Roth IRA、401(k)、HSA 增长、债务雪崩、提前还贷、储蓄目标、FIRE 数字。" : "Free US personal finance calculators: Roth IRA, 401(k), HSA growth, debt avalanche, mortgage payoff, savings goals, and FIRE number.",
    alternates: { canonical: absoluteLocalizedUrl(locale, "/us/"), languages: localizedAlternates("/us/") },
  };
}

const US_TOOLS: { slug: string; emoji: string; zh: { title: string; desc: string }; en: { title: string; desc: string } }[] = [
  { slug: "roth-ira-compound-growth", emoji: "📈", zh: { title: "Roth IRA 复利计算器", desc: "投影 Roth IRA 复利增长" }, en: { title: "Roth IRA Growth Calculator", desc: "Project Roth IRA compound growth" } },
  { slug: "401k-retirement-estimator", emoji: "👴", zh: { title: "401(k) 退休估算器", desc: "含雇主匹配的退休余额估算" }, en: { title: "401(k) Retirement Estimator", desc: "Estimate 401(k) balance with employer match" } },
  { slug: "hsa-compound-growth", emoji: "🏥", zh: { title: "HSA 投资增长", desc: "HSA 投资复利增长投影" }, en: { title: "HSA Growth Calculator", desc: "Project HSA investment growth" } },
  { slug: "emergency-fund-calculator", emoji: "🚨", zh: { title: "应急基金计算器", desc: "计算应急基金目标" }, en: { title: "Emergency Fund Calculator", desc: "Calculate your emergency fund target" } },
  { slug: "debt-avalanche-calculator", emoji: "❄️", zh: { title: "债务雪崩法", desc: "按利率从高到低还款" }, en: { title: "Debt Avalanche Calculator", desc: "Pay off highest-interest debts first" } },
  { slug: "mortgage-payoff-calculator", emoji: "🏠", zh: { title: "提前还贷计算器", desc: "额外还本金节省的利息" }, en: { title: "Mortgage Payoff Calculator", desc: "Interest saved by paying extra principal" } },
  { slug: "savings-goal-calculator", emoji: "🎯", zh: { title: "储蓄目标计算器", desc: "反推每月需存多少" }, en: { title: "Savings Goal Calculator", desc: "Find monthly savings to hit your goal" } },
  { slug: "net-worth-tracker", emoji: "📊", zh: { title: "净资产追踪", desc: "资产减负债计算器" }, en: { title: "Net Worth Tracker", desc: "Assets minus liabilities calculator" } },
  { slug: "financial-independence-calculator", emoji: "🔥", zh: { title: "FIRE 数字计算器", desc: "年支出 × 25（4% 规则）" }, en: { title: "FIRE Number Calculator", desc: "Annual expenses × 25 (4% rule)" } },
  { slug: "us-financial-calculators-guide", emoji: "📘", zh: { title: "金融计算器总览", desc: "美国金融计算器导购" }, en: { title: "Calculators Guide", desc: "Overview of US finance calculators" } },
];

export default async function USPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
      <nav className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "美国金融" : "US Finance"}</span>
      </nav>
      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">🇺🇸 {isZh ? "美国个人金融计算器" : "US Personal Finance Calculators"}</h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
        {isZh
          ? "免费美国金融计算器：退休规划（Roth IRA、401(k)、HSA）、债务偿还（雪崩法、提前还贷）、储蓄目标、净资产追踪和 FIRE 数字。基于标准金融公式，不依赖逐年税法。"
          : "Free US personal finance calculators for retirement planning (Roth IRA, 401(k), HSA), debt payoff (avalanche, mortgage), savings goals, net worth, and FIRE. Based on standard finance formulas, not year-specific tax figures."}
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        {US_TOOLS.map((item) => (
          <Link key={item.slug} href={localizedPath(locale, `/us/${item.slug}/`)} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50">
            <p className="text-2xl">{item.emoji}</p>
            <h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{isZh ? item.zh.title : item.en.title}</h2>
            <p className="mt-1 text-sm leading-6 text-slate-600">{isZh ? item.zh.desc : item.en.desc}</p>
          </Link>
        ))}
      </div>
      <p className="mt-8 text-xs text-slate-500">⚠️ {isZh ? "仅供参考，不构成财务或税务建议。" : "Educational estimates only. Not financial or tax advice."}</p>
    </div>
  );
}

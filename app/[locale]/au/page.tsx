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
    title: isZh ? "澳洲 EOFY 税务计算器 2026 | toolconv" : "Australian EOFY Tax Calculators 2026 | toolconv",
    description: isZh ? "免费澳洲 EOFY 税务计算器：省税估算、居家办公抵扣、报税清单。" : "Free Australian EOFY tax calculators: savings estimator, WFH deduction, tax return checklist.",
    alternates: { canonical: absoluteLocalizedUrl(locale, "/au/"), languages: localizedAlternates("/au/") },
  };
}

export default async function AUPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      <nav className="mb-6 text-sm text-slate-500"><Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link><span className="mx-2">/</span><span className="font-medium text-slate-700">{isZh ? "澳洲税务" : "AU Tax"}</span></nav>
      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">🇦🇺 {isZh ? "澳洲 EOFY 税务工具 2026" : "Australian EOFY Tax Tools 2026"}</h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{isZh ? "2025-26 财年 EOFY 购买省税估算和居家办公抵扣计算器" : "EOFY work purchase tax savings estimator and WFH deduction calculator for 2025-26"}</p>
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link href={localizedPath(locale, "/au/eofy-tax-savings-calculator/")} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50"><p className="text-2xl">💰</p><h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{isZh ? "EOFY 省税计算器" : "EOFY Tax Savings Calculator"}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{isZh ? "估算 EOFY 促销购买的实际节税额" : "Estimate real tax savings on EOFY sale purchases"}</p></Link>
        <Link href={localizedPath(locale, "/au/work-from-home-deduction-calculator/")} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50"><p className="text-2xl">🏠</p><h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{isZh ? "居家办公抵扣计算器" : "WFH Deduction Calculator"}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{isZh ? "计算居家办公固定费率抵扣额" : "Calculate WFH fixed-rate deduction"}</p></Link>
        <Link href={localizedPath(locale, "/au/tax-return-checklist-2026/")} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50"><p className="text-2xl">📋</p><h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{isZh ? "2026 报税清单" : "Tax Return Checklist 2026"}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{isZh ? "交互式报税清单，含关键日期与抵扣项" : "Interactive checklist with key dates and deductions"}</p></Link>
        <Link href={localizedPath(locale, "/au/eofy-work-purchase-guide/")} className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/50"><p className="text-2xl">🛒</p><h2 className="mt-2 font-black text-slate-950 group-hover:text-teal-700">{isZh ? "EOFY 购买指南" : "EOFY Work Purchase Guide"}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{isZh ? "工作相关购买抵扣规则实用指南" : "Practical guide to claiming work-related purchases"}</p></Link>
      </div>
      <p className="mt-8 text-xs text-slate-500">⚠️ {isZh ? "仅供参考，不构成税务建议。" : "Educational estimates only. Not tax advice."}</p>
    </div>
  );
}

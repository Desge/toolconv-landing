import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "澳洲 EOFY 税务计算器 2026 | toolconv" : "Australian EOFY Tax Calculators 2026 | toolconv",
    description: isZh ? "免费澳洲 EOFY 税务计算器：省税估算、居家办公抵扣、报税清单。" : "Free Australian EOFY tax calculators: savings estimator, WFH deduction, tax return checklist.",
    alternates: { canonical: `https://toolconv.com/${locale}/au/`, languages: Object.fromEntries([...LOCALES.map((l) => [l, `https://toolconv.com/${l}/au/`]), ["x-default", "https://toolconv.com/en/au/"]]) },
  };
}

export default async function AUPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-gray-500"><Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link><span className="mx-2">›</span><span className="text-gray-300">🇦🇺 {isZh ? "澳洲税务" : "AU Tax"}</span></nav>
      <h1 className="mb-2 text-3xl font-extrabold text-gray-100">🇦🇺 {isZh ? "澳洲 EOFY 税务工具 2026" : "Australian EOFY Tax Tools 2026"}</h1>
      <p className="mb-8 text-gray-400">{isZh ? "2025-26 财年 EOFY 购买省税估算和居家办公抵扣计算器" : "EOFY work purchase tax savings estimator and WFH deduction calculator for 2025-26"}</p>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Link href={`/${locale}/au/eofy-tax-savings-calculator/`} className="group rounded-lg border border-gray-800 bg-gray-900 p-6 hover:border-teal-500/50"><p className="text-2xl">💰</p><h2 className="mt-2 text-lg font-bold text-gray-100 group-hover:text-teal-400">{isZh ? "EOFY 省税计算器" : "EOFY Tax Savings Calculator"}</h2><p className="mt-1 text-sm text-gray-400">{isZh ? "估算 EOFY 促销购买的实际节税额" : "Estimate real tax savings on EOFY sale purchases"}</p></Link>
        <Link href={`/${locale}/au/work-from-home-deduction-calculator/`} className="group rounded-lg border border-gray-800 bg-gray-900 p-6 hover:border-teal-500/50"><p className="text-2xl">🏠</p><h2 className="mt-2 text-lg font-bold text-gray-100 group-hover:text-teal-400">{isZh ? "居家办公抵扣计算器" : "WFH Deduction Calculator"}</h2><p className="mt-1 text-sm text-gray-400">{isZh ? "计算居家办公固定费率抵扣额" : "Calculate WFH fixed-rate deduction"}</p></Link>
        <Link href={`/${locale}/au/tax-return-checklist-2026/`} className="group rounded-lg border border-gray-800 bg-gray-900 p-6 hover:border-teal-500/50"><p className="text-2xl">📋</p><h2 className="mt-2 text-lg font-bold text-gray-100 group-hover:text-teal-400">{isZh ? "2026 报税清单" : "Tax Return Checklist 2026"}</h2></Link>
        <Link href={`/${locale}/au/eofy-work-purchase-guide/`} className="group rounded-lg border border-gray-800 bg-gray-900 p-6 hover:border-teal-500/50"><p className="text-2xl">🛒</p><h2 className="mt-2 text-lg font-bold text-gray-100 group-hover:text-teal-400">{isZh ? "EOFY 购买指南" : "EOFY Work Purchase Guide"}</h2></Link>
      </div>
      <p className="mt-8 text-xs text-gray-500">⚠️ {isZh ? "仅供参考，不构成税务建议。" : "Educational estimates only. Not tax advice."}</p>
    </div>
  );
}

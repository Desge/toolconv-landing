import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";
import { ALL_TOOLS, getToolsByCategory, getToolUrl } from "@/data/tools-registry";
import { CATEGORIES } from "@/data/categories";
import { isFeaturedTool } from "@/data/featured-tools";
import ToolSearch from "@/components/tools/ToolSearch";
import ToolCard from "@/components/tools/ToolCard";
import { JsonLd, websiteSchema, organizationSchema } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "toolconv — 免费在线工具和计算器" : "toolconv — Free Online Tools & Calculators",
    description: isZh
      ? "免费在线工具：单位换算、图片工具、PDF 工具、音频工具、计算器、数据工具、二维码、视频工具、网页工具和澳洲税务计算器。"
      : "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
    alternates: {
      canonical: `https://toolconv.com/${locale}/`,
      languages: Object.fromEntries([
        ...LOCALES.map((l) => [l, `https://toolconv.com/${l}/`]),
        ["x-default", "https://toolconv.com/en/"],
      ]),
    },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";

  const featuredTools = ALL_TOOLS.filter((t) => isFeaturedTool(t.slug)).slice(0, 12);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <JsonLd data={websiteSchema(locale)} />
      <JsonLd data={organizationSchema()} />
      {/* Hero */}
      <section className="mb-12 text-center">
        <h1 className="mb-4 text-4xl font-extrabold tracking-tight text-gray-100 md:text-5xl">
          {isZh ? "免费在线工具和计算器" : "Free Online Tools & Calculators"}
        </h1>
        <p className="mx-auto mb-6 max-w-2xl text-lg text-gray-400">
          {isZh
            ? "单位换算、图片工具、PDF、音频、计算器、数据、二维码、视频、网页工具以及澳洲报税计算器。全部浏览器端运行，数据不离开你的设备。"
            : "Unit converter, image tools, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators. 100% browser-side — your data never leaves your device."}
        </p>
        <div className="mx-auto max-w-xl">
          <ToolSearch tools={ALL_TOOLS} locale={locale} />
        </div>
        <div className="mt-4 flex justify-center gap-3">
          <Link href={`/${locale}/tools/`} className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500">
            {isZh ? "浏览全部工具" : "All Tools"}
          </Link>
          <Link href={`/${locale}/au/`} className="rounded-lg border border-teal-500 px-5 py-2.5 text-sm font-medium text-teal-400 hover:bg-teal-500/10">
            🇦🇺 {isZh ? "澳洲税务计算器" : "AU Tax Calculators"}
          </Link>
        </div>
      </section>

      {/* Category Grid */}
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-100">
          {isZh ? "按分类浏览" : "Browse by Category"}
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const count = getToolsByCategory(cat.key).length;
            return (
              <Link
                key={cat.key}
                href={`/${locale}/categories/${cat.key}/`}
                className="group rounded-lg border border-gray-800 bg-gray-900 p-5 transition-all hover:border-teal-500/50 hover:shadow-lg"
              >
                <div className="mb-2 text-3xl">{cat.icon}</div>
                <h3 className="mb-1 font-semibold text-gray-100 group-hover:text-teal-400">{cat.name[locale]}</h3>
                <p className="text-sm text-gray-400">{count} {isZh ? "个工具" : "tools"}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Tools */}
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-100">
          {isZh ? "热门工具" : "Popular Tools"}
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} locale={locale} />
          ))}
        </div>
      </section>

      {/* AU EOFY Tax Section */}
      <section className="mb-12 rounded-xl border border-teal-500/20 bg-gradient-to-br from-teal-950/30 to-gray-900 p-6">
        <h2 className="mb-2 text-2xl font-bold text-gray-100">
          🇦🇺 {isZh ? "澳洲 EOFY 税务工具" : "Australian EOFY Tax Tools"}
        </h2>
        <p className="mb-4 text-sm text-gray-400">
          {isZh ? "2025-26 财年 EOFY 购买省税估算和居家办公抵扣计算器" : "EOFY work purchase tax savings estimator and WFH deduction calculator for 2025-26"}
        </p>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link href={`/${locale}/au/eofy-tax-savings-calculator/`} className="rounded-lg border border-gray-700 bg-gray-800 p-4 hover:border-teal-500/50">
            <p className="font-semibold text-gray-100">💰 {isZh ? "EOFY 省税计算器" : "EOFY Tax Savings Calculator"}</p>
            <p className="mt-1 text-xs text-gray-400">{isZh ? "估算 EOFY 促销购买的实际节税额" : "Estimate real tax savings on EOFY sale purchases"}</p>
          </Link>
          <Link href={`/${locale}/au/work-from-home-deduction-calculator/`} className="rounded-lg border border-gray-700 bg-gray-800 p-4 hover:border-teal-500/50">
            <p className="font-semibold text-gray-100">🏠 {isZh ? "居家办公抵扣计算器" : "WFH Deduction Calculator"}</p>
            <p className="mt-1 text-xs text-gray-400">{isZh ? "计算居家办公固定费率抵扣额" : "Calculate WFH fixed-rate deduction"}</p>
          </Link>
          <Link href={`/${locale}/au/tax-return-checklist-2026/`} className="rounded-lg border border-gray-700 bg-gray-800 p-4 hover:border-teal-500/50">
            <p className="font-semibold text-gray-100">📋 {isZh ? "2026 报税清单" : "Tax Return Checklist 2026"}</p>
            <p className="mt-1 text-xs text-gray-400">{isZh ? "确保不遗漏任何可抵扣项目" : "Make sure you don't miss any deductions"}</p>
          </Link>
        </div>
        <p className="mt-3 text-xs text-gray-500">
          ⚠️ {isZh ? "仅供参考，不构成税务建议。请以 ATO 官方指引为准。" : "Educational estimates only. Not tax advice. Always check ATO guidance."}
        </p>
      </section>

      {/* Why toolconv */}
      <section className="mb-12">
        <h2 className="mb-6 text-2xl font-bold text-gray-100">
          {isZh ? "为什么选择 toolconv？" : "Why toolconv?"}
        </h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {[
            { icon: "🔒", en: "Privacy First", zh: "隐私优先", desc_en: "All processing in your browser", desc_zh: "所有处理在浏览器中完成" },
            { icon: "⚡", en: "No Sign-up", zh: "无需注册", desc_en: "Use instantly, no account needed", desc_zh: "即开即用，无需账号" },
            { icon: "🎁", en: "100% Free", zh: "永久免费", desc_en: "No hidden costs or limits", desc_zh: "无隐藏费用或限制" },
            { icon: "🌍", en: "Bilingual", zh: "中英双语", desc_en: "English & Chinese supported", desc_zh: "支持英文和中文" },
          ].map((item) => (
            <div key={item.icon} className="rounded-lg border border-gray-800 bg-gray-900 p-4 text-center">
              <div className="mb-2 text-3xl">{item.icon}</div>
              <p className="font-semibold text-gray-100">{isZh ? item.zh : item.en}</p>
              <p className="mt-1 text-xs text-gray-400">{isZh ? item.desc_zh : item.desc_en}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

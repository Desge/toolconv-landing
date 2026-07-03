import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import { ALL_TOOLS, getToolsByCategory, toolRoutePath } from "@/data/tools-registry";
import { CATEGORIES } from "@/data/categories";
import { isFeaturedTool } from "@/data/featured-tools";
import ToolSearch from "@/components/tools/ToolSearch";
import ToolCard from "@/components/tools/ToolCard";
import { JsonLd, organizationSchema, websiteSchema } from "@/components/seo/JsonLd";

const quickToolSlugs = [
  "image-compress",
  "merge-pdf",
  "percentage-calculator",
  "json-formatter-validator",
  "url-qr-code-generator",
  "length-converter",
  "audio-convert",
  "video-compress",
];

export default function HomePageContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const featuredTools = ALL_TOOLS.filter((tool) => isFeaturedTool(tool.slug)).slice(0, 16);
  const quickTools = quickToolSlugs
    .map((slug) => ALL_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={websiteSchema(locale)} />
      <JsonLd data={organizationSchema()} />

      <section className="border-b border-slate-200 pb-6">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
              {isZh ? "免费在线工具目录" : "Free online tools directory"}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              {isZh ? "快速找到并使用常见在线工具" : "Find and use common online tools fast"}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              {isZh
                ? "图片、PDF、音频、视频、数据格式化、二维码、单位换算和计算器，按分类集中到 toolconv 主站。"
                : "Image, PDF, audio, video, data formatting, QR, unit conversion, and calculators are organized inside the main toolconv site."}
            </p>
          </div>
          <div className="lg:pb-1">
            <ToolSearch tools={ALL_TOOLS} locale={locale} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {quickTools.map((tool) => (
            <Link
              key={tool!.slug}
              href={localizedPath(locale, toolRoutePath(tool!.slug))}
              className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              {tool!.title[locale]}
            </Link>
          ))}
          <Link
            href={localizedPath(locale, "/tools/")}
            className="rounded border border-teal-700 bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            {isZh ? "全部工具" : "All tools"}
          </Link>
        </div>
      </section>

      <section className="py-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950">
              {isZh ? "工具分类" : "Tool categories"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isZh ? "按任务类型浏览，直接进入对应工具。" : "Browse by task type and jump straight into the right tool."}
            </p>
          </div>
          <Link href={localizedPath(locale, "/tools/")} className="hidden text-sm font-bold text-teal-700 hover:text-teal-800 md:block">
            {isZh ? "查看全部" : "View all"}
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const tools = getToolsByCategory(cat.key);
            const sampleTools = tools.slice(0, 4);

            return (
              <div key={cat.key} className="rounded border border-slate-200 bg-white p-4">
                <Link href={localizedPath(locale, `/categories/${cat.key}/`)} className="group flex items-start gap-3">
                  <span className="flex h-11 w-12 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-black uppercase text-slate-600 group-hover:bg-teal-50 group-hover:text-teal-700">
                    {cat.key.slice(0, 2)}
                  </span>
                  <span>
                    <span className="block font-black text-slate-950 group-hover:text-teal-700">{cat.name[locale]}</span>
                    <span className="mt-1 block text-sm text-slate-600">
                      {tools.length} {isZh ? "个工具" : "tools"}
                    </span>
                  </span>
                </Link>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {sampleTools.map((tool) => (
                    <Link
                      key={tool.slug}
                      href={localizedPath(locale, toolRoutePath(tool.slug))}
                      className="truncate rounded bg-slate-50 px-2.5 py-2 text-sm font-medium text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      {tool.title[locale]}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="border-t border-slate-200 py-8">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black tracking-tight text-slate-950">
              {isZh ? "常用工具" : "Popular tools"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {isZh ? "高频入口优先展示，减少查找路径。" : "Frequently used entries are kept near the top."}
            </p>
          </div>
          <Link href={localizedPath(locale, "/tools/")} className="hidden text-sm font-bold text-teal-700 hover:text-teal-800 md:block">
            {isZh ? "全部工具" : "All tools"}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} locale={locale} />
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 py-8">
        <div className="grid gap-4 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-xl font-black text-slate-950">
              {isZh ? "专项入口" : "Specialized entries"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {isZh ? "区域性或季节性工具放在下方，不抢占核心分类入口。" : "Regional and seasonal tools stay lower on the page so the core tool directory remains dominant."}
            </p>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {[
              {
                href: "/au/eofy-tax-savings-calculator/",
                title: isZh ? "EOFY 省税计算器" : "EOFY Tax Savings Calculator",
                desc: isZh ? "估算 EOFY 工作购买节税额" : "Estimate tax savings on work purchases",
              },
              {
                href: "/au/work-from-home-deduction-calculator/",
                title: isZh ? "居家办公抵扣" : "WFH Deduction Calculator",
                desc: isZh ? "按固定费率估算抵扣额" : "Estimate fixed-rate WFH deductions",
              },
              {
                href: "/au/tax-return-checklist-2026/",
                title: isZh ? "2026 报税清单" : "Tax Return Checklist 2026",
                desc: isZh ? "整理报税前需要准备的材料" : "Prepare documents before tax time",
              },
            ].map((item) => (
              <Link key={item.href} href={localizedPath(locale, item.href)} className="rounded border border-slate-200 bg-white p-4 hover:border-teal-300 hover:bg-teal-50/50">
                <p className="font-bold text-slate-950">{item.title}</p>
                <p className="mt-1 text-sm leading-5 text-slate-600">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

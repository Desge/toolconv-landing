import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import { ALL_TOOLS, getToolsByCategory, toolRoutePath } from "@/data/tools-registry";
import { getToolSearchItems } from "@/lib/tool-search-index";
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

const taskExamples = [
  {
    slug: "image-compress",
    title: { en: "Fit a photo into an upload limit", zh: "把照片压到表单要求的大小" },
    detail: {
      en: "If a form accepts JPGs up to 500 KB, try a width of 1,200 pixels and 80% quality. Check the output size and make sure small details are still readable.",
      zh: "如果表单要求 JPG 小于 500 KB，可以先试用 1,200 像素宽和 80% 画质。查看导出文件大小，再确认细节仍然清晰。",
    },
  },
  {
    slug: "merge-pdf",
    title: { en: "Put a cover sheet and attachments in order", zh: "把封面和附件按顺序合成一个 PDF" },
    detail: {
      en: "Add the cover sheet and supporting PDFs, move the cover to the top, then merge. Open the downloaded file to check where each attachment starts.",
      zh: "添加封面和各份 PDF 附件，把封面移到列表顶部再合并。打开下载的文件，检查每份附件从哪一页开始。",
    },
  },
  {
    slug: "csv-to-json",
    title: { en: "Turn a spreadsheet export into JSON", zh: "把表格导出的 CSV 转成 JSON" },
    detail: {
      en: "Paste the CSV and use the first row as field names. To keep IDs like 007 and 123 consistently as text, turn off Infer numbers and booleans.",
      zh: "粘贴 CSV，把第一行用作字段名。要把 007 和 123 这类编号统一保留为文本，请关闭「推断数字/布尔类型」。",
    },
  },
];

export default function HomePageContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const searchItems = getToolSearchItems(locale);
  const featuredTools = ALL_TOOLS.filter((tool) => isFeaturedTool(tool.slug)).slice(0, 16);
  const quickTools = quickToolSlugs
    .map((slug) => ALL_TOOLS.find((tool) => tool.slug === slug))
    .filter(Boolean)
    .slice(0, 8);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={websiteSchema(locale)} />
      <JsonLd data={organizationSchema(locale)} />

      <section className="border-b border-slate-200 pb-6">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              {isZh ? "日常文件、数据和计算工具" : "Tools for everyday files, data, and calculations"}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              {isZh
                ? "合并 PDF、压缩照片、转换表格数据，或用计算器和单位换算工具核对数值。文件工具在浏览器内读取和处理文件，无需上传。"
                : "Combine PDFs, shrink a photo, convert a spreadsheet export, or check a calculation or measurement. File tools read and process files in your browser without uploading them."}
            </p>
          </div>
          <div className="lg:pb-1">
            <ToolSearch tools={searchItems} locale={locale} />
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

      <section className="border-b border-slate-200 py-6">
        <h2 className="text-xl font-black tracking-tight text-slate-950">{isZh ? "按任务选工具" : "Choose a tool for your task"}</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {taskExamples.map(({ slug, title, detail }) => (
            <div key={slug} className="rounded border border-slate-200 bg-white p-4">
              <h3 className="font-bold text-slate-950">
                <Link href={localizedPath(locale, toolRoutePath(slug))} className="text-teal-700 underline underline-offset-2 hover:text-teal-900">
                  {title[locale]}
                </Link>
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{detail[locale]}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {isZh ? "选文件格式前，可以先看" : "Choosing a file format? Browse the "}
          <Link href={localizedPath(locale, "/compare/")} className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900">
            {isZh ? "格式对比" : "format comparisons"}
          </Link>
          {isZh ? "，遇到不熟悉的术语也可以查阅" : " or look up unfamiliar terms in the "}
          <Link href={localizedPath(locale, "/learn/")} className="font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900">
            {isZh ? "术语百科" : "glossary"}
          </Link>
          {isZh ? "。" : "."}
        </p>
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
          <h2 className="text-2xl font-black tracking-tight text-slate-950">
            {isZh ? "精选工具" : "Featured tools"}
          </h2>
          <Link href={localizedPath(locale, "/tools/")} className="hidden text-sm font-bold text-teal-700 hover:text-teal-800 md:block">
            {isZh ? "全部工具" : "All tools"}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTools.map((tool) => (
            <ToolCard
              key={tool.slug}
              tool={{ slug: tool.slug, category: tool.category, title: tool.title[locale], description: tool.description[locale] }}
              locale={locale}
            />
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_2fr]">
          <div>
            <h2 className="text-xl font-black text-slate-950">
              {isZh ? "澳大利亚税务工具" : "Australian tax tools"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {isZh ? "为澳大利亚报税整理材料，或估算工作采购和居家办公的抵扣。" : "Prepare documents for an Australian tax return or estimate deductions for work purchases and working from home."}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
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

      <Link
        href={localizedPath(locale, "/us/")}
        className="inline-flex max-w-full rounded border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-teal-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        {isZh ? "美国个人金融计算器" : "US Personal Finance Calculators"}
      </Link>
    </div>
  );
}

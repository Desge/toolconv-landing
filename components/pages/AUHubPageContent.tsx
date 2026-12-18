import Link from "@/components/common/AppLink";
import { AU_CORE_PAGES, AU_PRODUCT_PAGES, auPagePath } from "@/data/au-pages";
import { absoluteLocalizedUrl, localizedPath, type Locale } from "@/lib/locale";
import { JsonLd, breadcrumbSchema, collectionPageSchema, itemListSchema } from "@/components/seo/JsonLd";

// 澳洲税务专区双语目录内容（服务端渲染，直接输出全部 10 个同语言子页入口）
export default function AUHubPageContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const title = isZh ? "澳洲 EOFY 税务工具 2026" : "Australian EOFY Tax Tools 2026";
  const description = isZh
    ? "面向 2025-26 财年的 EOFY 购买省税估算、居家办公抵扣计算器、2026 报税清单与常见办公设备抵扣指南。"
    : "EOFY work purchase tax savings estimator, work-from-home deduction calculator, 2026 tax return checklist, and product deduction guides for 2025-26.";
  const itemList = [...AU_CORE_PAGES, ...AU_PRODUCT_PAGES].map((item) => ({
    name: item.hub[locale].title,
    url: absoluteLocalizedUrl(locale, `/au/${item.slug}/`),
  }));

  const guideSteps = isZh
    ? [
        {
          title: "1. 先核对设备与购买抵扣要点",
          desc: "准备在 EOFY 期间购买办公设备前，先浏览「EOFY 购买指南」或上方对应的「办公设备抵扣指南」，了解工作用途区分与凭证保存的基本要求。",
        },
        {
          title: "2. 按场景选择计算器做估算",
          desc: "涉及单件办公设备购买时使用「EOFY 省税计算器」；需要整理全年居家办公小时数时使用「居家办公抵扣计算器」。",
        },
        {
          title: "3. 报税前用清单统一核对材料",
          desc: "在提交报税表之前，结合「2026 报税清单」逐项核对收入记录、收据和工作用途说明，避免遗漏常见材料。",
        },
      ]
    : [
        {
          title: "1. Check purchase and item rules first",
          desc: "Before estimating a claim, start with the EOFY Work Purchase Guide or the relevant Product Deduction Guide above to review work-use and record-keeping basics.",
        },
        {
          title: "2. Estimate with the matching calculator",
          desc: "Use the EOFY Tax Savings Calculator for work-related equipment purchases, and use the WFH Deduction Calculator to estimate work-from-home deductions.",
        },
        {
          title: "3. Review documents with the 2026 checklist",
          desc: "Finish with the Tax Return Checklist 2026 to double-check key dates, receipts, and supporting records before preparing your return.",
        },
      ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "澳洲税务" : "AU Tax", url: absoluteLocalizedUrl(locale, "/au/") },
      ])} />
      <JsonLd data={collectionPageSchema(title, description, absoluteLocalizedUrl(locale, "/au/"))} />
      <JsonLd data={itemListSchema(title, itemList)} />

      <nav aria-label={isZh ? "面包屑导航" : "Breadcrumb"} className="mb-6 text-sm text-slate-500">
        <Link
          href={localizedPath(locale)}
          className="rounded hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          {isZh ? "首页" : "Home"}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "澳洲税务" : "AU Tax"}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
        {description}
      </p>

      {/* 核心工具与综合指南（保留原有 4 张卡片） */}
      <section aria-labelledby="au-core-tools-heading" className="mt-6">
        <h2 id="au-core-tools-heading" className="text-xl font-black tracking-tight text-slate-950">
          {isZh ? "核心计算器与报税指南" : "Core Calculators & Guides"}
        </h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          {AU_CORE_PAGES.map((item) => (
            <Link
              key={item.slug}
              href={auPagePath(locale, item.slug)}
              className="group block rounded border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300 hover:bg-teal-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <h3 className="font-black text-slate-950 group-hover:text-teal-700">{item.hub[locale].title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.hub[locale].desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 办公设备抵扣指南（直达全部 6 个同语言产品抵扣页） */}
      <section aria-labelledby="au-product-guides-heading" className="mt-10">
        <h2 id="au-product-guides-heading" className="text-xl font-black tracking-tight text-slate-950">
          {isZh ? "办公设备抵扣指南" : "Product Deduction Guides"}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
          {isZh
            ? "按常见办公与居家工作设备快速直达对应抵扣说明页，查看适用条件与记录要点。"
            : "Browse item-specific deduction guides for common work and home-office equipment."}
        </p>
        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {AU_PRODUCT_PAGES.map((item) => (
            <Link
              key={item.slug}
              href={auPagePath(locale, item.slug)}
              className="group block rounded border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300 hover:bg-teal-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              <h3 className="font-black text-slate-950 group-hover:text-teal-700">{item.hub[locale].title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{item.hub[locale].desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* 纯导航性质的专区使用说明与全站工具入口 */}
      <section aria-labelledby="au-how-to-use-heading" className="mt-10 rounded border border-slate-200 bg-white p-6">
        <h2 id="au-how-to-use-heading" className="text-lg font-black tracking-tight text-slate-950">
          {isZh ? "如何使用本专区工具" : "How to use these tools"}
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {guideSteps.map((step) => (
            <li key={step.title} className="rounded border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">{step.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.desc}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm leading-6 text-slate-600">
          {isZh ? "还需要日常换算、PDF 或文件处理工具？可前往 " : "Need general calculators, PDF utilities, or file converters? Visit "}
          <Link
            href={localizedPath(locale, "/tools/")}
            className="rounded font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            {isZh ? "全部在线工具目录" : "all online tools"}
          </Link>
          {isZh ? "。" : "."}
        </p>
      </section>

      <p className="mt-6 text-xs text-slate-500">
        {isZh ? "仅供参考，不构成税务建议。" : "Educational estimates only. Not tax advice."}
      </p>
    </div>
  );
}

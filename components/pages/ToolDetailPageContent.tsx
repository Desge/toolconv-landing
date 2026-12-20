import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import { getCategoryByKey } from "@/data/categories";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { getRelatedTools, toolRoutePath } from "@/data/tools-registry";
import ToolCard from "@/components/tools/ToolCard";
import ToolErrorBoundary from "@/components/tools/ToolErrorBoundary";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import { JsonLd, breadcrumbSchema, faqSchema, howToSchema, softwareAppSchema } from "@/components/seo/JsonLd";

const TILE_PLANNER_PROMPTS: Partial<Record<string, Record<Locale, string>>> = {
  "tile-calculator": {
    en: "Buying tile by the box? Estimate how many full boxes to order after counting any matching boxes you already have.",
    zh: "准备按箱购买瓷砖？计入手头已有的同款整箱瓷砖后，可以估算还要买多少箱。",
  },
  "flooring-calculator": {
    en: "Buying tile for this floor? Compare the material cost of two tile quotes, taking any matching boxes on hand into account.",
    zh: "如果地面铺的是瓷砖，可以计入手头已有的同款整箱瓷砖，再比较两份报价的材料小计。",
  },
};

export default function ToolDetailPageContent({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const isZh = locale === "zh";
  const category = getCategoryByKey(tool.category);
  const relatedTools = getRelatedTools(tool, 8);
  const faqItems = tool.faq?.map((item) => ({ q: item.q[locale], a: item.a[locale] })) ?? [];
  const steps = tool.howToSteps ?? [];
  const toolUrl = absoluteLocalizedUrl(locale, toolRoutePath(tool.slug));
  const tilePlannerPrompt = TILE_PLANNER_PROMPTS[tool.slug]?.[locale];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "工具" : "Tools", url: absoluteLocalizedUrl(locale, "/tools/") },
        {
          name: category?.name[locale] || tool.category,
          url: absoluteLocalizedUrl(locale, `/categories/${tool.category}/`),
        },
        { name: tool.title[locale], url: toolUrl },
      ])} />
      <JsonLd data={softwareAppSchema(
        tool.title[locale],
        tool.description[locale],
        toolUrl,
        // 仅当数据表存在真实评分时才输出 aggregateRating（禁止编造）
        tool.ratingValue && tool.ratingCount
          ? { value: tool.ratingValue, count: tool.ratingCount }
          : undefined,
      )} />
      {faqItems.length > 0 && <JsonLd data={faqSchema(faqItems)} />}
      {steps.length > 0 && (
        <JsonLd data={howToSchema(
          tool.title[locale],
          tool.description[locale],
          toolUrl,
          steps.map((s, i) => ({
            name: isZh ? `步骤 ${i + 1}` : `Step ${i + 1}`,
            text: s[locale],
          })),
        )} />
      )}

      <nav className="mb-5 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/tools/")} className="hover:text-teal-700">{isZh ? "工具" : "Tools"}</Link>
        <span className="mx-2">/</span>
        {category && (
          <>
            <Link href={localizedPath(locale, `/categories/${category.key}/`)} className="hover:text-teal-700">
              {category.name[locale]}
            </Link>
            <span className="mx-2">/</span>
          </>
        )}
        <span className="font-medium text-slate-700">{tool.title[locale]}</span>
      </nav>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section>
          <div className="rounded border border-slate-200 bg-white p-5 md:p-6">
            <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
              {category?.name[locale] || tool.category}
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              {tool.title[locale]}
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              {tool.description[locale]}
            </p>
            {steps.length > 0 && (
              <a href="#how-to-use" className="mt-3 inline-block text-sm font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900">
                {isZh ? "查看使用步骤" : "See how to use this tool"}
              </a>
            )}
          </div>

          <ToolErrorBoundary locale={locale} resetKey={`${locale}:${tool.slug}`}>
            <ToolWorkspace tool={tool} locale={locale} />
          </ToolErrorBoundary>

          {tilePlannerPrompt && (
            <p className="mt-4 rounded border border-slate-200 bg-white px-5 py-3 text-sm leading-6 text-slate-700 md:px-6">
              {tilePlannerPrompt}{" "}
              <a href="https://tile.toolconv.com/" className="inline-block font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900">
                {isZh ? "打开 Tile Box Planner（英文，平方英尺和美元）" : "Open Tile Box Planner (square feet, USD)"}
              </a>
            </p>
          )}

          {/* —— Intro 正文（差异化内容，来自 data.intro）—— */}
          {tool.intro && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? `关于 ${tool.title.zh}` : `About ${tool.title.en}`}
              </h2>
              {tool.intro[locale].split("\n\n").map((para, i) => (
                <p key={i} className="mt-3 text-base leading-7 text-slate-600">
                  {para}
                </p>
              ))}
            </section>
          )}

          {/* —— Formula 公式与推导（计算器专属，GEO G4：LLM 引用 "how is X calculated" 的关键块）—— */}
          {tool.formula && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "计算公式" : "Formula"}
              </h2>
              <p className="mt-3 rounded bg-slate-50 px-4 py-3 font-mono text-sm font-semibold text-slate-900">
                {tool.formula.expression[locale]}
              </p>
              <p className="mt-3 text-base leading-7 text-slate-600">
                {tool.formula.explanation[locale]}
              </p>
            </section>
          )}

          {steps.length > 0 && (
            <section id="how-to-use" className="mt-8 scroll-mt-20 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "使用步骤" : "How to use it"}
              </h2>
              <ol className="mt-4 space-y-3">
                {steps.map((step, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="flex h-6 w-6 flex-none items-center justify-center rounded-full bg-teal-600 text-xs font-black text-white">
                      {i + 1}
                    </span>
                    <span className="text-sm leading-6 text-slate-700">{step[locale]}</span>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {/* —— Use cases（来自 data.useCases）—— */}
          {tool.useCases && tool.useCases.length > 0 && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "适用场景" : "When to use it"}
              </h2>
              <ul className="mt-4 space-y-2">
                {tool.useCases.map((uc, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-6 text-slate-700">
                    <span className="text-teal-600">✓</span>
                    <span>{uc[locale]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* —— Features（来自 data.features）—— */}
          {tool.features && tool.features.length > 0 && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "功能特点" : "Features"}
              </h2>
              <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {tool.features.map((f, i) => (
                  <li key={i} className="flex gap-2 text-sm leading-6 text-slate-700">
                    <span className="text-teal-600">•</span>
                    <span>{f[locale]}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section className="mt-8">
            <h2 className="text-xl font-black text-slate-950">
              {isZh ? "相关工具" : "Related tools"}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedTools.map((relatedTool) => (
                <ToolCard
                  key={relatedTool.slug}
                  tool={{ slug: relatedTool.slug, category: relatedTool.category, title: relatedTool.title[locale], description: relatedTool.description[locale] }}
                  locale={locale}
                />
              ))}
            </div>
          </section>

          {faqItems.length > 0 && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5">
              <h2 className="text-xl font-black text-slate-950">{isZh ? "常见问题" : "FAQ"}</h2>
              <div className="mt-4 divide-y divide-slate-200">
                {faqItems.map((item) => (
                  <div key={item.q} className="py-4 first:pt-0 last:pb-0">
                    <h3 className="text-sm font-black text-slate-950">{item.q}</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600">{item.a}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </section>

        <aside className="space-y-4">
          <div className="rounded border border-slate-200 bg-white p-4">
            <h3 className="font-black text-slate-950">{isZh ? "工具信息" : "Tool info"}</h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-slate-500">{isZh ? "分类" : "Category"}</dt>
                <dd className="mt-1 text-slate-800">{category?.name[locale] || tool.category}</dd>
              </div>
              {/* 隐私模式（本地处理 vs 服务器），是重要的信任信号 */}
              {tool.privacyMode && (
                <div>
                  <dt className="font-semibold text-slate-500">{isZh ? "隐私模式" : "Privacy"}</dt>
                  <dd className="mt-1 text-slate-800">
                    {tool.privacyMode === "local"
                      ? (isZh ? "在浏览器内处理输入" : "Input is processed in your browser")
                      : (isZh ? "提交公开网址或域名进行远程检查" : "Sends a public URL or domain for a remote check")}
                  </dd>
                </div>
              )}
              {/* 格式支持（转换类工具） */}
              {(tool.inputFormats?.length || tool.outputFormats?.length) && (
                <div>
                  <dt className="font-semibold text-slate-500">{isZh ? "格式支持" : "Formats"}</dt>
                  <dd className="mt-1 text-slate-800">
                    {tool.inputFormats?.join(", ")}
                    {tool.inputFormats?.length && tool.outputFormats?.length ? " → " : ""}
                    {tool.outputFormats?.join(", ")}
                  </dd>
                </div>
              )}
              {tool.maxFileSize && (
                <div>
                  <dt className="font-semibold text-slate-500">{isZh ? "最大文件" : "Max size"}</dt>
                  <dd className="mt-1 text-slate-800">{tool.maxFileSize}</dd>
                </div>
              )}
            </dl>
          </div>

        </aside>
      </div>
    </div>
  );
}

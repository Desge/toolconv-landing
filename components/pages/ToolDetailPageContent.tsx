import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, absoluteLocalizedUrl } from "@/lib/locale";
import { getCategoryByKey } from "@/data/categories";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { toolRoutePath } from "@/data/tools-registry";
import { getWhitelistedRelatedTools } from "@/data/whitelist-tools";
import { isFeaturedTool } from "@/data/featured-tools";
import ToolCard from "@/components/tools/ToolCard";
import RecentToolsCard from "@/components/tools/RecentToolsCard";
import ToolErrorBoundary from "@/components/tools/ToolErrorBoundary";
import ToolWorkspace from "@/components/tools/ToolWorkspace";
import { JsonLd, breadcrumbSchema, faqSchema, howToSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import { getGuidesForPath } from "@/data/guide-tools";
import { CLUSTER_LABELS } from "@/data/guides";
import { getBenchmarkForRoute } from "@/data/benchmarks";
import BenchmarkSection from "@/components/benchmarks/BenchmarkSection";

function buildToolFaq(tool: ToolIndexMeta, locale: Locale) {
  // 优先使用数据表中工具专属的 faq（每工具唯一，治 thin content）
  if (tool.faq && tool.faq.length > 0) {
    return tool.faq.map((item) => ({ q: item.q[locale], a: item.a[locale] }));
  }
  // 回退：通用 3 条（尚未填充专属 faq 的工具）
  const title = tool.title[locale];
  if (locale === "zh") {
    return [
      { q: `${title} 会上传我的数据吗？`, a: "大多数主站工具在浏览器本地处理输入；需要远程检查公开 URL 的网页诊断工具会在界面中明确说明请求范围。" },
      { q: `${title} 可以在手机上使用吗？`, a: "工具页采用响应式布局，常见输入、复制和下载流程可在手机、平板和桌面端使用。大型文件处理受设备内存影响。" },
      { q: `${title} 的结果可以下载或复制吗？`, a: "工具会在结果区提供复制、下载或直接查看结果的能力，具体取决于工具类型。" },
    ];
  }
  return [
    { q: `Does ${title} upload my data?`, a: "Most main-site tools process input locally in the browser. Website diagnostic tools that request public URLs explain the remote request scope in the tool UI." },
    { q: `Can I use ${title} on mobile?`, a: "Tool pages use responsive layouts for phone, tablet, and desktop. Large file processing still depends on device memory and browser limits." },
    { q: `Can I download or copy the ${title} result?`, a: "The tool provides copy, download, or direct result views in the output area depending on the tool type." },
  ];
}

export default function ToolDetailPageContent({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const isZh = locale === "zh";
  const category = getCategoryByKey(tool.category);
  const relatedTools = getWhitelistedRelatedTools(tool, 8);
  const toolPath = toolRoutePath(tool.slug);
  const relatedGuides = getGuidesForPath(toolPath);
  const benchmark = getBenchmarkForRoute(toolPath);
  const faqItems = buildToolFaq(tool, locale);
  const toolUrl = absoluteLocalizedUrl(DEFAULT_LOCALE, toolPath);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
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
      <JsonLd data={faqSchema(faqItems)} />
      {/* 有工具专属步骤，或属于精选工具时，输出 HowTo schema */}
      {(tool.howToSteps?.length || isFeaturedTool(tool.slug)) && (
        <JsonLd data={howToSchema(
          tool.title[locale],
          tool.description[locale],
          toolUrl,
          tool.howToSteps?.map((s, i) => ({
            name: isZh ? `步骤 ${i + 1}` : `Step ${i + 1}`,
            text: s[locale],
          })),
        )} />
      )}

      <nav className="mb-5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link prefetch={false} href="/" className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{tool.title[locale]}</span>
      </nav>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <section className="min-w-0">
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
          </div>

          <ToolErrorBoundary locale={locale} resetKey={`${locale}:${tool.slug}`}>
            <ToolWorkspace tool={tool} locale={locale} />
          </ToolErrorBoundary>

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

          {/* —— How it works 步骤（来自 data.howToSteps，与 HowTo schema 对应）—— */}
          {tool.howToSteps && tool.howToSteps.length > 0 && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "使用步骤" : "How it works"}
              </h2>
              <ol className="mt-4 space-y-3">
                {tool.howToSteps.map((step, i) => (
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

          {/* —— 实测基准挂载点（无数据时返回 null，零多余 DOM）—— */}
          <BenchmarkSection benchmark={benchmark} locale={locale} />

          {relatedTools.length > 0 && (
            <section className="mt-8">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "相关工具" : "Related tools"}
              </h2>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {relatedTools.map((relatedTool) => (
                  <ToolCard key={relatedTool.slug} tool={relatedTool} locale={locale} />
                ))}
              </div>
            </section>
          )}

          {/* 主题集群反向入口：列出正文中指向本工具的白名单指南 */}
          {relatedGuides.length > 0 && (
            <section className="mt-8 rounded border border-slate-200 bg-white p-5 md:p-6">
              <h2 className="text-xl font-black text-slate-950">
                {isZh ? "相关指南" : "Related guides"}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {isZh
                  ? "以下深度指南包含本工具的实操步骤与排错对照表。"
                  : "Step-by-step guides that use this tool with benchmark tables and troubleshooting checks."}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {relatedGuides.map((guide) => (
                  <Link prefetch={false}
                    key={guide.slug}
                    href={`/guides/${guide.slug}/`}
                    className="group rounded border border-slate-200 p-4 hover:border-teal-300 hover:bg-teal-50/40"
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
                      {CLUSTER_LABELS[guide.cluster]}
                    </p>
                    <p className="mt-1 text-sm font-black leading-5 text-slate-950 group-hover:text-teal-700">
                      {guide.title}
                    </p>
                    <p className="mt-2 text-sm font-bold text-teal-700">{isZh ? "阅读指南 →" : "Read guide →"}</p>
                  </Link>
                ))}
              </div>
            </section>
          )}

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
        </section>

        <aside className="space-y-4">
          <div className="rounded border border-slate-200 bg-white p-4">
            <h3 className="font-black text-slate-950">{isZh ? "工具信息" : "Tool info"}</h3>
            <dl className="mt-3 space-y-3 text-sm">
              <div>
                <dt className="font-semibold text-slate-500">{isZh ? "分类" : "Category"}</dt>
                <dd className="mt-1 text-slate-800">{category?.name[locale] || tool.category}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-500">{isZh ? "主站路径" : "Main URL"}</dt>
                <dd className="mt-1 break-all text-slate-800">{toolRoutePath(tool.slug)}</dd>
              </div>
              {/* 隐私模式（本地处理 vs 服务器），是重要的信任信号 */}
              {tool.privacyMode && (
                <div>
                  <dt className="font-semibold text-slate-500">{isZh ? "隐私模式" : "Privacy"}</dt>
                  <dd className="mt-1 text-slate-800">
                    {tool.privacyMode === "local"
                      ? (isZh ? "🔒 浏览器本地处理，文件不上传" : "🔒 Processed locally, no upload")
                      : (isZh ? "☁️ 服务器处理" : "☁️ Server-side processing")}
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

          <div className="rounded border border-slate-200 bg-white p-4">
            <h3 className="font-black text-slate-950">{isZh ? "关键词" : "Keywords"}</h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {tool.keywords[locale].slice(0, 8).map((keyword) => (
                <span key={keyword} className="rounded bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-600">
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <RecentToolsCard currentSlug={tool.slug} locale={locale} />
        </aside>
      </div>
    </div>
  );
}

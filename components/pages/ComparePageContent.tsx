import Link from "next/link";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import ContentBlockView from "@/components/pages/ContentBlocks";
import type { ComparePair } from "@/data/compare-pairs";
import { COMPARE_DETAILS } from "@/data/compare-details";
import { toolRoutePath } from "@/data/tools-registry";
import { getWhitelistedToolByPath } from "@/data/whitelist-tools";
import { getGuidesForPath } from "@/data/guide-tools";
import { CLUSTER_LABELS } from "@/data/guides";
import { getBenchmarkForRoute } from "@/data/benchmarks";
import BenchmarkSection from "@/components/benchmarks/BenchmarkSection";
import {
  DEFAULT_LOCALE,
  absoluteLocalizedUrl,
  type Locale,
} from "@/lib/locale";

// 每个白名单对比页只链接到语义正确且在白名单内的工具/转换页。
const COMPARE_TOOL_PATHS: Record<string, string[]> = {
  "heic-vs-jpg": ["/convert/heic-to-pdf/", "/convert/pdf-to-jpg/", "/tools/image-compress/", "/tools/remove-exif/"],
  "json-vs-yaml": ["/tools/json-formatter-validator/", "/tools/json-diff/", "/tools/jwt-decoder/"],
  "pdf-vs-word": ["/convert/pdf-to-word/", "/tools/ocr-pdf/", "/tools/compress-pdf/"],
  "png-vs-webp": ["/tools/image-compress/", "/tools/image-resize/", "/tools/remove-exif/", "/tools/favicon-generator/"],
};

// 对比页内容组件 — GEO 动作 G3：语义化 <table> 供 LLM 解析
export default function ComparePageContent({
  pair,
  locale,
}: {
  pair: ComparePair;
  locale: Locale;
}) {
  const isZh = locale === "zh";
  const comparePath = `/compare/${pair.slug}/`;
  const canonicalUrl = absoluteLocalizedUrl(DEFAULT_LOCALE, comparePath);
  const aName = pair.a.name[locale];
  const bName = pair.b.name[locale];
  const h1 = isZh
    ? `${aName} vs ${bName} — 该选哪个？`
    : `${aName} vs ${bName} — Which Should You Use?`;

  // 可视面包屑 + BreadcrumbList schema：/compare/ 索引不在白名单，故只保留首页与当前页。
  const crumbs = [
    { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
    { name: `${aName} vs ${bName}`, url: canonicalUrl },
  ];

  // FAQ schema 项（仅当前 locale 文本）
  const faqItems = pair.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }));

  // Article schema：对比页是信息型内容
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    description: pair.intro[locale].slice(0, 160),
    url: canonicalUrl,
    author: { "@type": "Organization", name: "toolconv" },
    publisher: {
      "@type": "Organization",
      name: "toolconv",
      logo: { "@type": "ImageObject", url: "https://toolconv.com/og-image.png" },
    },
    about: [
      { "@type": "Thing", name: aName },
      { "@type": "Thing", name: bName },
    ],
  };

  const details = COMPARE_DETAILS[pair.slug] ?? [];
  const relatedGuides = getGuidesForPath(comparePath);
  const benchmark = getBenchmarkForRoute(comparePath);

  const ctaTools = (COMPARE_TOOL_PATHS[pair.slug] ?? [])
    .map(getWhitelistedToolByPath)
    .filter((tool): tool is NonNullable<typeof tool> => Boolean(tool));

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      {/* 结构化数据 */}
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema(faqItems)} />

      {/* 可视面包屑 */}
      <nav className="mb-5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link prefetch={false} href="/" className="hover:text-teal-700">
          {isZh ? "首页" : "Home"}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{aName} vs {bName}</span>
      </nav>

      <article>
        <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
          {isZh ? "格式对比" : "Format Comparison"}
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
          {h1}
        </h1>

        {/* 简介 */}
        <div className="mt-5 space-y-4 text-base leading-relaxed text-slate-700">
          <p>{pair.intro[locale]}</p>
        </div>

        {/* ★ 语义化对比表（GEO 核心） */}
        <section className="mt-8" aria-label={isZh ? "对比表" : "Comparison table"}>
          <h2 className="mb-3 text-xl font-bold text-slate-900">
            {isZh ? "对比一览" : "At a Glance"}
          </h2>
          <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50">
                  <th scope="col" className="px-4 py-3 font-bold text-slate-700">
                    {isZh ? "维度" : "Dimension"}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-slate-700">
                    {aName}
                  </th>
                  <th scope="col" className="px-4 py-3 font-bold text-slate-700">
                    {bName}
                  </th>
                </tr>
              </thead>
              <tbody>
                {pair.rows.map((row, i) => (
                  <tr
                    key={i}
                    className={i % 2 === 1 ? "bg-slate-50/50" : ""}
                  >
                    <th scope="row" className="px-4 py-3 font-semibold text-slate-700">
                      {row.label[locale]}
                    </th>
                    <td className="px-4 py-3 text-slate-700">{row.a[locale]}</td>
                    <td className="px-4 py-3 text-slate-700">{row.b[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 结论 */}
        <section className="mt-8 rounded-lg border-l-4 border-teal-600 bg-teal-50 p-5">
          <h2 className="mb-2 text-xl font-bold text-slate-900">
            {isZh ? "结论：该用哪个？" : "Verdict: Which Should You Use?"}
          </h2>
          <p className="text-base leading-relaxed text-slate-700">
            {pair.verdict[locale]}
          </p>
        </section>

        {/* 实测基准挂载点（无数据时返回 null，零多余 DOM） */}
        <BenchmarkSection benchmark={benchmark} locale={locale} />

        {/* 深度正文：技术矩阵、体积/兼容性数据和选型决策树（纯 SSR 文本） */}
        {details.length > 0 && (
          <section className="mt-10 border-t border-slate-200 pt-2">
            {details.map((block, index) => (
              <ContentBlockView key={index} block={block} index={index} />
            ))}
          </section>
        )}

        {/* CTA 内链：仅指向白名单内的相关工具页 */}
        {ctaTools.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              {isZh ? "打开相关工具" : "Open a Related Tool"}
            </h2>
            <div className="flex flex-wrap gap-3">
              {ctaTools.map((tool) => {
                const toolPath = toolRoutePath(tool.slug);
                return (
                  <Link prefetch={false}
                    key={tool.slug}
                    href={toolPath}
                    className="inline-flex items-center rounded-md bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
                  >
                    {tool.title[locale]}
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* 反向指南入口：与指南正文中的对比页内链形成闭环 */}
        {relatedGuides.length > 0 && (
          <section className="mt-10 rounded-lg border border-slate-200 bg-white p-5">
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              {isZh ? "相关指南" : "Related Guides"}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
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

        {/* FAQ */}
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold text-slate-900">
            {isZh ? "常见问题" : "Frequently Asked Questions"}
          </h2>
          <div className="space-y-4">
            {pair.faq.map((f, i) => (
              <details
                key={i}
                className="group rounded-lg border border-slate-200 bg-white p-4"
              >
                <summary className="cursor-pointer list-none text-base font-semibold text-slate-900">
                  {f.q[locale]}
                  <span className="float-right text-teal-700 group-open:rotate-180">▾</span>
                </summary>
                <p className="mt-3 text-base leading-relaxed text-slate-700">
                  {f.a[locale]}
                </p>
              </details>
            ))}
          </div>
        </section>
      </article>
    </div>
  );
}

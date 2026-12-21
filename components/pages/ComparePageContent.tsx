import Link from "@/components/common/AppLink";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";
import { getCompareToolLinks, type ComparePair } from "@/data/compare-pairs";
import { clampMetaDescription } from "@/lib/meta-description";
import {
  absoluteLocalizedUrl,
  localizedPath,
  type Locale,
} from "@/lib/locale";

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
  const canonicalUrl = absoluteLocalizedUrl(locale, comparePath);
  const aName = pair.a.name[locale];
  const bName = pair.b.name[locale];
  const h1 = isZh
    ? `${aName} vs ${bName} — 该选哪个？`
    : `${aName} vs ${bName} — Which Should You Use?`;

  // 可视面包屑 + BreadcrumbList schema
  const crumbs = [
    { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
    { name: isZh ? "对比" : "Compare", url: absoluteLocalizedUrl(locale, "/compare/") },
    { name: `${aName} vs ${bName}`, url: canonicalUrl },
  ];

  // FAQ schema 项（仅当前 locale 文本）
  const faqItems = pair.faq.map((f) => ({ q: f.q[locale], a: f.a[locale] }));

  // Article schema：对比页是信息型内容
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: h1,
    description: clampMetaDescription(pair.intro[locale]),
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

  const toolLinks = getCompareToolLinks(pair, locale);

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      {/* 结构化数据 */}
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema(faqItems)} />

      {/* 可视面包屑 */}
      <nav className="mb-5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">
          {isZh ? "首页" : "Home"}
        </Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/compare/")} className="hover:text-teal-700">
          {isZh ? "对比" : "Compare"}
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

        {toolLinks.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 text-xl font-bold text-slate-900">
              {isZh ? "立即转换" : "Convert Now"}
            </h2>
            {pair.toolAction && (
              <p className="mb-3 text-sm leading-6 text-slate-700">{pair.toolAction.instructions[locale]}</p>
            )}
            <div className="flex flex-wrap gap-3">
              {toolLinks.map(({ href, label, primary }) => (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center rounded-md px-4 py-2 text-sm font-semibold text-white ${primary ? "bg-teal-700 hover:bg-teal-800" : "bg-slate-800 hover:bg-slate-900"}`}
                >
                  {label}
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

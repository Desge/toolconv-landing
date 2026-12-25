import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import { getToolBySlug, toolRoutePath } from "@/data/tools-registry";
import { getGlossaryEntry, type GlossaryEntry } from "@/data/glossary";
import { JsonLd, breadcrumbSchema, faqSchema } from "@/components/seo/JsonLd";

interface Props {
  entry: GlossaryEntry;
  locale: Locale;
}

export default function GlossaryPageContent({ entry, locale }: Props) {
  const isZh = locale === "zh";
  const termName = entry.term[locale];
  const definition = entry.definition[locale];
  const body = entry.body[locale];
  const pagePath = `/learn/${entry.slug}/`;
  const pageUrl = absoluteLocalizedUrl(locale, pagePath);

  // H1 标题：en "What is HEIC?" / zh "什么是 HEIC？"
  const heading = isZh ? `什么是 ${termName}？` : `What is ${termName}?`;

  // 关联工具：用 toolRoutePath 自动指向 /tools/ 或 /convert/
  const relatedTool = entry.relatedToolSlug
    ? getToolBySlug(entry.relatedToolSlug)
    : undefined;
  const relatedToolPath = relatedTool
    ? localizedPath(locale, toolRoutePath(relatedTool.slug))
    : null;
  const relatedToolTitle = relatedTool?.title[locale] ?? entry.relatedToolSlug;

  // 相关术语互链
  const relatedTermEntries = (entry.relatedTerms ?? [])
    .map((slug) => getGlossaryEntry(slug))
    .filter((e): e is GlossaryEntry => Boolean(e));

  // FAQ 文案 + schema
  const faqItems = entry.faq.map((item) => ({
    q: item.q[locale],
    a: item.a[locale],
  }));

  // Article schema（信息型页面）
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: heading,
    description: definition,
    url: pageUrl,
    mainEntityOfPage: pageUrl,
    author: { "@type": "Organization", name: "toolconv" },
    publisher: { "@type": "Organization", name: "toolconv" },
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-8">
      {/* BreadcrumbList schema */}
      <JsonLd
        data={breadcrumbSchema([
          { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
          { name: isZh ? "学习" : "Learn", url: absoluteLocalizedUrl(locale, "/learn/") },
          { name: termName, url: pageUrl },
        ])}
      />
      {/* Article schema（信息型页面） */}
      <JsonLd data={articleSchema} />
      {/* FAQPage schema */}
      {faqItems.length > 0 && <JsonLd data={faqSchema(faqItems)} />}

      {/* 可视面包屑 */}
      <nav aria-label="breadcrumb" className="mb-4 text-sm text-slate-500">
        <ol className="flex flex-wrap items-center gap-1">
          <li>
            <Link prefetch={false} href={localizedPath(locale, "/")} className="hover:text-teal-700">
              {isZh ? "首页" : "Home"}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li>
            <Link prefetch={false} href={localizedPath(locale, "/learn/")} className="hover:text-teal-700">
              {isZh ? "学习" : "Learn"}
            </Link>
          </li>
          <li aria-hidden>/</li>
          <li className="font-medium text-slate-700">{termName}</li>
        </ol>
      </nav>

      {/* H1 */}
      <h1 className="text-3xl font-black tracking-tight text-slate-900 md:text-4xl">
        {heading}
      </h1>

      {/* 可引用定义段（突出显示） */}
      <blockquote className="mt-6 rounded-lg border-l-4 border-teal-600 bg-teal-50 p-4 text-slate-800">
        <p className="leading-relaxed">{definition}</p>
      </blockquote>

      {/* 详细解释段 */}
      <div className="mt-8 space-y-4">
        {body.split("\n\n").map((para, i) => (
          <p key={i} className="leading-relaxed text-slate-700">
            {para}
          </p>
        ))}
      </div>

      {/* 关联工具内链块 */}
      {relatedTool && relatedToolPath && (
        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            {isZh ? "相关工具" : "Related tool"}
          </h2>
          <p className="mt-2 text-slate-600">
            {isZh
              ? `试试我们的免费在线 ${relatedToolTitle} —— 浏览器中运行，无需上传。`
              : `Try our free online ${relatedToolTitle} — runs in your browser, no upload needed.`}
          </p>
          <Link prefetch={false}
            href={relatedToolPath}
            className="mt-3 inline-flex items-center rounded-lg bg-teal-600 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-700"
          >
            {isZh ? `打开 ${relatedToolTitle}` : `Open ${relatedToolTitle}`}
            <span aria-hidden className="ml-1">→</span>
          </Link>
        </section>
      )}

      {/* 相关术语互链 */}
      {relatedTermEntries.length > 0 && (
        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-900">
            {isZh ? "相关术语" : "Related terms"}
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {relatedTermEntries.map((t) => (
              <li key={t.slug}>
                <Link prefetch={false}
                  href={localizedPath(locale, `/learn/${t.slug}/`)}
                  className="inline-flex items-center rounded-full border border-slate-300 bg-white px-3 py-1 text-sm text-slate-700 hover:border-teal-500 hover:text-teal-700"
                >
                  {isZh ? `什么是 ${t.term[locale]}？` : `What is ${t.term[locale]}?`}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* FAQ 块 */}
      {faqItems.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900">
            {isZh ? "常见问题" : "Frequently asked questions"}
          </h2>
          <div className="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
            {faqItems.map((item, i) => (
              <details key={i} className="group p-4">
                <summary className="cursor-pointer list-none font-semibold text-slate-900 marker:content-['']">
                  <span className="inline-flex w-full items-center justify-between gap-2">
                    {item.q}
                    <span className="text-teal-600 transition-transform group-open:rotate-45" aria-hidden>
                      +
                    </span>
                  </span>
                </summary>
                <p className="mt-2 leading-relaxed text-slate-700">{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      )}

    </div>
  );
}

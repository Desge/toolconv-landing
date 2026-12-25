import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { localizedPath, absoluteLocalizedUrl } from "@/lib/locale";
import { GLOSSARY } from "@/data/glossary";
import { JsonLd, itemListSchema, breadcrumbSchema, collectionPageSchema } from "@/components/seo/JsonLd";

// /learn/ 索引页 —— 所有术语的 SEO hub（Glossary 目录 + 内链枢纽）
export default function GlossaryIndexContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const title = isZh ? "术语百科 — 什么是 X" : "Glossary — What is X";
  const desc = isZh
    ? "文件格式与技术术语详解：什么是 HEIC、WebP、JSON、OCR、BMI 等，含定义、解释与相关工具。"
    : "Plain-language definitions of file formats and technical terms: what is HEIC, WebP, JSON, OCR, BMI, and more — with related tools.";

  const items = GLOSSARY.map((g) => ({
    name: isZh ? `什么是${g.term.zh}` : `What is ${g.term.en}`,
    url: absoluteLocalizedUrl(locale, `/learn/${g.slug}/`),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "学习" : "Learn", url: absoluteLocalizedUrl(locale, "/learn/") },
      ])} />
      <JsonLd data={collectionPageSchema(title, desc, absoluteLocalizedUrl(locale, "/learn/"))} />
      <JsonLd data={itemListSchema(title, items)} />

      <nav className="mb-5 text-sm text-slate-500">
        <Link prefetch={false} href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "学习" : "Learn"}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{desc}</p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {GLOSSARY.map((g) => (
          <Link prefetch={false}
            key={g.slug}
            href={localizedPath(locale, `/learn/${g.slug}/`)}
            className="group rounded border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:bg-teal-50/50"
          >
            <h2 className="text-lg font-black text-slate-950">
              {isZh ? `什么是${g.term.zh}？` : `What is ${g.term.en}?`}
            </h2>
            <p className="mt-1 text-sm text-slate-600 line-clamp-2">{g.definition[locale]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

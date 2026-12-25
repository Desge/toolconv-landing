import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import { COMPARE_PAIRS } from "@/data/compare-pairs";
import { getCategoryByKey } from "@/data/categories";
import { JsonLd, itemListSchema, breadcrumbSchema, collectionPageSchema } from "@/components/seo/JsonLd";
import { absoluteLocalizedUrl } from "@/lib/locale";

// /compare/ 索引页 —— 所有 X vs Y 对比页的 SEO hub（ItemList + 内链枢纽）
export default function CompareIndexContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const title = isZh ? "格式对比 — X vs Y" : "Format Comparisons — X vs Y";
  const desc = isZh
    ? "常见文件格式对比：PNG vs JPG、PDF vs Word、JSON vs YAML 等，含对比表与选用建议。"
    : "Side-by-side format comparisons: PNG vs JPG, PDF vs Word, JSON vs YAML, with comparison tables and when-to-use guidance.";

  const items = COMPARE_PAIRS.map((p) => ({
    name: `${p.a.name[locale]} vs ${p.b.name[locale]}`,
    url: absoluteLocalizedUrl(locale, `/compare/${p.slug}/`),
  }));

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "对比" : "Compare", url: absoluteLocalizedUrl(locale, "/compare/") },
      ])} />
      <JsonLd data={collectionPageSchema(title, desc, absoluteLocalizedUrl(locale, "/compare/"))} />
      <JsonLd data={itemListSchema(title, items)} />

      <nav className="mb-5 text-sm text-slate-500">
        <Link prefetch={false} href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "对比" : "Compare"}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{title}</h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">{desc}</p>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {COMPARE_PAIRS.map((p) => {
          const cat = getCategoryByKey(p.category);
          return (
            <Link prefetch={false}
              key={p.slug}
              href={localizedPath(locale, `/compare/${p.slug}/`)}
              className="group rounded border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:bg-teal-50/50"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{cat?.name[locale] || p.category}</p>
              <h2 className="mt-1 text-lg font-black text-slate-950">
                {p.a.name[locale]} vs {p.b.name[locale]}
              </h2>
              <p className="mt-1 text-sm text-slate-600 line-clamp-2">{p.intro[locale].split("\n\n")[0]}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

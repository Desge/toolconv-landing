import Link from "@/components/common/AppLink";
import { auPagePath, getRelatedAuPages } from "@/data/au-pages";
import { localizedPath, type Locale } from "@/lib/locale";

// 澳洲税务子页底部同语言互链区块（服务端渲染，无自链，附返回专区入口）
export default function AURelatedLinks({
  locale,
  currentSlug,
}: {
  locale: Locale;
  currentSlug: string;
}) {
  const isZh = locale === "zh";
  const relatedPages = getRelatedAuPages(currentSlug);

  return (
    <section aria-labelledby="au-related-tools-heading" className="mt-8 border-t border-slate-200 pt-6">
      <h2 id="au-related-tools-heading" className="mb-3 text-lg font-black text-slate-950">
        {isZh ? "相关澳洲税务工具与指南" : "Related AU Tax Tools & Guides"}
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {relatedPages.map((item) => (
          <Link
            key={item.slug}
            href={auPagePath(locale, item.slug)}
            className="rounded border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            {item.page[locale].title}
          </Link>
        ))}
      </div>

      <Link
        href={localizedPath(locale, "/au/")}
        className="mt-5 inline-block rounded text-sm font-bold text-teal-700 hover:text-teal-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
      >
        &larr; {isZh ? "返回澳洲税务专区" : "Back to AU Tax Tools"}
      </Link>
    </section>
  );
}

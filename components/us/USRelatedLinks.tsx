import Link from "@/components/common/AppLink";
import { getRelatedUsPages, usPagePath } from "@/data/us-pages";
import { localizedPath, type Locale } from "@/lib/locale";

// 美国金融子页底部同语言互链区块（服务端渲染，无自链，附返回专区入口）
export default function USRelatedLinks({
  locale,
  currentSlug,
}: {
  locale: Locale;
  currentSlug: string;
}) {
  const isZh = locale === "zh";
  const relatedPages = getRelatedUsPages(currentSlug);

  return (
    <section aria-labelledby="us-related-tools-heading" className="mt-8 border-t border-slate-200 pt-6">
      <h2 id="us-related-tools-heading" className="mb-3 text-lg font-black text-slate-950">
        {isZh ? "相关工具" : "Related Tools"}
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {relatedPages.map((item) => (
          <Link
            key={item.slug}
            href={usPagePath(locale, item.slug)}
            className="rounded border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition-colors hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            {item.page[locale].title}
          </Link>
        ))}
      </div>

      <Link
        href={localizedPath(locale, "/us/")}
        className="mt-5 inline-block rounded text-sm font-bold text-teal-700 hover:text-teal-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
      >
        &larr; {isZh ? "返回美国金融专区" : "Back to US Finance Tools"}
      </Link>
    </section>
  );
}

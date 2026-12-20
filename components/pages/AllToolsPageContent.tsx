import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import { getToolsByCategory } from "@/data/tools-registry";
import { getToolSearchItems } from "@/lib/tool-search-index";
import { CATEGORIES } from "@/data/categories";
import ToolCatalog from "@/components/tools/ToolCatalog";
import ToolSearch from "@/components/tools/ToolSearch";
import { JsonLd, breadcrumbSchema, collectionPageSchema, itemListSchema } from "@/components/seo/JsonLd";
import { toolRoutePath } from "@/lib/tool-routes";

export default function AllToolsPageContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const searchItems = getToolSearchItems(locale);
  const title = isZh ? "全部在线工具" : "All online tools";
  const description = isZh
    ? "按工具类型浏览 toolconv 主站中的全部工具入口。"
    : "Browse every tool entry inside the main toolconv site by task type.";
  const itemList = searchItems.map((tool) => ({
    name: tool.title,
    url: absoluteLocalizedUrl(locale, toolRoutePath(tool.slug)),
  }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "全部工具" : "All Tools", url: absoluteLocalizedUrl(locale, "/tools/") },
      ])} />
      <JsonLd data={collectionPageSchema(title, description, absoluteLocalizedUrl(locale, "/tools/"))} />
      <JsonLd data={itemListSchema(title, itemList)} />

      <nav className="mb-5 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "全部工具" : "All Tools"}</span>
      </nav>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            {description}
          </p>
        </div>
        <ToolSearch tools={searchItems} locale={locale} />
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat.key}
            href={localizedPath(locale, `/categories/${cat.key}/`)}
            className="rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
          >
            {cat.name[locale]} · {getToolsByCategory(cat.key).length}
          </Link>
        ))}
      </div>

      <div className="mt-8 space-y-10">
        {CATEGORIES.map((cat) => {
          return (
            <section key={cat.key}>
              <div className="mb-3 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-black text-slate-950">{cat.name[locale]}</h2>
                  <p className="mt-1 text-sm text-slate-600">{cat.description[locale]}</p>
                </div>
                <Link href={localizedPath(locale, `/categories/${cat.key}/`)} className="text-sm font-bold text-teal-700 hover:text-teal-800">
                  {isZh ? "进入分类" : "Open category"}
                </Link>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <ToolCatalog tools={searchItems} category={cat.key} locale={locale} />
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

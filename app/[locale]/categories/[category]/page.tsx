import type { Metadata } from "next";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";
import { getToolsByCategory } from "@/data/tools-registry";
import { CATEGORIES, getCategoryByKey } from "@/data/categories";
import ToolCard from "@/components/tools/ToolCard";
import { JsonLd, breadcrumbSchema } from "@/components/seo/JsonLd";

export async function generateStaticParams() {
  return CATEGORIES.flatMap((cat) =>
    LOCALES.map((locale) => ({ locale, category: cat.key }))
  );
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; category: string }> }): Promise<Metadata> {
  const { locale: rawLocale, category } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const cat = getCategoryByKey(category);
  if (!cat) return {};
  return {
    title: `${cat.name[locale]} | toolconv`,
    description: cat.description[locale],
    alternates: {
      canonical: `https://toolconv.com/${locale}/categories/${category}/`,
      languages: Object.fromEntries([
        ...LOCALES.map((l) => [l, `https://toolconv.com/${l}/categories/${category}/`]),
        ["x-default", `https://toolconv.com/en/categories/${category}/`],
      ]),
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<{ locale: string; category: string }> }) {
  const { locale: rawLocale, category: catKey } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const cat = getCategoryByKey(catKey);
  if (!cat) return <div className="p-8 text-center text-gray-400">Category not found</div>;

  const tools = getToolsByCategory(catKey);
  const otherCats = CATEGORIES.filter((c) => c.key !== catKey).slice(0, 4);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: "Home", url: `https://toolconv.com/${locale}/` },
        { name: cat.name[locale], url: `https://toolconv.com/${locale}/categories/${catKey}/` },
      ])} />
      <nav className="mb-6 text-sm text-gray-500">
        <Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-300">{cat.name[locale]}</span>
      </nav>

      <div className="mb-4 text-4xl">{cat.icon}</div>
      <h1 className="mb-2 text-3xl font-extrabold text-gray-100">{cat.name[locale]}</h1>
      <p className="mb-8 text-gray-400">{cat.description[locale]} ({tools.length} {isZh ? "个工具" : "tools"})</p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} locale={locale} />
        ))}
      </div>

      <div className="mt-12">
        <h2 className="mb-4 text-lg font-bold text-gray-100">{isZh ? "其他分类" : "Other Categories"}</h2>
        <div className="flex flex-wrap gap-3">
          {otherCats.map((c) => (
            <Link key={c.key} href={`/${locale}/categories/${c.key}/`} className="rounded-md border border-gray-700 px-3 py-2 text-sm text-gray-300 hover:border-teal-500 hover:text-teal-400">
              {c.icon} {c.name[locale]}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

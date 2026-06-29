import type { Metadata } from "next";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";
import { ALL_TOOLS, getToolsByCategory } from "@/data/tools-registry";
import { CATEGORIES } from "@/data/categories";
import ToolCard from "@/components/tools/ToolCard";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "全部工具 | toolconv" : "All Tools | toolconv",
    description: isZh ? "浏览 toolconv 所有免费在线工具。" : "Browse all free online tools on toolconv.",
  };
}

export default async function AllToolsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <nav className="mb-6 text-sm text-gray-500">
        <Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-300">{isZh ? "全部工具" : "All Tools"}</span>
      </nav>
      <h1 className="mb-2 text-3xl font-extrabold text-gray-100">{isZh ? "全部工具" : "All Tools"}</h1>
      <p className="mb-8 text-gray-400">{ALL_TOOLS.length} {isZh ? "个免费在线工具" : "free online tools"}</p>
      {CATEGORIES.map((cat) => {
        const tools = getToolsByCategory(cat.key);
        return (
          <section key={cat.key} className="mb-10">
            <h2 className="mb-4 text-xl font-bold text-gray-100">{cat.icon} {cat.name[locale]} ({tools.length})</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
              {tools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} locale={locale} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}

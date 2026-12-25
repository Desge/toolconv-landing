import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { STATIC_PAGES, getStaticPageDescription, getStaticPageTitle, type StaticPageKey } from "@/data/static-pages";
import ContentBlockView from "./ContentBlocks";
import ContactForm from "./ContactForm";

export { getStaticPageDescription, getStaticPageTitle };

// 信任页布局：标题、更新日期、SSR 正文块；联系页在正文后挂载纯客户端 mailto 表单。
export default function StaticPageContent({ page, locale }: { page: StaticPageKey; locale: Locale }) {
  const copy = STATIC_PAGES[page];
  const isZh = locale === "zh";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link prefetch={false} href="/" className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{copy.title[locale]}</span>
      </nav>
      <article className="rounded-lg border border-slate-200 bg-white p-6 md:p-8">
        <header className="border-b border-slate-200 pb-5">
          <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{copy.title[locale]}</h1>
          <p className="mt-3 text-sm text-slate-500">
            Last updated {copy.updated} · toolconv.com
          </p>
        </header>
        <div className="mt-2">
          {copy.blocks.map((block, index) => (
            <ContentBlockView key={index} block={block} index={index} />
          ))}
        </div>
        {page === "contact" ? <ContactForm /> : null}
      </article>
    </div>
  );
}

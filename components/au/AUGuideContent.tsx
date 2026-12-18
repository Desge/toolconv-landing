import Link from "@/components/common/AppLink";
import { getAuPage } from "@/data/au-pages";
import { getAuGuideContent } from "@/data/au-guides";
import { localizedPath, type Locale } from "@/lib/locale";

// 澳洲指南与产品抵扣页共用正文：英中使用同一数据结构与版式，保证结构与文案一一对应。
export default function AUGuideContent({ slug, locale }: { slug: string; locale: Locale }) {
  const page = getAuPage(slug);
  const guide = getAuGuideContent(slug);
  if (!page || !guide) return null;

  const isZh = locale === "zh";

  return (
    <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-black text-slate-950">{isZh ? "快速回答" : "Quick answer"}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">{page.page[locale].desc}</p>

      {guide.sections.map((section) => (
        <section key={section.heading.en} className="mt-6">
          <h3 className="font-black text-slate-950">{section.heading[locale]}</h3>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
            {section.items.map((item) => (
              <li key={item.en}>{item[locale]}</li>
            ))}
          </ul>
        </section>
      ))}

      <p className="mt-5">
        <Link
          href={localizedPath(locale, "/au/eofy-tax-savings-calculator/")}
          className="inline-block text-sm font-bold text-teal-700 hover:text-teal-800 hover:underline"
        >
          {isZh ? "使用 EOFY 省税计算器 →" : "Use the EOFY Tax Savings Calculator →"}
        </Link>
      </p>
    </div>
  );
}

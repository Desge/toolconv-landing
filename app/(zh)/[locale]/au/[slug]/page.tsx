import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import AURelatedLinks from "@/components/au/AURelatedLinks";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, localizedPath } from "@/lib/locale";
import EOFYSavingsContent from "@/components/au/EOFYSavingsContent";
import WFHDeductionContent from "@/components/au/WFHDeductionContent";
import ChecklistContent from "@/components/au/ChecklistContent";
import AUGuideContent from "@/components/au/AUGuideContent";
import { JsonLd, faqSchema, breadcrumbSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import { AU_PAGE_SLUGS, getAuPage } from "@/data/au-pages";

export const dynamicParams = false;

export async function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => AU_PAGE_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const page = getAuPage(slug);
  if (!page) return {};
  return {
    title: `${page.page[locale].title} | toolconv`,
    description: page.page[locale].desc,
    alternates: {
      canonical: absoluteLocalizedUrl(locale, `/au/${slug}/`),
      languages: localizedAlternates(`/au/${slug}/`),
    },
  };
}

function CalculatorSection({ slug }: { slug: string }) {
  if (slug === "eofy-tax-savings-calculator") return <EOFYSavingsContent />;
  if (slug === "work-from-home-deduction-calculator") return <WFHDeductionContent />;
  if (slug === "tax-return-checklist-2026") return <ChecklistContent />;
  return null;
}

export default async function AUToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const page = getAuPage(slug);

  if (!page) notFound();

  const copy = page.page[locale];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "澳洲税务" : "AU Tax", url: absoluteLocalizedUrl(locale, "/au/") },
        { name: copy.title, url: absoluteLocalizedUrl(locale, `/au/${slug}/`) },
      ])} />
      {(page.type === "calculator" || page.type === "checklist") && (
        <JsonLd data={softwareAppSchema(copy.title, copy.desc, absoluteLocalizedUrl(locale, `/au/${slug}/`))} />
      )}
      <JsonLd data={faqSchema([
        { q: isZh ? `${page.page.zh.title}免费吗？` : `Is this calculator free?`, a: isZh ? "是的，toolconv 所有工具完全免费。" : "Yes, all toolconv tools are completely free." },
        { q: isZh ? "这是税务建议吗？" : "Is this tax advice?", a: isZh ? "不是，仅供参考。请咨询注册税务代理。" : "No, this is for educational purposes only. Consult a registered tax agent." },
      ])} />
      <nav className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/au/")} className="hover:text-teal-700">🇦🇺 {isZh ? "澳洲税务" : "AU Tax"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{copy.title}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{copy.title}</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">{copy.desc}</p>

      {/* 渲染计算器/清单或指南主体 */}
      <div className="mt-6">
        {(page.type === "calculator" || page.type === "checklist") ? (
          <CalculatorSection slug={slug} />
        ) : (
          <AUGuideContent slug={slug} locale={locale} />
        )}
      </div>

      {/* 同语言相关工具互链与返回专区入口 */}
      <AURelatedLinks locale={locale} currentSlug={slug} />

      <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm leading-6 text-amber-900">
          ⚠️ {isZh ? "此计算器仅供一般教育目的，不构成税务建议。请务必查阅 ATO 官方指引或咨询注册税务代理。" : "This calculator is for general educational purposes only and is not tax advice. Always check the ATO guidance or speak with a registered tax agent."}
        </p>
      </div>
    </div>
  );
}

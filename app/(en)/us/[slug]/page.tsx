import Link from "@/components/common/AppLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import USCalculatorSection from "@/components/us/USCalculatorSection";
import USGuideContent from "@/components/us/USGuideContent";
import USRelatedLinks from "@/components/us/USRelatedLinks";
import { US_PAGE_SLUGS, getUsPage } from "@/data/us-pages";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

export const dynamicParams = false;

export async function generateStaticParams() {
  return US_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getUsPage(slug);
  if (!page) return {};
  const copy = page.page.en;
  return {
    title: `${copy.title} | toolconv`,
    description: copy.desc,
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`),
      languages: localizedAlternates(`/us/${slug}/`),
    },
  };
}

export default async function USToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getUsPage(slug);

  if (!page) notFound();

  const copy = page.page.en;

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <JsonLd data={breadcrumbSchema([
          { name: "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
          { name: "US Finance", url: absoluteLocalizedUrl(DEFAULT_LOCALE, "/us/") },
          { name: copy.title, url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`) },
        ])} />
        {page.type === "calculator" && (
          <JsonLd data={softwareAppSchema(copy.title, copy.desc, absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`))} />
        )}
        {page.type === "guide" && (
          <JsonLd data={{
            "@context": "https://schema.org",
            "@type": "Article",
            headline: copy.title,
            description: copy.desc,
            url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/us/${slug}/`),
          }} />
        )}
        <JsonLd data={faqSchema([
          { q: `Is the ${copy.title} free to use?`, a: `Yes, the ${copy.title} on toolconv is completely free and requires no sign-up.` },
          { q: "Is this financial advice?", a: "No. All results are educational estimates only and are not financial or tax advice. Consult a licensed financial advisor." },
          { q: "Are the formulas reliable?", a: "Calculations use standard finance formulas (compound interest, amortization, PMT) and are mathematically correct. Actual returns depend on market performance." },
        ])} />

        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <Link href={localizedPath(DEFAULT_LOCALE)} className="hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <Link href={localizedPath(DEFAULT_LOCALE, "/us/")} className="hover:text-teal-700">US Finance</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-700">{copy.title}</span>
        </nav>

        <h1 className="text-3xl font-black tracking-tight text-slate-950">{copy.title}</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{copy.desc}</p>

        {/* 计算器与指南主体：按页面类型单次渲染，避免总览页重复输出 */}
        <div className="mt-6">
          {page.type === "calculator" ? (
            <USCalculatorSection slug={slug} locale={DEFAULT_LOCALE} />
          ) : slug === "net-worth-tracker" ? (
            <>
              <USCalculatorSection slug={slug} locale={DEFAULT_LOCALE} />
              <div className="mt-6">
                <USGuideContent slug={slug} locale={DEFAULT_LOCALE} />
              </div>
            </>
          ) : (
            <USGuideContent slug={slug} locale={DEFAULT_LOCALE} />
          )}
        </div>

        {/* 同语言语义互链（6 项无自链）及返回美国金融专区入口 */}
        <USRelatedLinks locale={DEFAULT_LOCALE} currentSlug={slug} />

        <p className="mt-4 rounded border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          ⚠️ Educational estimates only. Not financial or tax advice. For tax-related items, check the current IRS limits and consult a licensed financial advisor.
        </p>
      </div>
    </SiteFrame>
  );
}

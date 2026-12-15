import Link from "@/components/common/AppLink";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import AURelatedLinks from "@/components/au/AURelatedLinks";
import EOFYSavingsContent from "@/components/au/EOFYSavingsContent";
import WFHDeductionContent from "@/components/au/WFHDeductionContent";
import ChecklistContent from "@/components/au/ChecklistContent";
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import { AU_PAGE_SLUGS, getAuPage } from "@/data/au-pages";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

export const dynamicParams = false;

export async function generateStaticParams() {
  return AU_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getAuPage(slug);
  if (!page) return {};

  return {
    title: `${page.page.en.title} | toolconv`,
    description: page.page.en.desc,
    alternates: {
      canonical: absoluteLocalizedUrl(DEFAULT_LOCALE, `/au/${slug}/`),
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

function GuideSection({ slug }: { slug: string }) {
  const page = getAuPage(slug);
  if (!page) return null;

  return (
    <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 md:p-8">
      <h2 className="text-xl font-black text-slate-950">Quick answer</h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">{page.page.en.desc}</p>
      <h3 className="mt-6 font-black text-slate-950">Key rules</h3>
      <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
        <li>The item must be connected to earning assessable income.</li>
        <li>You need records such as receipts and work-use calculations.</li>
        <li>Assets over $300 are generally depreciated rather than claimed immediately.</li>
      </ul>
      <Link href={localizedPath(DEFAULT_LOCALE, "/au/eofy-tax-savings-calculator/")} className="mt-5 inline-block text-sm font-bold text-teal-700 hover:text-teal-800">
        Use the EOFY Tax Savings Calculator
      </Link>
    </div>
  );
}

export default async function AUToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = getAuPage(slug);

  if (!page) notFound();

  const copy = page.page.en;

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <JsonLd data={breadcrumbSchema([
          { name: "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
          { name: "AU Tax", url: absoluteLocalizedUrl(DEFAULT_LOCALE, "/au/") },
          { name: copy.title, url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/au/${slug}/`) },
        ])} />
        {(page.type === "calculator" || page.type === "checklist") && (
          <JsonLd data={softwareAppSchema(copy.title, copy.desc, absoluteLocalizedUrl(DEFAULT_LOCALE, `/au/${slug}/`))} />
        )}
        <JsonLd data={faqSchema([
          { q: "Is this calculator free?", a: "Yes, all toolconv tools are free." },
          { q: "Is this tax advice?", a: "No, this is for educational purposes only. Consult a registered tax agent." },
        ])} />

        <nav className="mb-6 text-sm text-slate-500">
          <Link href={localizedPath(DEFAULT_LOCALE)} className="hover:text-teal-700">Home</Link>
          <span className="mx-2">/</span>
          <Link href={localizedPath(DEFAULT_LOCALE, "/au/")} className="hover:text-teal-700">AU Tax</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-slate-700">{copy.title}</span>
        </nav>

        <h1 className="text-3xl font-black tracking-tight text-slate-950">{copy.title}</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{copy.desc}</p>

        <div className="mt-6">
          {(page.type === "calculator" || page.type === "checklist") ? <CalculatorSection slug={slug} /> : <GuideSection slug={slug} />}
        </div>

        {/* 补齐与中文版对齐的同语言相关工具互链与返回专区入口 */}
        <AURelatedLinks locale={DEFAULT_LOCALE} currentSlug={slug} />

        <p className="mt-6 rounded border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          This page is for general educational purposes only and is not tax advice. Always check ATO guidance or speak with a registered tax agent.
        </p>
      </div>
    </SiteFrame>
  );
}

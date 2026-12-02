import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteFrame from "@/components/layout/SiteFrame";
import EOFYSavingsContent from "@/components/au/EOFYSavingsContent";
import WFHDeductionContent from "@/components/au/WFHDeductionContent";
import ChecklistContent from "@/components/au/ChecklistContent";
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import { DEFAULT_LOCALE, absoluteLocalizedUrl, localizedAlternates, localizedPath } from "@/lib/locale";

const AU_PAGES: Record<string, { title: string; desc: string; type: "calculator" | "checklist" | "guide" | "product" }> = {
  "eofy-tax-savings-calculator": {
    title: "EOFY Tax Savings Calculator Australia 2026",
    desc: "Estimate how much tax you could save on EOFY sale purchases. Enter the sale price, work-use percentage, and income bracket.",
    type: "calculator",
  },
  "work-from-home-deduction-calculator": {
    title: "Work From Home Deduction Calculator Australia 2026",
    desc: "Calculate your WFH deduction using the ATO fixed rate method for 2025-26.",
    type: "calculator",
  },
  "tax-return-checklist-2026": {
    title: "Australia Tax Return Checklist 2026",
    desc: "Make sure you do not miss key tax documents, deductions, and preparation dates.",
    type: "checklist",
  },
  "eofy-work-purchase-guide": {
    title: "EOFY Work Purchases: What Can You Claim?",
    desc: "A practical guide to claiming work-related purchases at tax time in Australia.",
    type: "guide",
  },
  "macbook-tax-deduction-australia": {
    title: "MacBook Tax Deduction Australia: Can You Claim?",
    desc: "Rules, examples, and tax-saving estimates for claiming a MacBook in Australia.",
    type: "product",
  },
  "laptop-tax-deduction-australia": {
    title: "Laptop Tax Deduction Australia: Can You Claim?",
    desc: "Rules, depreciation, and examples for claiming a laptop in Australia.",
    type: "product",
  },
  "monitor-tax-deduction-australia": {
    title: "Monitor Tax Deduction Australia: Claim Rules & Examples",
    desc: "Monitor tax deduction rules and examples for Australian workers.",
    type: "product",
  },
  "office-chair-tax-deduction-australia": {
    title: "Office Chair Tax Deduction Australia: Can You Claim?",
    desc: "Rules for claiming home office furniture in Australia.",
    type: "product",
  },
  "headphones-tax-deduction-australia": {
    title: "Headphones Tax Deduction Australia: Are They Deductible?",
    desc: "When and how headphones may be deductible in Australia.",
    type: "product",
  },
  "phone-tax-deduction-australia": {
    title: "Phone Tax Deduction Australia: Can You Claim?",
    desc: "Work-use percentage and record keeping for claiming your phone.",
    type: "product",
  },
};

const AU_SLUGS = Object.keys(AU_PAGES);

export const dynamicParams = false;

export async function generateStaticParams() {
  return AU_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const page = AU_PAGES[slug];
  if (!page) return {};

  return {
    title: `${page.title} | toolconv`,
    description: page.desc,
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
  const page = AU_PAGES[slug];
  if (!page) return null;

  return (
    <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 md:p-8">
      <h2 className="text-xl font-black text-slate-950">Quick answer</h2>
      <p className="mt-3 text-sm leading-6 text-slate-700">{page.desc}</p>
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
  const page = AU_PAGES[slug];

  if (!page) notFound();

  return (
    <SiteFrame locale={DEFAULT_LOCALE}>
      <div className="mx-auto max-w-4xl px-4 py-8">
        <JsonLd data={breadcrumbSchema([
          { name: "Home", url: absoluteLocalizedUrl(DEFAULT_LOCALE) },
          { name: "AU Tax", url: absoluteLocalizedUrl(DEFAULT_LOCALE, "/au/") },
          { name: page.title, url: absoluteLocalizedUrl(DEFAULT_LOCALE, `/au/${slug}/`) },
        ])} />
        {(page.type === "calculator" || page.type === "checklist") && (
          <JsonLd data={softwareAppSchema(page.title, page.desc, absoluteLocalizedUrl(DEFAULT_LOCALE, `/au/${slug}/`))} />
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
          <span className="font-medium text-slate-700">{page.title}</span>
        </nav>

        <h1 className="text-3xl font-black tracking-tight text-slate-950">{page.title}</h1>
        <p className="mt-3 text-base leading-7 text-slate-600">{page.desc}</p>

        <div className="mt-6">
          {(page.type === "calculator" || page.type === "checklist") ? <CalculatorSection slug={slug} /> : <GuideSection slug={slug} />}
        </div>

        <p className="mt-6 rounded border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">
          This page is for general educational purposes only and is not tax advice. Always check ATO guidance or speak with a registered tax agent.
        </p>
      </div>
    </SiteFrame>
  );
}

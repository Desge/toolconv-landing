import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, localizedPath } from "@/lib/locale";
import EOFYSavingsContent from "@/components/au/EOFYSavingsContent";
import WFHDeductionContent from "@/components/au/WFHDeductionContent";
import ChecklistContent from "@/components/au/ChecklistContent";
import { JsonLd, faqSchema, breadcrumbSchema, softwareAppSchema } from "@/components/seo/JsonLd";

const AU_PAGES: Record<string, { en: { title: string; desc: string }; zh: { title: string; desc: string }; type: "calculator" | "checklist" | "guide" | "product" }> = {
  "eofy-tax-savings-calculator": { en: { title: "EOFY Tax Savings Calculator Australia 2026", desc: "Estimate how much tax you could save on EOFY sale purchases. Enter the sale price, work-use %, and income bracket." }, zh: { title: "EOFY 省税计算器 2026", desc: "估算 EOFY 促销购买的实际节税额。输入促销价格、工作用途比例和收入区间。" }, type: "calculator" },
  "work-from-home-deduction-calculator": { en: { title: "Work From Home Deduction Calculator Australia 2026", desc: "Calculate your WFH deduction using the ATO fixed rate method (70c/hour for 2025-26)." }, zh: { title: "居家办公抵扣计算器 2026", desc: "使用 ATO 固定费率法（2025-26 年 70 分/小时）计算居家办公抵扣额。" }, type: "calculator" },
  "tax-return-checklist-2026": { en: { title: "Australia Tax Return Checklist 2026", desc: "Make sure you don't miss any deductions this tax season. Interactive checklist with key dates." }, zh: { title: "2026 澳洲报税清单", desc: "确保这个报税季不遗漏任何抵扣项。交互式清单，含关键日期。" }, type: "checklist" },
  "eofy-work-purchase-guide": { en: { title: "EOFY Work Purchases: What Can You Claim?", desc: "A practical guide to claiming work-related purchases at tax time in Australia." }, zh: { title: "EOFY 购买指南：哪些可以抵扣？", desc: "澳洲报税季工作相关购买的实用抵扣指南。" }, type: "guide" },
  "macbook-tax-deduction-australia": { en: { title: "MacBook Tax Deduction Australia: Can You Claim?", desc: "Can you claim a MacBook on tax in Australia? Rules, examples, and how much you could save." }, zh: { title: "MacBook 澳洲税务抵扣：可以抵扣吗？", desc: "在澳洲可以抵扣 MacBook 吗？规则、示例和节省金额。" }, type: "product" },
  "laptop-tax-deduction-australia": { en: { title: "Laptop Tax Deduction Australia: Can You Claim?", desc: "Can you claim a laptop on tax in Australia? Rules, depreciation, and examples." }, zh: { title: "笔记本电脑澳洲税务抵扣：可以抵扣吗？", desc: "在澳洲可以抵扣笔记本电脑吗？规则、折旧和示例。" }, type: "product" },
  "monitor-tax-deduction-australia": { en: { title: "Monitor Tax Deduction Australia: Claim Rules & Examples", desc: "Monitor tax deduction rules and examples for Australian workers." }, zh: { title: "显示器澳洲税务抵扣：规则与示例", desc: "澳洲工作者显示器抵扣规则和示例。" }, type: "product" },
  "office-chair-tax-deduction-australia": { en: { title: "Office Chair Tax Deduction Australia: Can You Claim?", desc: "Can you claim an office chair on tax? Rules for home office furniture." }, zh: { title: "办公椅澳洲税务抵扣：可以抵扣吗？", desc: "办公椅可以抵扣吗？家用办公家具的抵扣规则。" }, type: "product" },
  "headphones-tax-deduction-australia": { en: { title: "Headphones Tax Deduction Australia: Are They Deductible?", desc: "Are headphones tax deductible in Australia? When and how to claim." }, zh: { title: "耳机澳洲税务抵扣：可以抵扣吗？", desc: "在澳洲耳机可以抵扣吗？何时及如何抵扣。" }, type: "product" },
  "phone-tax-deduction-australia": { en: { title: "Phone Tax Deduction Australia: Can You Claim?", desc: "Can you claim your phone on tax? Work-use percentage and record keeping." }, zh: { title: "手机澳洲税务抵扣：可以抵扣吗？", desc: "手机可以抵扣吗？工作用途比例和记录保存。" }, type: "product" },
};

const AU_SLUGS = Object.keys(AU_PAGES);

export const dynamicParams = false;

export async function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => AU_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const page = AU_PAGES[slug];
  if (!page) return {};
  return {
    title: `${page[locale].title} | toolconv`,
    description: page[locale].desc,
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

function GuideContent({ slug, locale }: { slug: string; locale: Locale }) {
  const isZh = locale === "zh";
  if (slug === "eofy-work-purchase-guide") {
    return (
      <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 sm:p-8 prose">
        <h2>{isZh ? "哪些 EOFY 购买可以抵扣？" : "What EOFY Purchases Can You Claim?"}</h2>
        <p>{isZh ? "在澳洲 EOFY 促销季，许多办公用品和电子产品打折。但并非所有购买都能全额抵扣。以下是关键规则：" : "During EOFY sales, many office supplies and electronics are discounted. But not all purchases are fully deductible. Here are the key rules:"}</p>
        <h3>{isZh ? "可以抵扣的项目" : "Claimable Items"}</h3>
        <ul>
          <li>{isZh ? "笔记本电脑、显示器、办公椅（工作用途比例）" : "Laptops, monitors, office chairs (work-use portion)"}</li>
          <li>{isZh ? "手机（工作用途比例的购买费用和使用费）" : "Phones (work-use portion of purchase and usage)"}</li>
          <li>{isZh ? "耳机、键盘、鼠标（主要用于工作）" : "Headphones, keyboards, mice (mainly for work)"}</li>
          <li>{isZh ? "软件订阅（工作相关）" : "Software subscriptions (work-related)"}</li>
        </ul>
        <h3>{isZh ? "关键规则" : "Key Rules"}</h3>
        <ul>
          <li>{isZh ? "$300 以下的工作用途资产可即时抵扣" : "Work-use assets under $300 can be claimed immediately"}</li>
          <li>{isZh ? "超过 $300 的资产需要折旧" : "Assets over $300 must be depreciated"}</li>
          <li>{isZh ? "抵扣额 ≠ 退款额，实际节税取决于边际税率" : "Deduction is not a refund — tax saving depends on marginal rate"}</li>
          <li>{isZh ? "必须保留收据和工作用途记录" : "You must keep receipts and work-use records"}</li>
        </ul>
      </div>
    );
  }
  // Product pages
  const page = AU_PAGES[slug];
  if (!page) return null;
  return (
    <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 sm:p-8 prose">
      <h2>{isZh ? "快速回答" : "Quick Answer"}</h2>
      <p>{page[locale].desc}</p>
      <h3>{isZh ? "关键规则" : "Key Rules"}</h3>
      <ul>
        <li>{isZh ? "必须主要用于工作用途" : "Must be primarily for work use"}</li>
        <li>{isZh ? "需要记录工作用途比例" : "Need to document work-use percentage"}</li>
        <li>{isZh ? "$300 以下可即时抵扣，超过 $300 需折旧" : "Under $300: immediate deduction. Over $300: depreciate"}</li>
        <li>{isZh ? "保留购买收据" : "Keep purchase receipts"}</li>
      </ul>
      <h3>{isZh ? "用计算器估算你的节税额" : "Estimate Your Tax Saving"}</h3>
      <p>
        <Link href={localizedPath(locale, "/au/eofy-tax-savings-calculator/")} className="text-teal-700 hover:underline font-bold">
          {isZh ? "使用 EOFY 省税计算器 →" : "Use EOFY Tax Savings Calculator →"}
        </Link>
      </p>
    </div>
  );
}

export default async function AUToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const page = AU_PAGES[slug];

  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "澳洲税务" : "AU Tax", url: absoluteLocalizedUrl(locale, "/au/") },
        { name: page[locale].title, url: absoluteLocalizedUrl(locale, `/au/${slug}/`) },
      ])} />
      {(page.type === "calculator" || page.type === "checklist") && (
        <JsonLd data={softwareAppSchema(page[locale].title, page[locale].desc, absoluteLocalizedUrl(locale, `/au/${slug}/`))} />
      )}
      <JsonLd data={faqSchema([
        { q: isZh ? `${page.zh.title}免费吗？` : `Is this calculator free?`, a: isZh ? "是的，toolconv 所有工具完全免费。" : "Yes, all toolconv tools are completely free." },
        { q: isZh ? "这是税务建议吗？" : "Is this tax advice?", a: isZh ? "不是，仅供参考。请咨询注册税务代理。" : "No, this is for educational purposes only. Consult a registered tax agent." },
      ])} />
      <nav className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/au/")} className="hover:text-teal-700">🇦🇺 {isZh ? "澳洲税务" : "AU Tax"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{page[locale].title}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{page[locale].title}</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">{page[locale].desc}</p>

      {/* Render calculator/checklist or guide content */}
      <CalculatorSection slug={slug} />
      {(page.type === "guide" || page.type === "product") && <GuideContent slug={slug} locale={locale} />}

      {/* Related AU pages */}
      <div className="mt-8">
        <h2 className="mb-3 text-lg font-black text-slate-950">{isZh ? "相关工具" : "Related Tools"}</h2>
        <div className="flex flex-wrap gap-3">
          {AU_SLUGS.filter((s) => s !== slug).slice(0, 4).map((s) => (
            <Link key={s} href={localizedPath(locale, `/au/${s}/`)} className="rounded border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700">
              {AU_PAGES[s][locale].title}
            </Link>
          ))}
        </div>
      </div>

      <Link href={localizedPath(locale, "/au/")} className="mt-6 inline-block text-sm font-bold text-teal-700 hover:text-teal-800">
        &larr; {isZh ? "返回澳洲税务专区" : "Back to AU Tax Tools"}
      </Link>

      <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm leading-6 text-amber-900">
          ⚠️ {isZh ? "此计算器仅供一般教育目的，不构成税务建议。请务必查阅 ATO 官方指引或咨询注册税务代理。" : "This calculator is for general educational purposes only and is not tax advice. Always check the ATO guidance or speak with a registered tax agent."}
        </p>
      </div>
    </div>
  );
}

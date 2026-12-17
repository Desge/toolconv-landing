import Link from "@/components/common/AppLink";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { JsonLd, breadcrumbSchema, faqSchema, softwareAppSchema } from "@/components/seo/JsonLd";
import USCalculatorSection from "@/components/us/USCalculatorSection";
import USGuideContent from "@/components/us/USGuideContent";
import USRelatedLinks from "@/components/us/USRelatedLinks";
import { US_PAGE_SLUGS, getUsPage } from "@/data/us-pages";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, localizedPath } from "@/lib/locale";

export const dynamicParams = false;

export async function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => US_PAGE_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const page = getUsPage(slug);
  if (!page) return {};
  const copy = page.page[locale];
  return {
    title: `${copy.title} | toolconv`,
    description: copy.desc,
    alternates: {
      canonical: absoluteLocalizedUrl(locale, `/us/${slug}/`),
      languages: localizedAlternates(`/us/${slug}/`),
    },
  };
}

// FAQ 每页 ≥3 条，首句自包含
function buildFaqs(title: string, locale: Locale): { q: string; a: string }[] {
  const isZh = locale === "zh";
  return [
    {
      q: isZh ? `${title}是免费的吗？` : `Is the ${title} free to use?`,
      a: isZh
        ? `是的，toolconv 的 ${title} 完全免费，无需注册。`
        : `Yes, the ${title} on toolconv is completely free and requires no sign-up.`,
    },
    {
      q: isZh ? "这是财务建议吗？" : "Is this financial advice?",
      a: isZh
        ? "不是，所有结果仅供教育参考，不构成财务或税务建议。请咨询持牌财务顾问。"
        : "No. All results are educational estimates only and are not financial or tax advice. Consult a licensed financial advisor.",
    },
    {
      q: isZh ? "计算公式可靠吗？" : "Are the formulas reliable?",
      a: isZh
        ? "计算基于标准金融公式（复利、摊销、PMT），数学正确。但实际收益受市场波动影响。"
        : "Calculations use standard finance formulas (compound interest, amortization, PMT) and are mathematically correct. Actual returns depend on market performance.",
    },
  ];
}

export default async function USToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const page = getUsPage(slug);

  if (!page) notFound();

  const copy = page.page[locale];

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "美国金融" : "US Finance", url: absoluteLocalizedUrl(locale, "/us/") },
        { name: copy.title, url: absoluteLocalizedUrl(locale, `/us/${slug}/`) },
      ])} />
      {page.type === "calculator" && (
        <JsonLd data={softwareAppSchema(copy.title, copy.desc, absoluteLocalizedUrl(locale, `/us/${slug}/`))} />
      )}
      {page.type === "guide" && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: copy.title,
          description: copy.desc,
          url: absoluteLocalizedUrl(locale, `/us/${slug}/`),
        }} />
      )}
      <JsonLd data={faqSchema(buildFaqs(copy.title, locale))} />

      <nav aria-label={isZh ? "面包屑导航" : "Breadcrumb"} className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/us/")} className="hover:text-teal-700">{isZh ? "美国金融" : "US Finance"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{copy.title}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{copy.title}</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">{copy.desc}</p>

      {/* 计算器与指南主体：按页面类型单次渲染，避免总览页重复输出 */}
      <div className="mt-6">
        {page.type === "calculator" ? (
          <USCalculatorSection slug={slug} locale={locale} />
        ) : slug === "net-worth-tracker" ? (
          <>
            <USCalculatorSection slug={slug} locale={locale} />
            <div className="mt-6">
              <USGuideContent slug={slug} locale={locale} />
            </div>
          </>
        ) : (
          <USGuideContent slug={slug} locale={locale} />
        )}
      </div>

      {/* 同语言语义互链（6 项无自链）及返回美国金融专区入口 */}
      <USRelatedLinks locale={locale} currentSlug={slug} />

      <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm leading-6 text-amber-900">
          ⚠️ {isZh
            ? "此计算器仅供一般教育目的，不构成财务或税务建议。涉及税法的内容请查阅当年 IRS 官方限额并咨询持牌财务顾问。"
            : "Educational estimates only. Not financial or tax advice. For tax-related items, check the current IRS limits and consult a licensed financial advisor."}
        </p>
      </div>
    </div>
  );
}

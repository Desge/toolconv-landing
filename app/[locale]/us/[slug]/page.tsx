import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { DEFAULT_LOCALE, PREFIXED_LOCALES, absoluteLocalizedUrl, isValidLocale, localizedAlternates, localizedPath } from "@/lib/locale";
import CompoundGrowthCalculator from "@/components/us/CompoundGrowthCalculator";
import Four01kCalculator from "@/components/us/Four01kCalculator";
import EmergencyFundCalculator from "@/components/us/EmergencyFundCalculator";
import DebtAvalancheCalculator from "@/components/us/DebtAvalancheCalculator";
import MortgagePayoffCalculator from "@/components/us/MortgagePayoffCalculator";
import SavingsGoalCalculator from "@/components/us/SavingsGoalCalculator";
import FireCalculator from "@/components/us/FireCalculator";
import NetWorthCalculator from "@/components/us/NetWorthCalculator";
import { JsonLd, faqSchema, breadcrumbSchema, softwareAppSchema } from "@/components/seo/JsonLd";

// US_PAGES 字典：结构对齐 AU_PAGES（en/zh + type）
const US_PAGES: Record<
  string,
  { en: { title: string; desc: string }; zh: { title: string; desc: string }; type: "calculator" | "guide" }
> = {
  "roth-ira-compound-growth": {
    en: { title: "Roth IRA Compound Growth Calculator", desc: "Project how your Roth IRA can grow with compound interest. Enter your starting balance, annual contribution, years, and expected return." },
    zh: { title: "Roth IRA 复利增长计算器", desc: "投影 Roth IRA 复利增长。输入初始本金、年供款、年限和预期收益率。" },
    type: "calculator",
  },
  "401k-retirement-estimator": {
    en: { title: "401(k) Retirement Estimator", desc: "Estimate your 401(k) balance at retirement with employer match. Enter salary, contribution rate, match, years, and return." },
    zh: { title: "401(k) 退休估算器", desc: "含雇主匹配的 401(k) 退休余额估算。输入年薪、自缴比例、雇主匹配、年限和收益率。" },
    type: "calculator",
  },
  "hsa-compound-growth": {
    en: { title: "HSA Investment Growth Calculator", desc: "Project HSA investment growth with compound interest. Learn the triple tax advantage. You enter your own contribution and return." },
    zh: { title: "HSA 投资增长计算器", desc: "投影 HSA 投资复利增长，了解三重税优惠。由你输入供款额和收益率。" },
    type: "calculator",
  },
  "emergency-fund-calculator": {
    en: { title: "Emergency Fund Calculator", desc: "Calculate your emergency fund target: monthly expenses times 3 to 12 months of coverage." },
    zh: { title: "应急基金计算器", desc: "计算应急基金目标：月支出 × 3 到 12 个月的覆盖期。" },
    type: "calculator",
  },
  "debt-avalanche-calculator": {
    en: { title: "Debt Avalanche Calculator", desc: "Pay off debts highest-interest first to minimize total interest. Add all debts and your monthly budget." },
    zh: { title: "债务雪崩法计算器", desc: "按利率从高到低还款以最小化总利息。添加所有债务和每月还款预算。" },
    type: "calculator",
  },
  "mortgage-payoff-calculator": {
    en: { title: "Mortgage Payoff Calculator", desc: "See how much interest you save by paying extra principal each month. Compare standard vs. accelerated payoff." },
    zh: { title: "提前还贷节省利息计算器", desc: "查看每月额外还本金可节省多少利息。对比标准还款与加速还款。" },
    type: "calculator",
  },
  "savings-goal-calculator": {
    en: { title: "Savings Goal Calculator", desc: "Find out how much to save each month to reach your goal. Enter target amount, timeframe, and expected return." },
    zh: { title: "储蓄目标计算器", desc: "计算每月需存多少才能达成目标。输入目标金额、期限和预期收益率。" },
    type: "calculator",
  },
  "net-worth-tracker": {
    en: { title: "Net Worth Tracker Guide", desc: "Track your net worth: assets minus liabilities. A simple calculator plus guidance on what to include." },
    zh: { title: "净资产追踪指南", desc: "追踪净资产：资产减负债。含简单计算器和应纳入项目的指引。" },
    type: "guide",
  },
  "financial-independence-calculator": {
    en: { title: "FIRE Number Calculator", desc: "Calculate your FIRE number: annual expenses times 25 (the 4% rule). See how much you need to retire early." },
    zh: { title: "FIRE 数字计算器", desc: "计算 FIRE 数字：年支出 × 25（4% 规则）。查看提前退休所需净资产。" },
    type: "calculator",
  },
  "us-financial-calculators-guide": {
    en: { title: "US Financial Calculators Guide", desc: "An overview of free US personal finance calculators: retirement, debt, savings, and FIRE planning." },
    zh: { title: "美国金融计算器总览", desc: "免费美国个人金融计算器总览：退休、债务、储蓄和 FIRE 规划。" },
    type: "guide",
  },
};

const US_SLUGS = Object.keys(US_PAGES);

export const dynamicParams = false;

export async function generateStaticParams() {
  return PREFIXED_LOCALES.flatMap((locale) => US_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const page = US_PAGES[slug];
  if (!page) return {};
  return {
    title: `${page[locale].title} | toolconv`,
    description: page[locale].desc,
    alternates: {
      canonical: absoluteLocalizedUrl(locale, `/us/${slug}/`),
      languages: localizedAlternates(`/us/${slug}/`),
    },
  };
}

function CalculatorSection({ slug }: { slug: string }) {
  switch (slug) {
    case "roth-ira-compound-growth":
      return (
        <CompoundGrowthCalculator
          preset={{
            principalLabel: "Initial Balance",
            contributionLabel: "Annual Contribution",
            hint: "Check the current IRS contribution limit for the year. This tool does not enforce limits.",
            defaultPrincipal: 6000,
            defaultContribution: 7000,
            defaultYears: 30,
            defaultRate: 7,
          }}
        />
      );
    case "401k-retirement-estimator":
      return <Four01kCalculator />;
    case "hsa-compound-growth":
      return (
        <CompoundGrowthCalculator
          preset={{
            principalLabel: "Current HSA Balance",
            contributionLabel: "Annual Contribution",
            hint: "Check the current IRS HSA contribution limit for the year. This tool does not enforce limits.",
            defaultPrincipal: 2000,
            defaultContribution: 4150,
            defaultYears: 25,
            defaultRate: 7,
          }}
        />
      );
    case "emergency-fund-calculator":
      return <EmergencyFundCalculator />;
    case "debt-avalanche-calculator":
      return <DebtAvalancheCalculator />;
    case "mortgage-payoff-calculator":
      return <MortgagePayoffCalculator />;
    case "savings-goal-calculator":
      return <SavingsGoalCalculator />;
    case "financial-independence-calculator":
      return <FireCalculator />;
    case "net-worth-tracker":
      return <NetWorthCalculator />;
    default:
      return null;
  }
}

function GuideContent({ slug, locale }: { slug: string; locale: Locale }) {
  const isZh = locale === "zh";
  if (slug === "us-financial-calculators-guide") {
    return (
      <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 sm:p-8">
        <h2>{isZh ? "美国个人金融计算器总览" : "US Personal Finance Calculators Overview"}</h2>
        <p>
          {isZh
            ? "toolconv 提供一系列免费美国个人金融计算器，覆盖退休规划、债务偿还、储蓄目标和财务独立。所有计算器基于稳定的数学公式（复利、摊销、PMT），不依赖逐年变化的税法数字。"
            : "toolconv offers a set of free US personal finance calculators covering retirement planning, debt payoff, savings goals, and financial independence. All calculators use stable math formulas (compound interest, amortization, PMT) and do not depend on year-specific tax figures."}
        </p>
        <h3>{isZh ? "退休与投资" : "Retirement & Investing"}</h3>
        <ul>
          <li>{isZh ? "Roth IRA 复利增长投影" : "Roth IRA compound growth projection"}</li>
          <li>{isZh ? "401(k) 退休余额估算（含雇主匹配）" : "401(k) balance estimator with employer match"}</li>
          <li>{isZh ? "HSA 投资增长（三重税优惠）" : "HSA investment growth (triple tax advantage)"}</li>
        </ul>
        <h3>{isZh ? "债务与储蓄" : "Debt & Savings"}</h3>
        <ul>
          <li>{isZh ? "债务雪崩法还款排序" : "Debt avalanche payoff ordering"}</li>
          <li>{isZh ? "提前还贷节省利息" : "Mortgage payoff interest savings"}</li>
          <li>{isZh ? "应急基金目标" : "Emergency fund target"}</li>
          <li>{isZh ? "储蓄目标月供反推" : "Savings goal monthly contribution"}</li>
        </ul>
        <h3>{isZh ? "净资产与 FIRE" : "Net Worth & FIRE"}</h3>
        <ul>
          <li>{isZh ? "净资产追踪（资产 - 负债）" : "Net worth tracker (assets minus liabilities)"}</li>
          <li>{isZh ? "FIRE 数字（4% 规则）" : "FIRE number (4% rule)"}</li>
        </ul>
      </div>
    );
  }
  if (slug === "net-worth-tracker") {
    return (
      <div className="mx-auto max-w-2xl rounded border border-slate-200 bg-white p-6 sm:p-8">
        <h2>{isZh ? "什么是净资产？" : "What Is Net Worth?"}</h2>
        <p>
          {isZh
            ? "净资产 = 总资产 - 总负债。它是衡量个人财务健康最直接的指标。资产包括现金、投资、房产、车辆等；负债包括房贷、车贷、信用卡余额、学生贷款等。"
            : "Net worth equals total assets minus total liabilities. It is the most direct measure of personal financial health. Assets include cash, investments, real estate, and vehicles; liabilities include mortgages, car loans, credit card balances, and student loans."}
        </p>
        <h3>{isZh ? "如何追踪" : "How to Track"}</h3>
        <ul>
          <li>{isZh ? "每季度更新一次资产和负债清单" : "Update your assets and liabilities list each quarter"}</li>
          <li>{isZh ? "区分流动资产（现金、股票）与固定资产（房产）" : "Separate liquid assets (cash, stocks) from fixed assets (real estate)"}</li>
          <li>{isZh ? "关注趋势而非短期波动" : "Focus on the trend rather than short-term fluctuations"}</li>
          <li>{isZh ? "净资产为负时优先还高息债务" : "If net worth is negative, prioritize paying off high-interest debt"}</li>
        </ul>
      </div>
    );
  }
  return null;
}

// FAQ 每页 ≥3 条，首句自包含
function faqs(slug: string, locale: Locale): { q: string; a: string }[] {
  const isZh = locale === "zh";
  const page = US_PAGES[slug];
  const base = [
    {
      q: isZh ? `${page.zh.title}是免费的吗？` : `Is the ${page.en.title} free to use?`,
      a: isZh
        ? `是的，toolconv 的 ${page.zh.title} 完全免费，无需注册。`
        : `Yes, the ${page.en.title} on toolconv is completely free and requires no sign-up.`,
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
  return base;
}

export default async function USToolPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale: rawLocale, slug } = await params;
  const locale: Locale = isValidLocale(rawLocale) ? rawLocale : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  const page = US_PAGES[slug];

  if (!page) notFound();

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "美国金融" : "US Finance", url: absoluteLocalizedUrl(locale, "/us/") },
        { name: page[locale].title, url: absoluteLocalizedUrl(locale, `/us/${slug}/`) },
      ])} />
      {page.type === "calculator" && (
        <JsonLd data={softwareAppSchema(page[locale].title, page[locale].desc, absoluteLocalizedUrl(locale, `/us/${slug}/`))} />
      )}
      {page.type === "guide" && (
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: page[locale].title,
          description: page[locale].desc,
          url: absoluteLocalizedUrl(locale, `/us/${slug}/`),
        }} />
      )}
      <JsonLd data={faqSchema(faqs(slug, locale))} />
      <nav className="mb-6 text-sm text-slate-500">
        <Link href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link href={localizedPath(locale, "/us/")} className="hover:text-teal-700">🇺🇸 {isZh ? "美国金融" : "US Finance"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{page[locale].title}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{page[locale].title}</h1>
      <p className="mt-3 text-base leading-7 text-slate-600">{page[locale].desc}</p>

      <div className="mt-6">
        {page.type === "calculator" ? <CalculatorSection slug={slug} /> : (
          <>
            {slug === "net-worth-tracker" && <NetWorthCalculator />}
            <div className="mt-6">
              <GuideContent slug={slug} locale={locale} />
            </div>
          </>
        )}
        {slug === "us-financial-calculators-guide" && <GuideContent slug={slug} locale={locale} />}
      </div>

      {/* 相关 US 页面 */}
      <div className="mt-8">
        <h2 className="mb-3 text-lg font-black text-slate-950">{isZh ? "相关工具" : "Related Tools"}</h2>
        <div className="flex flex-wrap gap-3">
          {US_SLUGS.filter((s) => s !== slug).slice(0, 5).map((s) => (
            <Link key={s} href={localizedPath(locale, `/us/${s}/`)} className="rounded border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700">
              {US_PAGES[s][locale].title}
            </Link>
          ))}
        </div>
      </div>

      <Link href={localizedPath(locale, "/us/")} className="mt-6 inline-block text-sm font-bold text-teal-700 hover:text-teal-800">
        &larr; {isZh ? "返回美国金融专区" : "Back to US Finance Tools"}
      </Link>

      <div className="mt-4 rounded border border-amber-200 bg-amber-50 p-4">
        <p className="text-sm leading-6 text-amber-900">
          ⚠️ {isZh ? "此计算器仅供一般教育目的，不构成财务或税务建议。涉及税法的内容请查阅当年 IRS 官方限额并咨询持牌财务顾问。" : "Educational estimates only. Not financial or tax advice. For tax-related items, check the current IRS limits and consult a licensed financial advisor."}
        </p>
      </div>
    </div>
  );
}

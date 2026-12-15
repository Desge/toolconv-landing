import Link from "@/components/common/AppLink";
import { usPagePath } from "@/data/us-pages";
import type { Locale } from "@/lib/locale";

interface GuideToolLink {
  slug: string;
  en: { label: string; detail: string };
  zh: { label: string; detail: string };
}

interface GuideCategorySection {
  enHeading: string;
  zhHeading: string;
  items: readonly GuideToolLink[];
}

// 美国金融计算器总览页三大板块与全部 9 个计算器的直达链接配置
const GUIDE_SECTIONS: readonly GuideCategorySection[] = [
  {
    enHeading: "Retirement & Investing",
    zhHeading: "退休与投资",
    items: [
      {
        slug: "roth-ira-compound-growth",
        en: { label: "Roth IRA Compound Growth Calculator", detail: "Project long-term Roth IRA compound growth." },
        zh: { label: "Roth IRA 复利增长计算器", detail: "投影 Roth IRA 复利增长与逐年余额。" },
      },
      {
        slug: "401k-retirement-estimator",
        en: { label: "401(k) Retirement Estimator", detail: "Estimate 401(k) balance at retirement with employer match." },
        zh: { label: "401(k) 退休估算器", detail: "估算含雇主匹配的 401(k) 退休账户余额。" },
      },
      {
        slug: "hsa-compound-growth",
        en: { label: "HSA Investment Growth Calculator", detail: "Model HSA investment growth and its triple tax advantage." },
        zh: { label: "HSA 投资增长计算器", detail: "测算 HSA 长期投资复利增长与三重税优惠潜力。" },
      },
    ],
  },
  {
    enHeading: "Debt & Savings",
    zhHeading: "债务与储蓄",
    items: [
      {
        slug: "debt-avalanche-calculator",
        en: { label: "Debt Avalanche Calculator", detail: "Order debts highest-interest first to minimize total interest." },
        zh: { label: "债务雪崩法计算器", detail: "按利率从高到低排序还款，尽量减少总利息。" },
      },
      {
        slug: "mortgage-payoff-calculator",
        en: { label: "Mortgage Payoff Calculator", detail: "Compare interest and time saved by paying extra monthly principal." },
        zh: { label: "提前还贷节省利息计算器", detail: "对比每月额外偿还本金可节省的利息与年限。" },
      },
      {
        slug: "emergency-fund-calculator",
        en: { label: "Emergency Fund Calculator", detail: "Calculate a 3 to 12 month emergency reserve from monthly expenses." },
        zh: { label: "应急基金计算器", detail: "根据月支出与覆盖月数设定应急储备目标。" },
      },
      {
        slug: "savings-goal-calculator",
        en: { label: "Savings Goal Calculator", detail: "Work backward to find the monthly contribution needed for your goal." },
        zh: { label: "储蓄目标计算器", detail: "按目标金额、期限与收益率反推每月需存金额。" },
      },
    ],
  },
  {
    enHeading: "Net Worth & FIRE",
    zhHeading: "净资产与 FIRE",
    items: [
      {
        slug: "net-worth-tracker",
        en: { label: "Net Worth Tracker", detail: "Measure total assets minus total liabilities and track quarterly progress." },
        zh: { label: "净资产追踪指南", detail: "用总资产减去总负债核算净资产，并按季度跟踪趋势。" },
      },
      {
        slug: "financial-independence-calculator",
        en: { label: "FIRE Number Calculator", detail: "Estimate your target portfolio with annual expenses and the 4% rule." },
        zh: { label: "FIRE 数字计算器", detail: "按退休后年支出与 4% 规则估算提前退休所需净资产。" },
      },
    ],
  },
];

// 美国金融专区指南正文（总览页与净资产追踪页共用，确保英中结构对称且仅渲染一次）
export default function USGuideContent({ slug, locale }: { slug: string; locale: Locale }) {
  const isZh = locale === "zh";

  if (slug === "us-financial-calculators-guide") {
    return (
      <article
        aria-labelledby="us-guide-overview-heading"
        className="mx-auto max-w-3xl rounded border border-slate-200 bg-white p-6 md:p-8"
      >
        <h2 id="us-guide-overview-heading" className="text-xl font-black text-slate-950">
          {isZh ? "美国个人金融计算器总览" : "US Personal Finance Calculators Overview"}
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          {isZh
            ? "toolconv 提供一系列免费美国个人金融计算器，覆盖退休规划、债务偿还、储蓄目标、净资产与财务独立。所有计算器基于稳定的数学公式（复利、摊销、PMT），不依赖逐年变化的税法数字。"
            : "toolconv offers a set of free US personal finance calculators covering retirement planning, debt payoff, savings goals, net worth, and financial independence. All calculators use stable math formulas (compound interest, amortization, PMT) and do not depend on year-specific tax figures."}
        </p>

        {GUIDE_SECTIONS.map((section) => (
          <section key={section.enHeading} className="mt-6">
            <h3 className="text-base font-black text-slate-950">
              {isZh ? section.zhHeading : section.enHeading}
            </h3>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-slate-700">
              {section.items.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={usPagePath(locale, item.slug)}
                    className="rounded font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                  >
                    {item[locale].label}
                  </Link>
                  <span>{isZh ? "：" : " — "}</span>
                  <span>{item[locale].detail}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
    );
  }

  if (slug === "net-worth-tracker") {
    return (
      <article
        aria-labelledby="us-net-worth-guide-heading"
        className="mx-auto max-w-3xl rounded border border-slate-200 bg-white p-6 md:p-8"
      >
        <h2 id="us-net-worth-guide-heading" className="text-xl font-black text-slate-950">
          {isZh ? "什么是净资产？" : "What Is Net Worth?"}
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-700">
          {isZh
            ? "净资产 = 总资产 - 总负债。它是衡量个人财务健康最直接的指标。资产包括现金、投资、房产、车辆等；负债包括房贷、车贷、信用卡余额、学生贷款等。"
            : "Net worth equals total assets minus total liabilities. It is the most direct measure of personal financial health. Assets include cash, investments, real estate, and vehicles; liabilities include mortgages, car loans, credit card balances, and student loans."}
        </p>
        <h3 className="mt-6 text-base font-black text-slate-950">
          {isZh ? "如何追踪" : "How to Track"}
        </h3>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-slate-700">
          <li>{isZh ? "每季度更新一次资产和负债清单。" : "Update your assets and liabilities list each quarter."}</li>
          <li>{isZh ? "区分流动资产（现金、股票）与固定资产（房产）。" : "Separate liquid assets (cash, stocks) from fixed assets (real estate)."}</li>
          <li>{isZh ? "关注趋势而非短期波动。" : "Focus on the trend rather than short-term fluctuations."}</li>
          <li>{isZh ? "净资产为负时优先还高息债务。" : "If net worth is negative, prioritize paying off high-interest debt."}</li>
        </ul>
      </article>
    );
  }

  return null;
}

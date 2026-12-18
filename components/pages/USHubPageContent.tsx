import Link from "@/components/common/AppLink";
import {
  US_DEBT_SAVINGS_PAGES,
  US_NETWORTH_FIRE_PAGES,
  US_RETIREMENT_PAGES,
  usPagePath,
  type UsPageItem,
} from "@/data/us-pages";
import { absoluteLocalizedUrl, localizedPath, type Locale } from "@/lib/locale";
import { JsonLd, breadcrumbSchema, collectionPageSchema, itemListSchema } from "@/components/seo/JsonLd";

interface HubGroupConfig {
  id: string;
  enTitle: string;
  zhTitle: string;
  enDesc: string;
  zhDesc: string;
  items: readonly UsPageItem[];
  columnsClass: string;
}

// 美国金融专区三大分组，顺序与 US_PAGE_SLUGS 严格保持一致
const US_HUB_GROUPS: readonly HubGroupConfig[] = [
  {
    id: "us-retirement-investing-heading",
    enTitle: "Retirement & Investing",
    zhTitle: "退休与投资",
    enDesc: "Project tax-advantaged account compounding using your own balances, contributions, and return assumptions.",
    zhDesc: "围绕 Roth IRA、401(k) 与 HSA 账户，基于你的初始本金、供款安排与预期收益率测算长期复利增长。",
    items: US_RETIREMENT_PAGES,
    columnsClass: "grid-cols-1 gap-4 md:grid-cols-3",
  },
  {
    id: "us-debt-savings-heading",
    enTitle: "Debt & Savings",
    zhTitle: "债务与储蓄",
    enDesc: "Set an emergency reserve, order high-interest debt payoff, compare extra mortgage principal, and plan monthly savings.",
    zhDesc: "覆盖应急储备、高息债务排序、提前还房贷节省利息与目标储蓄月供反推，帮助理清现金流优先级。",
    items: US_DEBT_SAVINGS_PAGES,
    columnsClass: "grid-cols-1 gap-4 md:grid-cols-2",
  },
  {
    id: "us-networth-fire-guide-heading",
    enTitle: "Net Worth, FIRE & Guide",
    zhTitle: "净资产、FIRE 与总览指南",
    enDesc: "Track your overall balance sheet, estimate a financial independence target, or browse all nine calculators in one overview.",
    zhDesc: "汇总净资产盘点、FIRE 提前退休目标测算以及全部 9 个计算器的结构化总览指南。",
    items: US_NETWORTH_FIRE_PAGES,
    columnsClass: "grid-cols-1 gap-4 md:grid-cols-3",
  },
];

// 美国金融专区双语目录内容（服务端渲染，按主题分组直接输出全部 10 个同语言子页入口）
export default function USHubPageContent({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const title = isZh ? "美国个人金融计算器" : "US Personal Finance Calculators";
  const description = isZh
    ? "免费美国个人金融计算器专区，涵盖退休规划（Roth IRA、401(k)、HSA）、债务与储蓄（应急基金、债务雪崩法、提前还贷、储蓄目标）、净资产追踪及 FIRE 数字测算。全部工具基于标准金融数学公式，不依赖逐年税法限额。"
    : "Free US personal finance calculators for retirement planning (Roth IRA, 401(k), HSA), debt payoff and savings (emergency fund, debt avalanche, mortgage payoff, savings goals), net worth tracking, and FIRE planning. Based on standard finance formulas rather than year-specific tax figures.";
  const itemList = US_HUB_GROUPS.flatMap((group) => group.items).map((item) => ({
    name: item.hub[locale].title,
    url: absoluteLocalizedUrl(locale, `/us/${item.slug}/`),
  }));

  // 注意：使用说明位于全部 3 组卡片之后，所有方位词均指向上方卡片区
  const guideSteps = isZh
    ? [
        {
          title: "1. 先摸清净资产与应急储备底线",
          desc: "从上方「净资产、FIRE 与总览指南」或「债务与储蓄」分组进入「净资产追踪」与「应急基金计算器」，先明确当前资产负债状况与安全现金垫。",
        },
        {
          title: "2. 对比高息债务偿还与储蓄节奏",
          desc: "结合上方「债务雪崩法计算器」「提前还贷计算器」和「储蓄目标计算器」，比较不同还款与存钱方案在利息和期限上的差异。",
        },
        {
          title: "3. 测算长期退休与 FIRE 目标",
          desc: "在上方「退休与投资」和「FIRE 数字计算器」中输入自己的供款额、年限与收益率假设，或先阅读「美国金融计算器总览」快速定位所需工具。",
        },
      ]
    : [
        {
          title: "1. Establish your net worth and cash buffer",
          desc: "Start with the Net Worth Tracker and Emergency Fund Calculator above to review your current balance sheet and target reserve months.",
        },
        {
          title: "2. Compare debt payoff and monthly savings",
          desc: "Use the Debt Avalanche Calculator, Mortgage Payoff Calculator, and Savings Goal Calculator above to compare interest savings and monthly targets.",
        },
        {
          title: "3. Model long-term retirement and FIRE goals",
          desc: "Open the Roth IRA, 401(k), HSA, and FIRE Number calculators above with your own contribution and return inputs, or read the US Financial Calculators Guide above for a quick map.",
        },
      ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "美国金融" : "US Finance", url: absoluteLocalizedUrl(locale, "/us/") },
      ])} />
      <JsonLd data={collectionPageSchema(title, description, absoluteLocalizedUrl(locale, "/us/"))} />
      <JsonLd data={itemListSchema(title, itemList)} />

      <nav aria-label={isZh ? "面包屑导航" : "Breadcrumb"} className="mb-6 text-sm text-slate-500">
        <Link
          href={localizedPath(locale)}
          className="rounded hover:text-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
        >
          {isZh ? "首页" : "Home"}
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{isZh ? "美国金融" : "US Finance"}</span>
      </nav>

      <h1 className="text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
        {title}
      </h1>
      <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
        {description}
      </p>

      {US_HUB_GROUPS.map((group) => (
        <section key={group.id} aria-labelledby={group.id} className="mt-8">
          <h2 id={group.id} className="text-xl font-black tracking-tight text-slate-950">
            {isZh ? group.zhTitle : group.enTitle}
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
            {isZh ? group.zhDesc : group.enDesc}
          </p>
          <div className={`mt-4 grid ${group.columnsClass}`}>
            {group.items.map((item) => (
              <Link
                key={item.slug}
                href={usPagePath(locale, item.slug)}
                className="group block rounded border border-slate-200 bg-white p-5 transition-colors hover:border-teal-300 hover:bg-teal-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <h3 className="font-black text-slate-950 group-hover:text-teal-700">{item.hub[locale].title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{item.hub[locale].desc}</p>
              </Link>
            ))}
          </div>
        </section>
      ))}

      {/* 纯导航性质的使用顺序说明与全站工具目录入口 */}
      <section aria-labelledby="us-how-to-use-heading" className="mt-10 rounded border border-slate-200 bg-white p-6">
        <h2 id="us-how-to-use-heading" className="text-lg font-black tracking-tight text-slate-950">
          {isZh ? "如何使用本专区工具" : "How to use these tools"}
        </h2>
        <ol className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          {guideSteps.map((step) => (
            <li key={step.title} className="rounded border border-slate-100 bg-slate-50 p-4">
              <p className="text-sm font-bold text-slate-900">{step.title}</p>
              <p className="mt-1.5 text-sm leading-6 text-slate-600">{step.desc}</p>
            </li>
          ))}
        </ol>
        <p className="mt-5 text-sm leading-6 text-slate-600">
          {isZh ? "还需要日常换算、PDF 或文件处理工具？可前往 " : "Need general calculators, PDF utilities, or file converters? Visit "}
          <Link
            href={localizedPath(locale, "/tools/")}
            className="rounded font-semibold text-teal-700 underline underline-offset-2 hover:text-teal-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
          >
            {isZh ? "全部在线工具目录" : "all online tools"}
          </Link>
          {isZh ? "。" : "."}
        </p>
      </section>

      <p className="mt-6 text-xs leading-5 text-slate-500">
        {isZh
          ? "仅供参考，不构成财务或税务建议。涉及税法限额与规则时，请查阅当年 IRS 官方说明并咨询持牌财务顾问。"
          : "Educational estimates only. Not financial or tax advice. For tax-related items, check the current IRS limits and consult a licensed financial advisor."}
      </p>
    </div>
  );
}

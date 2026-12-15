import { US_PAGE_SLUGS } from "./public-pages";
import { localizedPath, type Locale } from "../lib/locale";

export type UsPageType = "calculator" | "guide";
export type UsPageGroup = "retirement" | "debt-savings" | "networth-fire";

export interface LocalizedUsCopy {
  title: string;
  desc: string;
}

export interface UsPageItem {
  slug: string;
  type: UsPageType;
  group: UsPageGroup;
  hub: Record<Locale, LocalizedUsCopy>;
  page: Record<Locale, LocalizedUsCopy>;
}

// 美国金融专区全部 10 个子页的结构化数据，顺序与 sitemap-us.xml 及 US_PAGE_SLUGS 保持一致
export const US_PAGE_ITEMS: readonly UsPageItem[] = [
  {
    slug: "roth-ira-compound-growth",
    type: "calculator",
    group: "retirement",
    hub: {
      en: {
        title: "Roth IRA Growth Calculator",
        desc: "Project long-term Roth IRA compound growth from starting balance, annual contributions, years, and return.",
      },
      zh: {
        title: "Roth IRA 复利计算器",
        desc: "按初始本金、年供款、投资年限与预期收益率，测算 Roth IRA 长期复利余额与逐年明细。",
      },
    },
    page: {
      en: {
        title: "Roth IRA Compound Growth Calculator",
        desc: "Project how your Roth IRA can grow with compound interest. Enter your starting balance, annual contribution, years, and expected return.",
      },
      zh: {
        title: "Roth IRA 复利增长计算器",
        desc: "投影 Roth IRA 复利增长。输入初始本金、年供款、年限和预期收益率。",
      },
    },
  },
  {
    slug: "401k-retirement-estimator",
    type: "calculator",
    group: "retirement",
    hub: {
      en: {
        title: "401(k) Retirement Estimator",
        desc: "Estimate 401(k) balance at retirement with salary, contribution rate, employer match, and investment horizon.",
      },
      zh: {
        title: "401(k) 退休估算器",
        desc: "结合年薪、个人自缴比例与雇主匹配上限，估算退休时 401(k) 账户余额与复利收益。",
      },
    },
    page: {
      en: {
        title: "401(k) Retirement Estimator",
        desc: "Estimate your 401(k) balance at retirement with employer match. Enter salary, contribution rate, match, years, and return.",
      },
      zh: {
        title: "401(k) 退休估算器",
        desc: "含雇主匹配的 401(k) 退休余额估算。输入年薪、自缴比例、雇主匹配、年限和收益率。",
      },
    },
  },
  {
    slug: "hsa-compound-growth",
    type: "calculator",
    group: "retirement",
    hub: {
      en: {
        title: "HSA Growth Calculator",
        desc: "Model long-term HSA investment compounding using your own balance, annual contribution, and return assumptions.",
      },
      zh: {
        title: "HSA 投资增长计算器",
        desc: "自定义当前余额、年供款与预期年化收益率，测算 HSA 账户长期投资复利增长路径。",
      },
    },
    page: {
      en: {
        title: "HSA Investment Growth Calculator",
        desc: "Project HSA investment growth with compound interest. Learn the triple tax advantage. You enter your own contribution and return.",
      },
      zh: {
        title: "HSA 投资增长计算器",
        desc: "投影 HSA 投资复利增长，了解三重税优惠。由你输入供款额和收益率。",
      },
    },
  },
  {
    slug: "emergency-fund-calculator",
    type: "calculator",
    group: "debt-savings",
    hub: {
      en: {
        title: "Emergency Fund Calculator",
        desc: "Calculate a 3 to 12 month cash buffer from your essential monthly expenses.",
      },
      zh: {
        title: "应急基金计算器",
        desc: "根据每月必要支出与 3 到 12 个月覆盖期，快速计算应急储备目标金额。",
      },
    },
    page: {
      en: {
        title: "Emergency Fund Calculator",
        desc: "Calculate your emergency fund target: monthly expenses times 3 to 12 months of coverage.",
      },
      zh: {
        title: "应急基金计算器",
        desc: "计算应急基金目标：月支出 × 3 到 12 个月的覆盖期。",
      },
    },
  },
  {
    slug: "debt-avalanche-calculator",
    type: "calculator",
    group: "debt-savings",
    hub: {
      en: {
        title: "Debt Avalanche Calculator",
        desc: "Rank debts from highest to lowest interest rate to estimate total interest and debt-free timeline.",
      },
      zh: {
        title: "债务雪崩法计算器",
        desc: "按年利率从高到低排序多笔债务，测算总利息支出与还清全部债务所需时间。",
      },
    },
    page: {
      en: {
        title: "Debt Avalanche Calculator",
        desc: "Pay off debts highest-interest first to minimize total interest. Add all debts and your monthly budget.",
      },
      zh: {
        title: "债务雪崩法计算器",
        desc: "按利率从高到低还款以最小化总利息。添加所有债务和每月还款预算。",
      },
    },
  },
  {
    slug: "mortgage-payoff-calculator",
    type: "calculator",
    group: "debt-savings",
    hub: {
      en: {
        title: "Mortgage Payoff Calculator",
        desc: "Compare standard amortization against paying extra principal each month to see interest and time saved.",
      },
      zh: {
        title: "提前还贷计算器",
        desc: "对比标准摊销与每月额外还本金方案，直观查看可节省的利息与缩短的还款年限。",
      },
    },
    page: {
      en: {
        title: "Mortgage Payoff Calculator",
        desc: "See how much interest you save by paying extra principal each month. Compare standard vs. accelerated payoff.",
      },
      zh: {
        title: "提前还贷节省利息计算器",
        desc: "查看每月额外还本金可节省多少利息。对比标准还款与加速还款。",
      },
    },
  },
  {
    slug: "savings-goal-calculator",
    type: "calculator",
    group: "debt-savings",
    hub: {
      en: {
        title: "Savings Goal Calculator",
        desc: "Work backward from a target amount, timeframe, and return to find the monthly savings needed.",
      },
      zh: {
        title: "储蓄目标计算器",
        desc: "根据目标金额、储蓄期限与预期收益率，反推每月需存入金额及利息贡献。",
      },
    },
    page: {
      en: {
        title: "Savings Goal Calculator",
        desc: "Find out how much to save each month to reach your goal. Enter target amount, timeframe, and expected return.",
      },
      zh: {
        title: "储蓄目标计算器",
        desc: "计算每月需存多少才能达成目标。输入目标金额、期限和预期收益率。",
      },
    },
  },
  {
    slug: "net-worth-tracker",
    type: "guide",
    group: "networth-fire",
    hub: {
      en: {
        title: "Net Worth Tracker",
        desc: "Calculate total assets minus total liabilities and review a practical quarterly tracking checklist.",
      },
      zh: {
        title: "净资产追踪",
        desc: "用总资产减去总负债核算当前净资产，并查看季度盘点与资产分类追踪要点。",
      },
    },
    page: {
      en: {
        title: "Net Worth Tracker Guide",
        desc: "Track your net worth: assets minus liabilities. A simple calculator plus guidance on what to include.",
      },
      zh: {
        title: "净资产追踪指南",
        desc: "追踪净资产：资产减负债。含简单计算器和应纳入项目的指引。",
      },
    },
  },
  {
    slug: "financial-independence-calculator",
    type: "calculator",
    group: "networth-fire",
    hub: {
      en: {
        title: "FIRE Number Calculator",
        desc: "Estimate your target portfolio from expected annual retirement expenses and withdrawal multiplier (4% rule).",
      },
      zh: {
        title: "FIRE 数字计算器",
        desc: "按退休后预计年支出与 20 至 40 倍提取乘数（默认 25 倍 / 4% 规则）估算财务独立目标。",
      },
    },
    page: {
      en: {
        title: "FIRE Number Calculator",
        desc: "Calculate your FIRE number: annual expenses times 25 (the 4% rule). See how much you need to retire early.",
      },
      zh: {
        title: "FIRE 数字计算器",
        desc: "计算 FIRE 数字：年支出 × 25（4% 规则）。查看提前退休所需净资产。",
      },
    },
  },
  {
    slug: "us-financial-calculators-guide",
    type: "guide",
    group: "networth-fire",
    hub: {
      en: {
        title: "US Financial Calculators Guide",
        desc: "Structured overview of all 9 US personal finance calculators across retirement, debt, savings, net worth, and FIRE.",
      },
      zh: {
        title: "美国金融计算器总览",
        desc: "按退休与投资、债务与储蓄、净资产与 FIRE 三大板块梳理全部 9 个计算器并直达对应工具。",
      },
    },
    page: {
      en: {
        title: "US Financial Calculators Guide",
        desc: "An overview of free US personal finance calculators: retirement, debt, savings, and FIRE planning.",
      },
      zh: {
        title: "美国金融计算器总览",
        desc: "免费美国个人金融计算器总览：退休、债务、储蓄和 FIRE 规划。",
      },
    },
  },
];

// 三大主题分组清单，分组顺序与 US_PAGE_SLUGS 严格一致
export const US_RETIREMENT_PAGES = US_PAGE_ITEMS.filter((item) => item.group === "retirement");
export const US_DEBT_SAVINGS_PAGES = US_PAGE_ITEMS.filter((item) => item.group === "debt-savings");
export const US_NETWORTH_FIRE_PAGES = US_PAGE_ITEMS.filter((item) => item.group === "networth-fire");

// 全部 9 个计算器（包含内嵌净资产计算器的 net-worth-tracker，不含总览页）
export const US_CALCULATOR_SLUGS = US_PAGE_SLUGS.filter((slug) => slug !== "us-financial-calculators-guide");

const US_PAGE_MAP = new Map<string, UsPageItem>(US_PAGE_ITEMS.map((item) => [item.slug, item]));

// 每个子页语义匹配的 6 项同语言相关互链：无自链、全覆盖 10 个子页且每页均拥有多条入链
const RELATED_US_SLUGS: Record<string, readonly string[]> = {
  "roth-ira-compound-growth": [
    "401k-retirement-estimator",
    "hsa-compound-growth",
    "financial-independence-calculator",
    "savings-goal-calculator",
    "net-worth-tracker",
    "us-financial-calculators-guide",
  ],
  "401k-retirement-estimator": [
    "roth-ira-compound-growth",
    "hsa-compound-growth",
    "financial-independence-calculator",
    "net-worth-tracker",
    "savings-goal-calculator",
    "us-financial-calculators-guide",
  ],
  "hsa-compound-growth": [
    "roth-ira-compound-growth",
    "401k-retirement-estimator",
    "emergency-fund-calculator",
    "financial-independence-calculator",
    "net-worth-tracker",
    "us-financial-calculators-guide",
  ],
  "emergency-fund-calculator": [
    "savings-goal-calculator",
    "debt-avalanche-calculator",
    "mortgage-payoff-calculator",
    "hsa-compound-growth",
    "net-worth-tracker",
    "us-financial-calculators-guide",
  ],
  "debt-avalanche-calculator": [
    "mortgage-payoff-calculator",
    "emergency-fund-calculator",
    "savings-goal-calculator",
    "net-worth-tracker",
    "financial-independence-calculator",
    "us-financial-calculators-guide",
  ],
  "mortgage-payoff-calculator": [
    "debt-avalanche-calculator",
    "savings-goal-calculator",
    "emergency-fund-calculator",
    "net-worth-tracker",
    "401k-retirement-estimator",
    "us-financial-calculators-guide",
  ],
  "savings-goal-calculator": [
    "emergency-fund-calculator",
    "debt-avalanche-calculator",
    "mortgage-payoff-calculator",
    "roth-ira-compound-growth",
    "financial-independence-calculator",
    "us-financial-calculators-guide",
  ],
  "net-worth-tracker": [
    "financial-independence-calculator",
    "401k-retirement-estimator",
    "roth-ira-compound-growth",
    "debt-avalanche-calculator",
    "mortgage-payoff-calculator",
    "us-financial-calculators-guide",
  ],
  "financial-independence-calculator": [
    "net-worth-tracker",
    "roth-ira-compound-growth",
    "401k-retirement-estimator",
    "hsa-compound-growth",
    "savings-goal-calculator",
    "us-financial-calculators-guide",
  ],
  "us-financial-calculators-guide": [
    "roth-ira-compound-growth",
    "401k-retirement-estimator",
    "hsa-compound-growth",
    "emergency-fund-calculator",
    "debt-avalanche-calculator",
    "mortgage-payoff-calculator",
  ],
};

// 安全查找 US 子页配置，避免原型链属性（如 constructor）误命中
export function getUsPage(slug: string): UsPageItem | undefined {
  return US_PAGE_MAP.get(slug);
}

// 生成带尾斜线的同语言 US 子页路径
export function usPagePath(locale: Locale, slug: string): string {
  return localizedPath(locale, `/us/${slug}/`);
}

// 返回与当前 US 子页语义匹配的 6 个兄弟页面（无自链、无重复）
export function getRelatedUsPages(slug: string): UsPageItem[] {
  const current = getUsPage(slug);
  if (!current) return [];

  const targetSlugs = RELATED_US_SLUGS[slug] ?? [];
  return targetSlugs
    .filter((target, position, all) => target !== slug && all.indexOf(target) === position)
    .map((target) => US_PAGE_MAP.get(target))
    .filter((item): item is UsPageItem => Boolean(item));
}

// 导出与 sitemap 同步的规范 slug 列表，供静态参数生成与测试复用
export { US_PAGE_SLUGS };

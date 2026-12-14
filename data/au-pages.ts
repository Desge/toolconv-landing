import { AU_PAGE_SLUGS } from "./public-pages";
import { localizedPath, type Locale } from "../lib/locale";

export type AuPageType = "calculator" | "checklist" | "guide" | "product";
export type AuPageGroup = "core" | "product";

export interface LocalizedAuCopy {
  title: string;
  desc: string;
}

export interface AuPageItem {
  slug: string;
  type: AuPageType;
  group: AuPageGroup;
  hub: Record<Locale, LocalizedAuCopy>;
  page: Record<Locale, LocalizedAuCopy>;
}

// 澳洲税务专区全部 10 个子页的结构化数据，顺序与 sitemap-au.xml 保持一致
export const AU_PAGE_ITEMS: readonly AuPageItem[] = [
  {
    slug: "eofy-tax-savings-calculator",
    type: "calculator",
    group: "core",
    hub: {
      en: {
        title: "EOFY Tax Savings Calculator",
        desc: "Estimate real tax savings on EOFY sale purchases.",
      },
      zh: {
        title: "EOFY 省税计算器",
        desc: "估算 EOFY 促销购买的实际节税额。",
      },
    },
    page: {
      en: {
        title: "EOFY Tax Savings Calculator Australia 2026",
        desc: "Estimate how much tax you could save on EOFY sale purchases. Enter the sale price, work-use percentage, and income bracket.",
      },
      zh: {
        title: "EOFY 省税计算器 2026",
        desc: "估算 EOFY 促销购买的实际节税额。输入促销价格、工作用途比例和收入区间。",
      },
    },
  },
  {
    slug: "work-from-home-deduction-calculator",
    type: "calculator",
    group: "core",
    hub: {
      en: {
        title: "WFH Deduction Calculator",
        desc: "Calculate work-from-home fixed-rate deductions.",
      },
      zh: {
        title: "居家办公抵扣计算器",
        desc: "计算居家办公固定费率抵扣额。",
      },
    },
    page: {
      en: {
        title: "Work From Home Deduction Calculator Australia 2026",
        desc: "Calculate your WFH deduction using the ATO fixed rate method for 2025-26.",
      },
      zh: {
        title: "居家办公抵扣计算器 2026",
        desc: "使用 ATO 固定费率法（2025-26 年 70 分/小时）计算居家办公抵扣额。",
      },
    },
  },
  {
    slug: "tax-return-checklist-2026",
    type: "checklist",
    group: "core",
    hub: {
      en: {
        title: "Tax Return Checklist 2026",
        desc: "Make sure you do not miss important documents and deductions.",
      },
      zh: {
        title: "2026 报税清单",
        desc: "交互式报税清单，含关键日期与抵扣项。",
      },
    },
    page: {
      en: {
        title: "Australia Tax Return Checklist 2026",
        desc: "Make sure you do not miss key tax documents, deductions, and preparation dates.",
      },
      zh: {
        title: "2026 澳洲报税清单",
        desc: "确保这个报税季不遗漏任何抵扣项。交互式清单，含关键日期。",
      },
    },
  },
  {
    slug: "eofy-work-purchase-guide",
    type: "guide",
    group: "core",
    hub: {
      en: {
        title: "EOFY Work Purchase Guide",
        desc: "Learn which work-related purchases may be deductible.",
      },
      zh: {
        title: "EOFY 购买指南",
        desc: "工作相关购买抵扣规则实用指南。",
      },
    },
    page: {
      en: {
        title: "EOFY Work Purchases: What Can You Claim?",
        desc: "A practical guide to claiming work-related purchases at tax time in Australia.",
      },
      zh: {
        title: "EOFY 购买指南：哪些可以抵扣？",
        desc: "澳洲报税季工作相关购买的实用抵扣指南。",
      },
    },
  },
  {
    slug: "macbook-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "MacBook Tax Deduction Guide",
        desc: "Key claim conditions, work-use split, and record reminders for MacBooks.",
      },
      zh: {
        title: "MacBook 抵扣指南",
        desc: "查看 MacBook 工作用途抵扣条件、折旧要点与收据记录提示。",
      },
    },
    page: {
      en: {
        title: "MacBook Tax Deduction Australia: Can You Claim?",
        desc: "Rules, examples, and tax-saving estimates for claiming a MacBook in Australia.",
      },
      zh: {
        title: "MacBook 澳洲税务抵扣：可以抵扣吗？",
        desc: "在澳洲可以抵扣 MacBook 吗？规则、示例和节省金额。",
      },
    },
  },
  {
    slug: "laptop-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "Laptop Tax Deduction Guide",
        desc: "Overview of claiming work laptops, depreciation rules, and receipts.",
      },
      zh: {
        title: "笔记本电脑抵扣指南",
        desc: "了解工作用笔记本电脑的抵扣方式、折旧说明与凭证要求。",
      },
    },
    page: {
      en: {
        title: "Laptop Tax Deduction Australia: Can You Claim?",
        desc: "Rules, depreciation, and examples for claiming a laptop in Australia.",
      },
      zh: {
        title: "笔记本电脑澳洲税务抵扣：可以抵扣吗？",
        desc: "在澳洲可以抵扣笔记本电脑吗？规则、折旧和示例。",
      },
    },
  },
  {
    slug: "monitor-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "Monitor Tax Deduction Guide",
        desc: "Claim considerations for external monitors used in a home or work setup.",
      },
      zh: {
        title: "显示器抵扣指南",
        desc: "汇总办公与居家外接显示器的抵扣规则要点与记录建议。",
      },
    },
    page: {
      en: {
        title: "Monitor Tax Deduction Australia: Claim Rules & Examples",
        desc: "Monitor tax deduction rules and examples for Australian workers.",
      },
      zh: {
        title: "显示器澳洲税务抵扣：规则与示例",
        desc: "澳洲工作者显示器抵扣规则和示例。",
      },
    },
  },
  {
    slug: "office-chair-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "Office Chair Tax Deduction Guide",
        desc: "General guidance on claiming ergonomic chairs and home office furniture.",
      },
      zh: {
        title: "办公椅抵扣指南",
        desc: "整理居家办公椅与办公家具的抵扣注意事项与凭证留存要点。",
      },
    },
    page: {
      en: {
        title: "Office Chair Tax Deduction Australia: Can You Claim?",
        desc: "Rules for claiming home office furniture in Australia.",
      },
      zh: {
        title: "办公椅澳洲税务抵扣：可以抵扣吗？",
        desc: "办公椅可以抵扣吗？家用办公家具的抵扣规则。",
      },
    },
  },
  {
    slug: "headphones-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "Headphones Tax Deduction Guide",
        desc: "When work headphones or headsets may be claimed and what records to keep.",
      },
      zh: {
        title: "耳机抵扣指南",
        desc: "说明办公通话与会议耳机的常见抵扣条件及记录准备。",
      },
    },
    page: {
      en: {
        title: "Headphones Tax Deduction Australia: Are They Deductible?",
        desc: "When and how headphones may be deductible in Australia.",
      },
      zh: {
        title: "耳机澳洲税务抵扣：可以抵扣吗？",
        desc: "在澳洲耳机可以抵扣吗？何时及如何抵扣。",
      },
    },
  },
  {
    slug: "phone-tax-deduction-australia",
    type: "product",
    group: "product",
    hub: {
      en: {
        title: "Phone Tax Deduction Guide",
        desc: "Work-use percentage and documentation basics for mobile phone claims.",
      },
      zh: {
        title: "手机抵扣指南",
        desc: "梳理工作用手机的比例划分与账单、收据保存要点。",
      },
    },
    page: {
      en: {
        title: "Phone Tax Deduction Australia: Can You Claim?",
        desc: "Work-use percentage and record keeping for claiming your phone.",
      },
      zh: {
        title: "手机澳洲税务抵扣：可以抵扣吗？",
        desc: "手机可以抵扣吗？工作用途比例和记录保存。",
      },
    },
  },
];

// 核心工具/指南页（4 个）与办公设备抵扣指南页（6 个）分组清单
export const AU_CORE_PAGES = AU_PAGE_ITEMS.filter((item) => item.group === "core");
export const AU_PRODUCT_PAGES = AU_PAGE_ITEMS.filter((item) => item.group === "product");

const AU_PAGE_MAP = new Map<string, AuPageItem>(AU_PAGE_ITEMS.map((item) => [item.slug, item]));

// 核心页面搭配的代表性产品抵扣指南，确保全部 6 个产品页都能从核心工具页被发现
const CORE_REPRESENTATIVE_PRODUCTS: Record<string, readonly string[]> = {
  "eofy-tax-savings-calculator": [
    "macbook-tax-deduction-australia",
    "laptop-tax-deduction-australia",
    "monitor-tax-deduction-australia",
  ],
  "work-from-home-deduction-calculator": [
    "office-chair-tax-deduction-australia",
    "monitor-tax-deduction-australia",
    "laptop-tax-deduction-australia",
  ],
  "tax-return-checklist-2026": [
    "macbook-tax-deduction-australia",
    "phone-tax-deduction-australia",
    "headphones-tax-deduction-australia",
  ],
  "eofy-work-purchase-guide": [
    "macbook-tax-deduction-australia",
    "office-chair-tax-deduction-australia",
    "phone-tax-deduction-australia",
  ],
};

// 安全查找 AU 子页配置，避免原型链属性（如 constructor）误命中
export function getAuPage(slug: string): AuPageItem | undefined {
  return AU_PAGE_MAP.get(slug);
}

// 生成带尾斜线的同语言 AU 子页路径
export function auPagePath(locale: Locale, slug: string): string {
  return localizedPath(locale, `/au/${slug}/`);
}

// 返回与当前 AU 子页相关的 6 个兄弟页面（无自链、无重复、覆盖核心页与代表性/相邻产品页）
export function getRelatedAuPages(slug: string): AuPageItem[] {
  const current = getAuPage(slug);
  if (!current) return [];

  let targetSlugs: string[];
  if (current.group === "core") {
    const siblingCore = AU_CORE_PAGES.map((item) => item.slug).filter((s) => s !== slug);
    const representativeProducts = CORE_REPRESENTATIVE_PRODUCTS[slug] ?? AU_PRODUCT_PAGES.slice(0, 3).map((item) => item.slug);
    targetSlugs = [...siblingCore, ...representativeProducts];
  } else {
    const productSlugs = AU_PRODUCT_PAGES.map((item) => item.slug);
    const index = productSlugs.indexOf(slug);
    const prevProduct = productSlugs[(index - 1 + productSlugs.length) % productSlugs.length];
    const nextProduct = productSlugs[(index + 1) % productSlugs.length];
    targetSlugs = [...AU_CORE_PAGES.map((item) => item.slug), prevProduct, nextProduct];
  }

  return targetSlugs
    .filter((target, position, all) => target !== slug && all.indexOf(target) === position)
    .map((target) => AU_PAGE_MAP.get(target))
    .filter((item): item is AuPageItem => Boolean(item));
}

// 导出与 sitemap 同步的规范 slug 列表，供静态参数生成与测试复用
export { AU_PAGE_SLUGS };

import taxData from "@/data/tax-brackets-au.json";

export type TaxBracket = {
  min: number;
  max: number | null;
  rate: number;
  label: string;
};

export const FY_2025_26 = taxData["2025-26"];
export const BRACKETS = FY_2025_26.brackets as TaxBracket[];
export const WFH_FIXED_RATE = FY_2025_26.wfhFixedRate;
export const INSTANT_DEDUCTION_THRESHOLD = FY_2025_26.instantDeductionThreshold;
export const ATO_FIXED_RATE_URL = FY_2025_26.sourceUrl;
export const ATO_DEPRECIATION_URL = FY_2025_26.depreciationUrl;

export function getMarginalRate(income: number): number {
  for (const b of BRACKETS) {
    if (b.max === null || income <= b.max) {
      if (income >= b.min) return b.rate;
    }
  }
  return 0;
}

export function getBracketByIndex(index: number): TaxBracket {
  return BRACKETS[index] || BRACKETS[2];
}

export function formatAUD(amount: number): string {
  return new Intl.NumberFormat("en-AU", {
    style: "currency",
    currency: "AUD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function calculateEOFYSavings(
  salePrice: number,
  workUsePct: number,
  marginalRate: number
): {
  deductibleAmount: number;
  taxSaving: number;
  effectiveCost: number;
  under300: boolean;
} {
  const deductibleAmount = salePrice * (workUsePct / 100);
  const taxSaving = deductibleAmount * marginalRate;
  const effectiveCost = salePrice - taxSaving;
  const under300 = salePrice <= INSTANT_DEDUCTION_THRESHOLD;
  return { deductibleAmount, taxSaving, effectiveCost, under300 };
}

// ATO 常见资产有效寿命（年），用于 >$300 资产折旧分摊
// 依据 ATO depreciating assets 有效寿命评估建议值
export const ASSET_EFFECTIVE_LIFE: Record<string, { years: number; label: string; zhLabel: string }> = {
  laptop: { years: 2, label: "Laptop", zhLabel: "笔记本电脑" },
  desktop: { years: 4, label: "Desktop", zhLabel: "台式电脑" },
  monitor: { years: 4, label: "Monitor", zhLabel: "显示器" },
  phone: { years: 3, label: "Phone", zhLabel: "手机" },
  tablet: { years: 2, label: "Tablet", zhLabel: "平板电脑" },
  headphones: { years: 5, label: "Headphones", zhLabel: "耳机" },
  "office-furniture": { years: 10, label: "Office furniture", zhLabel: "办公家具" },
  other: { years: 5, label: "Other", zhLabel: "其他" },
};

// 直线法（prime cost）折旧分年计算
// 每年抵扣额 = (成本 × 工作用途%) / 有效寿命年数
export function calculateDepreciationSchedule(
  cost: number,
  workUsePct: number,
  effectiveLifeYears: number,
  marginalRate: number
): {
  yearlyDeduction: number;
  yearlyTaxSaving: number;
  totalYears: number;
  totalTaxSaving: number;
  schedule: { year: number; deduction: number; taxSaving: number }[];
} {
  const safeYears = Math.max(1, Math.round(effectiveLifeYears));
  const deductibleAmount = cost * (workUsePct / 100);
  const yearlyDeduction = deductibleAmount / safeYears;
  const yearlyTaxSaving = yearlyDeduction * marginalRate;
  const schedule = Array.from({ length: safeYears }, (_, i) => ({
    year: i + 1,
    deduction: yearlyDeduction,
    taxSaving: yearlyTaxSaving,
  }));
  return {
    yearlyDeduction,
    yearlyTaxSaving,
    totalYears: safeYears,
    totalTaxSaving: yearlyTaxSaving * safeYears,
    schedule,
  };
}

export function calculateWFHDeduction(
  hoursPerWeek: number,
  weeks: number,
  equipmentCost: number,
  equipWorkUsePct: number,
  marginalRate: number
): {
  totalHours: number;
  fixedDeduction: number;
  equipmentDeduction: number;
  totalDeduction: number;
  taxSaving: number;
} {
  const totalHours = hoursPerWeek * weeks;
  const fixedDeduction = totalHours * WFH_FIXED_RATE;
  const equipmentDeduction = equipmentCost * (equipWorkUsePct / 100);
  const totalDeduction = fixedDeduction + equipmentDeduction;
  const taxSaving = totalDeduction * marginalRate;
  return { totalHours, fixedDeduction, equipmentDeduction, totalDeduction, taxSaving };
}

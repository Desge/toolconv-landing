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

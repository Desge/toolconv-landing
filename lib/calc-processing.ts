import type { Locale } from "@/lib/locale";
import { coveredArea, materialCount, materialDecimal, tileAreaInSquareMeters } from "./material-count";

export type CalcToolSlug =
  | "percentage-calculator"
  | "percentage-change-calculator"
  | "fraction-calculator"
  | "ratio-calculator"
  | "average-calculator"
  | "discount-calculator"
  | "loan-calculator"
  | "mortgage-calculator"
  | "compound-interest-calculator"
  | "simple-interest-calculator"
  | "savings-calculator"
  | "investment-return-calculator"
  | "monthly-payment-calculator"
  | "amortization-calculator"
  | "bmi-calculator"
  | "bmr-calculator"
  | "tdee-calculator"
  | "calorie-calculator"
  | "body-fat-calculator"
  | "running-pace-calculator"
  | "concrete-calculator"
  | "paint-calculator"
  | "tile-calculator"
  | "flooring-calculator"
  | "age-calculator"
  | "date-difference-calculator"
  | "add-subtract-days-calculator"
  | "business-days-calculator"
  | "hours-calculator"
  | "time-card-calculator";

export interface CalcField {
  key: string;
  type: "number" | "date" | "select";
  label: { en: string; zh: string };
  defaultValue: string;
  min?: number;
  max?: number;
  step?: number | "any";
  suffix?: string;
  prefix?: string;
  options?: Array<{ value: string; label: { en: string; zh: string } }>;
}

export interface CalcResultRow {
  label: { en: string; zh: string };
  value: string;
}

export interface CalcResult {
  primary: CalcResultRow;
  rows: CalcResultRow[];
  note?: { en: string; zh: string };
}

export interface CalcToolDefinition {
  slug: CalcToolSlug;
  title: { en: string; zh: string };
  formula: { en: string; zh: string };
  fields: CalcField[];
}

export class CalcProcessingError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = "CalcProcessingError";
  }
}

const sexOptions = [
  { value: "male", label: { en: "Male", zh: "男性" } },
  { value: "female", label: { en: "Female", zh: "女性" } },
];

const activityOptions = [
  { value: "1.2", label: { en: "Sedentary", zh: "久坐" } },
  { value: "1.375", label: { en: "Light activity", zh: "轻度活动" } },
  { value: "1.55", label: { en: "Moderate activity", zh: "中等活动" } },
  { value: "1.725", label: { en: "Very active", zh: "高强度活动" } },
  { value: "1.9", label: { en: "Athlete", zh: "运动员级" } },
];

export const CALC_TOOL_DEFINITIONS: Record<CalcToolSlug, CalcToolDefinition> = {
  "percentage-calculator": {
    slug: "percentage-calculator",
    title: { en: "Percentage Calculator", zh: "百分比计算器" },
    formula: { en: "Result = value x percentage / 100", zh: "结果 = 数值 x 百分比 / 100" },
    fields: [
      { key: "percent", type: "number", label: { en: "Percentage", zh: "百分比" }, defaultValue: "15", suffix: "%", step: 0.01 },
      { key: "value", type: "number", label: { en: "Value", zh: "数值" }, defaultValue: "240", step: 0.01 },
    ],
  },
  "percentage-change-calculator": {
    slug: "percentage-change-calculator",
    title: { en: "Percentage Change Calculator", zh: "百分比变化计算器" },
    formula: { en: "Change % = (new value - old value) / old value x 100", zh: "变化百分比 = (新值 - 旧值) / 旧值 x 100" },
    fields: [
      { key: "oldValue", type: "number", label: { en: "Old value", zh: "原值" }, defaultValue: "120", step: 0.01 },
      { key: "newValue", type: "number", label: { en: "New value", zh: "新值" }, defaultValue: "150", step: 0.01 },
    ],
  },
  "fraction-calculator": {
    slug: "fraction-calculator",
    title: { en: "Fraction Calculator", zh: "分数计算器" },
    formula: { en: "Add, subtract, multiply, or divide two fractions.", zh: "对两个分数执行加、减、乘、除运算。" },
    fields: [
      { key: "numeratorA", type: "number", label: { en: "First numerator", zh: "第一个分子" }, defaultValue: "1", step: 1 },
      { key: "denominatorA", type: "number", label: { en: "First denominator", zh: "第一个分母" }, defaultValue: "2", step: 1 },
      { key: "operation", type: "select", label: { en: "Operation", zh: "运算" }, defaultValue: "add", options: [
        { value: "add", label: { en: "Add", zh: "加" } },
        { value: "subtract", label: { en: "Subtract", zh: "减" } },
        { value: "multiply", label: { en: "Multiply", zh: "乘" } },
        { value: "divide", label: { en: "Divide", zh: "除" } },
      ] },
      { key: "numeratorB", type: "number", label: { en: "Second numerator", zh: "第二个分子" }, defaultValue: "1", step: 1 },
      { key: "denominatorB", type: "number", label: { en: "Second denominator", zh: "第二个分母" }, defaultValue: "3", step: 1 },
    ],
  },
  "ratio-calculator": {
    slug: "ratio-calculator",
    title: { en: "Ratio Calculator", zh: "比例计算器" },
    formula: { en: "Simplify A:B and optionally scale it to a target first part.", zh: "化简 A:B，并可按目标第一项等比例放大。" },
    fields: [
      { key: "partA", type: "number", label: { en: "Part A", zh: "A 项" }, defaultValue: "16", min: 0, step: 0.01 },
      { key: "partB", type: "number", label: { en: "Part B", zh: "B 项" }, defaultValue: "24", min: 0, step: 0.01 },
      { key: "targetA", type: "number", label: { en: "Scale A to", zh: "将 A 缩放到" }, defaultValue: "10", min: 0, step: 0.01 },
    ],
  },
  "average-calculator": {
    slug: "average-calculator",
    title: { en: "Average Calculator", zh: "平均值计算器" },
    formula: { en: "Average = sum of entered values / number of entered values.", zh: "平均值 = 已输入数值之和 / 已输入数值个数。" },
    fields: [
      { key: "value1", type: "number", label: { en: "Value 1", zh: "数值 1" }, defaultValue: "12", step: 0.01 },
      { key: "value2", type: "number", label: { en: "Value 2", zh: "数值 2" }, defaultValue: "18", step: 0.01 },
      { key: "value3", type: "number", label: { en: "Value 3", zh: "数值 3" }, defaultValue: "24", step: 0.01 },
      { key: "value4", type: "number", label: { en: "Value 4", zh: "数值 4" }, defaultValue: "", step: 0.01 },
      { key: "value5", type: "number", label: { en: "Value 5", zh: "数值 5" }, defaultValue: "", step: 0.01 },
    ],
  },
  "discount-calculator": {
    slug: "discount-calculator",
    title: { en: "Discount Calculator", zh: "折扣计算器" },
    formula: { en: "Final price = original price x (1 - discount %) x (1 + tax %).", zh: "最终价格 = 原价 x (1 - 折扣率) x (1 + 税率)。" },
    fields: [
      { key: "originalPrice", type: "number", label: { en: "Original price", zh: "原价" }, defaultValue: "120", prefix: "$", min: 0, step: 0.01 },
      { key: "discountPercent", type: "number", label: { en: "Discount", zh: "折扣" }, defaultValue: "20", suffix: "%", min: 0, max: 100, step: 0.01 },
      { key: "taxPercent", type: "number", label: { en: "Tax", zh: "税率" }, defaultValue: "0", suffix: "%", min: 0, step: 0.01 },
    ],
  },
  "loan-calculator": {
    slug: "loan-calculator",
    title: { en: "Loan Calculator", zh: "贷款计算器" },
    formula: { en: "M = P x r(1+r)^n / ((1+r)^n - 1)", zh: "月供 = 本金 x 月利率(1+月利率)^期数 / ((1+月利率)^期数 - 1)" },
    fields: [
      { key: "loanAmount", type: "number", label: { en: "Loan amount", zh: "贷款金额" }, defaultValue: "25000", prefix: "$", min: 0, step: 100 },
      { key: "interestRate", type: "number", label: { en: "Annual interest rate", zh: "年利率" }, defaultValue: "7.5", suffix: "%", min: 0, max: 100, step: 0.01 },
      { key: "loanTerm", type: "number", label: { en: "Loan term", zh: "贷款年限" }, defaultValue: "5", suffix: "years", min: 0.08, max: 100, step: 1 },
    ],
  },
  "mortgage-calculator": {
    slug: "mortgage-calculator",
    title: { en: "Mortgage Calculator", zh: "房贷计算器" },
    formula: { en: "Loan amount = home price - down payment; monthly payment uses fixed-rate amortization.", zh: "贷款本金 = 房价 - 首付；月供按固定利率摊还公式估算。" },
    fields: [
      { key: "homePrice", type: "number", label: { en: "Home price", zh: "房价" }, defaultValue: "400000", prefix: "$", min: 0, step: 1000 },
      { key: "downPayment", type: "number", label: { en: "Down payment", zh: "首付" }, defaultValue: "80000", prefix: "$", min: 0, step: 1000 },
      { key: "interestRate", type: "number", label: { en: "Annual interest rate", zh: "年利率" }, defaultValue: "6.5", suffix: "%", min: 0, max: 100, step: 0.01 },
      { key: "loanTerm", type: "number", label: { en: "Loan term", zh: "贷款年限" }, defaultValue: "30", suffix: "years", min: 1, max: 100, step: 1 },
    ],
  },
  "compound-interest-calculator": {
    slug: "compound-interest-calculator",
    title: { en: "Compound Interest Calculator", zh: "复利计算器" },
    formula: { en: "Future value = principal x (1 + rate / compounds)^(compounds x years).", zh: "未来价值 = 本金 x (1 + 利率 / 复利次数)^(复利次数 x 年数)。" },
    fields: [
      { key: "principal", type: "number", label: { en: "Principal", zh: "本金" }, defaultValue: "10000", prefix: "$", min: 0, step: 100 },
      { key: "annualRate", type: "number", label: { en: "Annual return", zh: "年收益率" }, defaultValue: "6", suffix: "%", min: -100, step: 0.01 },
      { key: "years", type: "number", label: { en: "Years", zh: "年数" }, defaultValue: "10", min: 0, step: 1 },
      { key: "compoundsPerYear", type: "number", label: { en: "Compounds per year", zh: "每年复利次数" }, defaultValue: "12", min: 1, step: 1 },
    ],
  },
  "simple-interest-calculator": {
    slug: "simple-interest-calculator",
    title: { en: "Simple Interest Calculator", zh: "单利计算器" },
    formula: { en: "Interest = principal x annual rate x years.", zh: "利息 = 本金 x 年利率 x 年数。" },
    fields: [
      { key: "principal", type: "number", label: { en: "Principal", zh: "本金" }, defaultValue: "10000", prefix: "$", min: 0, step: 100 },
      { key: "annualRate", type: "number", label: { en: "Annual rate", zh: "年利率" }, defaultValue: "5", suffix: "%", min: -100, step: 0.01 },
      { key: "years", type: "number", label: { en: "Years", zh: "年数" }, defaultValue: "3", min: 0, step: 1 },
    ],
  },
  "savings-calculator": {
    slug: "savings-calculator",
    title: { en: "Savings Calculator", zh: "储蓄计算器" },
    formula: { en: "Balance grows monthly from initial savings, contribution, and annual interest.", zh: "余额按初始储蓄、每月存入和年利率逐月增长。" },
    fields: [
      { key: "initial", type: "number", label: { en: "Initial savings", zh: "初始储蓄" }, defaultValue: "5000", prefix: "$", min: 0, step: 100 },
      { key: "monthlyContribution", type: "number", label: { en: "Monthly contribution", zh: "每月存入" }, defaultValue: "300", prefix: "$", min: 0, step: 10 },
      { key: "annualRate", type: "number", label: { en: "Annual interest", zh: "年利率" }, defaultValue: "4", suffix: "%", min: -100, step: 0.01 },
      { key: "years", type: "number", label: { en: "Years", zh: "年数" }, defaultValue: "5", min: 0, step: 1 },
    ],
  },
  "investment-return-calculator": {
    slug: "investment-return-calculator",
    title: { en: "Investment Return Calculator", zh: "投资回报计算器" },
    formula: { en: "ROI = (ending value - starting value - contributions) / (starting value + contributions).", zh: "投资回报率 = (期末价值 - 期初价值 - 追加投入) / (期初价值 + 追加投入)。" },
    fields: [
      { key: "startingValue", type: "number", label: { en: "Starting value", zh: "期初价值" }, defaultValue: "10000", prefix: "$", min: 0, step: 100 },
      { key: "endingValue", type: "number", label: { en: "Ending value", zh: "期末价值" }, defaultValue: "13500", prefix: "$", min: 0, step: 100 },
      { key: "contributions", type: "number", label: { en: "Additional contributions", zh: "追加投入" }, defaultValue: "1000", prefix: "$", min: 0, step: 100 },
    ],
  },
  "monthly-payment-calculator": {
    slug: "monthly-payment-calculator",
    title: { en: "Monthly Payment Calculator", zh: "月供计算器" },
    formula: { en: "Monthly payment uses the fixed-rate amortization formula.", zh: "月供按固定利率摊还公式计算。" },
    fields: [
      { key: "loanAmount", type: "number", label: { en: "Loan amount", zh: "贷款金额" }, defaultValue: "30000", prefix: "$", min: 0, step: 100 },
      { key: "interestRate", type: "number", label: { en: "Annual interest rate", zh: "年利率" }, defaultValue: "7", suffix: "%", min: 0, max: 100, step: 0.01 },
      { key: "loanTerm", type: "number", label: { en: "Loan term", zh: "贷款年限" }, defaultValue: "4", suffix: "years", min: 0.08, max: 100, step: 1 },
    ],
  },
  "amortization-calculator": {
    slug: "amortization-calculator",
    title: { en: "Amortization Calculator", zh: "摊还计算器" },
    formula: { en: "Estimate monthly payment, total interest, and first-month principal split.", zh: "估算月供、总利息和首月本金/利息拆分。" },
    fields: [
      { key: "loanAmount", type: "number", label: { en: "Loan amount", zh: "贷款金额" }, defaultValue: "250000", prefix: "$", min: 0, step: 1000 },
      { key: "interestRate", type: "number", label: { en: "Annual interest rate", zh: "年利率" }, defaultValue: "6", suffix: "%", min: 0, max: 100, step: 0.01 },
      { key: "loanTerm", type: "number", label: { en: "Loan term", zh: "贷款年限" }, defaultValue: "30", suffix: "years", min: 1, max: 100, step: 1 },
    ],
  },
  "bmi-calculator": {
    slug: "bmi-calculator",
    title: { en: "BMI Calculator", zh: "BMI 计算器" },
    formula: { en: "BMI = weight in kg / height in meters squared", zh: "BMI = 体重 kg / 身高米数的平方" },
    fields: [
      { key: "weightKg", type: "number", label: { en: "Weight", zh: "体重" }, defaultValue: "70", suffix: "kg", min: 1, max: 500, step: 0.1 },
      { key: "heightCm", type: "number", label: { en: "Height", zh: "身高" }, defaultValue: "175", suffix: "cm", min: 50, max: 280, step: 0.1 },
    ],
  },
  "bmr-calculator": {
    slug: "bmr-calculator",
    title: { en: "BMR Calculator", zh: "基础代谢率计算器" },
    formula: { en: "Mifflin-St Jeor equation estimates resting calorie needs.", zh: "使用 Mifflin-St Jeor 公式估算静息热量需求。" },
    fields: [
      { key: "sex", type: "select", label: { en: "Sex", zh: "性别" }, defaultValue: "male", options: sexOptions },
      { key: "weightKg", type: "number", label: { en: "Weight", zh: "体重" }, defaultValue: "70", suffix: "kg", min: 1, step: 0.1 },
      { key: "heightCm", type: "number", label: { en: "Height", zh: "身高" }, defaultValue: "175", suffix: "cm", min: 50, step: 0.1 },
      { key: "ageYears", type: "number", label: { en: "Age", zh: "年龄" }, defaultValue: "30", suffix: "years", min: 1, step: 1 },
    ],
  },
  "tdee-calculator": {
    slug: "tdee-calculator",
    title: { en: "TDEE Calculator", zh: "每日总消耗计算器" },
    formula: { en: "TDEE = BMR x activity factor.", zh: "每日总消耗 = BMR x 活动系数。" },
    fields: [
      { key: "sex", type: "select", label: { en: "Sex", zh: "性别" }, defaultValue: "male", options: sexOptions },
      { key: "weightKg", type: "number", label: { en: "Weight", zh: "体重" }, defaultValue: "70", suffix: "kg", min: 1, step: 0.1 },
      { key: "heightCm", type: "number", label: { en: "Height", zh: "身高" }, defaultValue: "175", suffix: "cm", min: 50, step: 0.1 },
      { key: "ageYears", type: "number", label: { en: "Age", zh: "年龄" }, defaultValue: "30", suffix: "years", min: 1, step: 1 },
      { key: "activityFactor", type: "select", label: { en: "Activity", zh: "活动水平" }, defaultValue: "1.55", options: activityOptions },
    ],
  },
  "calorie-calculator": {
    slug: "calorie-calculator",
    title: { en: "Calorie Calculator", zh: "热量计算器" },
    formula: { en: "Estimate maintenance calories and common gain/loss targets.", zh: "估算维持热量以及常见增重/减脂目标。" },
    fields: [
      { key: "sex", type: "select", label: { en: "Sex", zh: "性别" }, defaultValue: "female", options: sexOptions },
      { key: "weightKg", type: "number", label: { en: "Weight", zh: "体重" }, defaultValue: "62", suffix: "kg", min: 1, step: 0.1 },
      { key: "heightCm", type: "number", label: { en: "Height", zh: "身高" }, defaultValue: "168", suffix: "cm", min: 50, step: 0.1 },
      { key: "ageYears", type: "number", label: { en: "Age", zh: "年龄" }, defaultValue: "28", suffix: "years", min: 1, step: 1 },
      { key: "activityFactor", type: "select", label: { en: "Activity", zh: "活动水平" }, defaultValue: "1.375", options: activityOptions },
    ],
  },
  "body-fat-calculator": {
    slug: "body-fat-calculator",
    title: { en: "Body Fat Calculator", zh: "体脂率计算器" },
    formula: { en: "US Navy estimate using waist, neck, hip, and height measurements.", zh: "使用美军公式，根据腰围、颈围、臀围和身高估算体脂率。" },
    fields: [
      { key: "sex", type: "select", label: { en: "Sex", zh: "性别" }, defaultValue: "male", options: sexOptions },
      { key: "heightCm", type: "number", label: { en: "Height", zh: "身高" }, defaultValue: "175", suffix: "cm", min: 50, step: 0.1 },
      { key: "waistCm", type: "number", label: { en: "Waist", zh: "腰围" }, defaultValue: "84", suffix: "cm", min: 1, step: 0.1 },
      { key: "neckCm", type: "number", label: { en: "Neck", zh: "颈围" }, defaultValue: "38", suffix: "cm", min: 1, step: 0.1 },
      { key: "hipCm", type: "number", label: { en: "Hip (female formula)", zh: "臀围（女性公式）" }, defaultValue: "96", suffix: "cm", min: 1, step: 0.1 },
    ],
  },
  "running-pace-calculator": {
    slug: "running-pace-calculator",
    title: { en: "Running Pace Calculator", zh: "跑步配速计算器" },
    formula: { en: "Pace = total time / distance.", zh: "配速 = 总时间 / 距离。" },
    fields: [
      { key: "distanceKm", type: "number", label: { en: "Distance", zh: "距离" }, defaultValue: "10", suffix: "km", min: 0.01, step: 0.01 },
      { key: "hours", type: "number", label: { en: "Hours", zh: "小时" }, defaultValue: "0", min: 0, step: 1 },
      { key: "minutes", type: "number", label: { en: "Minutes", zh: "分钟" }, defaultValue: "50", min: 0, step: 1 },
      { key: "seconds", type: "number", label: { en: "Seconds", zh: "秒" }, defaultValue: "0", min: 0, step: 1 },
    ],
  },
  "concrete-calculator": {
    slug: "concrete-calculator",
    title: { en: "Concrete Calculator", zh: "混凝土计算器" },
    formula: { en: "Volume = length x width x depth.", zh: "体积 = 长度 x 宽度 x 厚度。" },
    fields: [
      { key: "lengthM", type: "number", label: { en: "Length", zh: "长度" }, defaultValue: "5", suffix: "m", min: 0, step: 0.01 },
      { key: "widthM", type: "number", label: { en: "Width", zh: "宽度" }, defaultValue: "3", suffix: "m", min: 0, step: 0.01 },
      { key: "depthM", type: "number", label: { en: "Depth", zh: "厚度" }, defaultValue: "0.12", suffix: "m", min: 0, step: 0.01 },
      { key: "wastePercent", type: "number", label: { en: "Waste", zh: "损耗" }, defaultValue: "10", suffix: "%", min: 0, step: 0.1 },
    ],
  },
  "paint-calculator": {
    slug: "paint-calculator",
    title: { en: "Paint Calculator", zh: "油漆计算器" },
    formula: { en: "Paint needed = wall area x coats / coverage.", zh: "所需油漆 = 墙面面积 x 遍数 / 覆盖率。" },
    fields: [
      { key: "areaSqm", type: "number", label: { en: "Wall area", zh: "墙面面积" }, defaultValue: "60", suffix: "m2", min: 0, step: 0.1 },
      { key: "coats", type: "number", label: { en: "Coats", zh: "涂刷遍数" }, defaultValue: "2", min: 1, step: 1 },
      { key: "coverageSqmPerL", type: "number", label: { en: "Coverage", zh: "覆盖率" }, defaultValue: "10", suffix: "m2/L", min: 0.1, step: 0.1 },
      { key: "wastePercent", type: "number", label: { en: "Waste", zh: "损耗" }, defaultValue: "10", suffix: "%", min: 0, step: 0.1 },
    ],
  },
  "tile-calculator": {
    slug: "tile-calculator",
    title: { en: "Tile Calculator", zh: "瓷砖计算器" },
    formula: { en: "Tiles = area / tile area, with waste allowance.", zh: "瓷砖数量 = 面积 / 单片瓷砖面积，并加入损耗。" },
    fields: [
      { key: "areaSqm", type: "number", label: { en: "Area", zh: "铺贴面积" }, defaultValue: "18", suffix: "m2", min: 0, step: "any" },
      { key: "tileWidthCm", type: "number", label: { en: "Tile width", zh: "瓷砖宽度" }, defaultValue: "60", suffix: "cm", min: 0, step: "any" },
      { key: "tileHeightCm", type: "number", label: { en: "Tile height", zh: "瓷砖高度" }, defaultValue: "60", suffix: "cm", min: 0, step: "any" },
      { key: "wastePercent", type: "number", label: { en: "Waste", zh: "损耗" }, defaultValue: "10", suffix: "%", min: 0, step: "any" },
    ],
  },
  "flooring-calculator": {
    slug: "flooring-calculator",
    title: { en: "Flooring Calculator", zh: "地板计算器" },
    formula: { en: "Boxes = floor area with waste / box coverage.", zh: "箱数 = 含损耗地面面积 / 每箱覆盖面积。" },
    fields: [
      { key: "areaSqm", type: "number", label: { en: "Floor area", zh: "地面面积" }, defaultValue: "42", suffix: "m2", min: 0, step: "any" },
      { key: "boxCoverageSqm", type: "number", label: { en: "Box coverage", zh: "每箱覆盖" }, defaultValue: "2.2", suffix: "m2", min: 0, step: "any" },
      { key: "wastePercent", type: "number", label: { en: "Waste", zh: "损耗" }, defaultValue: "8", suffix: "%", min: 0, step: "any" },
    ],
  },
  "age-calculator": {
    slug: "age-calculator",
    title: { en: "Age Calculator", zh: "年龄计算器" },
    formula: { en: "Calendar age subtracts complete years, months, and remaining days.", zh: "按完整年份、月份和剩余天数计算日历年龄。" },
    fields: [
      { key: "birthDate", type: "date", label: { en: "Birth date", zh: "出生日期" }, defaultValue: "1990-01-01" },
      { key: "targetDate", type: "date", label: { en: "Target date", zh: "目标日期" }, defaultValue: "2026-06-30" },
    ],
  },
  "date-difference-calculator": {
    slug: "date-difference-calculator",
    title: { en: "Date Difference Calculator", zh: "日期差计算器" },
    formula: { en: "Elapsed days = end date - start date in UTC calendar days.", zh: "相差天数 = 结束日期 - 开始日期，以 UTC 日历天计算。" },
    fields: [
      { key: "startDate", type: "date", label: { en: "Start date", zh: "开始日期" }, defaultValue: "2026-01-01" },
      { key: "endDate", type: "date", label: { en: "End date", zh: "结束日期" }, defaultValue: "2026-12-31" },
    ],
  },
  "add-subtract-days-calculator": {
    slug: "add-subtract-days-calculator",
    title: { en: "Add/Subtract Days Calculator", zh: "日期加减计算器" },
    formula: { en: "Result date = start date plus or minus calendar days.", zh: "结果日期 = 开始日期加上或减去日历天数。" },
    fields: [
      { key: "startDate", type: "date", label: { en: "Start date", zh: "开始日期" }, defaultValue: "2026-07-01" },
      { key: "operation", type: "select", label: { en: "Operation", zh: "操作" }, defaultValue: "add", options: [
        { value: "add", label: { en: "Add days", zh: "增加天数" } },
        { value: "subtract", label: { en: "Subtract days", zh: "减少天数" } },
      ] },
      { key: "days", type: "number", label: { en: "Days", zh: "天数" }, defaultValue: "30", min: 0, step: 1 },
    ],
  },
  "business-days-calculator": {
    slug: "business-days-calculator",
    title: { en: "Business Days Calculator", zh: "工作日计算器" },
    formula: { en: "Count weekdays between two dates, excluding Saturdays and Sundays.", zh: "统计两个日期之间的工作日，排除周六和周日。" },
    fields: [
      { key: "startDate", type: "date", label: { en: "Start date", zh: "开始日期" }, defaultValue: "2026-07-01" },
      { key: "endDate", type: "date", label: { en: "End date", zh: "结束日期" }, defaultValue: "2026-07-31" },
    ],
  },
  "hours-calculator": {
    slug: "hours-calculator",
    title: { en: "Hours Calculator", zh: "小时计算器" },
    formula: { en: "Worked hours = end time - start time - break minutes.", zh: "工作小时 = 结束时间 - 开始时间 - 休息分钟。" },
    fields: [
      { key: "startHour", type: "number", label: { en: "Start hour", zh: "开始小时" }, defaultValue: "9", min: 0, max: 23.99, step: 0.25 },
      { key: "endHour", type: "number", label: { en: "End hour", zh: "结束小时" }, defaultValue: "17.5", min: 0, max: 47.99, step: 0.25 },
      { key: "breakMinutes", type: "number", label: { en: "Break", zh: "休息" }, defaultValue: "30", suffix: "min", min: 0, step: 1 },
    ],
  },
  "time-card-calculator": {
    slug: "time-card-calculator",
    title: { en: "Time Card Calculator", zh: "工时卡计算器" },
    formula: { en: "Total weekly hours and overtime after a chosen threshold.", zh: "汇总周工时，并按设定阈值估算加班小时。" },
    fields: [
      { key: "day1Hours", type: "number", label: { en: "Day 1 hours", zh: "第 1 天小时" }, defaultValue: "8", min: 0, step: 0.25 },
      { key: "day2Hours", type: "number", label: { en: "Day 2 hours", zh: "第 2 天小时" }, defaultValue: "8", min: 0, step: 0.25 },
      { key: "day3Hours", type: "number", label: { en: "Day 3 hours", zh: "第 3 天小时" }, defaultValue: "8", min: 0, step: 0.25 },
      { key: "day4Hours", type: "number", label: { en: "Day 4 hours", zh: "第 4 天小时" }, defaultValue: "8", min: 0, step: 0.25 },
      { key: "day5Hours", type: "number", label: { en: "Day 5 hours", zh: "第 5 天小时" }, defaultValue: "7", min: 0, step: 0.25 },
      { key: "overtimeAfter", type: "number", label: { en: "Overtime after", zh: "加班阈值" }, defaultValue: "40", suffix: "hours", min: 0, step: 0.25 },
    ],
  },
};

function intlLocale(locale: Locale): string {
  return locale === "zh" ? "zh-CN" : "en-US";
}

function formatNumber(locale: Locale, value: number | bigint, maximumFractionDigits = 2): string {
  return new Intl.NumberFormat(intlLocale(locale), { maximumFractionDigits }).format(value);
}

function formatMoney(locale: Locale, value: number): string {
  return new Intl.NumberFormat(intlLocale(locale), { style: "currency", currency: locale === "zh" ? "CNY" : "USD" }).format(value);
}

function formatDate(locale: Locale, date: Date): string {
  return new Intl.DateTimeFormat(intlLocale(locale), { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(date);
}

function numberValue(values: Record<string, string>, key: string): number {
  const raw = values[key];
  if (typeof raw !== "string" || raw.trim() === "") throw new CalcProcessingError("Enter a valid number.", key);
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new CalcProcessingError("Enter a valid number.", key);
  return value;
}

// 材料类计算器允许损耗字段留空按 0 处理（与既有“非负损耗可为 0”规则一致），普通计算器不再把空串静默当作 0。
function materialWastePercent(values: Record<string, string>, key: string): number {
  const raw = values[key];
  if (typeof raw !== "string" || raw.trim() === "") return 0;
  return positive(values, key, true);
}

function positive(values: Record<string, string>, key: string, allowZero = false): number {
  const value = numberValue(values, key);
  if (allowZero ? value < 0 : value <= 0) throw new CalcProcessingError("Enter a positive number.", key);
  return value;
}

function parseDate(value: string, key: string): Date {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) throw new CalcProcessingError("Enter a valid date.", key);
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new CalcProcessingError("Enter a valid date.", key);
  }
  return date;
}

function payment(principal: number, annualRate: number, months: number): number {
  const monthlyRate = annualRate / 100 / 12;
  return monthlyRate === 0
    ? principal / months
    : principal * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
}

function ageParts(birth: Date, target: Date) {
  if (target < birth) throw new CalcProcessingError("Target date must be after birth date.", "targetDate");
  let years = target.getUTCFullYear() - birth.getUTCFullYear();
  let months = target.getUTCMonth() - birth.getUTCMonth();
  let days = target.getUTCDate() - birth.getUTCDate();
  if (days < 0) {
    months -= 1;
    const previousMonth = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), 0));
    days += previousMonth.getUTCDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  return { years, months, days };
}

function formatPercent(locale: Locale, value: number, digits = 2): string {
  return `${formatNumber(locale, value, digits)}%`;
}

function selectValue(values: Record<string, string>, key: string): string {
  return String(values[key] ?? "").trim();
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

function simplifiedFraction(numerator: number, denominator: number): { numerator: number; denominator: number; text: string } {
  if (denominator === 0) throw new CalcProcessingError("Denominator cannot be zero.", "denominator");
  const sign = Math.sign(numerator * denominator) < 0 ? -1 : 1;
  const divisor = gcd(numerator, denominator);
  const n = sign * Math.abs(Math.round(numerator / divisor));
  const d = Math.abs(Math.round(denominator / divisor));
  return { numerator: n, denominator: d, text: d === 1 ? String(n) : `${n}/${d}` };
}

function bmr(values: Record<string, string>): number {
  const weight = positive(values, "weightKg");
  const height = positive(values, "heightCm");
  const age = positive(values, "ageYears");
  return 10 * weight + 6.25 * height - 5 * age + (selectValue(values, "sex") === "female" ? -161 : 5);
}

function businessDaysBetween(start: Date, end: Date): number {
  if (end < start) throw new CalcProcessingError("End date must be after start date.", "endDate");
  let count = 0;
  const cursor = new Date(start.getTime());
  while (cursor <= end) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) count += 1;
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }
  return count;
}

function addCalendarDays(date: Date, days: number): Date {
  const result = new Date(date.getTime());
  result.setUTCDate(result.getUTCDate() + days);
  return result;
}

function formatDuration(totalHours: number): string {
  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);
  return `${hours}h ${minutes}m`;
}

function formatPace(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = Math.round(totalSeconds % 60);
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export function isMigratedCalcTool(slug: string): slug is CalcToolSlug {
  return Object.prototype.hasOwnProperty.call(CALC_TOOL_DEFINITIONS, slug);
}

export function defaultCalcValues(slug: CalcToolSlug): Record<string, string> {
  return Object.fromEntries(CALC_TOOL_DEFINITIONS[slug].fields.map((field) => [field.key, field.defaultValue]));
}

export function calculateTool(slug: CalcToolSlug, values: Record<string, string>, locale: Locale): CalcResult {
  if (slug === "percentage-calculator") {
    const percent = numberValue(values, "percent");
    const value = numberValue(values, "value");
    const result = value * percent / 100;
    return {
      primary: { label: { en: "Result", zh: "结果" }, value: formatNumber(locale, result, 6) },
      rows: [
        { label: { en: "Percentage", zh: "百分比" }, value: `${formatNumber(locale, percent, 2)}%` },
        { label: { en: "Base value", zh: "基础数值" }, value: formatNumber(locale, value, 6) },
      ],
    };
  }

  if (slug === "percentage-change-calculator") {
    const oldValue = numberValue(values, "oldValue");
    if (oldValue === 0) throw new CalcProcessingError("Old value cannot be zero.", "oldValue");
    const newValue = numberValue(values, "newValue");
    const change = newValue - oldValue;
    const percent = change / oldValue * 100;
    return {
      primary: { label: { en: "Percentage change", zh: "变化百分比" }, value: formatPercent(locale, percent, 2) },
      rows: [
        { label: { en: "Absolute change", zh: "绝对变化" }, value: formatNumber(locale, change, 6) },
        { label: { en: "Direction", zh: "方向" }, value: change >= 0 ? "increase" : "decrease" },
      ],
    };
  }

  if (slug === "fraction-calculator") {
    const a = Math.round(numberValue(values, "numeratorA"));
    const b = Math.round(numberValue(values, "denominatorA"));
    const c = Math.round(numberValue(values, "numeratorB"));
    const d = Math.round(numberValue(values, "denominatorB"));
    if (b === 0) throw new CalcProcessingError("Denominator cannot be zero.", "denominatorA");
    if (d === 0) throw new CalcProcessingError("Denominator cannot be zero.", "denominatorB");
    const operation = selectValue(values, "operation");
    const numerator = operation === "subtract" ? a * d - c * b : operation === "multiply" ? a * c : operation === "divide" ? a * d : a * d + c * b;
    const denominator = operation === "multiply" ? b * d : operation === "divide" ? b * c : b * d;
    const simplified = simplifiedFraction(numerator, denominator);
    return {
      primary: { label: { en: "Result", zh: "结果" }, value: simplified.text },
      rows: [
        { label: { en: "Decimal", zh: "小数" }, value: formatNumber(locale, simplified.numerator / simplified.denominator, 6) },
        { label: { en: "Raw fraction", zh: "原始分数" }, value: `${numerator}/${denominator}` },
      ],
    };
  }

  if (slug === "ratio-calculator") {
    const partA = positive(values, "partA");
    const partB = positive(values, "partB");
    const targetA = positive(values, "targetA");
    const divisor = gcd(partA * 1000000, partB * 1000000);
    const simpleA = Math.round(partA * 1000000 / divisor);
    const simpleB = Math.round(partB * 1000000 / divisor);
    const scaledB = targetA * partB / partA;
    return {
      primary: { label: { en: "Simplified ratio", zh: "化简比例" }, value: `${simpleA}:${simpleB}` },
      rows: [
        { label: { en: "Scaled ratio", zh: "缩放比例" }, value: `${formatNumber(locale, targetA, 4)}:${formatNumber(locale, scaledB, 4)}` },
        { label: { en: "B per 1 A", zh: "每 1 个 A 对应 B" }, value: formatNumber(locale, partB / partA, 6) },
      ],
    };
  }

  if (slug === "average-calculator") {
    const numbers = ["value1", "value2", "value3", "value4", "value5"]
      .map((key) => String(values[key] ?? "").trim())
      .filter(Boolean)
      .map((value) => {
        const number = Number(value);
        if (!Number.isFinite(number)) throw new CalcProcessingError("Enter valid numbers.", "value1");
        return number;
      });
    if (numbers.length === 0) throw new CalcProcessingError("Enter at least one value.", "value1");
    const sum = numbers.reduce((total, value) => total + value, 0);
    return {
      primary: { label: { en: "Average", zh: "平均值" }, value: formatNumber(locale, sum / numbers.length, 6) },
      rows: [
        { label: { en: "Sum", zh: "总和" }, value: formatNumber(locale, sum, 6) },
        { label: { en: "Count", zh: "数量" }, value: formatNumber(locale, numbers.length, 0) },
        { label: { en: "Minimum", zh: "最小值" }, value: formatNumber(locale, Math.min(...numbers), 6) },
        { label: { en: "Maximum", zh: "最大值" }, value: formatNumber(locale, Math.max(...numbers), 6) },
      ],
    };
  }

  if (slug === "discount-calculator") {
    const original = positive(values, "originalPrice", true);
    const discount = numberValue(values, "discountPercent");
    const tax = numberValue(values, "taxPercent");
    if (discount < 0 || discount > 100) throw new CalcProcessingError("Discount must be between 0 and 100.", "discountPercent");
    const discounted = original * (1 - discount / 100);
    const final = discounted * (1 + tax / 100);
    return {
      primary: { label: { en: "Final price", zh: "最终价格" }, value: formatMoney(locale, final) },
      rows: [
        { label: { en: "You save", zh: "节省金额" }, value: formatMoney(locale, original - discounted) },
        { label: { en: "Price before tax", zh: "税前价格" }, value: formatMoney(locale, discounted) },
        { label: { en: "Tax amount", zh: "税额" }, value: formatMoney(locale, final - discounted) },
      ],
    };
  }

  if (slug === "loan-calculator" || slug === "mortgage-calculator") {
    const rate = positive(values, "interestRate", true);
    const years = positive(values, "loanTerm");
    const principal = slug === "loan-calculator"
      ? positive(values, "loanAmount")
      : (() => {
        const price = positive(values, "homePrice");
        const down = positive(values, "downPayment", true);
        if (down >= price) throw new CalcProcessingError("Down payment must be less than home price.", "downPayment");
        return price - down;
      })();
    const months = Math.round(years * 12);
    const monthly = payment(principal, rate, months);
    const total = monthly * months;
    return {
      primary: { label: { en: "Monthly payment", zh: "每月还款" }, value: formatMoney(locale, monthly) },
      rows: [
        { label: { en: "Loan amount", zh: "贷款本金" }, value: formatMoney(locale, principal) },
        { label: { en: "Total interest", zh: "总利息" }, value: formatMoney(locale, total - principal) },
        { label: { en: "Total payments", zh: "总还款" }, value: formatMoney(locale, total) },
      ],
      note: {
        en: "Estimate only. Taxes, fees, insurance, and lender terms are not included.",
        zh: "仅为估算。未包含税费、保险、手续费和具体贷款机构条款。",
      },
    };
  }

  if (slug === "monthly-payment-calculator" || slug === "amortization-calculator") {
    const principal = positive(values, "loanAmount");
    const rate = positive(values, "interestRate", true);
    const years = positive(values, "loanTerm");
    const months = Math.round(years * 12);
    const monthly = payment(principal, rate, months);
    const total = monthly * months;
    const firstInterest = principal * (rate / 100 / 12);
    return {
      primary: { label: { en: "Monthly payment", zh: "每月还款" }, value: formatMoney(locale, monthly) },
      rows: [
        { label: { en: "Total interest", zh: "总利息" }, value: formatMoney(locale, total - principal) },
        { label: { en: "Total payments", zh: "总还款" }, value: formatMoney(locale, total) },
        { label: { en: "First-month interest", zh: "首月利息" }, value: formatMoney(locale, firstInterest) },
        { label: { en: "First-month principal", zh: "首月本金" }, value: formatMoney(locale, monthly - firstInterest) },
      ],
      note: slug === "amortization-calculator"
        ? { en: "This summary shows the first-month split; a full schedule can be added in a later iteration.", zh: "当前展示首月拆分；完整摊还表可在后续迭代加入。" }
        : undefined,
    };
  }

  if (slug === "compound-interest-calculator") {
    const principal = positive(values, "principal", true);
    const rate = numberValue(values, "annualRate") / 100;
    const years = positive(values, "years", true);
    const compounds = positive(values, "compoundsPerYear");
    const future = principal * Math.pow(1 + rate / compounds, compounds * years);
    return {
      primary: { label: { en: "Future value", zh: "未来价值" }, value: formatMoney(locale, future) },
      rows: [
        { label: { en: "Interest earned", zh: "获得利息" }, value: formatMoney(locale, future - principal) },
        { label: { en: "Total growth", zh: "总增长率" }, value: principal === 0 ? "0%" : formatPercent(locale, (future - principal) / principal * 100, 2) },
      ],
    };
  }

  if (slug === "simple-interest-calculator") {
    const principal = positive(values, "principal", true);
    const rate = numberValue(values, "annualRate") / 100;
    const years = positive(values, "years", true);
    const interest = principal * rate * years;
    return {
      primary: { label: { en: "Total amount", zh: "本息合计" }, value: formatMoney(locale, principal + interest) },
      rows: [
        { label: { en: "Interest", zh: "利息" }, value: formatMoney(locale, interest) },
        { label: { en: "Principal", zh: "本金" }, value: formatMoney(locale, principal) },
      ],
    };
  }

  if (slug === "savings-calculator") {
    const initial = positive(values, "initial", true);
    const monthly = positive(values, "monthlyContribution", true);
    const rate = numberValue(values, "annualRate") / 100 / 12;
    const months = Math.round(positive(values, "years", true) * 12);
    let balance = initial;
    for (let index = 0; index < months; index += 1) balance = balance * (1 + rate) + monthly;
    const contributions = initial + monthly * months;
    return {
      primary: { label: { en: "Final balance", zh: "最终余额" }, value: formatMoney(locale, balance) },
      rows: [
        { label: { en: "Total contributions", zh: "总存入" }, value: formatMoney(locale, contributions) },
        { label: { en: "Interest earned", zh: "获得利息" }, value: formatMoney(locale, balance - contributions) },
      ],
    };
  }

  if (slug === "investment-return-calculator") {
    const starting = positive(values, "startingValue", true);
    const ending = positive(values, "endingValue", true);
    const contributions = positive(values, "contributions", true);
    const invested = starting + contributions;
    if (invested === 0) throw new CalcProcessingError("Starting value plus contributions must be greater than zero.", "startingValue");
    const gain = ending - invested;
    return {
      primary: { label: { en: "ROI", zh: "投资回报率" }, value: formatPercent(locale, gain / invested * 100, 2) },
      rows: [
        { label: { en: "Net gain/loss", zh: "净收益/亏损" }, value: formatMoney(locale, gain) },
        { label: { en: "Invested amount", zh: "投入金额" }, value: formatMoney(locale, invested) },
      ],
    };
  }

  if (slug === "bmi-calculator") {
    const weight = positive(values, "weightKg");
    const height = positive(values, "heightCm") / 100;
    const bmi = weight / (height * height);
    const category = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy range" : bmi < 30 ? "Overweight range" : "Obesity range";
    return {
      primary: { label: { en: "Body Mass Index", zh: "身体质量指数" }, value: formatNumber(locale, bmi, 1) },
      rows: [
        { label: { en: "Screening category", zh: "筛查分类" }, value: category },
        { label: { en: "Healthy range", zh: "健康范围" }, value: "18.5-24.9" },
      ],
      note: { en: "BMI is a screening estimate, not a diagnosis.", zh: "BMI 是筛查估算，不等同于医学诊断。" },
    };
  }

  if (slug === "bmr-calculator" || slug === "tdee-calculator" || slug === "calorie-calculator") {
    const base = bmr(values);
    const activity = slug === "bmr-calculator" ? 1 : numberValue(values, "activityFactor");
    const maintenance = base * activity;
    return {
      primary: { label: { en: slug === "bmr-calculator" ? "BMR" : "Maintenance calories", zh: slug === "bmr-calculator" ? "基础代谢率" : "维持热量" }, value: `${formatNumber(locale, maintenance, 0)} kcal/day` },
      rows: [
        { label: { en: "BMR", zh: "基础代谢率" }, value: `${formatNumber(locale, base, 0)} kcal/day` },
        { label: { en: "Mild fat loss", zh: "温和减脂" }, value: `${formatNumber(locale, maintenance - 300, 0)} kcal/day` },
        { label: { en: "Mild gain", zh: "温和增重" }, value: `${formatNumber(locale, maintenance + 300, 0)} kcal/day` },
      ],
      note: { en: "Nutrition estimates are planning aids, not medical advice.", zh: "营养估算仅用于计划参考，不等同于医疗建议。" },
    };
  }

  if (slug === "body-fat-calculator") {
    const sex = selectValue(values, "sex");
    const height = positive(values, "heightCm");
    const waist = positive(values, "waistCm");
    const neck = positive(values, "neckCm");
    const hip = positive(values, "hipCm");
    const bodyFat = sex === "female"
      ? 495 / (1.29579 - 0.35004 * Math.log10(waist + hip - neck) + 0.221 * Math.log10(height)) - 450
      : 495 / (1.0324 - 0.19077 * Math.log10(waist - neck) + 0.15456 * Math.log10(height)) - 450;
    if (!Number.isFinite(bodyFat)) throw new CalcProcessingError("Measurements are outside the supported formula range.", "waistCm");
    return {
      primary: { label: { en: "Estimated body fat", zh: "估算体脂率" }, value: formatPercent(locale, bodyFat, 1) },
      rows: [
        { label: { en: "Lean mass estimate", zh: "瘦体重估算" }, value: `${formatPercent(locale, 100 - bodyFat, 1)}` },
        { label: { en: "Formula", zh: "公式" }, value: "US Navy" },
      ],
      note: { en: "Tape-measure formulas are estimates and can vary by body type.", zh: "围度公式是估算值，会因体型差异产生偏差。" },
    };
  }

  if (slug === "running-pace-calculator") {
    const distance = positive(values, "distanceKm");
    const totalSeconds = positive(values, "hours", true) * 3600 + positive(values, "minutes", true) * 60 + positive(values, "seconds", true);
    if (totalSeconds <= 0) throw new CalcProcessingError("Enter a positive total time.", "minutes");
    const paceSeconds = totalSeconds / distance;
    return {
      primary: { label: { en: "Pace per km", zh: "每公里配速" }, value: `${formatPace(paceSeconds)} /km` },
      rows: [
        { label: { en: "Average speed", zh: "平均速度" }, value: `${formatNumber(locale, distance / (totalSeconds / 3600), 2)} km/h` },
        { label: { en: "Pace per mile", zh: "每英里配速" }, value: `${formatPace(paceSeconds * 1.609344)} /mi` },
      ],
    };
  }

  if (slug === "concrete-calculator") {
    const volume = positive(values, "lengthM") * positive(values, "widthM") * positive(values, "depthM");
    const withWaste = volume * (1 + positive(values, "wastePercent", true) / 100);
    return {
      primary: { label: { en: "Concrete needed", zh: "所需混凝土" }, value: `${formatNumber(locale, withWaste, 3)} m3` },
      rows: [
        { label: { en: "Base volume", zh: "基础体积" }, value: `${formatNumber(locale, volume, 3)} m3` },
        { label: { en: "Cubic yards", zh: "立方码" }, value: `${formatNumber(locale, withWaste * 1.30795, 3)} yd3` },
      ],
    };
  }

  if (slug === "paint-calculator") {
    const liters = positive(values, "areaSqm") * positive(values, "coats") / positive(values, "coverageSqmPerL");
    const withWaste = liters * (1 + positive(values, "wastePercent", true) / 100);
    return {
      primary: { label: { en: "Paint needed", zh: "所需油漆" }, value: `${formatNumber(locale, withWaste, 2)} L` },
      rows: [
        { label: { en: "Base amount", zh: "基础用量" }, value: `${formatNumber(locale, liters, 2)} L` },
        { label: { en: "US gallons", zh: "美制加仑" }, value: `${formatNumber(locale, withWaste / 3.785411784, 2)} gal` },
      ],
    };
  }

  if (slug === "tile-calculator") {
    const area = positive(values, "areaSqm") * (1 + materialWastePercent(values, "wastePercent") / 100);
    const tileArea = positive(values, "tileWidthCm") / 100 * (positive(values, "tileHeightCm") / 100);
    const tiles = materialCount(
      materialDecimal(values.areaSqm),
      tileAreaInSquareMeters(materialDecimal(values.tileWidthCm), materialDecimal(values.tileHeightCm)),
      materialDecimal(values.wastePercent)
    );
    return {
      primary: { label: { en: "Tiles needed", zh: "所需瓷砖" }, value: formatNumber(locale, tiles, 0) },
      rows: [
        { label: { en: "Area with waste", zh: "含损耗面积" }, value: `${formatNumber(locale, area, 6)} m2` },
        { label: { en: "Single tile area", zh: "单片面积" }, value: `${formatNumber(locale, tileArea, 8)} m2` },
      ],
    };
  }

  if (slug === "flooring-calculator") {
    const area = positive(values, "areaSqm") * (1 + materialWastePercent(values, "wastePercent") / 100);
    positive(values, "boxCoverageSqm");
    const boxCoverage = materialDecimal(values.boxCoverageSqm);
    const boxes = materialCount(
      materialDecimal(values.areaSqm),
      boxCoverage,
      materialDecimal(values.wastePercent)
    );
    return {
      primary: { label: { en: "Boxes needed", zh: "所需箱数" }, value: formatNumber(locale, boxes, 0) },
      rows: [
        { label: { en: "Area with waste", zh: "含损耗面积" }, value: `${formatNumber(locale, area, 6)} m2` },
        { label: { en: "Estimated coverage", zh: "预计覆盖" }, value: `${formatNumber(locale, coveredArea(boxes, boxCoverage), 6)} m2` },
      ],
    };
  }

  if (slug === "age-calculator") {
    const birth = parseDate(values.birthDate, "birthDate");
    const target = parseDate(values.targetDate, "targetDate");
    const parts = ageParts(birth, target);
    const totalDays = Math.floor((target.getTime() - birth.getTime()) / 86_400_000);
    return {
      primary: { label: { en: "Exact age", zh: "精确年龄" }, value: `${parts.years}y ${parts.months}m ${parts.days}d` },
      rows: [
        { label: { en: "Total months", zh: "总月数" }, value: formatNumber(locale, parts.years * 12 + parts.months, 0) },
        { label: { en: "Total days", zh: "总天数" }, value: formatNumber(locale, totalDays, 0) },
      ],
    };
  }

  if (slug === "date-difference-calculator") {
    const start = parseDate(values.startDate, "startDate");
    const end = parseDate(values.endDate, "endDate");
    if (end < start) throw new CalcProcessingError("End date must be after start date.", "endDate");
    const days = Math.round((end.getTime() - start.getTime()) / 86_400_000);
    return {
      primary: { label: { en: "Total days", zh: "相差天数" }, value: formatNumber(locale, days, 0) },
      rows: [
        { label: { en: "Weeks and days", zh: "周和天" }, value: `${Math.floor(days / 7)}w ${days % 7}d` },
        { label: { en: "Inclusive days", zh: "含首尾天数" }, value: formatNumber(locale, days + 1, 0) },
        { label: { en: "Start date", zh: "开始日期" }, value: formatDate(locale, start) },
        { label: { en: "End date", zh: "结束日期" }, value: formatDate(locale, end) },
      ],
    };
  }

  if (slug === "add-subtract-days-calculator") {
    const start = parseDate(values.startDate, "startDate");
    const days = Math.round(positive(values, "days", true));
    const direction = selectValue(values, "operation") === "subtract" ? -1 : 1;
    const result = addCalendarDays(start, days * direction);
    return {
      primary: { label: { en: "Result date", zh: "结果日期" }, value: formatDate(locale, result) },
      rows: [
        { label: { en: "Start date", zh: "开始日期" }, value: formatDate(locale, start) },
        { label: { en: "Calendar days", zh: "日历天数" }, value: formatNumber(locale, days * direction, 0) },
      ],
    };
  }

  if (slug === "business-days-calculator") {
    const start = parseDate(values.startDate, "startDate");
    const end = parseDate(values.endDate, "endDate");
    const businessDays = businessDaysBetween(start, end);
    const calendarDays = Math.round((end.getTime() - start.getTime()) / 86_400_000) + 1;
    return {
      primary: { label: { en: "Business days", zh: "工作日" }, value: formatNumber(locale, businessDays, 0) },
      rows: [
        { label: { en: "Calendar days", zh: "日历天数" }, value: formatNumber(locale, calendarDays, 0) },
        { label: { en: "Weekend days", zh: "周末天数" }, value: formatNumber(locale, calendarDays - businessDays, 0) },
      ],
    };
  }

  if (slug === "hours-calculator") {
    const start = numberValue(values, "startHour");
    const end = numberValue(values, "endHour");
    const breakHours = positive(values, "breakMinutes", true) / 60;
    const elapsed = (end < start ? end + 24 : end) - start - breakHours;
    if (elapsed < 0) throw new CalcProcessingError("Break cannot exceed the worked time.", "breakMinutes");
    return {
      primary: { label: { en: "Worked time", zh: "工作时长" }, value: formatDuration(elapsed) },
      rows: [
        { label: { en: "Decimal hours", zh: "十进制小时" }, value: formatNumber(locale, elapsed, 2) },
        { label: { en: "Break", zh: "休息" }, value: `${formatNumber(locale, breakHours * 60, 0)} min` },
      ],
    };
  }

  if (slug === "time-card-calculator") {
    const dayKeys = ["day1Hours", "day2Hours", "day3Hours", "day4Hours", "day5Hours"];
    const total = dayKeys.reduce((sum, key) => sum + positive(values, key, true), 0);
    const threshold = positive(values, "overtimeAfter", true);
    const overtime = Math.max(0, total - threshold);
    return {
      primary: { label: { en: "Total hours", zh: "总工时" }, value: formatDuration(total) },
      rows: [
        { label: { en: "Regular hours", zh: "常规工时" }, value: formatNumber(locale, Math.min(total, threshold), 2) },
        { label: { en: "Overtime", zh: "加班工时" }, value: formatNumber(locale, overtime, 2) },
      ],
    };
  }

  throw new CalcProcessingError("Unsupported calculator.", "toolSlug");
}

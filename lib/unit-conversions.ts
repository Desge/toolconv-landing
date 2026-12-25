import type { Locale } from "@/lib/locale";

export type UnitStandard = "SI" | "IEC" | "Metric" | "Imperial" | "US" | "Absolute" | "Binary";

export interface UnitDef {
  key: string;
  symbol: string;
  name: Record<Locale, string>;
  factor?: number;
  standard?: UnitStandard;
}

export interface UnitConverterConfig {
  slug: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  baseUnit: string;
  defaultFrom: string;
  defaultTo: string;
  units: UnitDef[];
  sampleValues: number[];
}

export type PrecisionOption = "auto" | 2 | 4 | 6 | 8;

export const PRECISION_OPTIONS: readonly PrecisionOption[] = ["auto", 2, 4, 6, 8];

// 绝对零度阈值（带极小浮点容差，避免将精确绝对零度误判为低于绝对零度）
const ABSOLUTE_ZERO_EPSILON = 1e-9;

export const TEMPERATURE_ABSOLUTE_ZERO: Record<string, number> = {
  celsius: -273.15,
  fahrenheit: -459.67,
  kelvin: 0,
  rankine: 0,
};

// NIST / SI 精确换算因子常量
const US_GALLON_IN_LITERS = 3.785411784; // 精确：231 in³ × (0.0254 m/in)³ × 1000 L/m³
const STANDARD_GRAVITY = 9.80665;
const POUND_IN_KG = 0.45359237; // 1959 国际码与磅协议精确值
const INCH_IN_METERS = 0.0254; // 1959 国际码与磅协议精确值
const FOOT_IN_METERS = 0.3048; // 精确：12 in × 0.0254 m/in
const FOOT_POUND_IN_JOULES = POUND_IN_KG * STANDARD_GRAVITY * FOOT_IN_METERS; // 1.3558179483314004 J
const STANDARD_SEA_LEVEL_MACH_MPS = 340.29; // ISA 标准大气海平面（15 °C 干燥空气）近似音速

const COMMON_DECIMAL_SAMPLES = [0.1, 0.5, 1, 5, 10, 25, 50, 100, 500, 1000];

const linearConverters: Record<string, UnitConverterConfig> = {
  "length-converter": {
    slug: "length-converter",
    title: { en: "Length Converter", zh: "长度换算" },
    description: {
      en: "Convert meters, kilometers, centimeters, millimeters, inches, feet, yards, and miles.",
      zh: "换算米、公里、厘米、毫米、英寸、英尺、码和英里。",
    },
    baseUnit: "m",
    defaultFrom: "m",
    defaultTo: "ft",
    sampleValues: COMMON_DECIMAL_SAMPLES,
    units: [
      { key: "m", symbol: "m", name: { en: "Meter", zh: "米" }, factor: 1, standard: "SI" },
      { key: "km", symbol: "km", name: { en: "Kilometer", zh: "公里" }, factor: 1000, standard: "SI" },
      { key: "cm", symbol: "cm", name: { en: "Centimeter", zh: "厘米" }, factor: 0.01, standard: "SI" },
      { key: "mm", symbol: "mm", name: { en: "Millimeter", zh: "毫米" }, factor: 0.001, standard: "SI" },
      { key: "in", symbol: "in", name: { en: "Inch", zh: "英寸" }, factor: INCH_IN_METERS, standard: "Imperial" },
      { key: "ft", symbol: "ft", name: { en: "Foot", zh: "英尺" }, factor: 0.3048, standard: "Imperial" },
      { key: "yd", symbol: "yd", name: { en: "Yard", zh: "码" }, factor: 0.9144, standard: "Imperial" },
      { key: "mi", symbol: "mi", name: { en: "Mile", zh: "英里" }, factor: 1609.344, standard: "Imperial" },
    ],
  },
  "weight-converter": {
    slug: "weight-converter",
    title: { en: "Weight Converter", zh: "重量换算" },
    description: {
      en: "Convert kilograms, grams, milligrams, pounds, ounces, stones, and metric tons.",
      zh: "换算千克、克、毫克、磅、盎司、英石和公吨。",
    },
    baseUnit: "kg",
    defaultFrom: "kg",
    defaultTo: "lb",
    sampleValues: COMMON_DECIMAL_SAMPLES,
    units: [
      { key: "kg", symbol: "kg", name: { en: "Kilogram", zh: "千克" }, factor: 1, standard: "SI" },
      { key: "g", symbol: "g", name: { en: "Gram", zh: "克" }, factor: 0.001, standard: "SI" },
      { key: "mg", symbol: "mg", name: { en: "Milligram", zh: "毫克" }, factor: 1e-6, standard: "SI" },
      { key: "lb", symbol: "lb", name: { en: "Pound", zh: "磅" }, factor: POUND_IN_KG, standard: "Imperial" },
      { key: "oz", symbol: "oz", name: { en: "Ounce", zh: "盎司" }, factor: 0.028349523125, standard: "Imperial" },
      { key: "st", symbol: "st", name: { en: "Stone", zh: "英石" }, factor: 6.35029318, standard: "Imperial" },
      { key: "t", symbol: "t", name: { en: "Metric Ton", zh: "公吨" }, factor: 1000, standard: "SI" },
    ],
  },
  "speed-converter": {
    slug: "speed-converter",
    title: { en: "Speed Converter", zh: "速度换算" },
    description: {
      en: "Convert m/s, km/h, mph, ft/s, knots, and sea-level standard Mach (340.29 m/s).",
      zh: "换算米/秒、公里/小时、英里/小时、英尺/秒、节与海平面标准马赫（340.29 m/s）。",
    },
    baseUnit: "mps",
    defaultFrom: "kph",
    defaultTo: "mph",
    sampleValues: [1, 5, 10, 30, 50, 60, 100, 120, 250, 500],
    units: [
      { key: "mps", symbol: "m/s", name: { en: "Meter per second", zh: "米/秒" }, factor: 1, standard: "SI" },
      { key: "kph", symbol: "km/h", name: { en: "Kilometer per hour", zh: "公里/小时" }, factor: 1 / 3.6, standard: "Metric" },
      { key: "mph", symbol: "mph", name: { en: "Mile per hour", zh: "英里/小时" }, factor: 0.44704, standard: "Imperial" },
      { key: "fps", symbol: "ft/s", name: { en: "Foot per second", zh: "英尺/秒" }, factor: FOOT_IN_METERS, standard: "Imperial" },
      { key: "knot", symbol: "kn", name: { en: "Knot", zh: "节" }, factor: 1852 / 3600, standard: "Metric" },
      {
        key: "mach",
        symbol: "Mach",
        name: { en: "Mach (sea level, 340.29 m/s)", zh: "马赫（海平面标准，340.29 m/s）" },
        factor: STANDARD_SEA_LEVEL_MACH_MPS,
        standard: "Metric",
      },
    ],
  },
  "area-converter": {
    slug: "area-converter",
    title: { en: "Area Converter", zh: "面积换算" },
    description: {
      en: "Convert mm², cm², m², km², in², ft², yd², acres, and hectares with exact squared factors.",
      zh: "按精确平方系数换算平方毫米、平方厘米、平方米、平方公里、平方英寸、平方英尺、平方码、英亩和公顷。",
    },
    baseUnit: "sqm",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    sampleValues: COMMON_DECIMAL_SAMPLES,
    units: [
      { key: "sqmm", symbol: "mm²", name: { en: "Square millimeter", zh: "平方毫米" }, factor: 1e-6, standard: "SI" },
      { key: "sqcm", symbol: "cm²", name: { en: "Square centimeter", zh: "平方厘米" }, factor: 0.0001, standard: "SI" },
      { key: "sqm", symbol: "m²", name: { en: "Square meter", zh: "平方米" }, factor: 1, standard: "SI" },
      { key: "sqkm", symbol: "km²", name: { en: "Square kilometer", zh: "平方公里" }, factor: 1_000_000, standard: "SI" },
      {
        key: "sqinch",
        symbol: "in²",
        name: { en: "Square inch", zh: "平方英寸" },
        factor: INCH_IN_METERS * INCH_IN_METERS,
        standard: "Imperial",
      },
      { key: "sqft", symbol: "ft²", name: { en: "Square foot", zh: "平方英尺" }, factor: 0.09290304, standard: "Imperial" },
      { key: "sqyd", symbol: "yd²", name: { en: "Square yard", zh: "平方码" }, factor: 0.83612736, standard: "Imperial" },
      { key: "acre", symbol: "acre", name: { en: "Acre", zh: "英亩" }, factor: 4046.8564224, standard: "Imperial" },
      { key: "ha", symbol: "ha", name: { en: "Hectare", zh: "公顷" }, factor: 10000, standard: "Metric" },
    ],
  },
  "volume-converter": {
    slug: "volume-converter",
    title: { en: "Volume Converter", zh: "体积换算" },
    description: {
      en: "Convert liters, milliliters, centiliters, cubic meters, and US customary gallons, quarts, pints, cups, fluid ounces, tablespoons, and teaspoons.",
      zh: "换算升、毫升、厘升、立方米及美制加仑、夸脱、品脱、杯、液量盎司、汤匙和茶匙。",
    },
    baseUnit: "l",
    defaultFrom: "l",
    defaultTo: "gal",
    sampleValues: COMMON_DECIMAL_SAMPLES,
    units: [
      { key: "l", symbol: "L", name: { en: "Liter", zh: "升" }, factor: 1, standard: "Metric" },
      { key: "ml", symbol: "mL", name: { en: "Milliliter", zh: "毫升" }, factor: 0.001, standard: "Metric" },
      { key: "cl", symbol: "cL", name: { en: "Centiliter", zh: "厘升" }, factor: 0.01, standard: "Metric" },
      { key: "m3", symbol: "m³", name: { en: "Cubic meter", zh: "立方米" }, factor: 1000, standard: "SI" },
      { key: "gal", symbol: "US gal", name: { en: "US gallon", zh: "美制加仑" }, factor: US_GALLON_IN_LITERS, standard: "US" },
      { key: "qt", symbol: "US qt", name: { en: "US quart", zh: "美制夸脱" }, factor: US_GALLON_IN_LITERS / 4, standard: "US" },
      { key: "pt", symbol: "US pt", name: { en: "US pint", zh: "美制品脱" }, factor: US_GALLON_IN_LITERS / 8, standard: "US" },
      { key: "cup", symbol: "US cup", name: { en: "US cup", zh: "美制杯" }, factor: US_GALLON_IN_LITERS / 16, standard: "US" },
      { key: "floz", symbol: "US fl oz", name: { en: "US fluid ounce", zh: "美制液量盎司" }, factor: US_GALLON_IN_LITERS / 128, standard: "US" },
      { key: "tbsp", symbol: "US tbsp", name: { en: "US tablespoon", zh: "美制汤匙" }, factor: US_GALLON_IN_LITERS / 256, standard: "US" },
      { key: "tsp", symbol: "US tsp", name: { en: "US teaspoon", zh: "美制茶匙" }, factor: US_GALLON_IN_LITERS / 768, standard: "US" },
    ],
  },
  "time-converter": {
    slug: "time-converter",
    title: { en: "Time Converter", zh: "时间换算" },
    description: {
      en: "Convert milliseconds, seconds, minutes, hours, days, weeks, average Gregorian months, and years.",
      zh: "换算毫秒、秒、分钟、小时、天、周以及平均格里高利月和年。",
    },
    baseUnit: "s",
    defaultFrom: "hour",
    defaultTo: "minute",
    sampleValues: [1, 5, 12, 24, 30, 60, 168, 365, 1000, 3600],
    units: [
      { key: "ms", symbol: "ms", name: { en: "Millisecond", zh: "毫秒" }, factor: 0.001, standard: "SI" },
      { key: "s", symbol: "s", name: { en: "Second", zh: "秒" }, factor: 1, standard: "SI" },
      { key: "minute", symbol: "min", name: { en: "Minute", zh: "分钟" }, factor: 60, standard: "Metric" },
      { key: "hour", symbol: "h", name: { en: "Hour", zh: "小时" }, factor: 3600, standard: "Metric" },
      { key: "day", symbol: "d", name: { en: "Day", zh: "天" }, factor: 86400, standard: "Metric" },
      { key: "week", symbol: "wk", name: { en: "Week", zh: "周" }, factor: 604800, standard: "Metric" },
      { key: "month", symbol: "mo", name: { en: "Month (avg Gregorian)", zh: "平均格里高利月" }, factor: 31556952 / 12, standard: "Metric" },
      { key: "year", symbol: "yr", name: { en: "Year (avg Gregorian)", zh: "平均格里高利年" }, factor: 31556952, standard: "Metric" },
    ],
  },
  "data-storage-converter": {
    slug: "data-storage-converter",
    title: { en: "Data Storage Converter", zh: "数据存储换算" },
    description: {
      en: "Convert bits, bytes, SI decimal units (KB–PB, base 1000), and IEC binary units (KiB–PiB, base 1024).",
      zh: "换算比特、字节、SI 十进制单位（KB–PB，1000 进制）与 IEC 二进制单位（KiB–PiB，1024 进制）。",
    },
    baseUnit: "byte",
    defaultFrom: "gb",
    defaultTo: "gib",
    sampleValues: [1, 8, 16, 64, 128, 256, 512, 1000, 1024],
    units: [
      { key: "bit", symbol: "b", name: { en: "Bit", zh: "比特" }, factor: 0.125, standard: "Binary" },
      { key: "byte", symbol: "B", name: { en: "Byte", zh: "字节" }, factor: 1, standard: "Binary" },
      { key: "kb", symbol: "KB", name: { en: "Kilobyte (SI · 10³)", zh: "千字节 (SI·1000)" }, factor: 1e3, standard: "SI" },
      { key: "mb", symbol: "MB", name: { en: "Megabyte (SI · 10⁶)", zh: "兆字节 (SI·1000²)" }, factor: 1e6, standard: "SI" },
      { key: "gb", symbol: "GB", name: { en: "Gigabyte (SI · 10⁹)", zh: "吉字节 (SI·1000³)" }, factor: 1e9, standard: "SI" },
      { key: "tb", symbol: "TB", name: { en: "Terabyte (SI · 10¹²)", zh: "太字节 (SI·1000⁴)" }, factor: 1e12, standard: "SI" },
      { key: "pb", symbol: "PB", name: { en: "Petabyte (SI · 10¹⁵)", zh: "拍字节 (SI·1000⁵)" }, factor: 1e15, standard: "SI" },
      { key: "kib", symbol: "KiB", name: { en: "Kibibyte (IEC · 2¹⁰)", zh: "KiB (IEC·1024)" }, factor: 1024, standard: "IEC" },
      { key: "mib", symbol: "MiB", name: { en: "Mebibyte (IEC · 2²⁰)", zh: "MiB (IEC·1024²)" }, factor: 1024 ** 2, standard: "IEC" },
      { key: "gib", symbol: "GiB", name: { en: "Gibibyte (IEC · 2³⁰)", zh: "GiB (IEC·1024³)" }, factor: 1024 ** 3, standard: "IEC" },
      { key: "tib", symbol: "TiB", name: { en: "Tebibyte (IEC · 2⁴⁰)", zh: "TiB (IEC·1024⁴)" }, factor: 1024 ** 4, standard: "IEC" },
      { key: "pib", symbol: "PiB", name: { en: "Pebibyte (IEC · 2⁵⁰)", zh: "PiB (IEC·1024⁵)" }, factor: 1024 ** 5, standard: "IEC" },
    ],
  },
  "pressure-converter": {
    slug: "pressure-converter",
    title: { en: "Pressure Converter", zh: "压力换算" },
    description: {
      en: "Convert pascal, kPa, MPa, bar, millibar (hPa), PSI, atmosphere, mmHg, and Torr.",
      zh: "换算帕斯卡、千帕、兆帕、巴、毫巴（百帕）、PSI、标准大气压、毫米汞柱和托。",
    },
    baseUnit: "pa",
    defaultFrom: "bar",
    defaultTo: "psi",
    sampleValues: [1, 5, 10, 20, 32, 35, 50, 100, 120, 1013.25],
    units: [
      { key: "pa", symbol: "Pa", name: { en: "Pascal", zh: "帕斯卡" }, factor: 1, standard: "SI" },
      { key: "kpa", symbol: "kPa", name: { en: "Kilopascal", zh: "千帕" }, factor: 1000, standard: "SI" },
      { key: "mpa", symbol: "MPa", name: { en: "Megapascal", zh: "兆帕" }, factor: 1_000_000, standard: "SI" },
      { key: "mbar", symbol: "mbar", name: { en: "Millibar (hPa)", zh: "毫巴（百帕）" }, factor: 100, standard: "Metric" },
      { key: "bar", symbol: "bar", name: { en: "Bar", zh: "巴" }, factor: 100_000, standard: "Metric" },
      {
        key: "psi",
        symbol: "psi",
        name: { en: "Pound per square inch", zh: "磅/平方英寸" },
        factor: (POUND_IN_KG * STANDARD_GRAVITY) / (INCH_IN_METERS * INCH_IN_METERS),
        standard: "Imperial",
      },
      { key: "atm", symbol: "atm", name: { en: "Atmosphere", zh: "标准大气压" }, factor: 101_325, standard: "Metric" },
      { key: "mmhg", symbol: "mmHg", name: { en: "Millimeter of mercury", zh: "毫米汞柱" }, factor: 133.322387415, standard: "Metric" },
      { key: "torr", symbol: "Torr", name: { en: "Torr (1/760 atm)", zh: "托（1/760 大气压）" }, factor: 101_325 / 760, standard: "Metric" },
    ],
  },
  "energy-converter": {
    slug: "energy-converter",
    title: { en: "Energy Converter", zh: "能量换算" },
    description: {
      en: "Convert joules, kilojoules, calories, kcal, Wh, kWh, BTU, electronvolts, and foot-pounds.",
      zh: "换算焦耳、千焦、卡、千卡、瓦时、千瓦时、BTU、电子伏特和英尺磅。",
    },
    baseUnit: "j",
    defaultFrom: "kwh",
    defaultTo: "j",
    sampleValues: COMMON_DECIMAL_SAMPLES,
    units: [
      { key: "j", symbol: "J", name: { en: "Joule", zh: "焦耳" }, factor: 1, standard: "SI" },
      { key: "kj", symbol: "kJ", name: { en: "Kilojoule", zh: "千焦" }, factor: 1000, standard: "SI" },
      { key: "cal", symbol: "cal", name: { en: "Calorie", zh: "卡" }, factor: 4.184, standard: "Metric" },
      { key: "kcal", symbol: "kcal", name: { en: "Kilocalorie", zh: "千卡" }, factor: 4184, standard: "Metric" },
      { key: "wh", symbol: "Wh", name: { en: "Watt-hour", zh: "瓦时" }, factor: 3600, standard: "Metric" },
      { key: "kwh", symbol: "kWh", name: { en: "Kilowatt-hour", zh: "千瓦时" }, factor: 3_600_000, standard: "Metric" },
      { key: "btu", symbol: "BTU", name: { en: "British thermal unit", zh: "英热单位" }, factor: 1055.05585262, standard: "Imperial" },
      { key: "ev", symbol: "eV", name: { en: "Electronvolt", zh: "电子伏特" }, factor: 1.602176634e-19, standard: "SI" },
      { key: "ftlb", symbol: "ft·lbf", name: { en: "Foot-pound", zh: "英尺磅" }, factor: FOOT_POUND_IN_JOULES, standard: "Imperial" },
    ],
  },
};

export const UNIT_CONVERTERS: Record<string, UnitConverterConfig> = {
  ...linearConverters,
  "temperature-converter": {
    slug: "temperature-converter",
    title: { en: "Temperature Converter", zh: "温度换算" },
    description: {
      en: "Convert Celsius, Fahrenheit, Kelvin, and Rankine with absolute-zero boundary checks.",
      zh: "换算摄氏度、华氏度、开尔文和兰氏度，并内置绝对零度边界提示。",
    },
    baseUnit: "celsius",
    defaultFrom: "celsius",
    defaultTo: "fahrenheit",
    sampleValues: [-40, 0, 20, 37, 100, 180, 200],
    units: [
      { key: "celsius", symbol: "°C", name: { en: "Celsius", zh: "摄氏度" }, standard: "Metric" },
      { key: "fahrenheit", symbol: "°F", name: { en: "Fahrenheit", zh: "华氏度" }, standard: "Imperial" },
      { key: "kelvin", symbol: "K", name: { en: "Kelvin", zh: "开尔文" }, standard: "Absolute" },
      { key: "rankine", symbol: "°R", name: { en: "Rankine", zh: "兰氏度" }, standard: "Absolute" },
    ],
  },
};

export function getUnitConverterConfig(slug: string): UnitConverterConfig | undefined {
  return UNIT_CONVERTERS[slug];
}

export function isUnitConverterSlug(slug: string): boolean {
  return Boolean(getUnitConverterConfig(slug));
}

/** 严格解析用户输入数字，支持千分位逗号与科学计数法，拒绝含尾随非法字符的文本。 */
export function parseUnitInput(raw: string): number {
  const cleaned = raw.trim().replace(/,/g, "");
  if (!cleaned) return Number.NaN;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

function convertTemperature(value: number, fromKey: string, toKey: string): number {
  if (!(fromKey in TEMPERATURE_ABSOLUTE_ZERO) || !(toKey in TEMPERATURE_ABSOLUTE_ZERO)) {
    return Number.NaN;
  }
  if (fromKey === toKey) return value;

  // 对常见配对走直接仿射公式，避免多跳乘除产生 IEEE 754 尾数漂移
  if (fromKey === "celsius" && toKey === "fahrenheit") return (value * 9) / 5 + 32;
  if (fromKey === "fahrenheit" && toKey === "celsius") return ((value - 32) * 5) / 9;
  if (fromKey === "celsius" && toKey === "kelvin") return value + 273.15;
  if (fromKey === "kelvin" && toKey === "celsius") return value - 273.15;
  if (fromKey === "celsius" && toKey === "rankine") return ((value + 273.15) * 9) / 5;
  if (fromKey === "rankine" && toKey === "celsius") return ((value - 491.67) * 5) / 9;
  if (fromKey === "fahrenheit" && toKey === "rankine") return value + 459.67;
  if (fromKey === "rankine" && toKey === "fahrenheit") return value - 459.67;
  if (fromKey === "kelvin" && toKey === "rankine") return (value * 9) / 5;
  if (fromKey === "rankine" && toKey === "kelvin") return (value * 5) / 9;
  if (fromKey === "fahrenheit" && toKey === "kelvin") return ((value + 459.67) * 5) / 9;
  if (fromKey === "kelvin" && toKey === "fahrenheit") return (value * 9) / 5 - 459.67;

  return Number.NaN;
}

export function convertUnit(
  config: UnitConverterConfig,
  value: number,
  fromKey: string,
  toKey: string,
): number {
  if (!Number.isFinite(value)) return Number.NaN;

  if (config.slug === "temperature-converter") {
    return convertTemperature(value, fromKey, toKey);
  }

  const from = config.units.find((unit) => unit.key === fromKey);
  const to = config.units.find((unit) => unit.key === toKey);
  if (!from?.factor || !to?.factor) return Number.NaN;
  if (fromKey === toKey) return value;

  // 所有线性单位通过基准单位换算；保留高精度中间值
  return (value * from.factor) / to.factor;
}

/** 清理 IEEE 754 尾数噪声（例如 25.400000000000002 -> 25.4），同时保留安全整数全精度。 */
function cleanFloatNoise(value: number): number {
  if (Object.is(value, -0) || value === 0) return 0;
  if (Number.isSafeInteger(value)) return value;
  return Number(value.toPrecision(12));
}

export function formatUnitValue(
  value: number,
  locale: Locale,
  precision: PrecisionOption = "auto",
): string {
  if (!Number.isFinite(value)) return "";
  const cleaned = cleanFloatNoise(value);
  const abs = Math.abs(cleaned);

  // 常规大数（如 1 TB = 1,000,000,000,000 B）保持千分位标准记法，仅极端量级切科学计数法
  const useScientific =
    abs > 0 && (abs >= 1e15 || (precision === "auto" ? abs < 1e-6 : abs < 1e-8));

  const maxDigits =
    precision === "auto"
      ? useScientific
        ? 6
        : abs >= 1000
          ? 4
          : 6
      : precision;

  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    maximumFractionDigits: maxDigits,
    minimumFractionDigits: 0,
    notation: useScientific ? "scientific" : "standard",
  }).format(cleaned);
}

/** 输出不含千分位逗号的可编辑数字文本，用于双向输入框反向填充。 */
export function formatEditableValue(
  value: number,
  precision: PrecisionOption = "auto",
): string {
  if (!Number.isFinite(value)) return "";
  const cleaned = cleanFloatNoise(value);
  if (cleaned === 0) return "0";
  const abs = Math.abs(cleaned);
  const useScientific =
    abs > 0 && (abs >= 1e15 || (precision === "auto" ? abs < 1e-6 : abs < 1e-8));

  if (useScientific) {
    const digits = precision === "auto" ? 6 : precision;
    return Number(cleaned.toExponential(digits)).toExponential();
  }

  if (precision === "auto") {
    return String(cleaned);
  }

  // 固定最大小数位，去除无意义尾零
  return cleaned.toFixed(precision).replace(/\.?0+$/, "");
}

function formatPlainFactor(value: number): string {
  const cleaned = cleanFloatNoise(value);
  const abs = Math.abs(cleaned);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-6)) {
    return cleaned.toExponential(6).replace(/(\.\d*?[1-9])0+e/, "$1e").replace(/\.0+e/, "e");
  }
  if (Number.isInteger(cleaned)) {
    return cleaned.toLocaleString("en-US");
  }
  return String(cleaned);
}

/** 判断换算系数是否为无循环尾数的干净十进制数（避免显示 0.3937007874015748 类尾数）。 */
function isCleanTerminatingFactor(value: number): boolean {
  if (!Number.isFinite(value) || value <= 0) return false;
  if (Number.isSafeInteger(value)) return true;
  const sig12 = value.toPrecision(12);
  const sig10 = value.toPrecision(10);
  return Number(sig12) === Number(sig10);
}

function formatApproxFactor(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1e15 || (abs > 0 && abs < 1e-6)) {
    return value.toExponential(5).replace(/(\.\d*?[1-9])0+e/, "$1e").replace(/\.0+e/, "e");
  }
  return String(Number(value.toPrecision(6)));
}

const TEMPERATURE_FORMULAS: Record<string, string> = {
  "celsius->fahrenheit": "°F = (°C × 9/5) + 32",
  "fahrenheit->celsius": "°C = (°F − 32) × 5/9",
  "celsius->kelvin": "K = °C + 273.15",
  "kelvin->celsius": "°C = K − 273.15",
  "celsius->rankine": "°R = (°C + 273.15) × 9/5",
  "rankine->celsius": "°C = (°R − 491.67) × 5/9",
  "fahrenheit->kelvin": "K = (°F − 32) × 5/9 + 273.15",
  "kelvin->fahrenheit": "°F = (K − 273.15) × 9/5 + 32",
  "fahrenheit->rankine": "°R = °F + 459.67",
  "rankine->fahrenheit": "°F = °R − 459.67",
  "kelvin->rankine": "°R = K × 9/5",
  "rankine->kelvin": "K = °R × 5/9",
};

/** 生成动态、无浮点尾数噪音的换算公式，支持所有任意 from/to 单位对。 */
export function getConversionFormula(
  config: UnitConverterConfig,
  fromKey: string,
  toKey: string,
): string {
  const from = config.units.find((unit) => unit.key === fromKey);
  const to = config.units.find((unit) => unit.key === toKey);
  if (!from || !to) return "";
  if (fromKey === toKey) return `1 ${from.symbol} = 1 ${to.symbol}`;

  if (config.slug === "temperature-converter") {
    return TEMPERATURE_FORMULAS[`${fromKey}->${toKey}`] || "";
  }

  if (!from.factor || !to.factor) return "";

  const ratio = from.factor / to.factor;
  const invRatio = to.factor / from.factor;

  if (isCleanTerminatingFactor(ratio)) {
    const cleanRatio = formatPlainFactor(ratio);
    if (ratio < 1 && isCleanTerminatingFactor(invRatio) && Number.isInteger(cleanFloatNoise(invRatio))) {
      const cleanInv = formatPlainFactor(invRatio);
      return `${to.symbol} = ${from.symbol} ÷ ${cleanInv} (1 ${from.symbol} = ${cleanRatio} ${to.symbol})`;
    }
    return `${to.symbol} = ${from.symbol} × ${cleanRatio} (1 ${from.symbol} = ${cleanRatio} ${to.symbol})`;
  }

  if (isCleanTerminatingFactor(invRatio)) {
    const cleanInv = formatPlainFactor(invRatio);
    const approx = formatApproxFactor(ratio);
    return `${to.symbol} = ${from.symbol} ÷ ${cleanInv} (1 ${from.symbol} ≈ ${approx} ${to.symbol})`;
  }

  const approx = formatApproxFactor(ratio);
  return `${to.symbol} ≈ ${from.symbol} × ${approx} (1 ${from.symbol} ≈ ${approx} ${to.symbol})`;
}

/** 判断温度输入是否低于绝对零度（物理下限）。 */
export function isBelowAbsoluteZero(value: number, unitKey: string): boolean {
  if (!Number.isFinite(value)) return false;
  const limit = TEMPERATURE_ABSOLUTE_ZERO[unitKey];
  if (limit === undefined) return false;
  return value < limit - ABSOLUTE_ZERO_EPSILON;
}

/** 返回友好的非阻塞物理边界提示（当前针对温度绝对零度以下值）。 */
export function getPhysicalBoundaryWarning(
  config: UnitConverterConfig,
  value: number,
  unitKey: string,
  locale: Locale,
): string | null {
  if (config.slug !== "temperature-converter") return null;
  if (!isBelowAbsoluteZero(value, unitKey)) return null;

  const limit = TEMPERATURE_ABSOLUTE_ZERO[unitKey];
  const unit = config.units.find((item) => item.key === unitKey);
  const symbol = unit?.symbol || "";

  if (locale === "zh") {
    return `提示：该数值低于绝对零度（${limit} ${symbol} = 0 K = −273.15 °C）。常规热力学体系无法达到低于绝对零度的温度，下方仍为你保留纯数学换算结果。`;
  }
  return `Note: This value is below absolute zero (${limit} ${symbol} = 0 K = −273.15 °C). Physical thermodynamic temperatures cannot drop below 0 K; the mathematical conversion is still shown below.`;
}

export interface InitialUnitState {
  from: string;
  to: string;
  value: string;
}

/** 解析并白名单校验可分享 URL 参数（?from=&to=&v=），非法参数自动回退默认值。 */
export function resolveInitialUnitState(
  config: UnitConverterConfig,
  params: { from?: string | null; to?: string | null; v?: string | null },
): InitialUnitState {
  const validKeys = new Set(config.units.map((unit) => unit.key));
  const from = params.from && validKeys.has(params.from) ? params.from : config.defaultFrom;
  const to = params.to && validKeys.has(params.to) ? params.to : config.defaultTo;
  const rawV = params.v?.trim() ?? "";
  const value = rawV && Number.isFinite(parseUnitInput(rawV)) ? rawV : "1";
  return { from, to, value };
}

/** 构建当前换算状态对应的相对查询参数（仅限合法参数）。 */
export function buildUnitShareQuery(
  config: UnitConverterConfig,
  state: { from: string; to: string; value: string },
): string {
  const validKeys = new Set(config.units.map((unit) => unit.key));
  const from = validKeys.has(state.from) ? state.from : config.defaultFrom;
  const to = validKeys.has(state.to) ? state.to : config.defaultTo;
  const parsed = parseUnitInput(state.value);
  const search = new URLSearchParams();
  search.set("from", from);
  search.set("to", to);
  if (Number.isFinite(parsed)) {
    search.set("v", state.value.trim().replace(/,/g, ""));
  }
  return `?${search.toString()}`;
}

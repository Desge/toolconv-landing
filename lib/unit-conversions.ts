import type { Locale } from "@/lib/locale";

export interface UnitDef {
  key: string;
  symbol: string;
  name: Record<Locale, string>;
  factor?: number;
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

const linearConverters: Record<string, UnitConverterConfig> = {
  "length-converter": {
    slug: "length-converter",
    title: { en: "Length Converter", zh: "长度换算" },
    description: { en: "Convert meters, feet, inches, kilometers, miles, and more.", zh: "换算米、英尺、英寸、公里、英里等长度单位。" },
    baseUnit: "m",
    defaultFrom: "m",
    defaultTo: "ft",
    sampleValues: [1, 10, 100, 1000],
    units: [
      { key: "m", symbol: "m", name: { en: "Meter", zh: "米" }, factor: 1 },
      { key: "km", symbol: "km", name: { en: "Kilometer", zh: "公里" }, factor: 1000 },
      { key: "cm", symbol: "cm", name: { en: "Centimeter", zh: "厘米" }, factor: 0.01 },
      { key: "mm", symbol: "mm", name: { en: "Millimeter", zh: "毫米" }, factor: 0.001 },
      { key: "in", symbol: "in", name: { en: "Inch", zh: "英寸" }, factor: 0.0254 },
      { key: "ft", symbol: "ft", name: { en: "Foot", zh: "英尺" }, factor: 0.3048 },
      { key: "yd", symbol: "yd", name: { en: "Yard", zh: "码" }, factor: 0.9144 },
      { key: "mi", symbol: "mi", name: { en: "Mile", zh: "英里" }, factor: 1609.344 },
    ],
  },
  "weight-converter": {
    slug: "weight-converter",
    title: { en: "Weight Converter", zh: "重量换算" },
    description: { en: "Convert kilograms, pounds, ounces, grams, and tons.", zh: "换算千克、磅、盎司、克和吨。" },
    baseUnit: "kg",
    defaultFrom: "kg",
    defaultTo: "lb",
    sampleValues: [1, 5, 10, 100],
    units: [
      { key: "kg", symbol: "kg", name: { en: "Kilogram", zh: "千克" }, factor: 1 },
      { key: "g", symbol: "g", name: { en: "Gram", zh: "克" }, factor: 0.001 },
      { key: "mg", symbol: "mg", name: { en: "Milligram", zh: "毫克" }, factor: 0.000001 },
      { key: "lb", symbol: "lb", name: { en: "Pound", zh: "磅" }, factor: 0.45359237 },
      { key: "oz", symbol: "oz", name: { en: "Ounce", zh: "盎司" }, factor: 0.028349523125 },
      { key: "st", symbol: "st", name: { en: "Stone", zh: "英石" }, factor: 6.35029318 },
      { key: "t", symbol: "t", name: { en: "Metric Ton", zh: "公吨" }, factor: 1000 },
    ],
  },
  "speed-converter": {
    slug: "speed-converter",
    title: { en: "Speed Converter", zh: "速度换算" },
    description: { en: "Convert km/h, mph, meters per second, feet per second, and knots.", zh: "换算 km/h、mph、m/s、ft/s 和节。" },
    baseUnit: "mps",
    defaultFrom: "kph",
    defaultTo: "mph",
    sampleValues: [1, 30, 60, 100],
    units: [
      { key: "mps", symbol: "m/s", name: { en: "Meter per second", zh: "米/秒" }, factor: 1 },
      { key: "kph", symbol: "km/h", name: { en: "Kilometer per hour", zh: "公里/小时" }, factor: 0.2777777778 },
      { key: "mph", symbol: "mph", name: { en: "Mile per hour", zh: "英里/小时" }, factor: 0.44704 },
      { key: "fps", symbol: "ft/s", name: { en: "Foot per second", zh: "英尺/秒" }, factor: 0.3048 },
      { key: "knot", symbol: "kn", name: { en: "Knot", zh: "节" }, factor: 0.5144444444 },
    ],
  },
  "area-converter": {
    slug: "area-converter",
    title: { en: "Area Converter", zh: "面积换算" },
    description: { en: "Convert square meters, square feet, acres, hectares, and more.", zh: "换算平方米、平方英尺、英亩、公顷等面积单位。" },
    baseUnit: "sqm",
    defaultFrom: "sqm",
    defaultTo: "sqft",
    sampleValues: [1, 10, 100, 1000],
    units: [
      { key: "sqm", symbol: "m2", name: { en: "Square meter", zh: "平方米" }, factor: 1 },
      { key: "sqkm", symbol: "km2", name: { en: "Square kilometer", zh: "平方公里" }, factor: 1000000 },
      { key: "sqcm", symbol: "cm2", name: { en: "Square centimeter", zh: "平方厘米" }, factor: 0.0001 },
      { key: "sqft", symbol: "ft2", name: { en: "Square foot", zh: "平方英尺" }, factor: 0.09290304 },
      { key: "sqyd", symbol: "yd2", name: { en: "Square yard", zh: "平方码" }, factor: 0.83612736 },
      { key: "acre", symbol: "acre", name: { en: "Acre", zh: "英亩" }, factor: 4046.8564224 },
      { key: "ha", symbol: "ha", name: { en: "Hectare", zh: "公顷" }, factor: 10000 },
    ],
  },
  "volume-converter": {
    slug: "volume-converter",
    title: { en: "Volume Converter", zh: "体积换算" },
    description: { en: "Convert liters, milliliters, gallons, cups, and cubic meters.", zh: "换算升、毫升、加仑、杯和立方米。" },
    baseUnit: "l",
    defaultFrom: "l",
    defaultTo: "gal",
    sampleValues: [1, 5, 10, 100],
    units: [
      { key: "l", symbol: "L", name: { en: "Liter", zh: "升" }, factor: 1 },
      { key: "ml", symbol: "mL", name: { en: "Milliliter", zh: "毫升" }, factor: 0.001 },
      { key: "m3", symbol: "m3", name: { en: "Cubic meter", zh: "立方米" }, factor: 1000 },
      { key: "gal", symbol: "gal", name: { en: "US gallon", zh: "美制加仑" }, factor: 3.785411784 },
      { key: "qt", symbol: "qt", name: { en: "US quart", zh: "美制夸脱" }, factor: 0.946352946 },
      { key: "pt", symbol: "pt", name: { en: "US pint", zh: "美制品脱" }, factor: 0.473176473 },
      { key: "cup", symbol: "cup", name: { en: "US cup", zh: "美制杯" }, factor: 0.2365882365 },
      { key: "floz", symbol: "fl oz", name: { en: "US fluid ounce", zh: "美制液体盎司" }, factor: 0.0295735296 },
    ],
  },
  "time-converter": {
    slug: "time-converter",
    title: { en: "Time Converter", zh: "时间换算" },
    description: { en: "Convert seconds, minutes, hours, days, weeks, months, and years.", zh: "换算秒、分钟、小时、天、周、月和年。" },
    baseUnit: "s",
    defaultFrom: "hour",
    defaultTo: "minute",
    sampleValues: [1, 12, 24, 168],
    units: [
      { key: "s", symbol: "s", name: { en: "Second", zh: "秒" }, factor: 1 },
      { key: "minute", symbol: "min", name: { en: "Minute", zh: "分钟" }, factor: 60 },
      { key: "hour", symbol: "h", name: { en: "Hour", zh: "小时" }, factor: 3600 },
      { key: "day", symbol: "d", name: { en: "Day", zh: "天" }, factor: 86400 },
      { key: "week", symbol: "wk", name: { en: "Week", zh: "周" }, factor: 604800 },
      { key: "month", symbol: "mo", name: { en: "Month", zh: "月" }, factor: 2629746 },
      { key: "year", symbol: "yr", name: { en: "Year", zh: "年" }, factor: 31556952 },
    ],
  },
  "data-storage-converter": {
    slug: "data-storage-converter",
    title: { en: "Data Storage Converter", zh: "数据存储换算" },
    description: { en: "Convert bytes, KB, MB, GB, TB, and binary units.", zh: "换算字节、KB、MB、GB、TB 和二进制单位。" },
    baseUnit: "byte",
    defaultFrom: "gb",
    defaultTo: "mb",
    sampleValues: [1, 16, 64, 1024],
    units: [
      { key: "byte", symbol: "B", name: { en: "Byte", zh: "字节" }, factor: 1 },
      { key: "kb", symbol: "KB", name: { en: "Kilobyte", zh: "千字节" }, factor: 1000 },
      { key: "mb", symbol: "MB", name: { en: "Megabyte", zh: "兆字节" }, factor: 1000000 },
      { key: "gb", symbol: "GB", name: { en: "Gigabyte", zh: "吉字节" }, factor: 1000000000 },
      { key: "tb", symbol: "TB", name: { en: "Terabyte", zh: "太字节" }, factor: 1000000000000 },
      { key: "kib", symbol: "KiB", name: { en: "Kibibyte", zh: "KiB" }, factor: 1024 },
      { key: "mib", symbol: "MiB", name: { en: "Mebibyte", zh: "MiB" }, factor: 1048576 },
      { key: "gib", symbol: "GiB", name: { en: "Gibibyte", zh: "GiB" }, factor: 1073741824 },
      { key: "tib", symbol: "TiB", name: { en: "Tebibyte", zh: "TiB" }, factor: 1099511627776 },
    ],
  },
  "pressure-converter": {
    slug: "pressure-converter",
    title: { en: "Pressure Converter", zh: "压力换算" },
    description: { en: "Convert pascal, bar, PSI, atmosphere, and millimeter of mercury.", zh: "换算帕斯卡、巴、PSI、大气压和毫米汞柱。" },
    baseUnit: "pa",
    defaultFrom: "bar",
    defaultTo: "psi",
    sampleValues: [1, 10, 50, 100],
    units: [
      { key: "pa", symbol: "Pa", name: { en: "Pascal", zh: "帕斯卡" }, factor: 1 },
      { key: "kpa", symbol: "kPa", name: { en: "Kilopascal", zh: "千帕" }, factor: 1000 },
      { key: "mpa", symbol: "MPa", name: { en: "Megapascal", zh: "兆帕" }, factor: 1000000 },
      { key: "bar", symbol: "bar", name: { en: "Bar", zh: "巴" }, factor: 100000 },
      { key: "psi", symbol: "psi", name: { en: "Pound per square inch", zh: "磅/平方英寸" }, factor: 6894.757293 },
      { key: "atm", symbol: "atm", name: { en: "Atmosphere", zh: "大气压" }, factor: 101325 },
      { key: "mmhg", symbol: "mmHg", name: { en: "Millimeter of mercury", zh: "毫米汞柱" }, factor: 133.3223874 },
    ],
  },
  "energy-converter": {
    slug: "energy-converter",
    title: { en: "Energy Converter", zh: "能量换算" },
    description: { en: "Convert joules, calories, kilowatt-hours, BTU, and electronvolts.", zh: "换算焦耳、卡路里、千瓦时、BTU 和电子伏特。" },
    baseUnit: "j",
    defaultFrom: "kwh",
    defaultTo: "j",
    sampleValues: [1, 10, 100, 1000],
    units: [
      { key: "j", symbol: "J", name: { en: "Joule", zh: "焦耳" }, factor: 1 },
      { key: "kj", symbol: "kJ", name: { en: "Kilojoule", zh: "千焦" }, factor: 1000 },
      { key: "cal", symbol: "cal", name: { en: "Calorie", zh: "卡" }, factor: 4.184 },
      { key: "kcal", symbol: "kcal", name: { en: "Kilocalorie", zh: "千卡" }, factor: 4184 },
      { key: "wh", symbol: "Wh", name: { en: "Watt-hour", zh: "瓦时" }, factor: 3600 },
      { key: "kwh", symbol: "kWh", name: { en: "Kilowatt-hour", zh: "千瓦时" }, factor: 3600000 },
      { key: "btu", symbol: "BTU", name: { en: "British thermal unit", zh: "英热单位" }, factor: 1055.05585262 },
      { key: "ev", symbol: "eV", name: { en: "Electronvolt", zh: "电子伏特" }, factor: 1.602176634e-19 },
    ],
  },
};

export const UNIT_CONVERTERS: Record<string, UnitConverterConfig> = {
  ...linearConverters,
  "temperature-converter": {
    slug: "temperature-converter",
    title: { en: "Temperature Converter", zh: "温度换算" },
    description: { en: "Convert Celsius, Fahrenheit, Kelvin, and Rankine.", zh: "换算摄氏度、华氏度、开尔文和兰氏度。" },
    baseUnit: "celsius",
    defaultFrom: "celsius",
    defaultTo: "fahrenheit",
    sampleValues: [0, 20, 37, 100],
    units: [
      { key: "celsius", symbol: "C", name: { en: "Celsius", zh: "摄氏度" } },
      { key: "fahrenheit", symbol: "F", name: { en: "Fahrenheit", zh: "华氏度" } },
      { key: "kelvin", symbol: "K", name: { en: "Kelvin", zh: "开尔文" } },
      { key: "rankine", symbol: "R", name: { en: "Rankine", zh: "兰氏度" } },
    ],
  },
};

export function getUnitConverterConfig(slug: string): UnitConverterConfig | undefined {
  return UNIT_CONVERTERS[slug];
}

export function isUnitConverterSlug(slug: string): boolean {
  return Boolean(getUnitConverterConfig(slug));
}

function temperatureToCelsius(value: number, unit: string): number {
  if (unit === "fahrenheit") return (value - 32) * 5 / 9;
  if (unit === "kelvin") return value - 273.15;
  if (unit === "rankine") return (value - 491.67) * 5 / 9;
  return value;
}

function celsiusToTemperature(value: number, unit: string): number {
  if (unit === "fahrenheit") return value * 9 / 5 + 32;
  if (unit === "kelvin") return value + 273.15;
  if (unit === "rankine") return (value + 273.15) * 9 / 5;
  return value;
}

export function convertUnit(config: UnitConverterConfig, value: number, fromKey: string, toKey: string): number {
  if (config.slug === "temperature-converter") {
    return celsiusToTemperature(temperatureToCelsius(value, fromKey), toKey);
  }

  const from = config.units.find((unit) => unit.key === fromKey);
  const to = config.units.find((unit) => unit.key === toKey);
  if (!from?.factor || !to?.factor) return Number.NaN;

  // 所有线性单位先换算到基准单位，再换算到目标单位，保证逻辑统一。
  const baseValue = value * from.factor;
  return baseValue / to.factor;
}

export function formatUnitValue(value: number, locale: Locale): string {
  if (!Number.isFinite(value)) return "";
  const abs = Math.abs(value);
  const notation = abs > 0 && (abs >= 1e9 || abs < 1e-6) ? "scientific" : "standard";

  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", {
    maximumFractionDigits: notation === "scientific" ? 6 : 8,
    minimumFractionDigits: 0,
    notation,
  }).format(value);
}

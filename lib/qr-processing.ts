import QRCode from "qrcode";

export type QrGeneratorSlug =
  | "url-qr-code-generator"
  | "wifi-qr-code-generator"
  | "vcard-qr-code-generator"
  | "email-qr-code-generator"
  | "sms-qr-code-generator"
  | "phone-qr-code-generator"
  | "calendar-event-qr-code-generator"
  | "qr-code-with-logo";

export type QrBrowserToolSlug = "qr-code-scanner" | "bulk-qr-code-generator";
export type BarcodeToolSlug = "barcode-generator" | "printable-barcode-labels";
export type QrToolSlug = QrGeneratorSlug | QrBrowserToolSlug | BarcodeToolSlug | "gs1-check-digit-calculator";
export type QrKind = "url" | "wifi" | "vcard" | "email" | "sms" | "phone" | "event" | "logo";
export type DotStyle = "square" | "rounded" | "dots";
export type ErrorCorrectionLevel = "L" | "M" | "Q" | "H";
export const BARCODE_FORMATS = ["code128", "code39", "ean13", "ean8", "upca", "itf14"] as const;
export type BarcodeFormat = (typeof BARCODE_FORMATS)[number];
export const QR_PNG_SIZES = [512, 1024, 2048] as const;
export type QrPngSize = (typeof QR_PNG_SIZES)[number];
export const BULK_QR_PNG_SIZES = [512, 1024] as const;
export type BulkQrPngSize = (typeof BULK_QR_PNG_SIZES)[number];
export type BulkQrOutputFormat = "svg" | "png";

export interface QrDesignOptions {
  foreground: string;
  background: string;
  size: number;
  margin: number;
  dotStyle: DotStyle;
  errorCorrectionLevel: ErrorCorrectionLevel;
}

export type QrValues = Record<string, string | boolean>;

export interface QrToolDefinition {
  slug: QrGeneratorSlug;
  kind: QrKind;
  title: { en: string; zh: string };
  sample: QrValues;
}

export interface QrRenderResult {
  payload: string;
  svg: string;
  dataUrl: string;
  moduleCount: number;
  warnings: string[];
}

export interface BarcodeFormatDefinition {
  value: BarcodeFormat;
  label: string;
  example: string;
  description: { en: string; zh: string };
}

export interface BarcodeLabelRow {
  line: number;
  name: string;
  value: string;
  encoded?: string;
  error?: string;
}

export interface BulkQrRow {
  line: number;
  name: string;
  url: string;
  valid: boolean;
  error?: string;
}

export const DEFAULT_QR_DESIGN: QrDesignOptions = {
  foreground: "#0f172a",
  background: "#ffffff",
  size: 1024,
  margin: 4,
  dotStyle: "square",
  errorCorrectionLevel: "M",
};

export class QrValidationError extends Error {
  constructor(public field: string, message: string) {
    super(message);
    this.name = "QrValidationError";
  }
}

export class Gs1ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "Gs1ValidationError";
  }
}

export class BarcodeValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "BarcodeValidationError";
  }
}

export const BARCODE_DEFINITIONS: BarcodeFormatDefinition[] = [
  {
    value: "code128",
    label: "Code 128",
    example: "TOOLCONV-2026-001",
    description: { en: "Compact general-purpose barcode for inventory and logistics.", zh: "适合库存与物流的紧凑型通用条码。" },
  },
  {
    value: "code39",
    label: "Code 39",
    example: "TOOLCONV-2026",
    description: { en: "Uppercase letters, digits, spaces, and common symbols.", zh: "支持大写字母、数字、空格和常用符号。" },
  },
  {
    value: "ean13",
    label: "EAN-13",
    example: "400638133393",
    description: { en: "12 data digits plus one GS1 Mod-10 check digit.", zh: "12 位数据加 1 位 GS1 Mod-10 校验位。" },
  },
  {
    value: "ean8",
    label: "EAN-8",
    example: "9638507",
    description: { en: "7 data digits plus one GS1 Mod-10 check digit.", zh: "7 位数据加 1 位 GS1 Mod-10 校验位。" },
  },
  {
    value: "upca",
    label: "UPC-A",
    example: "03600029145",
    description: { en: "11 data digits plus one GS1 Mod-10 check digit.", zh: "11 位数据加 1 位 GS1 Mod-10 校验位。" },
  },
  {
    value: "itf14",
    label: "ITF-14",
    example: "1234567890123",
    description: { en: "13 data digits plus one GS1 Mod-10 check digit.", zh: "13 位数据加 1 位 GS1 Mod-10 校验位。" },
  },
];

export const QR_TOOL_DEFINITIONS: Record<QrGeneratorSlug, QrToolDefinition> = {
  "url-qr-code-generator": {
    slug: "url-qr-code-generator",
    kind: "url",
    title: { en: "URL QR Code Generator", zh: "URL 二维码生成器" },
    sample: { url: "https://toolconv.com" },
  },
  "wifi-qr-code-generator": {
    slug: "wifi-qr-code-generator",
    kind: "wifi",
    title: { en: "Wi-Fi QR Code Generator", zh: "Wi-Fi 二维码生成器" },
    sample: { ssid: "ToolConv Guest", security: "WPA", password: "guest-2026", hidden: false },
  },
  "vcard-qr-code-generator": {
    slug: "vcard-qr-code-generator",
    kind: "vcard",
    title: { en: "vCard QR Code Generator", zh: "vCard 二维码生成器" },
    sample: {
      name: "Ada Lovelace",
      phone: "+44 20 7946 0958",
      email: "ada@example.com",
      organization: "Analytical Engines",
      jobTitle: "Mathematician",
      website: "https://example.com",
      address: "London, United Kingdom",
    },
  },
  "email-qr-code-generator": {
    slug: "email-qr-code-generator",
    kind: "email",
    title: { en: "Email QR Code Generator", zh: "邮件二维码生成器" },
    sample: { email: "hello@example.com", subject: "Hello from ToolConv", body: "I found your QR code." },
  },
  "sms-qr-code-generator": {
    slug: "sms-qr-code-generator",
    kind: "sms",
    title: { en: "SMS QR Code Generator", zh: "短信二维码生成器" },
    sample: { phone: "+1 201 555 0123", message: "Hello from ToolConv" },
  },
  "phone-qr-code-generator": {
    slug: "phone-qr-code-generator",
    kind: "phone",
    title: { en: "Phone QR Code Generator", zh: "电话二维码生成器" },
    sample: { phone: "+1 201 555 0123" },
  },
  "calendar-event-qr-code-generator": {
    slug: "calendar-event-qr-code-generator",
    kind: "event",
    title: { en: "Calendar Event QR Code Generator", zh: "日历事件二维码生成器" },
    sample: {
      eventTitle: "ToolConv Meetup",
      start: "2026-07-15T10:00",
      end: "2026-07-15T11:30",
      location: "Online",
      description: "QR tools product review",
      timezone: "Asia/Shanghai",
      allDay: false,
    },
  },
  "qr-code-with-logo": {
    slug: "qr-code-with-logo",
    kind: "logo",
    title: { en: "QR Code With Logo", zh: "带 Logo 的二维码" },
    sample: { url: "https://toolconv.com" },
  },
};

const QR_GENERATOR_SLUGS = Object.keys(QR_TOOL_DEFINITIONS) as QrGeneratorSlug[];
const QR_BROWSER_TOOL_SLUGS = ["qr-code-scanner", "bulk-qr-code-generator"] as const satisfies readonly QrBrowserToolSlug[];
const BARCODE_TOOL_SLUGS = ["barcode-generator", "printable-barcode-labels"] as const satisfies readonly BarcodeToolSlug[];
const QR_TOOL_SLUGS = new Set<QrToolSlug>([...QR_GENERATOR_SLUGS, ...QR_BROWSER_TOOL_SLUGS, ...BARCODE_TOOL_SLUGS, "gs1-check-digit-calculator"]);

export function isMigratedQrTool(slug: string): slug is QrToolSlug {
  return QR_TOOL_SLUGS.has(slug as QrToolSlug);
}

export function isQrGeneratorSlug(slug: QrToolSlug): slug is QrGeneratorSlug {
  return QR_GENERATOR_SLUGS.includes(slug as QrGeneratorSlug);
}

export function isBarcodeToolSlug(slug: QrToolSlug): slug is BarcodeToolSlug {
  return BARCODE_TOOL_SLUGS.includes(slug as BarcodeToolSlug);
}

export function isQrBrowserToolSlug(slug: QrToolSlug): slug is QrBrowserToolSlug {
  return QR_BROWSER_TOOL_SLUGS.includes(slug as QrBrowserToolSlug);
}

function required(values: QrValues, key: string, label: string): string {
  const value = String(values[key] ?? "").trim();
  if (!value) throw new QrValidationError(key, `${label} is required.`);
  return value;
}

function escapeWifi(value: string): string {
  return value.replace(/([\\";,:])/g, "\\$1");
}

function escapeVCard(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function escapeIcal(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
}

function compactPhone(value: string): string {
  return value.trim().replace(/\s+/g, "");
}

function safeColor(value: string, fallback: string): string {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
}

export function defaultQrValues(slug: QrGeneratorSlug): QrValues {
  const sample = QR_TOOL_DEFINITIONS[slug].sample;
  return { ...sample, timezone: String(sample.timezone ?? "UTC") };
}

export function buildQrPayload(slug: QrGeneratorSlug, values: QrValues): string {
  const kind = QR_TOOL_DEFINITIONS[slug].kind;

  if (kind === "url" || kind === "logo") {
    const raw = required(values, "url", "Website URL");
    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      throw new QrValidationError("url", "Enter a complete URL, such as https://example.com.");
    }
    if (!["http:", "https:"].includes(url.protocol)) {
      throw new QrValidationError("url", "Only HTTP and HTTPS URLs can be opened safely.");
    }
    return url.toString();
  }

  if (kind === "wifi") {
    const ssid = required(values, "ssid", "Network name");
    const security = String(values.security ?? "WPA");
    if (!["WPA", "WEP", "nopass"].includes(security)) {
      throw new QrValidationError("security", "Choose WPA, WEP, or Open network.");
    }
    const password = security === "nopass" ? "" : required(values, "password", "Password");
    return `WIFI:T:${security};S:${escapeWifi(ssid)};${password ? `P:${escapeWifi(password)};` : ""}H:${Boolean(values.hidden)};;`;
  }

  if (kind === "vcard") {
    const name = required(values, "name", "Full name");
    const lines = ["BEGIN:VCARD", "VERSION:4.0", `FN:${escapeVCard(name)}`, `N:${escapeVCard(name)};;;;`];
    if (values.phone) lines.push(`TEL;TYPE=cell:${escapeVCard(String(values.phone))}`);
    if (values.email) lines.push(`EMAIL:${escapeVCard(String(values.email))}`);
    if (values.organization) lines.push(`ORG:${escapeVCard(String(values.organization))}`);
    if (values.jobTitle) lines.push(`TITLE:${escapeVCard(String(values.jobTitle))}`);
    if (values.website) lines.push(`URL:${escapeVCard(String(values.website))}`);
    if (values.address) lines.push(`ADR:;;${escapeVCard(String(values.address))};;;;`);
    lines.push("END:VCARD");
    return lines.join("\r\n");
  }

  if (kind === "email") {
    const email = required(values, "email", "Email address");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new QrValidationError("email", "Enter a valid email address.");
    const query: string[] = [];
    if (values.subject) query.push(`subject=${encodeURIComponent(String(values.subject))}`);
    if (values.body) query.push(`body=${encodeURIComponent(String(values.body))}`);
    return `mailto:${email}${query.length ? `?${query.join("&")}` : ""}`;
  }

  if (kind === "sms") {
    const phone = compactPhone(required(values, "phone", "Phone number"));
    const message = String(values.message ?? "");
    return `sms:${phone}${message ? `?body=${encodeURIComponent(message)}` : ""}`;
  }

  if (kind === "phone") {
    return `tel:${compactPhone(required(values, "phone", "Phone number"))}`;
  }

  return buildCalendarPayload(values);
}

function buildCalendarPayload(values: QrValues): string {
  const title = required(values, "eventTitle", "Event title");
  const start = required(values, "start", "Start time");
  const end = required(values, "end", "End time");
  const allDay = Boolean(values.allDay);
  const startsAt = new Date(start).getTime();
  const endsAt = new Date(end).getTime();

  if (!Number.isFinite(startsAt) || !Number.isFinite(endsAt)) {
    throw new QrValidationError("start", "Enter valid start and end times.");
  }
  if ((allDay && endsAt < startsAt) || (!allDay && endsAt <= startsAt)) {
    throw new QrValidationError("end", allDay ? "End date cannot be before start date." : "End time must be after start time.");
  }

  const timezone = String(values.timezone || "UTC");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const hash = simpleHash(`${title}|${start}|${end}`);
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//ToolConv//QR Event//EN", "BEGIN:VEVENT", `UID:${hash}@toolconv.com`, `DTSTAMP:${stamp}`];

  if (allDay) {
    lines.push(`DTSTART;VALUE=DATE:${dateOnly(start)}`, `DTEND;VALUE=DATE:${dateOnly(addOneDay(end))}`);
  } else {
    lines.push(`DTSTART;TZID=${escapeIcal(timezone)}:${localDateTime(start)}`, `DTEND;TZID=${escapeIcal(timezone)}:${localDateTime(end)}`);
  }

  lines.push(`SUMMARY:${escapeIcal(title)}`);
  if (values.location) lines.push(`LOCATION:${escapeIcal(String(values.location))}`);
  if (values.description) lines.push(`DESCRIPTION:${escapeIcal(String(values.description))}`);
  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.map(foldIcalLine).join("\r\n");
}

function dateOnly(value: string): string {
  return value.slice(0, 10).replace(/-/g, "");
}

// iCalendar 的本地 DATE-TIME 必须包含秒，datetime-local 默认只提供到分钟。
function localDateTime(value: string): string {
  return (value.length === 16 ? `${value}:00` : value).replace(/[-:]/g, "").slice(0, 15);
}

function addOneDay(value: string): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
}

function simpleHash(input: string): string {
  let hash = 2166136261;
  for (const char of input) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function foldIcalLine(line: string): string {
  const encoder = new TextEncoder();
  let current = "";
  let result = "";
  for (const char of line) {
    if (encoder.encode(current + char).length > 73) {
      result += `${current}\r\n `;
      current = char;
    } else {
      current += char;
    }
  }
  return result + current;
}

export function renderQrSvg(slug: QrGeneratorSlug, values: QrValues, design: QrDesignOptions, logoDataUrl = ""): QrRenderResult {
  const payload = buildQrPayload(slug, values);
  const level: ErrorCorrectionLevel = design.errorCorrectionLevel;
  let qr: ReturnType<typeof QRCode.create>;

  try {
    qr = QRCode.create(payload, { errorCorrectionLevel: level });
  } catch {
    throw new QrValidationError("payload", "This content is too long for the selected QR settings.");
  }

  const foreground = safeColor(design.foreground, "#0f172a");
  const background = safeColor(design.background, "#ffffff");
  const margin = Math.max(2, Math.min(12, design.margin));
  const svg = renderSvg(qr, foreground, background, margin, design.dotStyle, logoDataUrl);
  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const warnings: string[] = [];
  if (contrastRatio(foreground, background) < 4.5) warnings.push("QR and background colors may not have enough contrast.");
  if (margin < 4) warnings.push("A quiet zone of at least 4 modules is recommended.");
  if (logoDataUrl && level !== "H") {
    warnings.push("Using error correction below H (30%) with a logo increases scan failure risk.");
  }
  if (logoDataUrl) warnings.push("Test the branded QR code at its final printed size.");

  return { payload, svg, dataUrl, moduleCount: qr.modules.size, warnings };
}

function renderSvg(qr: ReturnType<typeof QRCode.create>, foreground: string, background: string, margin: number, style: DotStyle, logoDataUrl: string): string {
  const count = qr.modules.size;
  const total = count + margin * 2;
  let modules = "";
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (qr.modules.get(row, col)) modules += svgModule(col + margin, row + margin, isFinderModule(row, col, count) ? "square" : style);
    }
  }
  // Logo 衬底跟随背景色，避免深色背景二维码中心出现刺眼白块。
  const logo = logoDataUrl
    ? `<rect x="${total * 0.38}" y="${total * 0.38}" width="${total * 0.24}" height="${total * 0.24}" rx="2" fill="${background}"/><image href="${escapeAttr(logoDataUrl)}" x="${total * 0.4}" y="${total * 0.4}" width="${total * 0.2}" height="${total * 0.2}" preserveAspectRatio="xMidYMid meet"/>`
    : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" shape-rendering="geometricPrecision"><rect width="${total}" height="${total}" fill="${background}"/><g fill="${foreground}">${modules}</g>${logo}</svg>`;
}

/**
 * 异步将二维码 SVG 渲染为指定边长的 PNG Blob，避免高分辨率导出阻塞主线程。
 */
export function qrSvgToPngBlob(svg: string, size: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const safeSize = Math.max(128, Math.min(4096, Math.round(size)));
    const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(svgBlob);
    const image = new Image();
    image.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = safeSize;
        canvas.height = safeSize;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas rendering is not supported in this browser."));
          return;
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(image, 0, 0, safeSize, safeSize);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("PNG export failed."));
        }, "image/png");
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("QR SVG could not be rasterized to PNG."));
    };
    image.src = url;
  });
}

function svgModule(x: number, y: number, style: DotStyle): string {
  if (style === "dots") return `<circle cx="${x + 0.5}" cy="${y + 0.5}" r=".43"/>`;
  return `<rect x="${x}" y="${y}" width="1" height="1"${style === "rounded" ? " rx=\".28\"" : ""}/>`;
}

function isFinderModule(row: number, col: number, count: number): boolean {
  return (row < 7 && col < 7) || (row < 7 && col >= count - 7) || (row >= count - 7 && col < 7);
}

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}

export function contrastRatio(a: string, b: string): number {
  const luminance = (hex: string) => {
    const rgb = [1, 3, 5]
      .map((index) => parseInt(hex.slice(index, index + 2), 16) / 255)
      .map((value) => value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
  };
  const l1 = luminance(safeColor(a, "#000000"));
  const l2 = luminance(safeColor(b, "#ffffff"));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export const GS1_STANDARDS = {
  gtin8: { label: "GTIN-8", baseLength: 7, totalLength: 8, example: "9638507" },
  gtin12: { label: "GTIN-12 / UPC-A", baseLength: 11, totalLength: 12, example: "03600029145" },
  gtin13: { label: "GTIN-13 / EAN-13", baseLength: 12, totalLength: 13, example: "400638133393" },
  gtin14: { label: "GTIN-14", baseLength: 13, totalLength: 14, example: "1234567890123" },
  sscc18: { label: "SSCC-18", baseLength: 17, totalLength: 18, example: "12345678901234567" },
} as const;

export type Gs1Standard = keyof typeof GS1_STANDARDS;

export function gs1CheckDigit(base: string): string {
  if (!/^\d+$/.test(base)) throw new Gs1ValidationError("GS1 values must contain digits only.");
  let sum = 0;
  let weight = 3;
  // GS1 Mod-10 从右向左交替 3/1 权重，最后取补到 10 的余数。
  for (let index = base.length - 1; index >= 0; index -= 1) {
    sum += Number(base[index]) * weight;
    weight = weight === 3 ? 1 : 3;
  }
  return String((10 - (sum % 10)) % 10);
}

export function calculateGs1(value: string, standard: Gs1Standard) {
  const digits = value.replace(/[\s-]/g, "");
  const definition = GS1_STANDARDS[standard];

  if (!/^\d+$/.test(digits)) throw new Gs1ValidationError("Enter digits only. Spaces and hyphens are allowed as separators.");
  if (digits.length === definition.baseLength) {
    const checkDigit = gs1CheckDigit(digits);
    return { base: digits, checkDigit, full: `${digits}${checkDigit}`, valid: true, mode: "calculated" as const };
  }
  if (digits.length === definition.totalLength) {
    const base = digits.slice(0, -1);
    const expected = gs1CheckDigit(base);
    const actual = digits.slice(-1);
    return { base, checkDigit: expected, full: digits, valid: actual === expected, mode: "validated" as const };
  }

  throw new Gs1ValidationError(`${definition.label} requires ${definition.baseLength} digits to calculate or ${definition.totalLength} digits to validate.`);
}

export function normalizeBarcode(format: BarcodeFormat, raw: string): string {
  const value = raw.trim();
  if (!value) throw new BarcodeValidationError("Barcode content is required.");

  if (format === "code128") {
    if (value.length > 80) throw new BarcodeValidationError("Code 128 content is limited to 80 characters in this tool.");
    if (/[\u0000-\u001f\u007f]/.test(value)) throw new BarcodeValidationError("Control characters are not supported.");
    return value;
  }

  if (format === "code39") {
    const upper = value.toUpperCase();
    if (!/^[0-9A-Z .\-$/+%]+$/.test(upper)) {
      throw new BarcodeValidationError("Code 39 supports A-Z, 0-9, space, and . - $ / + %.");
    }
    if (upper.length > 48) throw new BarcodeValidationError("Code 39 content is limited to 48 characters.");
    return upper;
  }

  const mapping: Record<Exclude<BarcodeFormat, "code128" | "code39">, Gs1Standard> = {
    ean13: "gtin13",
    ean8: "gtin8",
    upca: "gtin12",
    itf14: "gtin14",
  };
  const result = calculateGs1(value, mapping[format]);
  if (!result.valid) throw new BarcodeValidationError(`Invalid check digit. Expected ${result.checkDigit}.`);
  return result.full;
}

export function barcodeEncoder(format: BarcodeFormat): BarcodeFormat {
  return format;
}

export function barcodeDefinition(format: BarcodeFormat): BarcodeFormatDefinition {
  const definition = BARCODE_DEFINITIONS.find((item) => item.value === format);
  if (!definition) throw new BarcodeValidationError(`Unsupported barcode format: ${format}`);
  return definition;
}

export interface BarcodeRenderOptions {
  foreground: string;
  background: string;
  includeText: boolean;
  scale?: number;
  height?: number;
  padding?: number;
}

export function barcodeRenderOptions(format: BarcodeFormat, text: string, options: BarcodeRenderOptions) {
  const foreground = safeColor(options.foreground, "#0f172a").slice(1);
  const background = safeColor(options.background, "#ffffff").slice(1);
  const padding = options.padding ?? 8;
  return {
    bcid: barcodeEncoder(format),
    text,
    scale: options.scale ?? 3,
    height: options.height ?? 14,
    includetext: options.includeText,
    textxalign: "center" as const,
    paddingwidth: padding,
    paddingheight: padding,
    barcolor: foreground,
    textcolor: foreground,
    backgroundcolor: background,
  };
}

export function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === "\"") {
      if (quoted && line[index + 1] === "\"") {
        current += "\"";
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (char === "," && !quoted) {
      fields.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  if (quoted) throw new BarcodeValidationError("Unclosed quote.");
  fields.push(current.trim());
  return fields;
}

export function parseBarcodeLabelRows(input: string, format: BarcodeFormat, limit = 60): { rows: BarcodeLabelRow[]; overflowCount: number } {
  const lines = input
    .split(/\r?\n/)
    .map((raw, index) => ({ raw: raw.trim(), line: index + 1 }))
    .filter((item) => item.raw);
  const rows = lines.slice(0, limit).map((item): BarcodeLabelRow => {
    try {
      const fields = parseCsvLine(item.raw);
      const hasPair = fields.length > 1;
      const name = (hasPair ? fields[0] : `Label ${item.line}`).trim();
      const value = (hasPair ? fields[1] : fields[0]).trim();
      return { line: item.line, name: name || `Label ${item.line}`, value, encoded: normalizeBarcode(format, value) };
    } catch (reason) {
      return {
        line: item.line,
        name: "",
        value: item.raw,
        error: reason instanceof Error ? reason.message : "Invalid CSV row.",
      };
    }
  });

  return { rows, overflowCount: Math.max(0, lines.length - limit) };
}

export function parseBulkQrInput(input: string, limit = 100): BulkQrRow[] {
  // 移除 Excel 导出 CSV 常见的 UTF-8 BOM 头，避免首行表头或 URL 校验失败。
  const cleaned = input.replace(/^\uFEFF/, "");
  const lines = cleaned
    .split(/\r?\n/)
    .map((value, index) => ({ value: value.trim(), line: index + 1 }))
    .filter((item) => item.value);
  const rows: BulkQrRow[] = [];

  for (const item of lines) {
    if (rows.length >= limit) {
      rows.push({ line: item.line, name: "", url: "", valid: false, error: `Batch limit is ${limit} rows.` });
      break;
    }

    try {
      const fields = parseCsvLine(item.value);
      const hasPair = fields.length > 1;
      const name = (hasPair ? fields[0] : `QR ${String(rows.length + 1).padStart(3, "0")}`).trim();
      const url = (hasPair ? fields[1] : fields[0]).trim();

      if (
        rows.length === 0 &&
        /^(name|label|title|名称|标签|标题)$/i.test(name) &&
        /^(url|link|value|链接|网址|地址)$/i.test(url)
      ) {
        continue;
      }

      let parsed: URL;
      try {
        parsed = new URL(url);
      } catch {
        rows.push({ line: item.line, name: name || `QR ${rows.length + 1}`, url, valid: false, error: "Enter a complete URL." });
        continue;
      }

      if (!["http:", "https:"].includes(parsed.protocol)) {
        rows.push({ line: item.line, name: name || `QR ${rows.length + 1}`, url, valid: false, error: "Only HTTP and HTTPS URLs are supported." });
        continue;
      }

      rows.push({ line: item.line, name: name || `QR ${rows.length + 1}`, url: parsed.toString(), valid: true });
    } catch (reason) {
      rows.push({ line: item.line, name: "", url: item.value, valid: false, error: reason instanceof Error ? reason.message : "Invalid CSV row." });
    }
  }

  return rows;
}

/**
 * 规范化上传的 .csv / .txt 批量二维码文件内容（去除 BOM、支持纯 URL 或 name,url CSV）。
 */
export function normalizeBulkQrFileContent(content: string): string {
  return content.replace(/^\uFEFF/, "").trim();
}

export function safeQrFilename(value: string, index: number, extension: "svg" | "png" = "svg"): string {
  const normalized = value
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}._-]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${String(index + 1).padStart(3, "0")}-${normalized || "qr-code"}.${extension}`;
}

export function classifyQrPayload(raw: string) {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) return { kind: "url", label: "Website URL" };
  if (value.startsWith("WIFI:")) return { kind: "wifi", label: "Wi-Fi network" };
  if (value.includes("BEGIN:VCARD")) return { kind: "vcard", label: "vCard contact" };
  if (value.includes("BEGIN:VCALENDAR")) return { kind: "event", label: "Calendar event" };
  if (value.startsWith("mailto:")) return { kind: "email", label: "Email" };
  if (value.startsWith("sms:")) return { kind: "sms", label: "SMS" };
  if (value.startsWith("tel:")) return { kind: "phone", label: "Phone number" };
  return { kind: "text", label: "Plain text" };
}

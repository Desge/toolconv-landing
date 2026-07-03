import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";

export type PdfToolSlug =
  | "merge-pdf"
  | "split-pdf"
  | "jpg-to-pdf"
  | "rotate-pdf"
  | "watermark-pdf"
  | "page-numbers"
  | "organize-pdf"
  | "crop-pdf"
  | "compress-pdf"
  | "pdf-to-jpg"
  | "pdf-to-png"
  | "pdf-to-image"
  | "pdf-to-text"
  | "pdf-to-excel"
  | "pdf-to-ppt"
  | "html-to-pdf"
  | "markdown-to-pdf"
  | "word-to-pdf"
  | "excel-to-pdf"
  | "pdf-to-word"
  | "edit-pdf"
  | "sign-pdf"
  | "protect-pdf"
  | "unlock-pdf"
  | "heic-to-pdf"
  | "ocr-pdf";
export type PdfSplitMode = "every-page" | "by-range" | "extract-pages";
export type ImagePdfPageSize = "original" | "a4" | "letter";
export type ImagePdfOrientation = "auto" | "portrait" | "landscape";
export type ImagePdfMargin = "none" | "small" | "medium" | "large";
export type PdfRotationAngle = 90 | 180 | 270;
export type PdfWatermarkFont = "helvetica" | "times" | "courier";
export type PdfWatermarkPosition = "center" | "top-left" | "top-right" | "bottom-left" | "bottom-right" | "tile";
export type PdfPageNumberPosition =
  | "top-left"
  | "top-center"
  | "top-right"
  | "middle-left"
  | "middle-center"
  | "middle-right"
  | "bottom-left"
  | "bottom-center"
  | "bottom-right";
export type PdfPageNumberFormat = "digits" | "pageX" | "xOfN" | "dash";
export type TextPdfSource = "html" | "markdown";
export type TextPdfPageSize = "a4" | "letter";
export type TextPdfMargin = "narrow" | "medium" | "wide";
export type PdfWordPageSeparator = "page-break" | "continuous";
export type PdfExcelRowMode = "page" | "line";
export type PdfSignaturePosition = "bottom-right" | "bottom-left" | "top-right" | "top-left" | "center";
export type PdfProtectionAlgorithm = "AES-256" | "RC4";
export type PdfOcrLanguage = "eng" | "chi_sim+eng" | "jpn+eng";

export interface PdfOutputFile {
  name: string;
  data: Uint8Array;
  mime: string;
}

export interface PdfProcessResult {
  message: string;
  files: PdfOutputFile[];
}

export interface ImagePdfInput {
  bytes: ArrayBuffer;
  name: string;
  mime: string;
  width: number;
  height: number;
}

export interface ImagePdfOptions {
  pageSize: ImagePdfPageSize;
  orientation: ImagePdfOrientation;
  margin: ImagePdfMargin;
}

export interface PdfWatermarkOptions {
  text: string;
  opacity: number;
  fontSize: number;
  fontFamily: PdfWatermarkFont;
  rotation: number;
  position: PdfWatermarkPosition;
  color: string;
  baseName?: string;
}

export interface PdfPageNumberOptions {
  position: PdfPageNumberPosition;
  startAt: number;
  fontSize: number;
  format: PdfPageNumberFormat;
  color: string;
  baseName?: string;
}

export interface PdfCropMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
  baseName?: string;
}

export interface TextPdfOptions {
  source: TextPdfSource;
  content: string;
  pageSize: TextPdfPageSize;
  margin: TextPdfMargin;
  baseName?: string;
}

export interface PdfWordOptions {
  pageTexts: string[];
  pageSeparator: PdfWordPageSeparator;
  includePageNumbers: boolean;
  baseName?: string;
}

export interface PdfExcelOptions {
  pageTexts: string[];
  rowMode: PdfExcelRowMode;
  baseName?: string;
}

export interface PdfPowerPointOptions {
  pageTexts: string[];
  slideTitle?: string;
  baseName?: string;
}

export interface WordPdfOptions {
  bytes: ArrayBuffer;
  name: string;
  pageSize: TextPdfPageSize;
  margin: TextPdfMargin;
}

export interface ExcelPdfOptions {
  bytes: ArrayBuffer;
  name: string;
  pageSize: TextPdfPageSize;
  margin: TextPdfMargin;
  includeEmptyRows: boolean;
}

export interface PdfTextAnnotationOptions {
  text: string;
  pageNumber?: number;
  xPercent: number;
  yPercent: number;
  fontSize: number;
  color: string;
  baseName?: string;
}

export interface PdfSignatureImageInput {
  bytes: ArrayBuffer;
  mime: string;
}

export interface PdfSignatureOptions {
  text?: string;
  image?: PdfSignatureImageInput;
  pageNumber?: number;
  position: PdfSignaturePosition;
  fontSize: number;
  color: string;
  opacity: number;
  imageWidthPercent: number;
  includeDate?: boolean;
  dateText?: string;
  baseName?: string;
}

export interface PdfProtectOptions {
  password: string;
  ownerPassword?: string;
  algorithm: PdfProtectionAlgorithm;
  allowPrinting: boolean;
  allowCopying: boolean;
  allowModifying: boolean;
  baseName?: string;
}

export interface PdfUnlockOptions {
  password: string;
  baseName?: string;
}

const PDF_TOOL_SLUGS = new Set<PdfToolSlug>([
  "merge-pdf",
  "split-pdf",
  "jpg-to-pdf",
  "rotate-pdf",
  "watermark-pdf",
  "page-numbers",
  "organize-pdf",
  "crop-pdf",
  "compress-pdf",
  "pdf-to-jpg",
  "pdf-to-png",
  "pdf-to-image",
  "pdf-to-text",
  "pdf-to-excel",
  "pdf-to-ppt",
  "html-to-pdf",
  "markdown-to-pdf",
  "word-to-pdf",
  "excel-to-pdf",
  "pdf-to-word",
  "edit-pdf",
  "sign-pdf",
  "protect-pdf",
  "unlock-pdf",
  "heic-to-pdf",
  "ocr-pdf",
]);
const PAGE_SIZES: Record<Exclude<ImagePdfPageSize, "original">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};
const TEXT_PAGE_SIZES: Record<TextPdfPageSize, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};
const MARGINS: Record<ImagePdfMargin, number> = {
  none: 0,
  small: 20,
  medium: 40,
  large: 60,
};
const TEXT_MARGINS: Record<TextPdfMargin, number> = {
  narrow: 36,
  medium: 54,
  wide: 72,
};

export class PdfProcessingError extends Error {
  constructor(message: string, public code = "pdf-processing-error") {
    super(message);
    this.name = "PdfProcessingError";
  }
}

export function isMigratedPdfTool(slug: string): slug is PdfToolSlug {
  return PDF_TOOL_SLUGS.has(slug as PdfToolSlug);
}

export async function getPdfPageCount(input: ArrayBuffer): Promise<number> {
  const doc = await PDFDocument.load(input);
  return doc.getPageCount();
}

export async function mergePdfFiles(inputs: Array<{ data: ArrayBuffer; name: string }>): Promise<PdfProcessResult> {
  if (inputs.length < 2) throw new PdfProcessingError("Select at least two PDF files to merge.", "not-enough-files");
  const merged = await PDFDocument.create();
  let totalPages = 0;

  for (const input of inputs) {
    const source = await PDFDocument.load(input.data);
    const pages = await merged.copyPages(source, source.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
    totalPages += pages.length;
  }

  return {
    message: `Merged ${inputs.length} PDFs into ${totalPages} pages.`,
    files: [{ name: "merged.pdf", data: await merged.save(), mime: "application/pdf" }],
  };
}

export async function rotatePdfFile(input: ArrayBuffer, options: { angle: PdfRotationAngle; baseName?: string }): Promise<PdfProcessResult> {
  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  pages.forEach((page) => {
    const current = page.getRotation().angle;
    page.setRotation(degrees((current + options.angle) % 360));
  });
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Rotated ${pages.length} page${pages.length === 1 ? "" : "s"} by ${options.angle} degrees.`,
    files: [{ name: `${baseName}_rotated_${options.angle}.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export function parsePdfRanges(value: string): Array<{ start: number; end: number }> {
  const parts = value.split(",").map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new PdfProcessingError("Enter page ranges like 1-3, 4-6.", "invalid-range");

  return parts.map((part) => {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) throw new PdfProcessingError("Enter page ranges like 1-3, 4-6.", "invalid-range");
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
      throw new PdfProcessingError("Page ranges must use positive page numbers.", "invalid-range");
    }
    return { start, end };
  });
}

export function parsePdfPageNumbers(value: string): number[] {
  const pages = value.split(",").map((part) => Number(part.trim())).filter((part) => Number.isFinite(part));
  if (!pages.length || pages.some((page) => !Number.isInteger(page) || page < 1)) {
    throw new PdfProcessingError("Enter page numbers like 1, 3, 5.", "invalid-pages");
  }
  return pages;
}

export function parsePdfPageSequence(value: string, totalPages: number): number[] {
  const ranges = parsePdfRanges(value);
  const pages = ranges.flatMap((range) => Array.from({ length: range.end - range.start + 1 }, (_, index) => range.start + index));
  if (pages.some((page) => page > totalPages)) {
    throw new PdfProcessingError(`One or more pages are outside this ${totalPages}-page PDF.`, "page-out-of-bounds");
  }
  if (new Set(pages).size !== pages.length) {
    throw new PdfProcessingError("Each page can appear only once when organizing a PDF.", "duplicate-pages");
  }
  return pages;
}

async function copyRange(source: PDFDocument, start: number, end: number): Promise<Uint8Array> {
  const total = source.getPageCount();
  if (start < 1 || end > total || start > end) {
    throw new PdfProcessingError(`Range ${start}-${end} is outside this ${total}-page PDF.`, "range-out-of-bounds");
  }
  const doc = await PDFDocument.create();
  const indices = Array.from({ length: end - start + 1 }, (_, index) => start - 1 + index);
  const pages = await doc.copyPages(source, indices);
  pages.forEach((page) => doc.addPage(page));
  return doc.save();
}

export async function splitPdfFile(input: ArrayBuffer, options: { mode: PdfSplitMode; ranges?: string; pages?: string; baseName?: string }): Promise<PdfProcessResult> {
  const source = await PDFDocument.load(input);
  const total = source.getPageCount();
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "split";

  if (options.mode === "every-page") {
    const files: PdfOutputFile[] = [];
    for (let page = 1; page <= total; page += 1) {
      files.push({
        name: `${baseName}_page_${page}.pdf`,
        data: await copyRange(source, page, page),
        mime: "application/pdf",
      });
    }
    return { message: `Split ${total} pages into individual PDFs.`, files };
  }

  if (options.mode === "by-range") {
    const ranges = parsePdfRanges(options.ranges || "");
    const files: PdfOutputFile[] = [];
    for (const [index, range] of ranges.entries()) {
      files.push({
        name: `${baseName}_range_${index + 1}.pdf`,
        data: await copyRange(source, range.start, range.end),
        mime: "application/pdf",
      });
    }
    return { message: `Created ${files.length} PDF range files.`, files };
  }

  const pages = parsePdfPageNumbers(options.pages || "");
  if (pages.some((page) => page > total)) {
    throw new PdfProcessingError(`One or more requested pages are outside this ${total}-page PDF.`, "page-out-of-bounds");
  }
  const doc = await PDFDocument.create();
  const copied = await doc.copyPages(source, pages.map((page) => page - 1));
  copied.forEach((page) => doc.addPage(page));
  return {
    message: `Extracted ${pages.length} page${pages.length === 1 ? "" : "s"} into one PDF.`,
    files: [{ name: `${baseName}_extracted.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function organizePdfFile(input: ArrayBuffer, options: { pageOrder: string; baseName?: string }): Promise<PdfProcessResult> {
  const source = await PDFDocument.load(input);
  const total = source.getPageCount();
  const pageOrder = parsePdfPageSequence(options.pageOrder, total);
  const doc = await PDFDocument.create();
  const copied = await doc.copyPages(source, pageOrder.map((page) => page - 1));
  copied.forEach((page) => doc.addPage(page));
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: `Organized ${pageOrder.length} of ${total} page${total === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_organized.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function cropPdfFile(input: ArrayBuffer, options: PdfCropMargins): Promise<PdfProcessResult> {
  const doc = await PDFDocument.load(input);
  const margins = {
    top: Math.max(0, options.top || 0),
    right: Math.max(0, options.right || 0),
    bottom: Math.max(0, options.bottom || 0),
    left: Math.max(0, options.left || 0),
  };

  doc.getPages().forEach((page, index) => {
    const { width, height } = page.getSize();
    const cropWidth = width - margins.left - margins.right;
    const cropHeight = height - margins.top - margins.bottom;
    if (cropWidth < 20 || cropHeight < 20) {
      throw new PdfProcessingError(`Crop margins are too large for page ${index + 1}.`, "crop-too-large");
    }
    // PDF 坐标从左下角开始，用户输入的 top 需要从页面高度中扣除。
    page.setCropBox(margins.left, margins.bottom, cropWidth, cropHeight);
  });

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Cropped ${doc.getPageCount()} page${doc.getPageCount() === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_cropped.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

function normalizedPageSize(image: { width: number; height: number }, options: ImagePdfOptions): [number, number] {
  const margin = MARGINS[options.margin];
  if (options.pageSize === "original") return [image.width + margin * 2, image.height + margin * 2];

  const [shortSide, longSide] = PAGE_SIZES[options.pageSize];
  const imageLandscape = image.width > image.height;
  const landscape = options.orientation === "landscape" || (options.orientation === "auto" && imageLandscape);
  return landscape ? [longSide, shortSide] : [shortSide, longSide];
}

function decodeHtmlEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: "\"",
    apos: "'",
    nbsp: " ",
  };
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    const key = entity.toLowerCase();
    if (key.startsWith("#x")) return String.fromCharCode(Number.parseInt(key.slice(2), 16));
    if (key.startsWith("#")) return String.fromCharCode(Number.parseInt(key.slice(1), 10));
    return named[key] ?? match;
  });
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function htmlToPlainText(html: string): string {
  return decodeHtmlEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?<\/style>/gi, "")
    .replace(/<\/(h[1-6]|p|div|section|article|header|footer|table|tr|blockquote|pre|ul|ol)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n- ")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map((line) => line.replace(/[ \t]+/g, " ").trim())
    .filter(Boolean)
    .join("\n");
}

function markdownToPlainText(markdown: string): string {
  let inCodeBlock = false;
  return markdown
    .split(/\r?\n/)
    .map((raw) => {
      const line = raw.replace(/\t/g, "  ");
      if (/^\s*```/.test(line)) {
        inCodeBlock = !inCodeBlock;
        return "";
      }
      if (inCodeBlock) return `    ${line}`;
      return line
        .replace(/^#{1,6}\s+/, "")
        .replace(/^\s*[-*+]\s+/, "- ")
        .replace(/^\s*\d+\.\s+/, "- ")
        .replace(/^>\s?/, "| ")
        .replace(/!\[([^\]]*)\]\([^)]+\)/g, "$1")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/[*_`~]/g, "")
        .trimEnd();
    })
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function wrapTextLine(text: string, font: Awaited<ReturnType<PDFDocument["embedFont"]>>, size: number, maxWidth: number): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
      current = candidate;
      continue;
    }
    if (current) lines.push(current);
    if (font.widthOfTextAtSize(word, size) <= maxWidth) {
      current = word;
      continue;
    }

    let fragment = "";
    for (const char of word) {
      const next = fragment + char;
      if (font.widthOfTextAtSize(next, size) > maxWidth && fragment) {
        lines.push(fragment);
        fragment = char;
      } else {
        fragment = next;
      }
    }
    current = fragment;
  }

  if (current) lines.push(current);
  return lines.length ? lines : [""];
}

export async function textDocumentToPdf(options: TextPdfOptions): Promise<PdfProcessResult> {
  const normalized = options.source === "html" ? htmlToPlainText(options.content) : markdownToPlainText(options.content);
  if (!normalized.trim()) throw new PdfProcessingError("Enter or upload content before creating the PDF.", "empty-text-document");

  const doc = await PDFDocument.create();
  const regularFont = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const monoFont = await doc.embedFont(StandardFonts.Courier);
  const [pageWidth, pageHeight] = TEXT_PAGE_SIZES[options.pageSize];
  const margin = TEXT_MARGINS[options.margin];
  const contentWidth = pageWidth - margin * 2;
  const lineHeight = 16;
  let page = doc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const addPageIfNeeded = (neededHeight = lineHeight) => {
    if (y - neededHeight >= margin) return;
    page = doc.addPage([pageWidth, pageHeight]);
    y = pageHeight - margin;
  };

  const sourceLines = normalized.split(/\r?\n/);
  for (const raw of sourceLines) {
    const trimmed = raw.trimEnd();
    if (!trimmed) {
      y -= lineHeight / 2;
      addPageIfNeeded();
      continue;
    }

    const isIndented = /^\s{4}/.test(raw);
    const isBullet = /^[-*]\s+/.test(trimmed);
    const font = isIndented ? monoFont : /^\| /.test(trimmed) ? boldFont : regularFont;
    const size = isIndented ? 10 : 11;
    const prefix = isBullet ? "- " : "";
    const text = isBullet ? trimmed.replace(/^[-*]\s+/, "") : trimmed;
    const wrapped = wrapTextLine(text, font, size, contentWidth - (prefix ? 14 : 0));

    for (const [index, line] of wrapped.entries()) {
      addPageIfNeeded(lineHeight);
      page.drawText(`${index === 0 ? prefix : prefix ? "  " : ""}${line}`, {
        x: margin,
        y,
        size,
        font,
        color: rgb(0.08, 0.1, 0.14),
      });
      y -= lineHeight;
    }
  }

  const baseName = options.baseName?.replace(/\.(html?|md|markdown)$/i, "") || (options.source === "html" ? "html-document" : "markdown-document");
  return {
    message: `Created a ${doc.getPageCount()}-page PDF from ${options.source.toUpperCase()} content.`,
    files: [{ name: `${baseName}.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function wordDocumentToPdf(options: WordPdfOptions): Promise<PdfProcessResult> {
  const mammoth = await import("mammoth");
  const extracted = await mammoth.extractRawText({ buffer: options.bytes } as unknown as Parameters<typeof mammoth.extractRawText>[0]);
  const content = extracted.value.replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim();
  if (!content) throw new PdfProcessingError("No readable text was found in the Word document.", "empty-word-document");

  const result = await textDocumentToPdf({
    source: "markdown",
    content,
    pageSize: options.pageSize,
    margin: options.margin,
    baseName: options.name.replace(/\.docx?$/i, ""),
  });
  return {
    message: `Converted Word document to a ${result.files[0].data.byteLength > 0 ? "downloadable" : "generated"} PDF.`,
    files: result.files,
  };
}

function cellText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return value.toISOString().slice(0, 10);
  if (typeof value === "object") {
    const rich = value as { text?: string; result?: unknown; formula?: string; hyperlink?: string };
    if (typeof rich.text === "string") return rich.text;
    if (rich.result !== undefined) return cellText(rich.result);
    if (typeof rich.formula === "string") return rich.formula;
    if (typeof rich.hyperlink === "string") return rich.hyperlink;
  }
  return String(value);
}

function xmlAttr(xml: string, name: string): string {
  const pattern = new RegExp(`\\s${name}="([^"]*)"`);
  return decodeHtmlEntities(pattern.exec(xml)?.[1] || "");
}

function xmlText(xml: string, tag: string): string {
  const pattern = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  return decodeHtmlEntities(pattern.exec(xml)?.[1] || "");
}

function parseSharedStrings(xml: string | undefined): string[] {
  if (!xml) return [];
  return Array.from(xml.matchAll(/<si[\s\S]*?<\/si>/gi)).map((match) => (
    Array.from(match[0].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/gi))
      .map((textMatch) => decodeHtmlEntities(textMatch[1]))
      .join("")
  ));
}

function firstWorksheetPath(workbookXml: string | undefined, relsXml: string | undefined): string {
  const firstSheet = workbookXml?.match(/<sheet\b[^>]*>/i)?.[0] || "";
  const relationId = xmlAttr(firstSheet, "r:id") || xmlAttr(firstSheet, "id");
  if (relationId && relsXml) {
    const relation = Array.from(relsXml.matchAll(/<Relationship\b[^>]*>/gi))
      .map((match) => match[0])
      .find((item) => xmlAttr(item, "Id") === relationId);
    const target = relation ? xmlAttr(relation, "Target") : "";
    if (target) return target.startsWith("/") ? target.replace(/^\//, "") : `xl/${target.replace(/^\.\.\//, "")}`;
  }
  return "xl/worksheets/sheet1.xml";
}

function parseWorksheetRows(xml: string, sharedStrings: string[]): string[][] {
  return Array.from(xml.matchAll(/<row\b[\s\S]*?<\/row>/gi)).map((rowMatch) => (
    Array.from(rowMatch[0].matchAll(/<c\b[\s\S]*?<\/c>/gi)).map((cellMatch) => {
      const cell = cellMatch[0];
      const type = xmlAttr(cell, "t");
      if (type === "inlineStr") return xmlText(cell, "t");
      const value = xmlText(cell, "v");
      if (type === "s") return sharedStrings[Number.parseInt(value, 10)] || "";
      if (type === "b") return value === "1" ? "TRUE" : "FALSE";
      return value;
    })
  ));
}

export async function excelWorkbookToPdf(options: ExcelPdfOptions): Promise<PdfProcessResult> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(options.bytes);
  const worksheetPath = firstWorksheetPath(
    await zip.file("xl/workbook.xml")?.async("string"),
    await zip.file("xl/_rels/workbook.xml.rels")?.async("string"),
  );
  const worksheetXml = await zip.file(worksheetPath)?.async("string");
  if (!worksheetXml) throw new PdfProcessingError("No worksheet was found in the Excel file.", "empty-workbook");
  const rows = parseWorksheetRows(worksheetXml, parseSharedStrings(await zip.file("xl/sharedStrings.xml")?.async("string")));
  if (!rows.length) throw new PdfProcessingError("No worksheet rows were found in the Excel file.", "empty-workbook");

  const lines: string[] = ["# First worksheet", ""];
  rows.forEach((row) => {
    const columns = row.map(cellText);
    if (!options.includeEmptyRows && columns.every((value) => !value.trim())) return;
    lines.push(columns.join(" | "));
  });

  const content = lines.join("\n").trim();
  if (!content.replace(/^# .+$/m, "").trim()) throw new PdfProcessingError("No readable cells were found in the first worksheet.", "empty-worksheet");

  const result = await textDocumentToPdf({
    source: "markdown",
    content,
    pageSize: options.pageSize,
    margin: options.margin,
    baseName: options.name.replace(/\.xlsx?$/i, ""),
  });
  return {
    message: "Converted the first worksheet to PDF.",
    files: result.files,
  };
}

export async function imagesToPdf(inputs: ImagePdfInput[], options: ImagePdfOptions): Promise<PdfProcessResult> {
  if (!inputs.length) throw new PdfProcessingError("Select at least one JPG or PNG image.", "no-images");
  const doc = await PDFDocument.create();

  for (const input of inputs) {
    const mime = input.mime.toLowerCase();
    const image = mime.includes("png") ? await doc.embedPng(input.bytes) : await doc.embedJpg(input.bytes);
    const [pageWidth, pageHeight] = normalizedPageSize(input, options);
    const margin = MARGINS[options.margin];
    const page = doc.addPage([pageWidth, pageHeight]);
    const availableWidth = pageWidth - margin * 2;
    const availableHeight = pageHeight - margin * 2;
    const scale = Math.min(availableWidth / image.width, availableHeight / image.height, 1);
    const width = image.width * scale;
    const height = image.height * scale;

    page.drawImage(image, {
      x: margin + (availableWidth - width) / 2,
      y: margin + (availableHeight - height) / 2,
      width,
      height,
    });
  }

  const baseName = inputs.length === 1 ? inputs[0].name.replace(/\.(jpe?g|png)$/i, "") : "images";
  return {
    message: `Converted ${inputs.length} image${inputs.length === 1 ? "" : "s"} into a PDF.`,
    files: [{ name: `${baseName}.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

function fontName(fontFamily: PdfWatermarkFont) {
  if (fontFamily === "times") return StandardFonts.TimesRoman;
  if (fontFamily === "courier") return StandardFonts.Courier;
  return StandardFonts.Helvetica;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function parseHexColor(value: string): ReturnType<typeof rgb> {
  const normalized = value.trim().replace(/^#/, "");
  const hex = /^[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "000000";
  const red = Number.parseInt(hex.slice(0, 2), 16) / 255;
  const green = Number.parseInt(hex.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(hex.slice(4, 6), 16) / 255;
  return rgb(red, green, blue);
}

function watermarkPoint(position: PdfWatermarkPosition, pageWidth: number, pageHeight: number, textWidth: number, fontSize: number) {
  const margin = Math.max(36, fontSize);
  if (position === "top-left") return { x: margin, y: pageHeight - margin };
  if (position === "top-right") return { x: pageWidth - textWidth - margin, y: pageHeight - margin };
  if (position === "bottom-left") return { x: margin, y: margin };
  if (position === "bottom-right") return { x: pageWidth - textWidth - margin, y: margin };
  return { x: pageWidth / 2 - textWidth / 2, y: pageHeight / 2 - fontSize / 2 };
}

export async function addWatermarkToPdf(input: ArrayBuffer, options: PdfWatermarkOptions): Promise<PdfProcessResult> {
  const text = options.text.trim();
  if (!text) throw new PdfProcessingError("Enter watermark text.", "missing-watermark-text");

  const doc = await PDFDocument.load(input);
  const font = await doc.embedFont(fontName(options.fontFamily));
  const color = parseHexColor(options.color);
  const fontSize = clamp(options.fontSize, 8, 160);
  const opacity = clamp(options.opacity, 0.02, 1);
  const rotation = degrees(options.rotation);

  doc.getPages().forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);

    if (options.position === "tile") {
      const spacingX = Math.max(textWidth + fontSize * 2, 120);
      const spacingY = Math.max(fontSize * 3, 100);
      for (let x = -spacingX; x < width + spacingX; x += spacingX) {
        for (let y = -spacingY; y < height + spacingY; y += spacingY) {
          page.drawText(text, { x, y, size: fontSize, font, color, opacity, rotate: rotation });
        }
      }
      return;
    }

    const point = watermarkPoint(options.position, width, height, textWidth, fontSize);
    page.drawText(text, { ...point, size: fontSize, font, color, opacity, rotate: rotation });
  });

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Added watermark to ${doc.getPageCount()} page${doc.getPageCount() === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_watermarked.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

function pageNumberText(format: PdfPageNumberFormat, pageNumber: number, totalPages: number): string {
  if (format === "pageX") return `Page ${pageNumber}`;
  if (format === "xOfN") return `${pageNumber} / ${totalPages}`;
  if (format === "dash") return `- ${pageNumber} -`;
  return String(pageNumber);
}

function pageNumberPoint(position: PdfPageNumberPosition, pageWidth: number, pageHeight: number, textWidth: number, fontSize: number) {
  const margin = Math.max(fontSize * 1.8, 18);
  const [vertical, horizontal] = position.split("-") as ["top" | "middle" | "bottom", "left" | "center" | "right"];
  const x = horizontal === "left" ? margin : horizontal === "right" ? pageWidth - textWidth - margin : pageWidth / 2 - textWidth / 2;
  const y = vertical === "top" ? pageHeight - margin : vertical === "middle" ? pageHeight / 2 - fontSize / 3 : margin;
  return { x, y };
}

export async function addPageNumbersToPdf(input: ArrayBuffer, options: PdfPageNumberOptions): Promise<PdfProcessResult> {
  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const color = parseHexColor(options.color);
  const fontSize = clamp(options.fontSize, 6, 72);
  const startAt = Math.max(1, Math.trunc(options.startAt || 1));
  const totalPages = pages.length;

  pages.forEach((page, index) => {
    const text = pageNumberText(options.format, startAt + index, totalPages);
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      ...pageNumberPoint(options.position, width, height, textWidth, fontSize),
      size: fontSize,
      font,
      color,
    });
  });

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Added page numbers to ${totalPages} page${totalPages === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_numbered.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

function targetPageIndexes(totalPages: number, pageNumber?: number): number[] {
  if (!pageNumber) return Array.from({ length: totalPages }, (_, index) => index);
  const normalized = Math.trunc(pageNumber);
  if (normalized < 1 || normalized > totalPages) {
    throw new PdfProcessingError(`Page ${pageNumber} is outside the PDF page range.`, "page-out-of-range");
  }
  return [normalized - 1];
}

function percentPoint(pageWidth: number, pageHeight: number, textWidth: number, fontSize: number, xPercent: number, yPercent: number) {
  const margin = Math.max(8, fontSize / 2);
  const x = clamp((pageWidth * clamp(xPercent, 0, 100)) / 100, margin, Math.max(margin, pageWidth - textWidth - margin));
  const y = clamp((pageHeight * clamp(yPercent, 0, 100)) / 100, margin, Math.max(margin, pageHeight - fontSize - margin));
  return { x, y };
}

function presetBoxPoint(position: PdfSignaturePosition, pageWidth: number, pageHeight: number, boxWidth: number, boxHeight: number) {
  const margin = 36;
  if (position === "top-left") return { x: margin, y: pageHeight - boxHeight - margin };
  if (position === "top-right") return { x: pageWidth - boxWidth - margin, y: pageHeight - boxHeight - margin };
  if (position === "bottom-left") return { x: margin, y: margin };
  if (position === "bottom-right") return { x: pageWidth - boxWidth - margin, y: margin };
  return { x: pageWidth / 2 - boxWidth / 2, y: pageHeight / 2 - boxHeight / 2 };
}

export async function addTextAnnotationToPdf(input: ArrayBuffer, options: PdfTextAnnotationOptions): Promise<PdfProcessResult> {
  const text = options.text.trim();
  if (!text) throw new PdfProcessingError("Enter annotation text before editing the PDF.", "empty-annotation");

  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const color = parseHexColor(options.color);
  const fontSize = clamp(options.fontSize, 6, 96);
  const pageIndexes = targetPageIndexes(pages.length, options.pageNumber);

  // 坐标转换集中在处理层，保证测试与界面使用同一套 PDF 坐标规则。
  pageIndexes.forEach((pageIndex) => {
    const page = pages[pageIndex];
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, fontSize);
    page.drawText(text, {
      ...percentPoint(width, height, textWidth, fontSize, options.xPercent, options.yPercent),
      size: fontSize,
      font,
      color,
    });
  });

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Added text annotation to ${pageIndexes.length} page${pageIndexes.length === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_edited.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function addSignatureToPdf(input: ArrayBuffer, options: PdfSignatureOptions): Promise<PdfProcessResult> {
  const hasImage = Boolean(options.image);
  const text = (options.text || "").trim();
  if (!hasImage && !text) throw new PdfProcessingError("Enter a signature or upload a signature image.", "empty-signature");

  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const pageIndexes = targetPageIndexes(pages.length, options.pageNumber);
  const opacity = clamp(options.opacity, 0.05, 1);
  const fontSize = clamp(options.fontSize, 8, 96);
  const color = parseHexColor(options.color);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  if (options.image) {
    const image = options.image.mime.toLowerCase().includes("png")
      ? await doc.embedPng(options.image.bytes)
      : await doc.embedJpg(options.image.bytes);
    pageIndexes.forEach((pageIndex) => {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const imageWidth = (pageWidth * clamp(options.imageWidthPercent, 8, 70)) / 100;
      const imageHeight = image.height * (imageWidth / image.width);
      page.drawImage(image, {
        ...presetBoxPoint(options.position, pageWidth, pageHeight, imageWidth, imageHeight),
        width: imageWidth,
        height: imageHeight,
        opacity,
      });
    });
  } else {
    const font = await doc.embedFont(StandardFonts.HelveticaOblique);
    const date = options.includeDate ? (options.dateText || new Date().toISOString().slice(0, 10)).trim() : "";
    const dateFont = date ? await doc.embedFont(StandardFonts.Helvetica) : null;
    pageIndexes.forEach((pageIndex) => {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const signatureWidth = font.widthOfTextAtSize(text, fontSize);
      const dateWidth = dateFont && date ? dateFont.widthOfTextAtSize(date, Math.max(8, fontSize * 0.45)) : 0;
      const boxWidth = Math.max(signatureWidth, dateWidth);
      const boxHeight = date ? fontSize * 1.8 : fontSize * 1.1;
      const point = presetBoxPoint(options.position, pageWidth, pageHeight, boxWidth, boxHeight);
      page.drawText(text, {
        x: point.x,
        y: point.y + (date ? fontSize * 0.7 : 0),
        size: fontSize,
        font,
        color,
        opacity,
      });
      if (dateFont && date) {
        page.drawText(date, {
          x: point.x,
          y: point.y,
          size: Math.max(8, fontSize * 0.45),
          font: dateFont,
          color,
          opacity,
        });
      }
    });
  }

  return {
    message: `Added signature to ${pageIndexes.length} page${pageIndexes.length === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_signed.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function textPagesToDocx(options: PdfWordOptions): Promise<PdfProcessResult> {
  if (!options.pageTexts.length) throw new PdfProcessingError("No PDF pages were found to convert.", "empty-pdf-text");
  const { Document: DocxDocument, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } = await import("docx");
  const paragraphs: InstanceType<typeof Paragraph>[] = [];

  options.pageTexts.forEach((rawText, index) => {
    const text = rawText.trim();
    if (options.includePageNumbers) {
      paragraphs.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: index > 0 ? 400 : 0, after: 200 },
          children: [new TextRun({ text: `Page ${index + 1}`, bold: true, size: 28 })],
        }),
      );
    }

    paragraphs.push(
      new Paragraph({
        spacing: { after: 400 },
        children: [
          new TextRun({
            text: text || "[No extractable text on this page]",
            italics: !text,
            color: text ? "111827" : "888888",
            size: 24,
          }),
        ],
      }),
    );

    if (index < options.pageTexts.length - 1) {
      if (options.pageSeparator === "page-break") {
        paragraphs.push(new Paragraph({ children: [new PageBreak()] }));
      } else {
        paragraphs.push(
          new Paragraph({
            spacing: { before: 160, after: 240 },
            children: [new TextRun({ text: "------------------------------", color: "CCCCCC", size: 16 })],
          }),
        );
      }
    }
  });

  const doc = new DocxDocument({
    sections: [{ properties: {}, children: paragraphs }],
  });
  const blob = await Packer.toBlob(doc);
  const data = new Uint8Array(await blob.arrayBuffer());
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: `Converted ${options.pageTexts.length} page${options.pageTexts.length === 1 ? "" : "s"} to a text-based Word document.`,
    files: [{
      name: `${baseName}.docx`,
      data,
      mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    }],
  };
}

function pdfTextRows(pageTexts: string[], rowMode: PdfExcelRowMode): string[][] {
  const rows = [["Page", "Line", "Text"]];
  pageTexts.forEach((pageText, pageIndex) => {
    const normalized = pageText.trim() || "[No extractable text on this page]";
    const lines = rowMode === "line"
      ? normalized.split(/\r?\n|(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean)
      : [normalized.replace(/\s+/g, " ")];
    lines.forEach((line, lineIndex) => rows.push([String(pageIndex + 1), String(lineIndex + 1), line]));
  });
  return rows;
}

function xlsxColumnName(index: number): string {
  let value = index + 1;
  let name = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

function xlsxSheetXml(rows: string[][]): string {
  const rowXml = rows.map((row, rowIndex) => {
    const cells = row.map((value, cellIndex) => {
      const ref = `${xlsxColumnName(cellIndex)}${rowIndex + 1}`;
      return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(value)}</t></is></c>`;
    }).join("");
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowXml}</sheetData></worksheet>`;
}

export async function textPagesToXlsx(options: PdfExcelOptions): Promise<PdfProcessResult> {
  if (!options.pageTexts.length) throw new PdfProcessingError("No PDF pages were found to convert.", "empty-pdf-text");
  const { default: JSZip } = await import("jszip");
  const rows = pdfTextRows(options.pageTexts, options.rowMode);
  const zip = new JSZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.folder("_rels")?.file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.folder("xl")?.file("workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="PDF Text" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.folder("xl")?.folder("_rels")?.file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  zip.folder("xl")?.folder("worksheets")?.file("sheet1.xml", xlsxSheetXml(rows));
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Converted ${options.pageTexts.length} PDF page${options.pageTexts.length === 1 ? "" : "s"} to an Excel workbook.`,
    files: [{
      name: `${baseName}.xlsx`,
      data: await zip.generateAsync({ type: "uint8array" }),
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    }],
  };
}

function pptParagraphs(text: string): string {
  const lines = text.trim()
    ? text.trim().split(/\r?\n|(?<=[.!?])\s+/).map((line) => line.trim()).filter(Boolean).slice(0, 10)
    : ["No extractable text on this page"];
  return lines.map((line) => `<a:p><a:r><a:rPr lang="en-US" sz="1800"/><a:t>${escapeXml(line.slice(0, 220))}</a:t></a:r><a:endParaRPr lang="en-US" sz="1800"/></a:p>`).join("");
}

function pptSlideXml(pageText: string, index: number, title: string): string {
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="457200" y="274320"/><a:ext cx="8229600" cy="640080"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="3200" b="1"/><a:t>${escapeXml(title)} ${index + 1}</a:t></a:r><a:endParaRPr lang="en-US" sz="3200"/></a:p></p:txBody></p:sp><p:sp><p:nvSpPr><p:cNvPr id="3" name="Content"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr><a:xfrm><a:off x="685800" y="1097280"/><a:ext cx="7772400" cy="3657600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${pptParagraphs(pageText)}</p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>`;
}

export async function textPagesToPptx(options: PdfPowerPointOptions): Promise<PdfProcessResult> {
  if (!options.pageTexts.length) throw new PdfProcessingError("No PDF pages were found to convert.", "empty-pdf-text");
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  const slideOverrides = options.pageTexts.map((_, index) => `<Override PartName="/ppt/slides/slide${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("");
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>${slideOverrides}</Types>`);
  zip.folder("_rels")?.file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/></Relationships>`);
  const slideIds = options.pageTexts.map((_, index) => `<p:sldId id="${256 + index}" r:id="rId${index + 1}"/>`).join("");
  const slideRels = options.pageTexts.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${index + 1}.xml"/>`).join("");
  zip.folder("ppt")?.file("presentation.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:sldIdLst>${slideIds}</p:sldIdLst><p:sldSz cx="9144000" cy="5143500" type="screen16x9"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>`);
  zip.folder("ppt")?.folder("_rels")?.file("presentation.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${slideRels}</Relationships>`);
  options.pageTexts.forEach((pageText, index) => {
    zip.folder("ppt")?.folder("slides")?.file(`slide${index + 1}.xml`, pptSlideXml(pageText, index, options.slideTitle || "PDF Page"));
  });
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Converted ${options.pageTexts.length} PDF page${options.pageTexts.length === 1 ? "" : "s"} to a PowerPoint deck.`,
    files: [{
      name: `${baseName}.pptx`,
      data: await zip.generateAsync({ type: "uint8array" }),
      mime: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    }],
  };
}

export async function protectPdfFile(input: ArrayBuffer, options: PdfProtectOptions): Promise<PdfProcessResult> {
  const password = options.password.trim();
  if (!password) throw new PdfProcessingError("Enter a password to protect the PDF.", "empty-password");
  if (password.length < 4) throw new PdfProcessingError("Use at least 4 characters for the PDF password.", "weak-password");

  const { encryptPDF } = await import("@pdfsmaller/pdf-encrypt");
  const encrypted = await encryptPDF(new Uint8Array(input), password, {
    ownerPassword: options.ownerPassword?.trim() || `${password}_owner`,
    algorithm: options.algorithm,
    allowPrinting: options.allowPrinting,
    allowCopying: options.allowCopying,
    allowModifying: options.allowModifying,
  });
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: `Protected the PDF with ${options.algorithm} encryption.`,
    files: [{ name: `${baseName}_protected.pdf`, data: encrypted, mime: "application/pdf" }],
  };
}

export async function unlockPdfFile(input: ArrayBuffer, options: PdfUnlockOptions): Promise<PdfProcessResult> {
  const password = options.password.trim();
  if (!password) throw new PdfProcessingError("Enter the PDF password to unlock it.", "empty-password");

  const { decryptPDF } = await import("@pdfsmaller/pdf-decrypt");
  const decrypted = await decryptPDF(new Uint8Array(input), password);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: "Unlocked the PDF and removed password protection.",
    files: [{ name: `${baseName}_unlocked.pdf`, data: decrypted, mime: "application/pdf" }],
  };
}

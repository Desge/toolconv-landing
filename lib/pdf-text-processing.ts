// PDF 文本类转换：HTML、Markdown、Word 与 Excel 工作表转为 PDF。
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { PdfProcessingError } from "./pdf-types";
import type {
  ExcelPdfOptions,
  PdfProcessResult,
  TextPdfMargin,
  TextPdfOptions,
  TextPdfPageSize,
  WordPdfOptions,
} from "./pdf-types";

const TEXT_PAGE_SIZES: Record<TextPdfPageSize, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

const TEXT_MARGINS: Record<TextPdfMargin, number> = {
  narrow: 36,
  medium: 54,
  wide: 72,
};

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

export { escapeXml };

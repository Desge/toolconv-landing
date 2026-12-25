import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import {
  PdfProcessingError,
  TEXT_MARGINS,
  TEXT_PAGE_SIZES,
  type ExcelPdfOptions,
  type PdfExcelOptions,
  type PdfExcelRowMode,
  type PdfPowerPointOptions,
  type PdfProcessResult,
  type PdfWordOptions,
  type TextPdfOptions,
  type WordPdfOptions,
} from "./types";
import { decodeHtmlEntities, escapeXml } from "./utils";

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

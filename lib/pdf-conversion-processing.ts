// PDF 文本页转为 Word、Excel 与 PowerPoint 文件。
import { PdfProcessingError } from "./pdf-types";
import type {
  PdfExcelOptions,
  PdfExcelRowMode,
  PdfPowerPointOptions,
  PdfProcessResult,
  PdfWordOptions,
} from "./pdf-types";
import { escapeXml } from "./pdf-text-processing";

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

import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  addSignatureToPdf,
  addPageNumbersToPdf,
  addTextAnnotationToPdf,
  addWatermarkToPdf,
  assertWinAnsiText,
  cropPdfFile,
  excelWorkbookToPdf,
  findNonWinAnsiChars,
  getPdfPageCount,
  htmlToPlainText,
  imagesToPdf,
  isMigratedPdfTool,
  mergePdfFiles,
  organizePdfFile,
  parsePdfPageNumbers,
  parsePdfRanges,
  parsePdfPageSequence,
  protectPdfFile,
  rotatePdfFile,
  splitPdfFile,
  textPagesToDocx,
  textPagesToPptx,
  textPagesToXlsx,
  textDocumentToPdf,
  unlockPdfFile,
  wordDocumentToPdf,
} from "./pdf-processing";

async function samplePdf(pageCount: number): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  for (let index = 0; index < pageCount; index += 1) {
    const page = doc.addPage([200, 200]);
    page.drawText(`Page ${index + 1}`, { x: 30, y: 100, size: 14 });
  }
  return doc.save();
}

async function sampleXlsx(): Promise<ArrayBuffer> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
</Types>`);
  zip.folder("_rels")?.file(".rels", `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`);
  zip.folder("xl")?.file("workbook.xml", `<?xml version="1.0" encoding="UTF-8"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="Data" sheetId="1" r:id="rId1"/></sheets>
</workbook>`);
  zip.folder("xl")?.folder("_rels")?.file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
</Relationships>`);
  zip.folder("xl")?.folder("worksheets")?.file("sheet1.xml", `<?xml version="1.0" encoding="UTF-8"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetData>
    <row r="1"><c r="A1" t="inlineStr"><is><t>Name</t></is></c><c r="B1" t="inlineStr"><is><t>Value</t></is></c></row>
    <row r="2"><c r="A2" t="inlineStr"><is><t>Alpha</t></is></c><c r="B2"><v>42</v></c></row>
  </sheetData>
</worksheet>`);
  return zip.generateAsync({ type: "arraybuffer" });
}

test("isMigratedPdfTool recognizes migrated PDF tools", () => {
  assert.equal(isMigratedPdfTool("merge-pdf"), true);
  assert.equal(isMigratedPdfTool("split-pdf"), true);
  assert.equal(isMigratedPdfTool("jpg-to-pdf"), true);
  assert.equal(isMigratedPdfTool("rotate-pdf"), true);
  assert.equal(isMigratedPdfTool("watermark-pdf"), true);
  assert.equal(isMigratedPdfTool("page-numbers"), true);
  assert.equal(isMigratedPdfTool("organize-pdf"), true);
  assert.equal(isMigratedPdfTool("crop-pdf"), true);
  assert.equal(isMigratedPdfTool("compress-pdf"), true);
  assert.equal(isMigratedPdfTool("pdf-to-jpg"), true);
  assert.equal(isMigratedPdfTool("pdf-to-png"), true);
  assert.equal(isMigratedPdfTool("pdf-to-image"), true);
  assert.equal(isMigratedPdfTool("pdf-to-text"), true);
  assert.equal(isMigratedPdfTool("pdf-to-excel"), true);
  assert.equal(isMigratedPdfTool("pdf-to-ppt"), true);
  assert.equal(isMigratedPdfTool("pdf-to-word"), true);
  assert.equal(isMigratedPdfTool("html-to-pdf"), true);
  assert.equal(isMigratedPdfTool("markdown-to-pdf"), true);
  assert.equal(isMigratedPdfTool("word-to-pdf"), true);
  assert.equal(isMigratedPdfTool("excel-to-pdf"), true);
  assert.equal(isMigratedPdfTool("edit-pdf"), true);
  assert.equal(isMigratedPdfTool("sign-pdf"), true);
  assert.equal(isMigratedPdfTool("protect-pdf"), true);
  assert.equal(isMigratedPdfTool("unlock-pdf"), true);
  assert.equal(isMigratedPdfTool("heic-to-pdf"), true);
  assert.equal(isMigratedPdfTool("ocr-pdf"), true);
  assert.equal(isMigratedPdfTool("non-pdf-tool"), false);
});

test("mergePdfFiles combines page counts", async () => {
  const first = await samplePdf(2);
  const second = await samplePdf(3);
  const result = await mergePdfFiles([
    { name: "a.pdf", data: first.buffer as ArrayBuffer },
    { name: "b.pdf", data: second.buffer as ArrayBuffer },
  ]);
  assert.equal(result.files.length, 1);
  assert.equal(await getPdfPageCount(result.files[0].data.buffer as ArrayBuffer), 5);
});

test("splitPdfFile can split every page and extract selected pages", async () => {
  const pdf = await samplePdf(4);
  const split = await splitPdfFile(pdf.buffer as ArrayBuffer, { mode: "every-page", baseName: "demo.pdf" });
  assert.equal(split.files.length, 4);
  assert.equal(split.files[0].name, "demo_page_1.pdf");
  assert.equal(await getPdfPageCount(split.files[0].data.buffer as ArrayBuffer), 1);

  const extracted = await splitPdfFile(pdf.buffer as ArrayBuffer, { mode: "extract-pages", pages: "1, 4", baseName: "demo.pdf" });
  assert.equal(extracted.files.length, 1);
  assert.equal(await getPdfPageCount(extracted.files[0].data.buffer as ArrayBuffer), 2);
});

test("splitPdfFile validates page ranges", async () => {
  const pdf = await samplePdf(2);
  assert.deepEqual(parsePdfRanges("1-2, 2"), [{ start: 1, end: 2 }, { start: 2, end: 2 }]);
  assert.deepEqual(parsePdfPageNumbers("1, 2"), [1, 2]);
  await assert.rejects(splitPdfFile(pdf.buffer as ArrayBuffer, { mode: "by-range", ranges: "2-3" }), /outside/);
  assert.throws(() => parsePdfRanges("x-y"), /page ranges/);
});

test("imagesToPdf embeds JPG image inputs", async () => {
  const jpgBase64 = "/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////2wBDAf//////////////////////////////////////////////////////////////////////////////////////wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAX/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIQAxAAAAH/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAEFAqf/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAEDAQE/ASP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oACAECAQE/ASP/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAY/Aqf/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/9oACAEBAAE/IX//2gAMAwEAAgADAAAAEP/EFBQRAQAAAAAAAAAAAAAAAAAAARD/2gAIAQMBAT8QH//EFBQRAQAAAAAAAAAAAAAAAAAAARD/2gAIAQIBAT8QH//EFBABAQAAAAAAAAAAAAAAAAAAARD/2gAIAQEAAT8QH//Z";
  const bytes = Buffer.from(jpgBase64, "base64");
  const result = await imagesToPdf([{ bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), name: "pixel.jpg", mime: "image/jpeg", width: 1, height: 1 }], {
    pageSize: "original",
    orientation: "auto",
    margin: "none",
  });
  assert.equal(result.files[0].name, "pixel.pdf");
  assert.equal(await getPdfPageCount(result.files[0].data.buffer as ArrayBuffer), 1);
});

test("rotatePdfFile rotates all pages", async () => {
  const pdf = await samplePdf(2);
  const result = await rotatePdfFile(pdf.buffer as ArrayBuffer, { angle: 90, baseName: "demo.pdf" });
  const doc = await PDFDocument.load(result.files[0].data);
  assert.equal(doc.getPageCount(), 2);
  assert.equal(doc.getPages()[0].getRotation().angle, 90);
  assert.equal(result.files[0].name, "demo_rotated_90.pdf");
});

test("addWatermarkToPdf and addPageNumbersToPdf produce valid PDFs", async () => {
  const pdf = await samplePdf(3);
  const watermarked = await addWatermarkToPdf(pdf.buffer as ArrayBuffer, {
    text: "DRAFT",
    opacity: 0.2,
    fontSize: 36,
    fontFamily: "helvetica",
    rotation: 45,
    position: "tile",
    color: "#808080",
    baseName: "demo.pdf",
  });
  assert.equal(await getPdfPageCount(watermarked.files[0].data.buffer as ArrayBuffer), 3);
  assert.equal(watermarked.files[0].name, "demo_watermarked.pdf");

  const numbered = await addPageNumbersToPdf(pdf.buffer as ArrayBuffer, {
    position: "bottom-center",
    startAt: 3,
    fontSize: 12,
    format: "xOfN",
    color: "#000000",
    baseName: "demo.pdf",
  });
  assert.equal(await getPdfPageCount(numbered.files[0].data.buffer as ArrayBuffer), 3);
  assert.equal(numbered.files[0].name, "demo_numbered.pdf");
});

test("addTextAnnotationToPdf and addSignatureToPdf write valid PDFs", async () => {
  const pdf = await samplePdf(2);
  const edited = await addTextAnnotationToPdf(pdf.buffer as ArrayBuffer, {
    text: "Approved",
    pageNumber: 1,
    xPercent: 20,
    yPercent: 25,
    fontSize: 16,
    color: "#111827",
    baseName: "demo.pdf",
  });
  assert.equal(edited.files[0].name, "demo_edited.pdf");
  assert.equal(await getPdfPageCount(edited.files[0].data.buffer as ArrayBuffer), 2);

  const signed = await addSignatureToPdf(pdf.buffer as ArrayBuffer, {
    text: "ToolConv",
    pageNumber: 2,
    position: "bottom-right",
    fontSize: 24,
    color: "#111827",
    opacity: 0.9,
    imageWidthPercent: 24,
    includeDate: true,
    dateText: "2026-06-30",
    baseName: "demo.pdf",
  });
  assert.equal(signed.files[0].name, "demo_signed.pdf");
  assert.equal(await getPdfPageCount(signed.files[0].data.buffer as ArrayBuffer), 2);

  await assert.rejects(addTextAnnotationToPdf(pdf.buffer as ArrayBuffer, {
    text: "No page",
    pageNumber: 9,
    xPercent: 10,
    yPercent: 10,
    fontSize: 12,
    color: "#000000",
  }), /outside/);
});

test("textPagesToDocx creates a valid Word document package", async () => {
  const result = await textPagesToDocx({
    pageTexts: ["First page text", "Second page text"],
    pageSeparator: "continuous",
    includePageNumbers: true,
    baseName: "demo.pdf",
  });
  assert.equal(result.files[0].name, "demo.docx");
  assert.equal(result.files[0].mime, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");

  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(result.files[0].data);
  const documentXml = await zip.file("word/document.xml")?.async("string");
  assert.ok(documentXml?.includes("First page text"));
  assert.ok(documentXml?.includes("Second page text"));
});

test("textPagesToXlsx and textPagesToPptx create Office packages", async () => {
  const { default: JSZip } = await import("jszip");
  const xlsx = await textPagesToXlsx({
    pageTexts: ["Name Value\nAlpha 42", "Second page"],
    rowMode: "line",
    baseName: "demo.pdf",
  });
  assert.equal(xlsx.files[0].name, "demo.xlsx");
  const xlsxZip = await JSZip.loadAsync(xlsx.files[0].data);
  const sheetXml = await xlsxZip.file("xl/worksheets/sheet1.xml")?.async("string");
  assert.ok(sheetXml?.includes("Alpha 42"));

  const pptx = await textPagesToPptx({
    pageTexts: ["Slide one text", "Slide two text"],
    slideTitle: "Page",
    baseName: "demo.pdf",
  });
  assert.equal(pptx.files[0].name, "demo.pptx");
  const pptxZip = await JSZip.loadAsync(pptx.files[0].data);
  const slideXml = await pptxZip.file("ppt/slides/slide1.xml")?.async("string");
  assert.ok(slideXml?.includes("Slide one text"));
  assert.ok(await pptxZip.file("ppt/slides/slide2.xml")?.async("string"));
});

test("protectPdfFile and unlockPdfFile round-trip a PDF", async () => {
  const pdf = await samplePdf(1);
  const protectedPdf = await protectPdfFile(pdf.buffer as ArrayBuffer, {
    password: "pass1234",
    algorithm: "AES-256",
    allowPrinting: true,
    allowCopying: false,
    allowModifying: false,
    baseName: "demo.pdf",
  });
  assert.equal(protectedPdf.files[0].name, "demo_protected.pdf");

  const unlocked = await unlockPdfFile(protectedPdf.files[0].data.buffer as ArrayBuffer, {
    password: "pass1234",
    baseName: "demo_protected.pdf",
  });
  assert.equal(unlocked.files[0].name, "demo_protected_unlocked.pdf");
  assert.equal(await getPdfPageCount(unlocked.files[0].data.buffer as ArrayBuffer), 1);
});

test("organizePdfFile reorders and removes pages", async () => {
  const pdf = await samplePdf(4);
  assert.deepEqual(parsePdfPageSequence("4, 2-3", 4), [4, 2, 3]);
  assert.throws(() => parsePdfPageSequence("1, 1", 4), /only once/);

  const organized = await organizePdfFile(pdf.buffer as ArrayBuffer, { pageOrder: "4, 2-3", baseName: "demo.pdf" });
  assert.equal(organized.files[0].name, "demo_organized.pdf");
  assert.equal(await getPdfPageCount(organized.files[0].data.buffer as ArrayBuffer), 3);
});

test("cropPdfFile sets page crop boxes and validates oversized margins", async () => {
  const pdf = await samplePdf(2);
  const cropped = await cropPdfFile(pdf.buffer as ArrayBuffer, { top: 10, right: 20, bottom: 30, left: 40, baseName: "demo.pdf" });
  const doc = await PDFDocument.load(cropped.files[0].data);
  const cropBox = doc.getPages()[0].getCropBox();

  assert.equal(cropped.files[0].name, "demo_cropped.pdf");
  assert.equal(doc.getPageCount(), 2);
  assert.equal(cropBox.x, 40);
  assert.equal(cropBox.y, 30);
  assert.equal(cropBox.width, 140);
  assert.equal(cropBox.height, 160);
  await assert.rejects(cropPdfFile(pdf.buffer as ArrayBuffer, { top: 100, right: 100, bottom: 100, left: 100 }), /too large/);
});

test("textDocumentToPdf creates PDFs from sanitized HTML and Markdown", async () => {
  assert.equal(htmlToPlainText("<h1>Hello</h1><script>alert(1)</script><p>A &amp; B</p>"), "Hello\nA & B");

  const htmlPdf = await textDocumentToPdf({
    source: "html",
    content: "<h1>Hello</h1><p>This is HTML content.</p>",
    pageSize: "a4",
    margin: "medium",
    baseName: "page.html",
  });
  assert.equal(htmlPdf.files[0].name, "page.pdf");
  assert.equal(await getPdfPageCount(htmlPdf.files[0].data.buffer as ArrayBuffer), 1);

  const markdownPdf = await textDocumentToPdf({
    source: "markdown",
    content: "# Title\n\n- First\n- Second\n\n```js\nconsole.log('ok')\n```",
    pageSize: "letter",
    margin: "narrow",
    baseName: "notes.md",
  });
  assert.equal(markdownPdf.files[0].name, "notes.pdf");
  assert.equal(await getPdfPageCount(markdownPdf.files[0].data.buffer as ArrayBuffer), 1);
});

test("wordDocumentToPdf and excelWorkbookToPdf create valid PDFs", async () => {
  const { Document: DocxDocument, Packer, Paragraph, TextRun } = await import("docx");
  const docx = new DocxDocument({
    sections: [{ children: [new Paragraph({ children: [new TextRun("ToolConv Word content")] })] }],
  });
  const docxBlob = await Packer.toBlob(docx);
  const wordPdf = await wordDocumentToPdf({
    bytes: await docxBlob.arrayBuffer(),
    name: "sample.docx",
    pageSize: "a4",
    margin: "medium",
  });
  assert.equal(wordPdf.files[0].name, "sample.pdf");
  assert.equal(await getPdfPageCount(wordPdf.files[0].data.buffer as ArrayBuffer), 1);

  const excelPdf = await excelWorkbookToPdf({
    bytes: await sampleXlsx(),
    name: "sample.xlsx",
    pageSize: "letter",
    margin: "narrow",
    includeEmptyRows: false,
  });
  assert.equal(excelPdf.files[0].name, "sample.pdf");
  assert.equal(await getPdfPageCount(excelPdf.files[0].data.buffer as ArrayBuffer), 1);
});

test("findNonWinAnsiChars and assertWinAnsiText detect CJK and emoji characters", async () => {
  assert.deepEqual(findNonWinAnsiChars("Confidential 2026 © € — OK"), []);
  assert.deepEqual(findNonWinAnsiChars("仅限内部使用"), ["仅", "限", "内", "部", "使", "用"]);
  assert.throws(() => assertWinAnsiText("张三", "signature text"), /Built-in PDF fonts do not support/);

  const pdf = await samplePdf(1);
  await assert.rejects(
    addWatermarkToPdf(pdf.buffer as ArrayBuffer, {
      text: "内部资料",
      opacity: 0.2,
      fontSize: 36,
      fontFamily: "helvetica",
      rotation: 0,
      position: "center",
      color: "#000000",
    }),
    /image watermark\/signature/,
  );
  await assert.rejects(
    addTextAnnotationToPdf(pdf.buffer as ArrayBuffer, {
      text: "已确认",
      pageNumber: 1,
      xPercent: 10,
      yPercent: 10,
      fontSize: 14,
      color: "#000000",
    }),
    /Built-in PDF fonts/,
  );
  await assert.rejects(
    addSignatureToPdf(pdf.buffer as ArrayBuffer, {
      text: "王五",
      pageNumber: 1,
      position: "bottom-right",
      fontSize: 20,
      color: "#000000",
      opacity: 1,
      imageWidthPercent: 20,
    }),
    /Built-in PDF fonts/,
  );
});

test("unlockPdfFile preserves leading and trailing spaces in password", async () => {
  const { encryptPDF } = await import("@pdfsmaller/pdf-encrypt");
  const pdf = await samplePdf(1);
  const spacedPassword = "  pass 123  ";
  const encrypted = await encryptPDF(pdf, spacedPassword, {
    ownerPassword: "owner_spaced_password",
    algorithm: "AES-256",
    allowPrinting: true,
    allowCopying: false,
    allowModifying: false,
  });
  const unlocked = await unlockPdfFile(
    encrypted.buffer.slice(encrypted.byteOffset, encrypted.byteOffset + encrypted.byteLength) as ArrayBuffer,
    { password: spacedPassword, baseName: "spaced.pdf" },
  );
  assert.equal(unlocked.files[0].name, "spaced_unlocked.pdf");
  assert.equal(await getPdfPageCount(unlocked.files[0].data.buffer as ArrayBuffer), 1);
});

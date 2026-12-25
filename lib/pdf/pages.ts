import { PDFDocument, degrees } from "pdf-lib";
import { buildEveryNRanges, normalizeRotation } from "./geometry";
import {
  MARGINS,
  PAGE_SIZES,
  PdfProcessingError,
  type ImagePdfInput,
  type ImagePdfOptions,
  type PdfCropMargins,
  type PdfOutputFile,
  type PdfProcessResult,
  type PdfRotationAngle,
  type PdfSplitMode,
} from "./types";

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

export async function splitPdfFile(
  input: ArrayBuffer,
  options: { mode: PdfSplitMode; ranges?: string; pages?: string; everyN?: number; baseName?: string },
): Promise<PdfProcessResult> {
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

  if (options.mode === "every-n") {
    const ranges = buildEveryNRanges(total, options.everyN ?? 1);
    const files: PdfOutputFile[] = [];
    for (const [index, range] of ranges.entries()) {
      files.push({
        name: `${baseName}_part_${index + 1}_p${range.start}-${range.end}.pdf`,
        data: await copyRange(source, range.start, range.end),
        mime: "application/pdf",
      });
    }
    return {
      message: `Split ${total} pages into ${files.length} PDF part${files.length === 1 ? "" : "s"} (${options.everyN} pages each).`,
      files,
    };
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

export async function organizePdfFile(
  input: ArrayBuffer,
  options: { pageOrder: string; pageRotations?: Record<number, number>; baseName?: string },
): Promise<PdfProcessResult> {
  const source = await PDFDocument.load(input);
  const total = source.getPageCount();
  const pageOrder = parsePdfPageSequence(options.pageOrder, total);
  const doc = await PDFDocument.create();
  const copied = await doc.copyPages(source, pageOrder.map((page) => page - 1));
  copied.forEach((page, idx) => {
    const sourcePageNumber = pageOrder[idx];
    const extra = options.pageRotations?.[sourcePageNumber] || 0;
    if (extra) {
      const current = page.getRotation().angle;
      page.setRotation(degrees(normalizeRotation(current + extra)));
    }
    doc.addPage(page);
  });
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
  const pages = doc.getPages();
  let targetIndexes: number[];
  if (options.pageNumber !== undefined) {
    const pageNum = Math.trunc(options.pageNumber);
    if (pageNum < 1 || pageNum > pages.length) {
      throw new PdfProcessingError(`Page ${options.pageNumber} is outside the PDF page range.`, "page-out-of-range");
    }
    targetIndexes = [pageNum - 1];
  } else {
    targetIndexes = pages.map((_, index) => index);
  }

  targetIndexes.forEach((index) => {
    const page = pages[index];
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
  const count = targetIndexes.length;
  return {
    message: `Cropped ${count} page${count === 1 ? "" : "s"}.`,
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

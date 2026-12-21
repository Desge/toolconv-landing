// PDF 批注类操作：水印、页码、文字批注与签名。
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { PdfProcessingError } from "./pdf-types";
import type {
  PdfPageNumberFormat,
  PdfPageNumberOptions,
  PdfPageNumberPosition,
  PdfProcessResult,
  PdfSignatureOptions,
  PdfSignaturePosition,
  PdfTextAnnotationOptions,
  PdfWatermarkFont,
  PdfWatermarkOptions,
  PdfWatermarkPosition,
} from "./pdf-types";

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

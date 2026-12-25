import { PDFDocument, StandardFonts, degrees } from "pdf-lib";
import { resolvePageNumberText } from "./geometry";
import { renderSignatureOverlayPng, renderTextOverlayPng, renderWatermarkOverlayPng } from "./overlay";
import {
  PdfProcessingError,
  type PdfOverlayImageInput,
  type PdfPageNumberOptions,
  type PdfPageNumberPosition,
  type PdfProcessResult,
  type PdfSignatureOptions,
  type PdfTextAnnotationItem,
  type PdfTextAnnotationOptions,
  type PdfWatermarkFont,
  type PdfWatermarkOptions,
  type PdfWatermarkPosition,
} from "./types";
import { assertWinAnsiText, clamp, findNonWinAnsiChars, parseHexColor, presetBoxPoint, targetPageIndexes } from "./utils";

function fontName(fontFamily: PdfWatermarkFont) {
  if (fontFamily === "times") return StandardFonts.TimesRoman;
  if (fontFamily === "courier") return StandardFonts.Courier;
  return StandardFonts.Helvetica;
}

function watermarkPoint(position: PdfWatermarkPosition, pageWidth: number, pageHeight: number, boxWidth: number, boxHeight: number) {
  const margin = Math.max(36, Math.min(boxHeight, 72));
  if (position === "top-left") return { x: margin, y: pageHeight - boxHeight - margin };
  if (position === "top-right") return { x: pageWidth - boxWidth - margin, y: pageHeight - boxHeight - margin };
  if (position === "bottom-left") return { x: margin, y: margin };
  if (position === "bottom-right") return { x: pageWidth - boxWidth - margin, y: margin };
  return { x: pageWidth / 2 - boxWidth / 2, y: pageHeight / 2 - boxHeight / 2 };
}

function pageNumberPoint(position: PdfPageNumberPosition, pageWidth: number, pageHeight: number, textWidth: number, fontSize: number) {
  const margin = Math.max(fontSize * 1.8, 18);
  const [vertical, horizontal] = position.split("-") as ["top" | "middle" | "bottom", "left" | "center" | "right"];
  const x = horizontal === "left" ? margin : horizontal === "right" ? pageWidth - textWidth - margin : pageWidth / 2 - textWidth / 2;
  const y = vertical === "top" ? pageHeight - margin : vertical === "middle" ? pageHeight / 2 - fontSize / 3 : margin;
  return { x, y };
}

function percentPoint(pageWidth: number, pageHeight: number, textWidth: number, textHeight: number, xPercent: number, yPercent: number) {
  const margin = Math.max(8, textHeight / 3);
  const x = clamp((pageWidth * clamp(xPercent, 0, 100)) / 100, margin, Math.max(margin, pageWidth - textWidth - margin));
  const y = clamp((pageHeight * clamp(yPercent, 0, 100)) / 100, margin, Math.max(margin, pageHeight - textHeight - margin));
  return { x, y };
}

async function embedOverlayImage(doc: PDFDocument, overlay: PdfOverlayImageInput) {
  const mime = (overlay.mime || "image/png").toLowerCase();
  return mime.includes("jpeg") || mime.includes("jpg")
    ? doc.embedJpg(overlay.bytes)
    : doc.embedPng(overlay.bytes);
}

export async function addWatermarkToPdf(input: ArrayBuffer, options: PdfWatermarkOptions): Promise<PdfProcessResult> {
  const text = options.text.trim();
  if (!text) throw new PdfProcessingError("Enter watermark text.", "missing-watermark-text");

  const fontSize = clamp(options.fontSize, 8, 160);
  const opacity = clamp(options.opacity, 0.02, 1);
  const needsOverlay = findNonWinAnsiChars(text).length > 0;
  let overlayInput = options.overlayImage || null;

  if (needsOverlay && !overlayInput) {
    overlayInput = renderWatermarkOverlayPng({
      text,
      fontSize,
      fontFamily: options.fontFamily,
      color: options.color,
      opacity,
      rotation: options.rotation,
    });
  }

  // 在无 Canvas 的运行环境中若未提供贴图，保留明确报错提示（同时兼容现有单测）。
  if (needsOverlay && !overlayInput) {
    assertWinAnsiText(text, "watermark text");
  }

  const doc = await PDFDocument.load(input);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  if (needsOverlay && overlayInput) {
    const image = await embedOverlayImage(doc, overlayInput);
    const drawW = Math.max(12, overlayInput.widthPts);
    const drawH = Math.max(12, overlayInput.heightPts);

    doc.getPages().forEach((page) => {
      const { width, height } = page.getSize();
      if (options.position === "tile") {
        const spacingX = Math.max(drawW + fontSize, 140);
        const spacingY = Math.max(drawH + fontSize * 0.8, 120);
        for (let x = -spacingX / 2; x < width + spacingX / 2; x += spacingX) {
          for (let y = -spacingY / 2; y < height + spacingY / 2; y += spacingY) {
            page.drawImage(image, { x, y, width: drawW, height: drawH });
          }
        }
        return;
      }
      const point = watermarkPoint(options.position, width, height, drawW, drawH);
      page.drawImage(image, { x: point.x, y: point.y, width: drawW, height: drawH });
    });

    return {
      message: `Added watermark to ${doc.getPageCount()} page${doc.getPageCount() === 1 ? "" : "s"} using transparent PNG overlay.`,
      usedRasterOverlay: true,
      files: [{ name: `${baseName}_watermarked.pdf`, data: await doc.save(), mime: "application/pdf" }],
    };
  }

  const font = await doc.embedFont(fontName(options.fontFamily));
  const color = parseHexColor(options.color);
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

  return {
    message: `Added watermark to ${doc.getPageCount()} page${doc.getPageCount() === 1 ? "" : "s"}.`,
    files: [{ name: `${baseName}_watermarked.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function addPageNumbersToPdf(input: ArrayBuffer, options: PdfPageNumberOptions): Promise<PdfProcessResult> {
  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const color = parseHexColor(options.color);
  const fontSize = clamp(options.fontSize, 6, 72);
  const totalPages = pages.length;
  let numberedCount = 0;
  let usedRasterOverlay = false;

  for (let index = 0; index < totalPages; index += 1) {
    const text = resolvePageNumberText({
      pageIndex: index,
      totalPages,
      format: options.format,
      startAt: options.startAt,
      skipFirstPage: options.skipFirstPage,
      startPage: options.startPage,
    });
    if (text === null) continue;

    const page = pages[index];
    const { width, height } = page.getSize();
    const needsOverlay = findNonWinAnsiChars(text).length > 0;

    if (needsOverlay) {
      const overlay = options.renderOverlay?.(text, fontSize, options.color)
        ?? renderTextOverlayPng({ text, fontSize, color: options.color, scale: 3, fontWeight: "400" });
      if (!overlay) assertWinAnsiText(text, "page number");
      const image = await embedOverlayImage(doc, overlay!);
      const point = pageNumberPoint(options.position, width, height, overlay!.widthPts, overlay!.heightPts);
      page.drawImage(image, { ...point, width: overlay!.widthPts, height: overlay!.heightPts });
      usedRasterOverlay = true;
    } else {
      const textWidth = font.widthOfTextAtSize(text, fontSize);
      page.drawText(text, {
        ...pageNumberPoint(options.position, width, height, textWidth, fontSize),
        size: fontSize,
        font,
        color,
      });
    }
    numberedCount += 1;
  }

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    message: `Added page numbers to ${numberedCount} page${numberedCount === 1 ? "" : "s"}.`,
    usedRasterOverlay: usedRasterOverlay || undefined,
    files: [{ name: `${baseName}_numbered.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function addTextAnnotationToPdf(input: ArrayBuffer, options: PdfTextAnnotationOptions): Promise<PdfProcessResult> {
  const items: PdfTextAnnotationItem[] = options.annotations?.length
    ? options.annotations.filter((item) => item.text.trim().length > 0)
    : [{
        text: options.text,
        pageNumber: options.pageNumber,
        xPercent: options.xPercent,
        yPercent: options.yPercent,
        fontSize: options.fontSize,
        color: options.color,
        overlayImage: options.overlayImage,
      }];

  if (!items.length || items.every((item) => !item.text.trim())) {
    throw new PdfProcessingError("Enter annotation text before editing the PDF.", "empty-annotation");
  }

  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  let usedRasterOverlay = false;
  const touchedPages = new Set<number>();

  for (const item of items) {
    const text = item.text.trim();
    if (!text) continue;
    const fontSize = clamp(item.fontSize, 6, 96);
    const color = parseHexColor(item.color);
    const pageIndexes = targetPageIndexes(pages.length, item.pageNumber);
    const needsOverlay = findNonWinAnsiChars(text).length > 0;
    let overlayInput = item.overlayImage || null;

    if (needsOverlay && !overlayInput) {
      overlayInput = renderTextOverlayPng({ text, fontSize, color: item.color, scale: 3, fontWeight: "500" });
    }
    if (needsOverlay && !overlayInput) {
      assertWinAnsiText(text, "annotation text");
    }

    if (needsOverlay && overlayInput) {
      const image = await embedOverlayImage(doc, overlayInput);
      const drawW = overlayInput.widthPts;
      const drawH = overlayInput.heightPts;
      pageIndexes.forEach((pageIndex) => {
        const page = pages[pageIndex];
        const { width, height } = page.getSize();
        const point = percentPoint(width, height, drawW, drawH, item.xPercent, item.yPercent);
        page.drawImage(image, { x: point.x, y: point.y, width: drawW, height: drawH });
        touchedPages.add(pageIndex);
      });
      usedRasterOverlay = true;
    } else {
      pageIndexes.forEach((pageIndex) => {
        const page = pages[pageIndex];
        const { width, height } = page.getSize();
        const textWidth = font.widthOfTextAtSize(text, fontSize);
        const point = percentPoint(width, height, textWidth, fontSize, item.xPercent, item.yPercent);
        page.drawText(text, { ...point, size: fontSize, font, color });
        touchedPages.add(pageIndex);
      });
    }
  }

  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  const count = touchedPages.size;
  return {
    message: `Added ${items.length} text annotation${items.length === 1 ? "" : "s"} to ${count} page${count === 1 ? "" : "s"}${usedRasterOverlay ? " using transparent PNG overlay." : "."}`,
    usedRasterOverlay: usedRasterOverlay || undefined,
    files: [{ name: `${baseName}_edited.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

export async function addSignatureToPdf(input: ArrayBuffer, options: PdfSignatureOptions): Promise<PdfProcessResult> {
  const hasImage = Boolean(options.image);
  const hasOverlay = Boolean(options.overlayImage);
  const text = (options.text || "").trim();
  if (!hasImage && !hasOverlay && !text) {
    throw new PdfProcessingError("Enter a signature or upload a signature image.", "empty-signature");
  }

  const doc = await PDFDocument.load(input);
  const pages = doc.getPages();
  const pageIndexes = targetPageIndexes(pages.length, options.pageNumber);
  const opacity = clamp(options.opacity, 0.05, 1);
  const fontSize = clamp(options.fontSize, 8, 96);
  const color = parseHexColor(options.color);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  let usedRasterOverlay = false;

  if (options.image) {
    const image = options.image.mime.toLowerCase().includes("png")
      ? await doc.embedPng(options.image.bytes)
      : await doc.embedJpg(options.image.bytes);
    pageIndexes.forEach((pageIndex) => {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const box = options.placement
        ? {
            x: clamp(options.placement.x, 0, Math.max(0, pageWidth - 10)),
            y: clamp(options.placement.y, 0, Math.max(0, pageHeight - 10)),
            width: clamp(options.placement.width, 10, pageWidth),
            height: clamp(options.placement.height, 10, pageHeight),
          }
        : (() => {
            const imageWidth = (pageWidth * clamp(options.imageWidthPercent, 8, 70)) / 100;
            const imageHeight = image.height * (imageWidth / image.width);
            return { ...presetBoxPoint(options.position, pageWidth, pageHeight, imageWidth, imageHeight), width: imageWidth, height: imageHeight };
          })();
      page.drawImage(image, { ...box, opacity });
    });
    return {
      message: `Added signature to ${pageIndexes.length} page${pageIndexes.length === 1 ? "" : "s"}.`,
      files: [{ name: `${baseName}_signed.pdf`, data: await doc.save(), mime: "application/pdf" }],
    };
  }

  const date = options.includeDate ? (options.dateText || new Date().toISOString().slice(0, 10)).trim() : "";
  const combinedText = `${text}${date}`;
  const needsOverlay = hasOverlay || findNonWinAnsiChars(combinedText).length > 0;
  let overlayInput = options.overlayImage || null;

  if (needsOverlay && !overlayInput) {
    overlayInput = renderSignatureOverlayPng({
      text,
      fontStyle: options.textFontFamily || "cursive",
      color: options.color,
      fontSize,
      subText: date || undefined,
    });
  }
  if (needsOverlay && !overlayInput) {
    assertWinAnsiText(text, "signature text");
    if (date) assertWinAnsiText(date, "signature date");
  }

  if (needsOverlay && overlayInput) {
    const image = await embedOverlayImage(doc, overlayInput);
    pageIndexes.forEach((pageIndex) => {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const box = options.placement
        ? {
            x: clamp(options.placement.x, 0, Math.max(0, pageWidth - 10)),
            y: clamp(options.placement.y, 0, Math.max(0, pageHeight - 10)),
            width: clamp(options.placement.width, 10, pageWidth),
            height: clamp(options.placement.height, 10, pageHeight),
          }
        : {
            ...presetBoxPoint(options.position, pageWidth, pageHeight, overlayInput!.widthPts, overlayInput!.heightPts),
            width: overlayInput!.widthPts,
            height: overlayInput!.heightPts,
          };
      page.drawImage(image, { ...box, opacity });
    });
    usedRasterOverlay = true;
  } else {
    const font = await doc.embedFont(StandardFonts.HelveticaOblique);
    const dateFont = date ? await doc.embedFont(StandardFonts.Helvetica) : null;
    pageIndexes.forEach((pageIndex) => {
      const page = pages[pageIndex];
      const { width: pageWidth, height: pageHeight } = page.getSize();
      const signatureWidth = font.widthOfTextAtSize(text, fontSize);
      const dateWidth = dateFont && date ? dateFont.widthOfTextAtSize(date, Math.max(8, fontSize * 0.45)) : 0;
      const boxWidth = Math.max(signatureWidth, dateWidth);
      const boxHeight = date ? fontSize * 1.8 : fontSize * 1.1;
      const point = options.placement
        ? { x: clamp(options.placement.x, 0, Math.max(0, pageWidth - 10)), y: clamp(options.placement.y, 0, Math.max(0, pageHeight - 10)) }
        : presetBoxPoint(options.position, pageWidth, pageHeight, boxWidth, boxHeight);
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
    message: `Added signature to ${pageIndexes.length} page${pageIndexes.length === 1 ? "" : "s"}${usedRasterOverlay ? " using transparent PNG overlay." : "."}`,
    usedRasterOverlay: usedRasterOverlay || undefined,
    files: [{ name: `${baseName}_signed.pdf`, data: await doc.save(), mime: "application/pdf" }],
  };
}

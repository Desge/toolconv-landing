import { PDFDocument } from "pdf-lib";
import {
  PdfProcessingError,
  imagesToPdf,
  searchTargetCompressedPdf,
  textPagesToDocx,
  textPagesToPptx,
  textPagesToXlsx,
  type ImagePdfInput,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfExcelRowMode,
  type PdfOcrLanguage,
  type PdfSizeStats,
  type PdfWordPageSeparator,
} from "./pdf-processing";
import type { PdfOutputFile, PdfProcessResult } from "./pdf-processing";

export type PdfImageFormat = "jpg" | "png";
export type HeicOutputEncoding = "jpeg" | "png";
export type PdfCompressionLevel = "light" | "standard" | "maximum";

export function resolveHeicEncoding(encoding: HeicOutputEncoding = "jpeg", quality = 0.85) {
  if (encoding === "png") {
    return { mime: "image/png" as const, extension: ".png" as const, quality: undefined };
  }
  const safeQuality = Math.max(0.4, Math.min(1, quality));
  return { mime: "image/jpeg" as const, extension: ".jpg" as const, quality: safeQuality };
}

/**
 * 计算 PDF 压缩前后的真实体积变化，不再将变大情况截断为 0%。
 */
export function computePdfSizeChange(sourceSize: number, outputSize: number): PdfSizeStats {
  if (!Number.isFinite(sourceSize) || sourceSize <= 0) {
    return { sourceSize: Math.max(0, sourceSize || 0), outputSize: Math.max(0, outputSize || 0), deltaPercent: 0, isLarger: false };
  }
  const deltaPercent = ((sourceSize - outputSize) / sourceSize) * 100;
  return {
    sourceSize,
    outputSize,
    deltaPercent,
    isLarger: outputSize > sourceSize,
  };
}

export function isEncryptedPdfError(error: unknown): boolean {
  if (error instanceof PdfProcessingError && error.code === "encrypted-pdf") return true;
  const name = error && typeof error === "object" && "name" in error ? String((error as { name?: unknown }).name) : "";
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /PasswordException|EncryptedPDFError/i.test(name) || /password|encrypted/i.test(message);
}

interface PdfjsDocument {
  numPages: number;
  getPage(pageNumber: number): Promise<PdfjsPage>;
  destroy?: () => Promise<void>;
}

export interface PdfPreviewDocument {
  numPages: number;
  getPageSize(pageNumber: number): Promise<{ width: number; height: number }>;
  renderPageDataUrl(pageNumber: number, scale: number, mime?: "image/jpeg" | "image/png", quality?: number): Promise<{ dataUrl: string; width: number; height: number; pdfWidth: number; pdfHeight: number }>;
  destroy(): Promise<void>;
}

export interface PdfTargetCompressProgress {
  iteration: number;
  maxIterations: number;
  page: number;
  totalPages: number;
  lastOutputBytes?: number;
  scale: number;
  quality: number;
}

interface PdfjsPage {
  getViewport(options: { scale: number }): { width: number; height: number };
  render(options: { canvasContext: CanvasRenderingContext2D; viewport: { width: number; height: number } }): { promise: Promise<void> };
  getTextContent(): Promise<{ items: Array<{ str?: string }> }>;
}

export interface PdfOcrProgress {
  page: number;
  totalPages: number;
  percent: number;
  status: string;
}

const COMPRESSION_CONFIG: Record<PdfCompressionLevel, { quality: number; scale: number }> = {
  light: { quality: 0.72, scale: 1.5 },
  standard: { quality: 0.5, scale: 1.5 },
  maximum: { quality: 0.28, scale: 1.2 },
};

let pdfjsLib: typeof import("pdfjs-dist") | null = null;

async function getPdfjs() {
  if (typeof window === "undefined") throw new Error("PDF rendering is available in the browser only.");
  if (pdfjsLib) return pdfjsLib;
  pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  return pdfjsLib;
}

async function loadPdf(input: ArrayBuffer): Promise<PdfjsDocument> {
  const pdfjs = await getPdfjs();
  try {
    return await (pdfjs.getDocument({ data: input }).promise as Promise<PdfjsDocument>);
  } catch (error) {
    if (isEncryptedPdfError(error)) {
      throw new PdfProcessingError("This PDF is password-protected or encrypted.", "encrypted-pdf");
    }
    throw error;
  }
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const encoded = dataUrl.split(",")[1] || "";
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

async function renderPageCanvas(page: PdfjsPage, scale: number): Promise<HTMLCanvasElement> {
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(viewport.width);
  canvas.height = Math.ceil(viewport.height);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas rendering is not available in this browser.");

  await page.render({ canvasContext: context, viewport }).promise;
  return canvas;
}

async function renderPage(page: PdfjsPage, options: { scale: number; mime: "image/jpeg" | "image/png"; quality?: number }): Promise<{ bytes: Uint8Array; width: number; height: number }> {
  const canvas = await renderPageCanvas(page, options.scale);
  return {
    bytes: dataUrlToBytes(canvas.toDataURL(options.mime, options.quality)),
    width: canvas.width,
    height: canvas.height,
  };
}

function blobDimensions(blob: Blob): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve({ width: image.naturalWidth || image.width, height: image.naturalHeight || image.height });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Decoded image dimensions could not be read."));
    };
    image.src = url;
  });
}

export async function loadPdfPreviewDocument(input: ArrayBuffer): Promise<PdfPreviewDocument> {
  // 复制一份 buffer，避免 pdf.js worker 转移所有权导致调用方再次读取时 detached。
  const pdf = await loadPdf(input.slice(0));
  return {
    numPages: pdf.numPages,
    async getPageSize(pageNumber: number) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 1 });
      return { width: viewport.width, height: viewport.height };
    },
    async renderPageDataUrl(pageNumber: number, scale: number, mime: "image/jpeg" | "image/png" = "image/jpeg", quality = 0.8) {
      const page = await pdf.getPage(pageNumber);
      const raw = page.getViewport({ scale: 1 });
      const canvas = await renderPageCanvas(page, scale);
      return {
        dataUrl: canvas.toDataURL(mime, quality),
        width: canvas.width,
        height: canvas.height,
        pdfWidth: raw.width,
        pdfHeight: raw.height,
      };
    },
    async destroy() {
      await pdf.destroy?.();
    },
  };
}

export async function renderPdfPagesToImages(
  input: ArrayBuffer,
  options: {
    format: PdfImageFormat;
    scale: number;
    quality?: number;
    pageNumbers?: number[];
    baseName?: string;
    onProgress?: (message: string) => void;
  },
): Promise<PdfProcessResult> {
  const pdf = await loadPdf(input.slice(0));
  const mime = options.format === "jpg" ? "image/jpeg" : "image/png";
  const extension = options.format === "jpg" ? "jpg" : "png";
  const files: PdfOutputFile[] = [];
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  const targets = options.pageNumbers?.length
    ? options.pageNumbers.filter((n) => n >= 1 && n <= pdf.numPages)
    : Array.from({ length: pdf.numPages }, (_, index) => index + 1);

  for (const [idx, pageNumber] of targets.entries()) {
    options.onProgress?.(`Rendering page ${pageNumber} (${idx + 1}/${targets.length})`);
    const page = await pdf.getPage(pageNumber);
    const rendered = await renderPage(page, { scale: options.scale, mime, quality: options.quality });
    files.push({
      name: `${baseName}_page_${pageNumber}.${extension}`,
      data: rendered.bytes,
      mime,
    });
  }

  return {
    message: `Converted ${targets.length} page${targets.length === 1 ? "" : "s"} to ${extension.toUpperCase()}.`,
    files,
  };
}

async function rasterizeLoadedPdf(
  pdf: PdfjsDocument,
  config: { scale: number; quality: number },
  options: { onPage?: (page: number, total: number) => void; signal?: AbortSignal },
): Promise<Uint8Array> {
  const output = await PDFDocument.create();
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    if (options.signal?.aborted) {
      throw new PdfProcessingError("Compression cancelled.", "cancelled");
    }
    options.onPage?.(pageNumber, pdf.numPages);
    const page = await pdf.getPage(pageNumber);
    // 保留原始 PDF 页面宽高（points），避免高倍率栅格化放大打印尺寸。
    const baseViewport = page.getViewport({ scale: 1 });
    const rendered = await renderPage(page, { scale: config.scale, mime: "image/jpeg", quality: config.quality });
    const image = await output.embedJpg(rendered.bytes);
    const outPage = output.addPage([baseViewport.width, baseViewport.height]);
    outPage.drawImage(image, { x: 0, y: 0, width: baseViewport.width, height: baseViewport.height });
  }
  return output.save();
}

export async function compressPdfByRasterizing(
  input: ArrayBuffer,
  options: { level: PdfCompressionLevel; baseName?: string; onProgress?: (message: string) => void },
): Promise<PdfProcessResult> {
  const sourceSize = input.byteLength;
  const config = COMPRESSION_CONFIG[options.level];
  const pdf = await loadPdf(input.slice(0));
  const data = await rasterizeLoadedPdf(pdf, config, {
    onPage: (page, total) => options.onProgress?.(`Compressing page ${page}/${total}`),
  });
  await pdf.destroy?.();

  const sizeStats = computePdfSizeChange(sourceSize, data.byteLength);
  const absPercent = Math.abs(sizeStats.deltaPercent).toFixed(1);
  const sizeLabel = `${(sourceSize / 1024 / 1024).toFixed(2)} MB to ${(data.byteLength / 1024 / 1024).toFixed(2)} MB`;
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  const pageText = `page${pdf.numPages === 1 ? "" : "s"}`;

  if (sizeStats.isLarger) {
    return {
      message: `Processed ${pdf.numPages} ${pageText}. Size change: ${sizeLabel} (${absPercent}% larger).`,
      warning: `File size increased by ${absPercent}%. Consider keeping the original file or switching to Maximum compression.`,
      sizeStats,
      files: [{ name: `${baseName}_compressed.pdf`, data, mime: "application/pdf" }],
    };
  }

  return {
    message: `Compressed ${pdf.numPages} ${pageText}. Size change: ${sizeLabel} (${absPercent}% smaller).`,
    sizeStats,
    files: [{ name: `${baseName}_compressed.pdf`, data, mime: "application/pdf" }],
  };
}

export async function compressPdfToTargetSize(
  input: ArrayBuffer,
  options: {
    targetBytes: number;
    maxIterations?: number;
    baseName?: string;
    signal?: AbortSignal;
    onProgress?: (progress: PdfTargetCompressProgress) => void;
  },
): Promise<PdfProcessResult> {
  const sourceSize = input.byteLength;
  const pdf = await loadPdf(input.slice(0));
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  try {
    const search = await searchTargetCompressedPdf<Uint8Array>({
      targetBytes: options.targetBytes,
      maxIterations: options.maxIterations ?? 6,
      isCancelled: () => Boolean(options.signal?.aborted),
      renderAttempt: async (params, iteration, maxIterations) => {
        const data = await rasterizeLoadedPdf(pdf, params, {
          signal: options.signal,
          onPage: (page, totalPages) => {
            options.onProgress?.({ iteration, maxIterations, page, totalPages, scale: params.scale, quality: params.quality });
          },
        });
        options.onProgress?.({
          iteration,
          maxIterations,
          page: pdf.numPages,
          totalPages: pdf.numPages,
          lastOutputBytes: data.byteLength,
          scale: params.scale,
          quality: params.quality,
        });
        return { size: data.byteLength, payload: data };
      },
    });

    const data = search.bestPayload;
    const sizeStats = computePdfSizeChange(sourceSize, data.byteLength);
    const targetMb = (options.targetBytes / 1024 / 1024).toFixed(2);
    const outputMb = (data.byteLength / 1024 / 1024).toFixed(2);
    const absPercent = Math.abs(sizeStats.deltaPercent).toFixed(1);
    const targetStats = {
      targetBytes: options.targetBytes,
      outputBytes: data.byteLength,
      iterations: search.iterations,
      maxIterations: search.maxIterations,
      reachedTarget: search.reachedTarget,
      scale: search.bestParams.scale,
      quality: search.bestParams.quality,
    };

    if (!search.reachedTarget) {
      return {
        message: `Best attempt after ${search.iterations} round${search.iterations === 1 ? "" : "s"}: ${outputMb} MB (target ${targetMb} MB, ${sizeStats.isLarger ? `${absPercent}% larger` : `${absPercent}% smaller`}).`,
        warning: `Could not reach ${targetMb} MB even at minimum quality/scale (${search.bestParams.scale}x, q=${Math.round(search.bestParams.quality * 100)}%). This PDF likely has many dense pages or high-resolution content—consider splitting it into smaller parts or raising the target size.`,
        sizeStats,
        targetStats,
        files: [{ name: `${baseName}_target.pdf`, data, mime: "application/pdf" }],
      };
    }

    return {
      message: `Reached ${outputMb} MB (target ≤ ${targetMb} MB) in ${search.iterations} round${search.iterations === 1 ? "" : "s"} (${sizeStats.isLarger ? `${absPercent}% larger` : `${absPercent}% smaller`}).`,
      sizeStats,
      targetStats,
      files: [{ name: `${baseName}_target.pdf`, data, mime: "application/pdf" }],
    };
  } finally {
    await pdf.destroy?.();
  }
}

export async function extractTextFromPdf(
  input: ArrayBuffer,
  options: { pageBreaks: boolean; baseName?: string; onProgress?: (message: string) => void },
): Promise<{ text: string; pageCount: number; file: PdfOutputFile }> {
  const pdf = await loadPdf(input);
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    options.onProgress?.(`Extracting page ${pageNumber}/${pdf.numPages}`);
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(content.items.map((item) => item.str || "").join(" ").replace(/\s+/g, " ").trim());
  }

  const separator = options.pageBreaks ? "\n\n--- Page Break ---\n\n" : "\n\n";
  const text = pages.join(separator).trim();
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    text,
    pageCount: pdf.numPages,
    file: {
      name: `${baseName}.txt`,
      data: new TextEncoder().encode(text),
      mime: "text/plain;charset=utf-8",
    },
  };
}

export async function convertPdfToWord(
  input: ArrayBuffer,
  options: { pageSeparator: PdfWordPageSeparator; includePageNumbers: boolean; baseName?: string; onProgress?: (message: string) => void },
): Promise<PdfProcessResult> {
  const pdf = await loadPdf(input);
  const pageTexts: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    options.onProgress?.(`Extracting page ${pageNumber}/${pdf.numPages}`);
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pageTexts.push(content.items.map((item) => item.str || "").join(" ").replace(/\s+/g, " ").trim());
  }

  options.onProgress?.("Building Word document");
  return textPagesToDocx({
    pageTexts,
    pageSeparator: options.pageSeparator,
    includePageNumbers: options.includePageNumbers,
    baseName: options.baseName,
  });
}

async function extractPdfPageTexts(input: ArrayBuffer, onProgress?: (message: string) => void): Promise<string[]> {
  const pdf = await loadPdf(input);
  const pageTexts: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    onProgress?.(`Extracting page ${pageNumber}/${pdf.numPages}`);
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    pageTexts.push(content.items.map((item) => item.str || "").join(" ").replace(/\s+/g, " ").trim());
  }

  return pageTexts;
}

export async function convertPdfToExcel(
  input: ArrayBuffer,
  options: { rowMode: PdfExcelRowMode; baseName?: string; onProgress?: (message: string) => void },
): Promise<PdfProcessResult> {
  const pageTexts = await extractPdfPageTexts(input, options.onProgress);
  options.onProgress?.("Building Excel workbook");
  return textPagesToXlsx({ pageTexts, rowMode: options.rowMode, baseName: options.baseName });
}

export async function convertPdfToPowerPoint(
  input: ArrayBuffer,
  options: { slideTitle?: string; baseName?: string; onProgress?: (message: string) => void },
): Promise<PdfProcessResult> {
  const pageTexts = await extractPdfPageTexts(input, options.onProgress);
  options.onProgress?.("Building PowerPoint deck");
  return textPagesToPptx({ pageTexts, slideTitle: options.slideTitle, baseName: options.baseName });
}

export async function convertHeicFilesToPdf(
  files: File[],
  options: {
    pageSize: ImagePdfPageSize;
    orientation: ImagePdfOrientation;
    margin: ImagePdfMargin;
    encoding?: HeicOutputEncoding;
    quality?: number;
    onProgress?: (message: string) => void;
  },
): Promise<PdfProcessResult> {
  if (!files.length) throw new Error("Select at least one HEIC or HEIF file.");
  const { default: heic2any } = await import("heic2any");
  const target = resolveHeicEncoding(options.encoding, options.quality);
  const inputs: ImagePdfInput[] = [];

  for (const [index, file] of files.entries()) {
    options.onProgress?.(`Decoding ${file.name} (${index + 1}/${files.length})`);
    const output = await heic2any({
      blob: file,
      toType: target.mime,
      ...(target.quality !== undefined ? { quality: target.quality } : {}),
    });
    const decodedBlob = Array.isArray(output) ? output[0] : output;
    const { width, height } = await blobDimensions(decodedBlob);
    inputs.push({
      bytes: await decodedBlob.arrayBuffer(),
      name: file.name.replace(/\.(heic|heif)$/i, target.extension),
      mime: target.mime,
      width,
      height,
    });
  }

  options.onProgress?.("Creating PDF");
  const result = await imagesToPdf(inputs, {
    pageSize: options.pageSize,
    orientation: options.orientation,
    margin: options.margin,
  });
  const pdfFiles = result.files.map((file) => ({
    ...file,
    name: files.length === 1 ? files[0].name.replace(/\.(heic|heif)$/i, ".pdf") : "heic-images.pdf",
  }));
  const totalMb = pdfFiles.reduce((sum, file) => sum + file.data.byteLength, 0) / 1024 / 1024;
  const formatLabel = target.mime === "image/png" ? "PNG (lossless)" : `JPG (${Math.round((target.quality ?? 0.85) * 100)}%)`;
  return {
    message: `Converted ${files.length} HEIC/HEIF image${files.length === 1 ? "" : "s"} to PDF using ${formatLabel} · ${totalMb.toFixed(2)} MB.`,
    files: pdfFiles,
  };
}

export async function ocrPdfToText(
  input: ArrayBuffer,
  options: {
    language: PdfOcrLanguage;
    baseName?: string;
    signal?: AbortSignal;
    onProgress?: (progress: PdfOcrProgress) => void;
  },
): Promise<{ text: string; pageCount: number; file: PdfOutputFile }> {
  const { createWorker } = await import("tesseract.js");
  const pdf = await loadPdf(input.slice(0));
  const texts: string[] = [];

  options.onProgress?.({ page: 0, totalPages: pdf.numPages, percent: 0, status: "Loading OCR engine" });
  const worker = await createWorker(options.language, 1, {
    logger: (message: { status: string; progress?: number }) => {
      if (message.status === "recognizing text" && !options.signal?.aborted) {
        options.onProgress?.({
          page: Math.max(1, texts.length + 1),
          totalPages: pdf.numPages,
          percent: Math.round((message.progress || 0) * 100),
          status: "Recognizing text",
        });
      }
    },
  });

  const onAbort = () => {
    void worker.terminate();
  };
  options.signal?.addEventListener("abort", onAbort, { once: true });

  try {
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
      if (options.signal?.aborted) {
        throw new PdfProcessingError("OCR cancelled.", "cancelled");
      }
      options.onProgress?.({ page: pageNumber, totalPages: pdf.numPages, percent: 0, status: `Rendering page ${pageNumber}/${pdf.numPages}` });
      const page = await pdf.getPage(pageNumber);
      const canvas = await renderPageCanvas(page, 2);
      if (options.signal?.aborted) {
        throw new PdfProcessingError("OCR cancelled.", "cancelled");
      }
      const { data } = await worker.recognize(canvas);
      texts.push(`--- Page ${pageNumber} ---\n${data.text.trim()}`);
    }
  } catch (error) {
    if (options.signal?.aborted) {
      throw new PdfProcessingError("OCR cancelled.", "cancelled");
    }
    throw error;
  } finally {
    options.signal?.removeEventListener("abort", onAbort);
    await worker.terminate().catch(() => undefined);
    await pdf.destroy?.();
  }

  const text = texts.join("\n\n").trim();
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";
  return {
    text,
    pageCount: pdf.numPages,
    file: {
      name: `${baseName}_ocr.txt`,
      data: new TextEncoder().encode(text),
      mime: "text/plain;charset=utf-8",
    },
  };
}

export async function ocrImageToText(
  file: Blob,
  options: {
    language: PdfOcrLanguage;
    baseName?: string;
    signal?: AbortSignal;
    onProgress?: (progress: PdfOcrProgress) => void;
  },
): Promise<{ text: string; pageCount: number; file: PdfOutputFile }> {
  const { createWorker } = await import("tesseract.js");
  options.onProgress?.({ page: 1, totalPages: 1, percent: 0, status: "Loading OCR engine" });

  const worker = await createWorker(options.language, 1, {
    logger: (message: { status: string; progress?: number }) => {
      if (message.status === "recognizing text" && !options.signal?.aborted) {
        options.onProgress?.({
          page: 1,
          totalPages: 1,
          percent: Math.round((message.progress || 0) * 100),
          status: "Recognizing text",
        });
      }
    },
  });

  const onAbort = () => {
    void worker.terminate();
  };
  options.signal?.addEventListener("abort", onAbort, { once: true });

  try {
    if (options.signal?.aborted) {
      throw new PdfProcessingError("OCR cancelled.", "cancelled");
    }
    const { data } = await worker.recognize(file);
    const text = data.text.trim();
    const baseName = options.baseName?.replace(/\.(jpe?g|png|webp)$/i, "") || "image";
    return {
      text,
      pageCount: 1,
      file: {
        name: `${baseName}_ocr.txt`,
        data: new TextEncoder().encode(text),
        mime: "text/plain;charset=utf-8",
      },
    };
  } catch (error) {
    if (options.signal?.aborted) {
      throw new PdfProcessingError("OCR cancelled.", "cancelled");
    }
    throw error;
  } finally {
    options.signal?.removeEventListener("abort", onAbort);
    await worker.terminate().catch(() => undefined);
  }
}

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

export interface PdfSizeStats {
  sourceSize: number;
  outputSize: number;
  /** 正值表示体积减小百分比，负值表示体积增大百分比。 */
  deltaPercent: number;
  isLarger: boolean;
}

export interface PdfProcessResult {
  message: string;
  files: PdfOutputFile[];
  warning?: string;
  sizeStats?: PdfSizeStats;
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

export const PAGE_SIZES: Record<Exclude<ImagePdfPageSize, "original">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export const TEXT_PAGE_SIZES: Record<TextPdfPageSize, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

export const MARGINS: Record<ImagePdfMargin, number> = {
  none: 0,
  small: 20,
  medium: 40,
  large: 60,
};

export const TEXT_MARGINS: Record<TextPdfMargin, number> = {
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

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

export type PdfSplitMode = "every-page" | "every-n" | "by-range" | "extract-pages";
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
export type PdfSignatureFontStyle = "cursive" | "handwriting" | "elegant" | "simple";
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

export interface PdfTargetSizeStats {
  targetBytes: number;
  outputBytes: number;
  iterations: number;
  maxIterations: number;
  reachedTarget: boolean;
  scale: number;
  quality: number;
}

export interface PdfProcessResult {
  message: string;
  files: PdfOutputFile[];
  warning?: string;
  sizeStats?: PdfSizeStats;
  targetStats?: PdfTargetSizeStats;
  /** 标记是否使用了透明 PNG 贴图叠层写入非 WinAnsi/CJK 文字。 */
  usedRasterOverlay?: boolean;
}

export interface PdfOverlayImageInput {
  bytes: ArrayBuffer;
  widthPts: number;
  heightPts: number;
  mime?: string;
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
  /** 预渲染的非 WinAnsi 文字透明图（按单页或平铺单元复用）。 */
  overlayImage?: PdfOverlayImageInput;
}

export interface PdfPageNumberOptions {
  position: PdfPageNumberPosition;
  startAt: number;
  fontSize: number;
  format: PdfPageNumberFormat;
  color: string;
  skipFirstPage?: boolean;
  /** 从第几页开始添加页码（1-indexed）；优先于 skipFirstPage。 */
  startPage?: number;
  baseName?: string;
  /** 当页码包含非 WinAnsi 字符时，可由调用方提供逐页透明图渲染器。 */
  renderOverlay?: (text: string, fontSize: number, color: string) => PdfOverlayImageInput | null;
}

export interface PdfCropMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
  /** 指定页码（1-indexed）时仅裁剪该页；留空则应用到全部页面。 */
  pageNumber?: number;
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

export interface PdfTextAnnotationItem {
  text: string;
  pageNumber?: number;
  xPercent: number;
  yPercent: number;
  fontSize: number;
  color: string;
  overlayImage?: PdfOverlayImageInput;
}

export interface PdfTextAnnotationOptions {
  text: string;
  pageNumber?: number;
  xPercent: number;
  yPercent: number;
  fontSize: number;
  color: string;
  baseName?: string;
  overlayImage?: PdfOverlayImageInput;
  /** 批量标注列表；传入时优先写入全部条目（支持撤销/重做与多处点击放置）。 */
  annotations?: PdfTextAnnotationItem[];
}

export interface PdfSignatureImageInput {
  bytes: ArrayBuffer;
  mime: string;
}

export interface PdfSignaturePlacement {
  /** PDF 坐标（左下角原点，单位 points）。 */
  x: number;
  y: number;
  width: number;
  height: number;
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
  /** 自定义拖拽位置（PDF points，左下角原点）；传入时覆盖预设 position。 */
  placement?: PdfSignaturePlacement;
  textFontFamily?: PdfSignatureFontStyle;
  /** 预渲染的非 WinAnsi 文字签名透明图。 */
  overlayImage?: PdfOverlayImageInput;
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

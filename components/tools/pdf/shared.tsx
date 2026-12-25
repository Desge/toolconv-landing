"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import { HandoffButtons } from "@/components/tools/HandoffButtons";
import type { PdfCompressionLevel } from "@/lib/pdf-rendering";
import type {
  ImagePdfInput,
  PdfExcelRowMode,
  PdfOcrLanguage,
  PdfOutputFile,
  PdfPageNumberFormat,
  PdfPageNumberPosition,
  PdfProcessResult,
  PdfSignaturePosition,
  PdfToolSlug,
  PdfWatermarkPosition,
  PdfWordPageSeparator,
  TextPdfMargin,
} from "@/lib/pdf-processing";

export interface PdfInputFile {
  id: string;
  file: File;
  pageCount?: number;
  status: "ready" | "loading" | "error";
}

export interface ImageInputFile {
  id: string;
  file: File;
  dataUrl: string;
  width: number;
  height: number;
}

export const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
export const primaryButtonClass = "w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60";
export const compactButtonClass = "rounded border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";
export const activeCompactButtonClass = "rounded bg-teal-700 px-3 py-2 text-sm font-black text-white";
export const pdfAccept = ".pdf,application/pdf";
export const heicAccept = ".heic,.heif,image/heic,image/heif";

export function label(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

export function formatFileSize(bytes: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 1 }).format(bytes / 1024 / 1024) + " MB";
}

export function safePdfName(file: File): string {
  return file.name.replace(/\.pdf$/i, "") || "document";
}

export function createPdfInput(file: File): PdfInputFile {
  return {
    id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
    file,
    status: "loading",
  };
}

export function findPdf(files: File[]): File | undefined {
  return files.find((item) => item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf"));
}

export function downloadOutput(file: PdfOutputFile): void {
  const blob = new Blob([file.data as unknown as BlobPart], { type: file.mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function downloadZip(files: PdfOutputFile[], filename: string): Promise<void> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();
  files.forEach((file) => zip.file(file.name, file.data));
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function FilePicker({
  accept,
  multiple,
  labelText,
  maxSizeMB,
  locale,
  onFiles,
}: {
  accept: string;
  multiple: boolean;
  labelText: string;
  maxSizeMB?: number;
  locale?: Locale;
  onFiles: (files: File[]) => void;
}) {
  return (
    <FileDropzone accept={accept} multiple={multiple} labelText={labelText} maxSizeMB={maxSizeMB} locale={locale} onFiles={onFiles} />
  );
}

export function ResultPanel({
  result,
  locale,
  zipName,
  sourceSlug,
}: {
  result: PdfProcessResult | null;
  locale: Locale;
  zipName: string;
  sourceSlug?: string;
}) {
  const [isZipping, setIsZipping] = useState(false);
  if (!result) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
        {label(locale, "Process files to see download results.", "处理文件后即可下载结果。")}
      </p>
    );
  }

  const downloadAll = async () => {
    if (result.files.length === 1) {
      downloadOutput(result.files[0]);
      return;
    }
    setIsZipping(true);
    try {
      await downloadZip(result.files, zipName);
    } finally {
      setIsZipping(false);
    }
  };

  const isLarger = Boolean(result.sizeStats?.isLarger);
  const absDelta = result.sizeStats ? Math.abs(result.sizeStats.deltaPercent).toFixed(1) : "";
  const containerClass = isLarger
    ? "rounded border border-amber-300 bg-amber-50 p-4"
    : "rounded border border-emerald-200 bg-emerald-50 p-4";
  const headingClass = isLarger ? "text-sm font-black text-amber-950" : "text-sm font-black text-emerald-900";
  const warningText = isLarger
    ? label(
        locale,
        `File size increased by ${absDelta}%. Keep the original file or switch to Maximum compression.`,
        `体积增大 ${absDelta}%，建议保留原文件或切换更强档。`,
      )
    : result.warning;

  return (
    <div className={containerClass} role={isLarger ? "status" : undefined}>
      <p className={headingClass}>{result.message}</p>
      {result.usedRasterOverlay ? (
        <p className="mt-2 rounded border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold leading-5 text-sky-900">
          {label(
            locale,
            "Written as a transparent PNG overlay to preserve non-Latin/CJK characters without modifying original PDF text; overlay text is not selectable.",
            "已使用透明图叠层写入，不破坏原正文，但叠加文字不可选中。",
          )}
        </p>
      ) : null}
      {warningText ? (
        <p className="mt-2 rounded border border-amber-300 bg-white/80 px-3 py-2 text-xs font-semibold leading-5 text-amber-900">
          {warningText}
        </p>
      ) : null}
      <button type="button" onClick={() => void downloadAll()} disabled={isZipping} className={`mt-3 rounded px-4 py-2 text-sm font-bold text-white disabled:opacity-60 ${isLarger ? "bg-amber-700 hover:bg-amber-800" : "bg-emerald-700 hover:bg-emerald-800"}`}>
        {isZipping ? label(locale, "Preparing ZIP...", "正在打包...") : result.files.length === 1 ? label(locale, "Download result", "下载结果") : label(locale, `Download ${result.files.length} files`, `下载 ${result.files.length} 个文件`)}
      </button>
      {result.files.length > 1 ? (
        <div className="mt-3 max-h-56 overflow-auto rounded border border-emerald-200 bg-white">
          {result.files.map((file) => (
            <button key={file.name} type="button" onClick={() => downloadOutput(file)} className="flex w-full items-center justify-between gap-3 border-b border-emerald-100 px-3 py-2 text-left text-xs last:border-b-0 hover:bg-emerald-50">
              <span className="truncate font-semibold text-slate-700">{file.name}</span>
              <span className="shrink-0 text-slate-500">{formatFileSize(file.data.byteLength, locale)}</span>
            </button>
          ))}
        </div>
      ) : null}
      {result.files.length === 1 && sourceSlug ? (
        <HandoffButtons
          locale={locale}
          sourceSlug={sourceSlug}
          getPayload={() => {
            const single = result.files[0];
            return {
              blob: new Blob([single.data as unknown as BlobPart], { type: single.mime }),
              filename: single.name,
              mimeType: single.mime,
            };
          }}
        />
      ) : null}
    </div>
  );
}

export function PdfFileList({ files, locale, onRemove, onMove }: { files: PdfInputFile[]; locale: Locale; onRemove: (id: string) => void; onMove?: (id: string, direction: -1 | 1) => void }) {
  if (!files.length) return null;
  return (
    <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
      {files.map((item, index) => (
        <div key={item.id} className="grid gap-3 px-3 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
          <div className="min-w-0">
            <p className="truncate font-black text-slate-950">{item.file.name}</p>
            <p className="mt-1 text-xs text-slate-500">
              {formatFileSize(item.file.size, locale)}
              {item.status === "loading" ? ` · ${label(locale, "reading pages", "正在读取页数")}` : ""}
              {item.status === "ready" && item.pageCount ? ` · ${item.pageCount} ${label(locale, "pages", "页")}` : ""}
              {item.status === "error" ? ` · ${label(locale, "invalid PDF", "PDF 无法读取")}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {onMove ? (
              <>
                <button type="button" disabled={index === 0} onClick={() => onMove(item.id, -1)} className={secondaryButtonClass}>{label(locale, "Up", "上移")}</button>
                <button type="button" disabled={index === files.length - 1} onClick={() => onMove(item.id, 1)} className={secondaryButtonClass}>{label(locale, "Down", "下移")}</button>
              </>
            ) : null}
            <button type="button" onClick={() => onRemove(item.id)} className={secondaryButtonClass}>{label(locale, "Remove", "移除")}</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function readImage(file: File): Promise<ImageInputFile> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("File read failed"));
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const image = new Image();
      image.onerror = () => reject(new Error("Image decode failed"));
      image.onload = () => resolve({
        id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
        file,
        dataUrl,
        width: image.naturalWidth || image.width,
        height: image.naturalHeight || image.height,
      });
      image.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function canvasToPngBuffer(image: HTMLImageElement, width: number, height: number): Promise<ArrayBuffer> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, width);
    canvas.height = Math.max(1, height);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      reject(new Error("Canvas is not supported in this browser."));
      return;
    }
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not convert WebP image to PNG."));
        return;
      }
      void blob.arrayBuffer().then(resolve, reject);
    }, "image/png");
  });
}

function decodeDataUrlImage(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image decode failed"));
    image.src = dataUrl;
  });
}

export async function imageFileToInput(item: ImageInputFile): Promise<ImagePdfInput> {
  const isWebp = item.file.type === "image/webp" || /\.webp$/i.test(item.file.name);
  if (isWebp) {
    // pdf-lib 仅支持嵌入 JPG/PNG，这里在浏览器端将 WebP 无损转为 PNG 再嵌入 PDF。
    const image = await decodeDataUrlImage(item.dataUrl);
    const pngBytes = await canvasToPngBuffer(image, item.width, item.height);
    return {
      bytes: pngBytes,
      name: item.file.name.replace(/\.webp$/i, ".png"),
      mime: "image/png",
      width: item.width,
      height: item.height,
    };
  }
  return {
    bytes: await item.file.arrayBuffer(),
    name: item.file.name,
    mime: item.file.type || (item.file.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg"),
    width: item.width,
    height: item.height,
  };
}

export function watermarkPositionLabel(locale: Locale, position: PdfWatermarkPosition): string {
  if (position === "center") return label(locale, "Center", "居中");
  if (position === "top-left") return label(locale, "Top left", "左上");
  if (position === "top-right") return label(locale, "Top right", "右上");
  if (position === "bottom-left") return label(locale, "Bottom left", "左下");
  if (position === "bottom-right") return label(locale, "Bottom right", "右下");
  return label(locale, "Tile", "平铺");
}

export function signaturePositionLabel(locale: Locale, position: PdfSignaturePosition): string {
  if (position === "center") return label(locale, "Center", "居中");
  if (position === "top-left") return label(locale, "Top left", "左上");
  if (position === "top-right") return label(locale, "Top right", "右上");
  if (position === "bottom-left") return label(locale, "Bottom left", "左下");
  return label(locale, "Bottom right", "右下");
}

export function pageNumberPositionLabel(locale: Locale, position: PdfPageNumberPosition): string {
  const labels: Record<PdfPageNumberPosition, [string, string]> = {
    "top-left": ["Top left", "左上"],
    "top-center": ["Top center", "上中"],
    "top-right": ["Top right", "右上"],
    "middle-left": ["Middle left", "左中"],
    "middle-center": ["Center", "居中"],
    "middle-right": ["Middle right", "右中"],
    "bottom-left": ["Bottom left", "左下"],
    "bottom-center": ["Bottom center", "下中"],
    "bottom-right": ["Bottom right", "右下"],
  };
  const [en, zh] = labels[position];
  return label(locale, en, zh);
}

export function pageNumberFormatLabel(locale: Locale, format: PdfPageNumberFormat): string {
  if (format === "pageX") return label(locale, "Page 1", "Page 1");
  if (format === "xOfN") return label(locale, "1 / N", "1 / N");
  if (format === "dash") return label(locale, "- 1 -", "- 1 -");
  return label(locale, "1, 2, 3", "1, 2, 3");
}

export function compressionLevelLabel(locale: Locale, level: PdfCompressionLevel): string {
  if (level === "light") return label(locale, "Light", "轻度");
  if (level === "maximum") return label(locale, "Maximum", "最大");
  return label(locale, "Standard", "标准");
}

export function renderScaleLabel(scale: number): string {
  if (scale === 1) return "1x";
  if (scale === 1.5) return "1.5x";
  if (scale === 2) return "2x HD";
  if (scale === 3) return "3x";
  return `${scale}x`;
}

export function textPdfMarginLabel(locale: Locale, margin: TextPdfMargin): string {
  if (margin === "narrow") return label(locale, "Narrow", "窄");
  if (margin === "wide") return label(locale, "Wide", "宽");
  return label(locale, "Medium", "中");
}

export function wordPageSeparatorLabel(locale: Locale, separator: PdfWordPageSeparator): string {
  if (separator === "continuous") return label(locale, "Continuous", "连续内容");
  return label(locale, "Page breaks", "按页分页");
}

export function excelRowModeLabel(locale: Locale, mode: PdfExcelRowMode): string {
  if (mode === "line") return label(locale, "One row per line", "每行一条");
  return label(locale, "One row per page", "每页一条");
}

export function ocrLanguageLabel(locale: Locale, language: PdfOcrLanguage): string {
  if (language === "chi_sim+eng") return label(locale, "Chinese + English", "中文 + 英文");
  if (language === "jpn+eng") return label(locale, "Japanese + English", "日文 + 英文");
  return label(locale, "English", "英文");
}

export function pageOrderFromCount(pageCount: number): string {
  return Array.from({ length: pageCount }, (_, index) => String(index + 1)).join(", ");
}

export function PdfWorkspaceFrame({ toolSlug, locale, children }: { toolSlug: PdfToolSlug; locale: Locale; children: React.ReactNode }) {
  const title = useMemo(() => {
    if (toolSlug === "split-pdf") return label(locale, "Split PDF", "拆分 PDF");
    if (toolSlug === "jpg-to-pdf") return label(locale, "JPG to PDF", "JPG 转 PDF");
    if (toolSlug === "rotate-pdf") return label(locale, "Rotate PDF", "旋转 PDF");
    if (toolSlug === "watermark-pdf") return label(locale, "Watermark PDF", "PDF 水印");
    if (toolSlug === "page-numbers") return label(locale, "Add Page Numbers", "添加页码");
    if (toolSlug === "organize-pdf") return label(locale, "Organize PDF Pages", "整理 PDF 页面");
    if (toolSlug === "crop-pdf") return label(locale, "Crop PDF", "裁剪 PDF");
    if (toolSlug === "compress-pdf") return label(locale, "Compress PDF", "压缩 PDF");
    if (toolSlug === "pdf-to-jpg") return label(locale, "PDF to JPG", "PDF 转 JPG");
    if (toolSlug === "pdf-to-png") return label(locale, "PDF to PNG", "PDF 转 PNG");
    if (toolSlug === "pdf-to-image") return label(locale, "PDF to Image", "PDF 转图片");
    if (toolSlug === "pdf-to-text") return label(locale, "PDF to Text", "PDF 转文本");
    if (toolSlug === "pdf-to-excel") return label(locale, "PDF to Excel", "PDF 转 Excel");
    if (toolSlug === "pdf-to-ppt") return label(locale, "PDF to PowerPoint", "PDF 转 PPT");
    if (toolSlug === "pdf-to-word") return label(locale, "PDF to Word", "PDF 转 Word");
    if (toolSlug === "html-to-pdf") return label(locale, "HTML to PDF", "HTML 转 PDF");
    if (toolSlug === "markdown-to-pdf") return label(locale, "Markdown to PDF", "Markdown 转 PDF");
    if (toolSlug === "word-to-pdf") return label(locale, "Word to PDF", "Word 转 PDF");
    if (toolSlug === "excel-to-pdf") return label(locale, "Excel to PDF", "Excel 转 PDF");
    if (toolSlug === "edit-pdf") return label(locale, "Edit PDF", "编辑 PDF");
    if (toolSlug === "sign-pdf") return label(locale, "Sign PDF", "签名 PDF");
    if (toolSlug === "protect-pdf") return label(locale, "Protect PDF", "加密 PDF");
    if (toolSlug === "unlock-pdf") return label(locale, "Unlock PDF", "解锁 PDF");
    if (toolSlug === "heic-to-pdf") return label(locale, "HEIC to PDF", "HEIC 转 PDF");
    if (toolSlug === "ocr-pdf") return label(locale, "OCR PDF", "OCR PDF");
    return label(locale, "Merge PDF", "合并 PDF");
  }, [locale, toolSlug]);
  const intro = useMemo(() => {
    if (toolSlug === "split-pdf") return label(locale, "Split a PDF into individual pages, every N pages, ranges, or selected pages directly in your browser.", "在浏览器中按单页、每 N 页、页码范围或指定页面拆分 PDF。");
    if (toolSlug === "jpg-to-pdf") return label(locale, "Convert JPG, PNG, and WebP images into a downloadable PDF with drag reordering, page size, and margin controls.", "将 JPG、PNG 和 WebP 图片转换为可下载 PDF，支持缩略图拖拽排序、页面尺寸和边距设置。");
    if (toolSlug === "rotate-pdf") return label(locale, "Rotate every page by 90, 180, or 270 degrees and download the corrected PDF.", "将所有页面旋转 90、180 或 270 度，并下载修正后的 PDF。");
    if (toolSlug === "watermark-pdf") return label(locale, "Add a text watermark with live preview, CJK overlay support, font, position, color, opacity, and rotation controls.", "添加文字水印，支持实时预览、中文透明图叠层、字体、位置、颜色、透明度和旋转角度。");
    if (toolSlug === "page-numbers") return label(locale, "Place page numbers with live preview, skip cover page, start page, format, size, and position controls.", "添加页码，支持实时预览、跳过首页、起始页、格式、字号和位置设置。");
    if (toolSlug === "organize-pdf") return label(locale, "Reorder, rotate, or delete pages visually with thumbnails and synced page expressions.", "通过缩略图拖拽重排、单页旋转或删除页面，并与页码表达式实时双向同步。");
    if (toolSlug === "crop-pdf") return label(locale, "Visually drag a crop box with 8 handles and sync margins in PDF points for one page or all pages.", "通过 8 向手柄可视化拖拽裁剪框，实时同步 PDF points 边距，支持仅当前页或全部页。");
    if (toolSlug === "compress-pdf") return label(locale, "Compress PDFs with preset levels or a target file size (MB) binary search while keeping original page dimensions.", "支持预设档位与目标文件大小 (MB) 二分迭代压缩，保留原始页面尺寸。");
    if (toolSlug === "pdf-to-jpg") return label(locale, "Render selected PDF pages as JPG images, preview thumbnails, and download individually or as a ZIP.", "按页码范围将 PDF 页面渲染为 JPG，支持缩略图网格预览与勾选导出。");
    if (toolSlug === "pdf-to-png") return label(locale, "Render each PDF page as a lossless PNG image and download the pages individually or as a ZIP.", "将每个 PDF 页面渲染为无损 PNG 图片，可单独下载或打包下载。");
    if (toolSlug === "pdf-to-image") return label(locale, "Choose JPG or PNG output, render every page in the browser, and download the generated images.", "选择 JPG 或 PNG 输出，在浏览器中渲染每一页并下载图片。");
    if (toolSlug === "pdf-to-text") return label(locale, "Extract selectable text from PDF pages and download or copy the plain text result.", "从 PDF 页面提取可选择文本，并复制或下载纯文本结果。");
    if (toolSlug === "pdf-to-excel") return label(locale, "Extract selectable PDF text into a simple Excel workbook with page and line columns.", "将 PDF 可选择文本提取为包含页码和行号的简洁 Excel 工作簿。");
    if (toolSlug === "pdf-to-ppt") return label(locale, "Create a text-based PowerPoint deck with one slide per PDF page.", "按 PDF 页面生成文本型 PowerPoint，每页对应一张幻灯片。");
    if (toolSlug === "pdf-to-word") return label(locale, "Extract selectable PDF text and build a downloadable text-based DOCX document.", "提取 PDF 中可选择的文本，并生成可下载的文本型 DOCX 文档。");
    if (toolSlug === "html-to-pdf") return label(locale, "Upload or paste HTML and create a clean text-based PDF in your browser.", "上传或粘贴 HTML，在浏览器中生成清晰的文本型 PDF。");
    if (toolSlug === "markdown-to-pdf") return label(locale, "Upload or paste Markdown and convert headings, lists, quotes, and code blocks to PDF.", "上传或粘贴 Markdown，将标题、列表、引用和代码块转换为 PDF。");
    if (toolSlug === "word-to-pdf") return label(locale, "Extract Word document text and create a clean downloadable PDF locally.", "提取 Word 文档文本，并在本地生成清晰的 PDF。");
    if (toolSlug === "excel-to-pdf") return label(locale, "Convert the first Excel worksheet into a text table PDF without uploading the file.", "将 Excel 首个工作表转换为文本表格 PDF，无需上传文件。");
    if (toolSlug === "edit-pdf") return label(locale, "Click the PDF preview to place text annotations with undo/redo and CJK overlay support.", "点击预览页直接定位文字标注，支持撤销/重做及中文透明图叠层。");
    if (toolSlug === "sign-pdf") return label(locale, "Draw, type with 4 font styles, or upload a signature and drag it onto the PDF preview.", "支持手写画板、4 种字体文字签名或图片签名，并可在预览页点击拖拽定位与缩放。");
    if (toolSlug === "protect-pdf") return label(locale, "Add password protection and permission flags to a PDF directly in your browser.", "在浏览器本地为 PDF 添加密码保护和权限设置。");
    if (toolSlug === "unlock-pdf") return label(locale, "Remove password protection from PDFs you are authorized to open.", "为你有权限打开的 PDF 移除密码保护。");
    if (toolSlug === "heic-to-pdf") return label(locale, "Decode iPhone HEIC or HEIF photos in your browser with thumbnail reordering and JPG/PNG options.", "在浏览器本地解码 HEIC/HEIF 照片，支持缩略图拖拽排序及 JPG/PNG 编码选择。");
    if (toolSlug === "ocr-pdf") return label(locale, "Run local OCR on scanned PDFs or JPG/PNG/WebP images to copy or download plain text (TXT).", "在本地对扫描 PDF 或 JPG/PNG/WebP 图片运行 OCR，输出可复制/下载的纯文本 TXT。");
    return label(locale, "Combine multiple PDFs into one ordered document without uploading files.", "无需上传文件，在浏览器中把多个 PDF 按顺序合并为一个文档。");
  }, [locale, toolSlug]);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-700">{label(locale, "Runs in your browser", "浏览器本地运行")}</p>
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{intro}</p>
      </div>
      {children}
      <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
        {label(
          locale,
          "Privacy: PDF and image files are processed in your browser. Recommended limit: files under 100 MB or a few hundred pages; encrypted or scanned PDFs may need extra memory.",
          "隐私：PDF 和图片文件在浏览器本地处理。建议文件小于 100 MB 或几百页以内；加密或扫描 PDF 可能需要更多内存。"
        )}
      </p>
    </section>
  );
}

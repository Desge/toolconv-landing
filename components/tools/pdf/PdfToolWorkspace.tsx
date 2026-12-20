"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import FileDropzone from "@/components/tools/FileDropzone";
import { compressPdfByRasterizing, convertHeicFilesToPdf, convertPdfToExcel, convertPdfToPowerPoint, convertPdfToWord, extractTextFromPdf, ocrPdfToText, renderPdfPagesToImages, type PdfCompressionLevel, type PdfImageFormat, type PdfOcrProgress } from "@/lib/pdf-rendering";
import {
  addSignatureToPdf,
  addPageNumbersToPdf,
  addTextAnnotationToPdf,
  addWatermarkToPdf,
  cropPdfFile,
  getPdfPageCount,
  imagesToPdf,
  mergePdfFiles,
  organizePdfFile,
  protectPdfFile,
  rotatePdfFile,
  splitPdfFile,
  textDocumentToPdf,
  unlockPdfFile,
  wordDocumentToPdf,
  excelWorkbookToPdf,
  type PdfCropMargins,
  type ImagePdfInput,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfPageNumberFormat,
  type PdfPageNumberPosition,
  type PdfOutputFile,
  type PdfProcessResult,
  type PdfOcrLanguage,
  type PdfProtectionAlgorithm,
  type PdfExcelRowMode,
  type PdfRotationAngle,
  type PdfSignaturePosition,
  type PdfSplitMode,
  type PdfToolSlug,
  type PdfWatermarkFont,
  type PdfWatermarkPosition,
  type PdfWordPageSeparator,
  type TextPdfMargin,
  type TextPdfPageSize,
  type TextPdfSource,
} from "@/lib/pdf-processing";

interface PdfInputFile {
  id: string;
  file: File;
  pageCount?: number;
  status: "ready" | "loading" | "error";
}

interface ImageInputFile {
  id: string;
  file: File;
  dataUrl: string;
  width: number;
  height: number;
}

const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
const primaryButtonClass = "w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-60";
const compactButtonClass = "rounded border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";
const activeCompactButtonClass = "rounded bg-teal-700 px-3 py-2 text-sm font-black text-white";
const pdfAccept = ".pdf,application/pdf";
const heicAccept = ".heic,.heif,image/heic,image/heif";
const rotationAngles: PdfRotationAngle[] = [90, 180, 270];
const watermarkPositions: PdfWatermarkPosition[] = ["center", "top-left", "top-right", "bottom-left", "bottom-right", "tile"];
const pageNumberPositions: PdfPageNumberPosition[] = ["top-left", "top-center", "top-right", "middle-left", "middle-center", "middle-right", "bottom-left", "bottom-center", "bottom-right"];
const pageNumberFormats: PdfPageNumberFormat[] = ["digits", "pageX", "xOfN", "dash"];
const signaturePositions: PdfSignaturePosition[] = ["bottom-right", "bottom-left", "top-right", "top-left", "center"];
const renderScales = [1, 1.5, 2, 3];
const compressionLevels: PdfCompressionLevel[] = ["light", "standard", "maximum"];
const wordPageSeparators: PdfWordPageSeparator[] = ["page-break", "continuous"];
const excelRowModes: PdfExcelRowMode[] = ["page", "line"];
const ocrLanguages: PdfOcrLanguage[] = ["eng", "chi_sim+eng", "jpn+eng"];
const protectionAlgorithms: PdfProtectionAlgorithm[] = ["AES-256", "RC4"];
const textPdfPageSizes: TextPdfPageSize[] = ["a4", "letter"];
const textPdfMargins: TextPdfMargin[] = ["narrow", "medium", "wide"];

function label(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function formatFileSize(bytes: number, locale: Locale): string {
  return new Intl.NumberFormat(locale === "zh" ? "zh-CN" : "en-US", { maximumFractionDigits: 1 }).format(bytes / 1024 / 1024) + " MB";
}

function safePdfName(file: File): string {
  return file.name.replace(/\.pdf$/i, "") || "document";
}

function createPdfInput(file: File): PdfInputFile {
  return {
    id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
    file,
    status: "loading",
  };
}

function findPdf(files: File[]): File | undefined {
  return files.find((item) => item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf"));
}

function downloadOutput(file: PdfOutputFile): void {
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

async function downloadZip(files: PdfOutputFile[], filename: string): Promise<void> {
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

function FilePicker({
  accept,
  multiple,
  labelText,
  onFiles,
}: {
  accept: string;
  multiple: boolean;
  labelText: string;
  onFiles: (files: File[]) => void;
}) {
  return (
    <FileDropzone accept={accept} multiple={multiple} labelText={labelText} onFiles={onFiles} />
  );
}

function ResultPanel({ result, locale, zipName }: { result: PdfProcessResult | null; locale: Locale; zipName: string }) {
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

  return (
    <div className="rounded border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-sm font-black text-emerald-900">{localizeToolText(locale, result.message)}</p>
      <button type="button" onClick={() => void downloadAll()} disabled={isZipping} className="mt-3 rounded bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60">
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
    </div>
  );
}

function PdfFileList({ files, locale, onRemove, onMove }: { files: PdfInputFile[]; locale: Locale; onRemove: (id: string) => void; onMove?: (id: string, direction: -1 | 1) => void }) {
  if (!files.length) return null;
  return (
    <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
      {files.map((item, index) => (
        <div key={item.id} className="grid grid-cols-1 gap-3 px-3 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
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

function readImage(file: File): Promise<ImageInputFile> {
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

async function imageFileToInput(item: ImageInputFile): Promise<ImagePdfInput> {
  return {
    bytes: await item.file.arrayBuffer(),
    name: item.file.name,
    mime: item.file.type || (item.file.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg"),
    width: item.width,
    height: item.height,
  };
}

function PdfWorkspaceFrame({ toolSlug, locale, children }: { toolSlug: PdfToolSlug; locale: Locale; children: React.ReactNode }) {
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
    if (toolSlug === "split-pdf") return label(locale, "Split a PDF into individual pages, ranges, or selected pages directly in your browser.", "在浏览器中按单页、页码范围或指定页面拆分 PDF。");
    if (toolSlug === "jpg-to-pdf") return label(locale, "Convert JPG and PNG images into a downloadable PDF with page size and margin controls.", "将 JPG 和 PNG 图片转换为可下载 PDF，并可设置页面尺寸和边距。");
    if (toolSlug === "rotate-pdf") return label(locale, "Rotate every page by 90, 180, or 270 degrees and download the corrected PDF.", "将所有页面旋转 90、180 或 270 度，并下载修正后的 PDF。");
    if (toolSlug === "watermark-pdf") return label(locale, "Add a text watermark with font, position, color, opacity, and rotation controls.", "添加文字水印，可设置字体、位置、颜色、透明度和旋转角度。");
    if (toolSlug === "page-numbers") return label(locale, "Place page numbers on every page with position, start number, size, and format controls.", "为每一页添加页码，可设置位置、起始数字、字号和格式。");
    if (toolSlug === "organize-pdf") return label(locale, "Reorder pages or remove unwanted pages by entering a page sequence.", "输入页码顺序即可重排页面，也可以省略不需要的页面。");
    if (toolSlug === "crop-pdf") return label(locale, "Crop all pages by top, right, bottom, and left margins in PDF points.", "按上、右、下、左四个边距裁剪所有 PDF 页面。");
    if (toolSlug === "compress-pdf") return label(locale, "Rasterize pages with browser PDF rendering and export a smaller downloadable PDF.", "在浏览器中渲染页面并导出体积更小的 PDF。");
    if (toolSlug === "pdf-to-jpg") return label(locale, "Render each PDF page as a JPG image and download the pages individually or as a ZIP.", "将每个 PDF 页面渲染为 JPG 图片，可单独下载或打包下载。");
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
    if (toolSlug === "edit-pdf") return label(locale, "Add text annotations to one page or every page and download the edited PDF locally.", "为指定页面或全部页面添加文字标注，并在本地下载编辑后的 PDF。");
    if (toolSlug === "sign-pdf") return label(locale, "Add a typed signature or uploaded signature image to one page or every page.", "为指定页面或全部页面添加文字签名或上传的签名图片。");
    if (toolSlug === "protect-pdf") return label(locale, "Add password protection and permission flags to a PDF directly in your browser.", "在浏览器本地为 PDF 添加密码保护和权限设置。");
    if (toolSlug === "unlock-pdf") return label(locale, "Remove password protection from PDFs you are authorized to open.", "为你有权限打开的 PDF 移除密码保护。");
    if (toolSlug === "heic-to-pdf") return label(locale, "Decode iPhone HEIC or HEIF photos in your browser and place them into a downloadable PDF.", "在浏览器本地解码 iPhone HEIC/HEIF 照片，并生成可下载 PDF。");
    if (toolSlug === "ocr-pdf") return label(locale, "Render scanned PDF pages locally and run OCR to export recognized text.", "在本地渲染扫描 PDF 页面并运行 OCR，导出识别文本。");
    return label(locale, "Combine multiple PDFs into one ordered document without uploading files.", "无需上传文件，在浏览器中把多个 PDF 按顺序合并为一个文档。");
  }, [locale, toolSlug]);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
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

function MergePdfTool({ locale }: { locale: Locale }) {
  const [files, setFiles] = useState<PdfInputFile[]>([]);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    const pdfs = newFiles.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    if (newFiles.length > 0 && pdfs.length === 0) {
      setError(label(locale, "Choose PDF files only.", "请选择 PDF 文件。"));
      return;
    }
    const items: PdfInputFile[] = pdfs.map((file) => ({ id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`, file, status: "loading" }));
    setFiles((current) => [...current, ...items]);
    setResult(null);
    setError("");

    // 读取页数仅用于界面确认，合并本身仍由 pdf-lib 在本地完成。
    items.forEach((item) => {
      void item.file.arrayBuffer()
        .then((buffer) => getPdfPageCount(buffer))
        .then((pageCount) => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "ready", pageCount } : entry)))
        .catch(() => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "error" } : entry)));
    });
  }, [locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const inputs = await Promise.all(files.map(async (item) => ({ name: item.file.name, data: await item.file.arrayBuffer() })));
      setResult(await mergePdfFiles(inputs));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF merge failed.", "PDF 合并失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [files, locale]);

  const move = (id: string, direction: -1 | 1) => {
    setFiles((current) => {
      const index = current.findIndex((item) => item.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      const [item] = next.splice(index, 1);
      next.splice(nextIndex, 0, item);
      return next;
    });
  };

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept=".pdf,application/pdf" multiple labelText={label(locale, "Choose PDF files", "选择 PDF 文件")} onFiles={addFiles} />
        <PdfFileList files={files} locale={locale} onMove={move} onRemove={(id) => setFiles((current) => current.filter((item) => item.id !== id))} />
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={files.length < 2 || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Merging...", "合并中...") : label(locale, "Merge PDFs", "合并 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName="merged-pdf.zip" />
    </div>
  );
}

function SplitPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<PdfSplitMode>("every-page");
  const [ranges, setRanges] = useState("1-2, 3-4");
  const [pages, setPages] = useState("1, 3");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = newFiles.find((item) => item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf"));
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item: PdfInputFile = { id: `${selected.name}-${selected.lastModified}`, file: selected, status: "loading" };
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const buffer = await file.file.arrayBuffer();
      setResult(await splitPdfFile(buffer, { mode, ranges, pages, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF split failed.", "PDF 拆分失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, mode, pages, ranges]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept=".pdf,application/pdf" multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => setFile(null)} /> : null}
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(["every-page", "by-range", "extract-pages"] as PdfSplitMode[]).map((item) => (
            <button key={item} type="button" onClick={() => setMode(item)} className={mode === item ? "rounded bg-teal-700 px-3 py-2 text-sm font-black text-white" : secondaryButtonClass}>
              {item === "every-page" ? label(locale, "Every page", "每页拆分") : item === "by-range" ? label(locale, "Ranges", "页码范围") : label(locale, "Extract", "提取页面")}
            </button>
          ))}
        </div>
        {mode === "by-range" ? (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Ranges", "页码范围")}</span>
            <input className={inputClass} value={ranges} onChange={(event) => setRanges(event.target.value)} placeholder="1-3, 4-6" />
          </label>
        ) : null}
        {mode === "extract-pages" ? (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Pages", "指定页面")}</span>
            <input className={inputClass} value={pages} onChange={(event) => setPages(event.target.value)} placeholder="1, 3, 5" />
          </label>
        ) : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Splitting...", "拆分中...") : label(locale, "Split PDF", "拆分 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "split"}.zip`} />
    </div>
  );
}

function JpgToPdfTool({ locale }: { locale: Locale }) {
  const [images, setImages] = useState<ImageInputFile[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>("a4");
  const [orientation, setOrientation] = useState<ImagePdfOrientation>("auto");
  const [margin, setMargin] = useState<ImagePdfMargin>("small");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const addImages = useCallback(async (files: File[]) => {
    setError("");
    setResult(null);
    try {
      const supported = files.filter((file) => /image\/(jpeg|png)/.test(file.type) || /\.(jpe?g|png)$/i.test(file.name));
      const previews = await Promise.all(supported.map(readImage));
      setImages((current) => [...current, ...previews]);
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Image loading failed.", "图片读取失败。")));
    }
  }, [locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const inputs = await Promise.all(images.map(imageFileToInput));
      setResult(await imagesToPdf(inputs, { pageSize, orientation, margin }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF creation failed.", "PDF 创建失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [images, locale, margin, orientation, pageSize]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept=".jpg,.jpeg,.png,image/jpeg,image/png" multiple labelText={label(locale, "Choose JPG or PNG images", "选择 JPG 或 PNG 图片")} onFiles={(files) => void addImages(files)} />
        {images.length ? (
          <div className="grid grid-cols-1 gap-2">
            {images.map((image) => (
              <div key={image.id} className="flex items-center justify-between gap-3 rounded border border-slate-200 bg-white p-2">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={image.dataUrl} alt="" className="h-12 w-12 shrink-0 rounded object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-950">{image.file.name}</p>
                    <p className="text-xs text-slate-500">{image.width} x {image.height} · {formatFileSize(image.file.size, locale)}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setImages((current) => current.filter((item) => item.id !== image.id))} className={secondaryButtonClass}>{label(locale, "Remove", "移除")}</button>
              </div>
            ))}
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</span>
            <select className={inputClass} value={pageSize} onChange={(event) => setPageSize(event.target.value as ImagePdfPageSize)}>
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="original">{label(locale, "Original", "原图尺寸")}</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Orientation", "方向")}</span>
            <select className={inputClass} value={orientation} onChange={(event) => setOrientation(event.target.value as ImagePdfOrientation)}>
              <option value="auto">{label(locale, "Auto", "自动")}</option>
              <option value="portrait">{label(locale, "Portrait", "竖向")}</option>
              <option value="landscape">{label(locale, "Landscape", "横向")}</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Margin", "边距")}</span>
            <select className={inputClass} value={margin} onChange={(event) => setMargin(event.target.value as ImagePdfMargin)}>
              <option value="none">{label(locale, "None", "无")}</option>
              <option value="small">{label(locale, "Small", "小")}</option>
              <option value="medium">{label(locale, "Medium", "中")}</option>
              <option value="large">{label(locale, "Large", "大")}</option>
            </select>
          </label>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!images.length || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PDF...", "正在创建 PDF...") : label(locale, "Create PDF", "创建 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName="images-pdf.zip" />
    </div>
  );
}

function watermarkPositionLabel(locale: Locale, position: PdfWatermarkPosition): string {
  if (position === "center") return label(locale, "Center", "居中");
  if (position === "top-left") return label(locale, "Top left", "左上");
  if (position === "top-right") return label(locale, "Top right", "右上");
  if (position === "bottom-left") return label(locale, "Bottom left", "左下");
  if (position === "bottom-right") return label(locale, "Bottom right", "右下");
  return label(locale, "Tile", "平铺");
}

function signaturePositionLabel(locale: Locale, position: PdfSignaturePosition): string {
  if (position === "center") return label(locale, "Center", "居中");
  if (position === "top-left") return label(locale, "Top left", "左上");
  if (position === "top-right") return label(locale, "Top right", "右上");
  if (position === "bottom-left") return label(locale, "Bottom left", "左下");
  return label(locale, "Bottom right", "右下");
}

function pageNumberPositionLabel(locale: Locale, position: PdfPageNumberPosition): string {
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

function pageNumberFormatLabel(locale: Locale, format: PdfPageNumberFormat): string {
  if (format === "pageX") return label(locale, "Page 1", "Page 1");
  if (format === "xOfN") return label(locale, "1 / N", "1 / N");
  if (format === "dash") return label(locale, "- 1 -", "- 1 -");
  return label(locale, "1, 2, 3", "1, 2, 3");
}

function compressionLevelLabel(locale: Locale, level: PdfCompressionLevel): string {
  if (level === "light") return label(locale, "Light", "轻度");
  if (level === "maximum") return label(locale, "Maximum", "最大");
  return label(locale, "Standard", "标准");
}

function renderScaleLabel(scale: number): string {
  if (scale === 1) return "1x";
  if (scale === 1.5) return "1.5x";
  if (scale === 2) return "2x HD";
  if (scale === 3) return "3x";
  return `${scale}x`;
}

function textPdfMarginLabel(locale: Locale, margin: TextPdfMargin): string {
  if (margin === "narrow") return label(locale, "Narrow", "窄");
  if (margin === "wide") return label(locale, "Wide", "宽");
  return label(locale, "Medium", "中");
}

function wordPageSeparatorLabel(locale: Locale, separator: PdfWordPageSeparator): string {
  if (separator === "continuous") return label(locale, "Continuous", "连续内容");
  return label(locale, "Page breaks", "按页分页");
}

function excelRowModeLabel(locale: Locale, mode: PdfExcelRowMode): string {
  if (mode === "line") return label(locale, "One row per line", "每行一条");
  return label(locale, "One row per page", "每页一条");
}

function ocrLanguageLabel(locale: Locale, language: PdfOcrLanguage): string {
  if (language === "chi_sim+eng") return label(locale, "Chinese + English", "中文 + 英文");
  if (language === "jpn+eng") return label(locale, "Japanese + English", "日文 + 英文");
  return label(locale, "English", "英文");
}

function pageOrderFromCount(pageCount: number): string {
  return Array.from({ length: pageCount }, (_, index) => String(index + 1)).join(", ");
}

function RotatePdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [angle, setAngle] = useState<PdfRotationAngle>(90);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await rotatePdfFile(await file.file.arrayBuffer(), { angle, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF rotation failed.", "PDF 旋转失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [angle, file, locale]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Rotation angle", "旋转角度")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {rotationAngles.map((item) => (
              <button key={item} type="button" onClick={() => setAngle(item)} className={angle === item ? activeCompactButtonClass : compactButtonClass}>
                {item}°
              </button>
            ))}
          </div>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Rotating...", "旋转中...") : label(locale, "Rotate PDF", "旋转 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "rotated"}.zip`} />
    </div>
  );
}

function WatermarkPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [text, setText] = useState("CONFIDENTIAL");
  const [opacity, setOpacity] = useState(0.18);
  const [fontSize, setFontSize] = useState(48);
  const [fontFamily, setFontFamily] = useState<PdfWatermarkFont>("helvetica");
  const [rotation, setRotation] = useState(45);
  const [position, setPosition] = useState<PdfWatermarkPosition>("center");
  const [color, setColor] = useState("#808080");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await addWatermarkToPdf(await file.file.arrayBuffer(), {
        text,
        opacity,
        fontSize,
        fontFamily,
        rotation,
        position,
        color,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Watermark failed.", "水印添加失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontFamily, fontSize, locale, opacity, position, rotation, text]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Watermark text", "水印文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => setText(event.target.value)} placeholder="CONFIDENTIAL" />
        </label>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Font", "字体")}</span>
            <select className={inputClass} value={fontFamily} onChange={(event) => setFontFamily(event.target.value as PdfWatermarkFont)}>
              <option value="helvetica">{label(locale, "Sans serif", "无衬线")}</option>
              <option value="times">{label(locale, "Serif", "衬线")}</option>
              <option value="courier">{label(locale, "Mono", "等宽")}</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Size", "字号")}</span>
            <input className={inputClass} type="number" min={8} max={160} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 48)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Rotation", "旋转")}</span>
            <input className={inputClass} type="number" min={0} max={360} value={rotation} onChange={(event) => setRotation(Number(event.target.value) || 0)} />
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Opacity", "透明度")} · {opacity.toFixed(2)}</span>
            <input className="w-full accent-teal-600" type="range" min={0.05} max={0.8} step={0.01} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {watermarkPositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {watermarkPositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Adding watermark...", "正在添加水印...") : label(locale, "Add Watermark", "添加水印")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "watermarked"}.zip`} />
    </div>
  );
}

function PageNumbersPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [position, setPosition] = useState<PdfPageNumberPosition>("bottom-center");
  const [startAt, setStartAt] = useState(1);
  const [fontSize, setFontSize] = useState(10);
  const [format, setFormat] = useState<PdfPageNumberFormat>("digits");
  const [color, setColor] = useState("#000000");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await addPageNumbersToPdf(await file.file.arrayBuffer(), {
        position,
        startAt,
        fontSize,
        format,
        color,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Adding page numbers failed.", "页码添加失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, format, locale, position, startAt]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Start number", "起始数字")}</span>
            <input className={inputClass} type="number" min={1} max={9999} value={startAt} onChange={(event) => setStartAt(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Font size", "字号")}</span>
            <input className={inputClass} type="number" min={6} max={72} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 10)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Format", "格式")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            {pageNumberFormats.map((item) => (
              <button key={item} type="button" onClick={() => setFormat(item)} className={format === item ? activeCompactButtonClass : compactButtonClass}>
                {pageNumberFormatLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {pageNumberPositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {pageNumberPositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Adding page numbers...", "正在添加页码...") : label(locale, "Add Page Numbers", "添加页码")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "numbered"}.zip`} />
    </div>
  );
}

function OrganizePdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageOrder, setPageOrder] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setPageOrder("");
    setResult(null);
    setError("");

    // 读取页数后生成默认顺序，用户可以删页或重排。
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => {
        setFile({ ...item, status: "ready", pageCount });
        setPageOrder(pageOrderFromCount(pageCount));
      })
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const applyPreset = (preset: "original" | "reverse" | "odd" | "even") => {
    const pageCount = file?.pageCount || 0;
    if (!pageCount) return;
    const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
    if (preset === "reverse") setPageOrder([...pages].reverse().join(", "));
    else if (preset === "odd") setPageOrder(pages.filter((page) => page % 2 === 1).join(", "));
    else if (preset === "even") setPageOrder(pages.filter((page) => page % 2 === 0).join(", "));
    else setPageOrder(pages.join(", "));
  };

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await organizePdfFile(await file.file.arrayBuffer(), { pageOrder, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF organization failed.", "PDF 整理失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, pageOrder]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setPageOrder(""); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page order", "页面顺序")}</p>
          <textarea
            className={`${inputClass} min-h-28 resize-y leading-6`}
            value={pageOrder}
            onChange={(event) => setPageOrder(event.target.value)}
            placeholder="1, 3, 2, 4-6"
          />
          <p className="mt-2 text-xs leading-5 text-slate-500">
            {label(locale, "Use comma-separated pages or ranges. Omit pages you want to remove.", "使用逗号分隔页码或范围。省略的页面会被删除。")}
          </p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("original")} className={secondaryButtonClass}>{label(locale, "Original", "原顺序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("reverse")} className={secondaryButtonClass}>{label(locale, "Reverse", "倒序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("odd")} className={secondaryButtonClass}>{label(locale, "Odd", "奇数页")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("even")} className={secondaryButtonClass}>{label(locale, "Even", "偶数页")}</button>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !pageOrder.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Organizing...", "整理中...") : label(locale, "Create Organized PDF", "生成整理后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "organized"}.zip`} />
    </div>
  );
}

function CropPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [margins, setMargins] = useState<Omit<PdfCropMargins, "baseName">>({ top: 36, right: 36, bottom: 36, left: 36 });
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const updateMargin = (key: keyof Omit<PdfCropMargins, "baseName">, value: string) => {
    const next = Math.max(0, Number(value) || 0);
    setMargins((current) => ({ ...current, [key]: next }));
  };

  const applyPreset = (value: number) => {
    setMargins({ top: value, right: value, bottom: value, left: value });
  };

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await cropPdfFile(await file.file.arrayBuffer(), { ...margins, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF crop failed.", "PDF 裁剪失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, margins]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          {(["top", "right", "bottom", "left"] as const).map((key) => (
            <label key={key}>
              <span className="mb-2 block text-sm font-bold text-slate-700">
                {key === "top" ? label(locale, "Top", "上") : key === "right" ? label(locale, "Right", "右") : key === "bottom" ? label(locale, "Bottom", "下") : label(locale, "Left", "左")}
              </span>
              <input className={inputClass} type="number" min={0} max={9999} value={margins[key]} onChange={(event) => updateMargin(key, event.target.value)} />
            </label>
          ))}
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Margins use PDF points. 72 points equal 1 inch. The same crop is applied to every page.", "边距单位是 PDF points，72 points 等于 1 英寸。当前裁剪会应用到所有页面。")}
        </p>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          {[0, 18, 36, 72].map((value) => (
            <button key={value} type="button" onClick={() => applyPreset(value)} className={secondaryButtonClass}>
              {value === 0 ? label(locale, "No crop", "不裁剪") : `${value} pt`}
            </button>
          ))}
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Cropping...", "裁剪中...") : label(locale, "Crop PDF", "裁剪 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "cropped"}.zip`} />
    </div>
  );
}

function CompressPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [level, setLevel] = useState<PdfCompressionLevel>("standard");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await compressPdfByRasterizing(await file.file.arrayBuffer(), {
        level,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF compression failed.", "PDF 压缩失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, level, locale]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Compression level", "压缩级别")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {compressionLevels.map((item) => (
              <button key={item} type="button" onClick={() => setLevel(item)} className={level === item ? activeCompactButtonClass : compactButtonClass}>
                {compressionLevelLabel(locale, item)}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs leading-5 text-slate-500">
            {label(locale, "This method rasterizes pages, which can reduce file size but makes text non-selectable.", "此方式会将页面栅格化，通常可减小体积，但文字将不可选中。")}
          </p>
        </div>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Compressing...", "压缩中...") : label(locale, "Compress PDF", "压缩 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "compressed"}.zip`} />
    </div>
  );
}

function PdfToImageTool({ locale, fixedFormat }: { locale: Locale; fixedFormat?: PdfImageFormat }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [format, setFormat] = useState<PdfImageFormat>(fixedFormat || "jpg");
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.9);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const allowFormatChoice = !fixedFormat;
  const extension = format === "jpg" ? "JPG" : "PNG";

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await renderPdfPagesToImages(await file.file.arrayBuffer(), {
        format,
        scale,
        quality,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, `PDF to ${extension} failed.`, `PDF 转 ${extension} 失败。`)));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [extension, file, format, locale, quality, scale]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        {allowFormatChoice ? (
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Output format", "输出格式")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {(["jpg", "png"] as PdfImageFormat[]).map((item) => (
                <button key={item} type="button" onClick={() => setFormat(item)} className={format === item ? activeCompactButtonClass : compactButtonClass}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Resolution", "分辨率")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
            {renderScales.map((item) => (
              <button key={item} type="button" onClick={() => setScale(item)} className={scale === item ? activeCompactButtonClass : compactButtonClass}>
                {renderScaleLabel(item)}
              </button>
            ))}
          </div>
        </div>
        {format === "jpg" ? (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "JPG quality", "JPG 质量")} · {Math.round(quality * 100)}%</span>
            <input className="w-full accent-teal-600" type="range" min={0.3} max={1} step={0.05} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
          </label>
        ) : null}
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Rendering pages...", "正在渲染页面...") : label(locale, `Convert to ${extension}`, `转换为 ${extension}`)}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : `pdf-${format}`}-${format}.zip`} />
    </div>
  );
}

function PdfTextResultPanel({ result, locale }: { result: { text: string; pageCount: number; file: PdfOutputFile } | null; locale: Locale }) {
  const [copied, setCopied] = useState(false);
  if (!result) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
        {label(locale, "Extract text to preview, copy text, or download TXT.", "提取文本后即可预览、复制文本或下载 TXT。")}
      </p>
    );
  }

  const copyText = async () => {
    await navigator.clipboard.writeText(result.text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="rounded border border-emerald-200 bg-emerald-50 p-4">
      <p className="text-sm font-black text-emerald-900">
        {label(locale, `Extracted text from ${result.pageCount} pages.`, `已从 ${result.pageCount} 页提取文本。`)}
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => void copyText()} className="rounded bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800">
          {copied ? label(locale, "Copied", "已复制") : label(locale, "Copy text", "复制文本")}
        </button>
        <button type="button" onClick={() => downloadOutput(result.file)} className="rounded border border-emerald-300 bg-white px-4 py-2 text-sm font-bold text-emerald-800 hover:bg-emerald-100">
          {label(locale, "Download TXT", "下载 TXT")}
        </button>
      </div>
      <textarea
        readOnly
        value={result.text}
        className="mt-3 h-80 w-full rounded border border-emerald-200 bg-white p-3 font-mono text-xs leading-5 text-slate-800"
      />
    </div>
  );
}

function PdfToTextTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageBreaks, setPageBreaks] = useState(true);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ text: string; pageCount: number; file: PdfOutputFile } | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await extractTextFromPdf(await file.file.arrayBuffer(), {
        pageBreaks,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF text extraction failed.", "PDF 文本提取失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, pageBreaks]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={pageBreaks} onChange={(event) => setPageBreaks(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Insert page break markers between pages", "在页面之间插入分页标记")}</span>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Works best for PDFs with selectable text. Scanned image-only PDFs need OCR and may not produce text here.", "最适合本身含可选择文字的 PDF。扫描图片型 PDF 需要 OCR，此处可能无法提取文字。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Extracting text...", "正在提取文本...") : label(locale, "Extract Text", "提取文本")}
        </button>
      </div>
      <PdfTextResultPanel result={result} locale={locale} />
    </div>
  );
}

function PdfToWordTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageSeparator, setPageSeparator] = useState<PdfWordPageSeparator>("page-break");
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await convertPdfToWord(await file.file.arrayBuffer(), {
        pageSeparator,
        includePageNumbers,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF to Word conversion failed.", "PDF 转 Word 失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, includePageNumbers, locale, pageSeparator]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page separation", "页面分隔")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {wordPageSeparators.map((item) => (
              <button key={item} type="button" onClick={() => setPageSeparator(item)} className={pageSeparator === item ? activeCompactButtonClass : compactButtonClass}>
                {wordPageSeparatorLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={includePageNumbers} onChange={(event) => setIncludePageNumbers(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Add page headings to the Word document", "在 Word 文档中添加页码标题")}</span>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "This converts selectable PDF text to DOCX. Scanned pages need OCR, and complex formatting, images, and tables are not preserved.", "此工具将可选择的 PDF 文本转换为 DOCX。扫描页需要 OCR，复杂排版、图片和表格不会保留。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating Word document...", "正在创建 Word 文档...") : label(locale, "Convert to Word", "转换为 Word")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-word"}.zip`} />
    </div>
  );
}

function PdfToExcelTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [rowMode, setRowMode] = useState<PdfExcelRowMode>("line");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await convertPdfToExcel(await file.file.arrayBuffer(), {
        rowMode,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF to Excel conversion failed.", "PDF 转 Excel 失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, rowMode]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Workbook rows", "工作簿行")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {excelRowModes.map((item) => (
              <button key={item} type="button" onClick={() => setRowMode(item)} className={rowMode === item ? activeCompactButtonClass : compactButtonClass}>
                {excelRowModeLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "This creates a text-based XLSX from selectable PDF text. Scanned pages and complex table detection need OCR or manual cleanup.", "此工具会从 PDF 可选择文本生成文本型 XLSX。扫描页和复杂表格识别需要 OCR 或人工整理。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating Excel workbook...", "正在创建 Excel 工作簿...") : label(locale, "Convert to Excel", "转换为 Excel")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-excel"}.zip`} />
    </div>
  );
}

function PdfToPowerPointTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [slideTitle, setSlideTitle] = useState(label(locale, "PDF Page", "PDF 页面"));
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await convertPdfToPowerPoint(await file.file.arrayBuffer(), {
        slideTitle,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF to PowerPoint conversion failed.", "PDF 转 PPT 失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, slideTitle]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Slide title prefix", "幻灯片标题前缀")}</span>
          <input className={inputClass} value={slideTitle} onChange={(event) => setSlideTitle(event.target.value)} placeholder={label(locale, "PDF Page", "PDF 页面")} />
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "This creates a text-based PPTX with one slide per PDF page. It does not preserve original visual layout or images.", "此工具会按 PDF 页面生成文本型 PPTX，不保留原始视觉排版或图片。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PowerPoint deck...", "正在创建 PowerPoint...") : label(locale, "Convert to PowerPoint", "转换为 PowerPoint")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-ppt"}.zip`} />
    </div>
  );
}

function EditPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [text, setText] = useState(label(locale, "Approved", "已确认"));
  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [xPercent, setXPercent] = useState(12);
  const [yPercent, setYPercent] = useState(12);
  const [fontSize, setFontSize] = useState(18);
  const [color, setColor] = useState("#111827");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await addTextAnnotationToPdf(await file.file.arrayBuffer(), {
        text,
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        xPercent,
        yPercent,
        fontSize,
        color,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF editing failed.", "PDF 编辑失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, locale, pageNumber, pageScope, text, xPercent, yPercent]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Annotation text", "标注文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => setText(event.target.value)} placeholder={label(locale, "Enter text to add", "输入要添加的文字")} />
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setPageScope("page")} className={pageScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "One page", "指定页面")}
            </button>
            <button type="button" onClick={() => setPageScope("all")} className={pageScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "全部页面")}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Page", "页码")}</span>
            <input className={inputClass} type="number" min={1} disabled={pageScope === "all"} value={pageNumber} onChange={(event) => setPageNumber(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "X position", "X 位置")} · {xPercent}%</span>
            <input className="w-full accent-teal-600" type="range" min={0} max={100} step={1} value={xPercent} onChange={(event) => setXPercent(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Y from bottom", "距底部 Y")} · {yPercent}%</span>
            <input className="w-full accent-teal-600" type="range" min={0} max={100} step={1} value={yPercent} onChange={(event) => setYPercent(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Font size", "字号")}</span>
            <input className={inputClass} type="number" min={6} max={96} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 18)} />
          </label>
        </div>
        <label className="block max-w-40">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Text color", "文字颜色")}</span>
          <input className="h-10 w-full rounded border border-slate-300 bg-white p-1" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Position uses PDF coordinates: X is left to right, Y is bottom to top.", "位置使用 PDF 坐标：X 从左到右，Y 从下到上。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating edited PDF...", "正在生成编辑后的 PDF...") : label(locale, "Create Edited PDF", "生成编辑后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "edited"}.zip`} />
    </div>
  );
}

function SignPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [signatureText, setSignatureText] = useState(label(locale, "Your Name", "你的姓名"));
  const [signatureImage, setSignatureImage] = useState<ImageInputFile | null>(null);
  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [position, setPosition] = useState<PdfSignaturePosition>("bottom-right");
  const [fontSize, setFontSize] = useState(32);
  const [color, setColor] = useState("#111827");
  const [opacity, setOpacity] = useState(0.9);
  const [imageWidthPercent, setImageWidthPercent] = useState(24);
  const [includeDate, setIncludeDate] = useState(true);
  const [dateText, setDateText] = useState(new Date().toISOString().slice(0, 10));
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const chooseSignatureImage = useCallback(async (newFiles: File[]) => {
    const selected = newFiles.find((item) => /image\/(png|jpeg)/.test(item.type) || /\.(png|jpe?g)$/i.test(item.name));
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a JPG or PNG signature image.", "请选择 JPG 或 PNG 签名图片。"));
      return;
    }
    setError("");
    setResult(null);
    try {
      setSignatureImage(await readImage(selected));
      setMode("image");
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Signature image loading failed.", "签名图片读取失败。")));
    }
  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const imageMime = signatureImage
        ? signatureImage.file.type || (signatureImage.file.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg")
        : "";
      setResult(await addSignatureToPdf(await file.file.arrayBuffer(), {
        text: mode === "text" ? signatureText : undefined,
        image: mode === "image" && signatureImage ? { bytes: await signatureImage.file.arrayBuffer(), mime: imageMime } : undefined,
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        position,
        fontSize,
        color,
        opacity,
        imageWidthPercent,
        includeDate: mode === "text" ? includeDate : false,
        dateText,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF signing failed.", "PDF 签名失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, dateText, file, fontSize, imageWidthPercent, includeDate, locale, mode, opacity, pageNumber, pageScope, position, signatureImage, signatureText]);

  const canRun = Boolean(file) && (mode === "text" ? signatureText.trim() : signatureImage) && !isProcessing;

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Signature type", "签名类型")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setMode("text")} className={mode === "text" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Typed signature", "文字签名")}
            </button>
            <button type="button" onClick={() => setMode("image")} className={mode === "image" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Image signature", "图片签名")}
            </button>
          </div>
        </div>
        {mode === "text" ? (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Signature text", "签名文字")}</span>
              <input className={inputClass} value={signatureText} onChange={(event) => setSignatureText(event.target.value)} placeholder={label(locale, "Type your signature", "输入签名文字")} />
            </label>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
              <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={includeDate} onChange={(event) => setIncludeDate(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
                <span>{label(locale, "Add date below signature", "在签名下方添加日期")}</span>
              </label>
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Date text", "日期文字")}</span>
                <input className={inputClass} value={dateText} disabled={!includeDate} onChange={(event) => setDateText(event.target.value)} />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <FilePicker accept=".png,.jpg,.jpeg,image/png,image/jpeg" multiple={false} labelText={label(locale, "Upload signature image", "上传签名图片")} onFiles={(files) => void chooseSignatureImage(files)} />
            {signatureImage ? (
              <div className="flex items-center justify-between gap-3 rounded border border-slate-200 bg-white p-2">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={signatureImage.dataUrl} alt="" className="h-12 w-24 shrink-0 rounded border border-slate-200 bg-white object-contain" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-950">{signatureImage.file.name}</p>
                    <p className="text-xs text-slate-500">{signatureImage.width} x {signatureImage.height} · {formatFileSize(signatureImage.file.size, locale)}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setSignatureImage(null)} className={secondaryButtonClass}>{label(locale, "Remove", "移除")}</button>
              </div>
            ) : null}
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Image width", "图片宽度")} · {imageWidthPercent}%</span>
              <input className="w-full accent-teal-600" type="range" min={8} max={70} step={1} value={imageWidthPercent} onChange={(event) => setImageWidthPercent(Number(event.target.value))} />
            </label>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setPageScope("page")} className={pageScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "One page", "指定页面")}
            </button>
            <button type="button" onClick={() => setPageScope("all")} className={pageScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "全部页面")}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Page", "页码")}</span>
            <input className={inputClass} type="number" min={1} disabled={pageScope === "all"} value={pageNumber} onChange={(event) => setPageNumber(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Font size", "字号")}</span>
            <input className={inputClass} type="number" min={8} max={96} disabled={mode === "image"} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 32)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Opacity", "透明度")} · {opacity.toFixed(2)}</span>
            <input className="w-full accent-teal-600" type="range" min={0.05} max={1} step={0.05} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1 disabled:opacity-50" type="color" disabled={mode === "image"} value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {signaturePositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {signaturePositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Signing PDF...", "正在签名 PDF...") : label(locale, "Create Signed PDF", "生成签名 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "signed"}.zip`} />
    </div>
  );
}

function ProtectPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [algorithm, setAlgorithm] = useState<PdfProtectionAlgorithm>("AES-256");
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    if (password !== confirmPassword) {
      setError(label(locale, "Passwords do not match.", "两次输入的密码不一致。"));
      return;
    }
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await protectPdfFile(await file.file.arrayBuffer(), {
        password,
        algorithm,
        allowPrinting,
        allowCopying,
        allowModifying,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF protection failed.", "PDF 加密失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [algorithm, allowCopying, allowModifying, allowPrinting, confirmPassword, file, locale, password]);

  const canRun = Boolean(file) && password.length >= 4 && confirmPassword.length >= 4 && !isProcessing;

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Password", "密码")}</span>
            <input className={inputClass} type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={label(locale, "At least 4 characters", "至少 4 个字符")} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Confirm password", "确认密码")}</span>
            <input className={inputClass} type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder={label(locale, "Repeat password", "再次输入密码")} />
          </label>
        </div>
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Show password fields", "显示密码")}</span>
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Encryption", "加密算法")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {protectionAlgorithms.map((item) => (
              <button key={item} type="button" onClick={() => setAlgorithm(item)} className={algorithm === item ? activeCompactButtonClass : compactButtonClass}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowPrinting} onChange={(event) => setAllowPrinting(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow printing", "允许打印")}</span>
          </label>
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowCopying} onChange={(event) => setAllowCopying(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow copying", "允许复制")}</span>
          </label>
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowModifying} onChange={(event) => setAllowModifying(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow editing", "允许编辑")}</span>
          </label>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Use a strong password. Permission flags depend on PDF reader support and should not replace legal or access-control safeguards.", "请使用强密码。权限标记依赖 PDF 阅读器支持，不能替代法律或访问控制保护。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Protecting PDF...", "正在加密 PDF...") : label(locale, "Protect PDF", "加密 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "protected"}.zip`} />
    </div>
  );
}

function UnlockPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "ready" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await unlockPdfFile(await file.file.arrayBuffer(), {
        password,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF unlock failed. Check the password and encryption type.", "PDF 解锁失败，请检查密码和加密类型。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, password]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one protected PDF", "选择一个加密 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "PDF password", "PDF 密码")}</span>
          <input className={inputClass} type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={label(locale, "Enter password", "输入密码")} />
        </label>
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Show password", "显示密码")}</span>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Only unlock PDFs you own or are authorized to access. Some uncommon encryption types may not be supported.", "仅解锁你拥有或有权访问的 PDF。部分非常规加密类型可能不受支持。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !password.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Unlocking PDF...", "正在解锁 PDF...") : label(locale, "Unlock PDF", "解锁 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "unlocked"}.zip`} />
    </div>
  );
}

function HeicToPdfTool({ locale }: { locale: Locale }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>("a4");
  const [orientation, setOrientation] = useState<ImagePdfOrientation>("auto");
  const [margin, setMargin] = useState<ImagePdfMargin>("small");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFiles = useCallback((newFiles: File[]) => {
    const supported = newFiles.filter((file) => /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name));
    setResult(null);
    setProgress("");
    if (!supported.length) {
      setError(label(locale, "Choose at least one HEIC or HEIF image.", "请至少选择一张 HEIC 或 HEIF 图片。"));
      return;
    }
    setError("");
    setFiles((current) => [...current, ...supported]);
  }, [locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      // HEIC 解码依赖浏览器能力，先转换为 PNG 再复用现有图片转 PDF 流程。
      setResult(await convertHeicFilesToPdf(files, {
        pageSize,
        orientation,
        margin,
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "HEIC to PDF conversion failed.", "HEIC 转 PDF 失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [files, locale, margin, orientation, pageSize]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept={heicAccept} multiple labelText={label(locale, "Choose HEIC or HEIF images", "选择 HEIC 或 HEIF 图片")} onFiles={chooseFiles} />
        {files.length ? (
          <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {files.map((file, index) => (
              <div key={`${file.name}-${file.lastModified}-${index}`} className="grid grid-cols-1 gap-3 px-3 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <p className="truncate font-black text-slate-950">{file.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatFileSize(file.size, locale)}</p>
                </div>
                <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} className={secondaryButtonClass}>
                  {label(locale, "Remove", "移除")}
                </button>
              </div>
            ))}
          </div>
        ) : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</span>
            <select className={inputClass} value={pageSize} onChange={(event) => setPageSize(event.target.value as ImagePdfPageSize)}>
              <option value="a4">A4</option>
              <option value="letter">Letter</option>
              <option value="original">{label(locale, "Original image", "原图尺寸")}</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Orientation", "方向")}</span>
            <select className={inputClass} value={orientation} onChange={(event) => setOrientation(event.target.value as ImagePdfOrientation)}>
              <option value="auto">{label(locale, "Auto", "自动")}</option>
              <option value="portrait">{label(locale, "Portrait", "竖向")}</option>
              <option value="landscape">{label(locale, "Landscape", "横向")}</option>
            </select>
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Margin", "边距")}</span>
            <select className={inputClass} value={margin} onChange={(event) => setMargin(event.target.value as ImagePdfMargin)}>
              <option value="none">{label(locale, "None", "无")}</option>
              <option value="small">{label(locale, "Small", "小")}</option>
              <option value="medium">{label(locale, "Medium", "中")}</option>
              <option value="large">{label(locale, "Large", "大")}</option>
            </select>
          </label>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Large iPhone photos can take a while to decode. If one browser cannot read a file, try exporting it as JPG first.", "较大的 iPhone 照片解码可能需要一些时间。如果浏览器无法读取某个文件，可先导出为 JPG。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!files.length || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Converting HEIC to PDF...", "正在转换 HEIC 为 PDF...") : label(locale, "Convert HEIC to PDF", "HEIC 转 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName="heic-to-pdf.zip" />
    </div>
  );
}

function OcrPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [language, setLanguage] = useState<PdfOcrLanguage>("eng");
  const [progress, setProgress] = useState<PdfOcrProgress | null>(null);
  const [result, setResult] = useState<{ text: string; pageCount: number; file: PdfOutputFile } | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a PDF file.", "请选择 PDF 文件。"));
      return;
    }
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress(null);
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      // OCR 会逐页渲染扫描 PDF，再把 Canvas 交给 Tesseract.js 识别。
      setResult(await ocrPdfToText(await file.file.arrayBuffer(), {
        language,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "OCR failed for this PDF.", "此 PDF 的 OCR 识别失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, language, locale]);

  const progressText = progress
    ? `${localizeToolText(locale, progress.status)} · ${progress.page}/${progress.totalPages}${progress.percent || progress.percent === 0 ? ` · ${progress.percent}%` : ""}`
    : "";

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose a scanned PDF", "选择扫描版 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setProgress(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "OCR language", "OCR 语言")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ocrLanguages.map((item) => (
              <button key={item} type="button" onClick={() => setLanguage(item)} className={language === item ? activeCompactButtonClass : compactButtonClass}>
                {ocrLanguageLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "OCR is for scanned image-only PDFs. Selectable PDFs are faster with the PDF to Text tool.", "OCR 适用于扫描图片型 PDF。可选择文字的 PDF 使用 PDF 转文本会更快。")}
        </p>
        {progressText && isProcessing ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progressText}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Running OCR...", "正在运行 OCR...") : label(locale, "Run OCR", "运行 OCR")}
        </button>
      </div>
      <PdfTextResultPanel result={result} locale={locale} />
    </div>
  );
}

function OfficeToPdfTool({ locale, source }: { locale: Locale; source: "word" | "excel" }) {
  const isWord = source === "word";
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageSize, setPageSize] = useState<TextPdfPageSize>("a4");
  const [margin, setMargin] = useState<TextPdfMargin>("medium");
  const [includeEmptyRows, setIncludeEmptyRows] = useState(false);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = newFiles.find((item) => {
      const name = item.name.toLowerCase();
      return isWord ? /\.(docx?|doc)$/i.test(name) : /\.(xlsx?|xls)$/i.test(name);
    });
    if (!selected) {
      if (newFiles.length > 0) {
        setError(isWord
          ? label(locale, "Choose a Word .doc/.docx file.", "请选择 Word .doc/.docx 文件。")
          : label(locale, "Choose an Excel .xls/.xlsx file.", "请选择 Excel .xls/.xlsx 文件。"));
      }
      return;
    }
    setFile({
      id: `${selected.name}-${selected.lastModified}-${Math.random().toString(36).slice(2)}`,
      file: selected,
      status: "ready",
    });
    setResult(null);
    setError("");
  }, [isWord, locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const bytes = await file.file.arrayBuffer();
      setResult(isWord
        ? await wordDocumentToPdf({ bytes, name: file.file.name, pageSize, margin })
        : await excelWorkbookToPdf({ bytes, name: file.file.name, pageSize, margin, includeEmptyRows }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, isWord ? "Word to PDF conversion failed." : "Excel to PDF conversion failed.", isWord ? "Word 转 PDF 失败。" : "Excel 转 PDF 失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, includeEmptyRows, isWord, locale, margin, pageSize]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? (
          <FilePicker
            accept={isWord ? ".doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" : ".xls,.xlsx,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}
            multiple={false}
            labelText={isWord ? label(locale, "Choose a Word document", "选择 Word 文档") : label(locale, "Choose an Excel workbook", "选择 Excel 工作簿")}
            onFiles={chooseFile}
          />
        ) : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {textPdfPageSizes.map((item) => (
                <button key={item} type="button" onClick={() => setPageSize(item)} className={pageSize === item ? activeCompactButtonClass : compactButtonClass}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Margins", "边距")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {textPdfMargins.map((item) => (
                <button key={item} type="button" onClick={() => setMargin(item)} className={margin === item ? activeCompactButtonClass : compactButtonClass}>
                  {textPdfMarginLabel(locale, item)}
                </button>
              ))}
            </div>
          </div>
        </div>
        {!isWord ? (
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={includeEmptyRows} onChange={(event) => setIncludeEmptyRows(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Keep empty rows from the first worksheet", "保留首个工作表中的空行")}</span>
          </label>
        ) : null}
        <p className="text-xs leading-5 text-slate-500">
          {isWord
            ? label(locale, "This local converter extracts readable Word text and creates a clean PDF. Complex layout, images, and comments are not preserved.", "此本地转换器会提取 Word 可读文本并生成清晰 PDF。复杂排版、图片和批注不会保留。")
            : label(locale, "This local converter exports the first worksheet as a readable text table PDF. Charts, formulas, and cell styling are not preserved.", "此本地转换器会将首个工作表导出为可读文本表格 PDF。图表、公式和单元格样式不会保留。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing
            ? label(locale, "Creating PDF...", "正在创建 PDF...")
            : isWord ? label(locale, "Convert Word to PDF", "Word 转 PDF") : label(locale, "Convert Excel to PDF", "Excel 转 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? file.file.name.replace(/\.[^.]+$/i, "") : source}.zip`} />
    </div>
  );
}

function TextDocumentPdfTool({ locale, source }: { locale: Locale; source: TextPdfSource }) {
  const [content, setContent] = useState(source === "html" ? "<h1>Hello ToolConv</h1>\n<p>Paste HTML or upload an .html file.</p>" : "# Hello ToolConv\n\n- Paste Markdown\n- Or upload an .md file\n\n```txt\nGenerated locally in your browser.\n```");
  const [fileName, setFileName] = useState(source === "html" ? "document.html" : "document.md");
  const [pageSize, setPageSize] = useState<TextPdfPageSize>("a4");
  const [margin, setMargin] = useState<TextPdfMargin>("medium");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const isHtml = source === "html";

  const chooseFile = useCallback(async (files: File[]) => {
    const selected = files[0];
    if (!selected) {
      setError(isHtml
        ? label(locale, "Choose an HTML file.", "请选择 HTML 文件。")
        : label(locale, "Choose a Markdown file.", "请选择 Markdown 文件。"));
      return;
    }
    setError("");
    setResult(null);
    try {
      setFileName(selected.name);
      setContent(await selected.text());
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "File loading failed.", "文件读取失败。")));
    }
  }, [isHtml, locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await textDocumentToPdf({ source, content, pageSize, margin, baseName: fileName }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF creation failed.", "PDF 创建失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [content, fileName, locale, margin, pageSize, source]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker
          accept={isHtml ? ".html,.htm,text/html" : ".md,.markdown,text/markdown,text/plain"}
          multiple={false}
          labelText={isHtml ? label(locale, "Choose HTML file", "选择 HTML 文件") : label(locale, "Choose Markdown file", "选择 Markdown 文件")}
          onFiles={(files) => void chooseFile(files)}
        />
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{isHtml ? label(locale, "HTML content", "HTML 内容") : label(locale, "Markdown content", "Markdown 内容")}</span>
          <textarea
            className={`${inputClass} min-h-80 resize-y font-mono leading-6`}
            value={content}
            onChange={(event) => { setContent(event.target.value); setResult(null); }}
          />
        </label>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {textPdfPageSizes.map((item) => (
                <button key={item} type="button" onClick={() => setPageSize(item)} className={pageSize === item ? activeCompactButtonClass : compactButtonClass}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Margins", "边距")}</p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {textPdfMargins.map((item) => (
                <button key={item} type="button" onClick={() => setMargin(item)} className={margin === item ? activeCompactButtonClass : compactButtonClass}>
                  {textPdfMarginLabel(locale, item)}
                </button>
              ))}
            </div>
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {isHtml
            ? label(locale, "Scripts and styles are removed before conversion. The output is a clean text-based PDF.", "转换前会移除脚本和样式，输出为清晰的文本型 PDF。")
            : label(locale, "Basic Markdown structure is preserved: headings, lists, quotes, links, and code blocks.", "会保留基础 Markdown 结构：标题、列表、引用、链接和代码块。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!content.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PDF...", "正在创建 PDF...") : label(locale, "Create PDF", "创建 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${fileName.replace(/\.(html?|md|markdown)$/i, "") || "document"}.zip`} />
    </div>
  );
}

export default function PdfToolWorkspace({ toolSlug, locale }: { toolSlug: PdfToolSlug; locale: Locale }) {
  let content: React.ReactNode;
  if (toolSlug === "split-pdf") content = <SplitPdfTool locale={locale} />;
  else if (toolSlug === "jpg-to-pdf") content = <JpgToPdfTool locale={locale} />;
  else if (toolSlug === "rotate-pdf") content = <RotatePdfTool locale={locale} />;
  else if (toolSlug === "watermark-pdf") content = <WatermarkPdfTool locale={locale} />;
  else if (toolSlug === "page-numbers") content = <PageNumbersPdfTool locale={locale} />;
  else if (toolSlug === "organize-pdf") content = <OrganizePdfTool locale={locale} />;
  else if (toolSlug === "crop-pdf") content = <CropPdfTool locale={locale} />;
  else if (toolSlug === "compress-pdf") content = <CompressPdfTool locale={locale} />;
  else if (toolSlug === "pdf-to-jpg") content = <PdfToImageTool locale={locale} fixedFormat="jpg" />;
  else if (toolSlug === "pdf-to-png") content = <PdfToImageTool locale={locale} fixedFormat="png" />;
  else if (toolSlug === "pdf-to-image") content = <PdfToImageTool locale={locale} />;
  else if (toolSlug === "pdf-to-text") content = <PdfToTextTool locale={locale} />;
  else if (toolSlug === "pdf-to-excel") content = <PdfToExcelTool locale={locale} />;
  else if (toolSlug === "pdf-to-ppt") content = <PdfToPowerPointTool locale={locale} />;
  else if (toolSlug === "pdf-to-word") content = <PdfToWordTool locale={locale} />;
  else if (toolSlug === "html-to-pdf") content = <TextDocumentPdfTool locale={locale} source="html" />;
  else if (toolSlug === "markdown-to-pdf") content = <TextDocumentPdfTool locale={locale} source="markdown" />;
  else if (toolSlug === "word-to-pdf") content = <OfficeToPdfTool locale={locale} source="word" />;
  else if (toolSlug === "excel-to-pdf") content = <OfficeToPdfTool locale={locale} source="excel" />;
  else if (toolSlug === "edit-pdf") content = <EditPdfTool locale={locale} />;
  else if (toolSlug === "sign-pdf") content = <SignPdfTool locale={locale} />;
  else if (toolSlug === "protect-pdf") content = <ProtectPdfTool locale={locale} />;
  else if (toolSlug === "unlock-pdf") content = <UnlockPdfTool locale={locale} />;
  else if (toolSlug === "heic-to-pdf") content = <HeicToPdfTool locale={locale} />;
  else if (toolSlug === "ocr-pdf") content = <OcrPdfTool locale={locale} />;
  else content = <MergePdfTool locale={locale} />;

  return <PdfWorkspaceFrame toolSlug={toolSlug} locale={locale}>{content}</PdfWorkspaceFrame>;
}

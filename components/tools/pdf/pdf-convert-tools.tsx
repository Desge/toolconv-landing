"use client";

// PDF 转换类工具：PDF 转图片、文本、Word、Excel 与 PowerPoint。
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import {
  convertPdfToExcel,
  convertPdfToPowerPoint,
  convertPdfToWord,
  extractTextFromPdf,
  renderPdfPagesToImages,
  type PdfImageFormat,
} from "@/lib/pdf-rendering";
import {
  getPdfPageCount,
  type PdfExcelRowMode,
  type PdfOutputFile,
  type PdfProcessResult,
  type PdfWordPageSeparator,
} from "@/lib/pdf-processing";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  downloadOutput,
  excelRowModeLabel,
  excelRowModes,
  findPdf,
  inputClass,
  label,
  pdfAccept,
  primaryButtonClass,
  renderScaleLabel,
  renderScales,
  safePdfName,
  wordPageSeparatorLabel,
  wordPageSeparators,
} from "./pdf-shared";
import type { PdfInputFile } from "./pdf-shared";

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

export { PdfToImageTool, PdfTextResultPanel, PdfToTextTool, PdfToWordTool, PdfToExcelTool, PdfToPowerPointTool };

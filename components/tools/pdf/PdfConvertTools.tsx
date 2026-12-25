"use client";

import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  convertPdfToExcel,
  convertPdfToPowerPoint,
  convertPdfToWord,
  excelWorkbookToPdf,
  extractTextFromPdf,
  getPdfPageCount,
  textDocumentToPdf,
  wordDocumentToPdf,
} from "@/lib/pdf-lazy";
import type {
  PdfExcelRowMode,
  PdfOutputFile,
  PdfProcessResult,
  PdfWordPageSeparator,
  TextPdfMargin,
  TextPdfPageSize,
  TextPdfSource,
} from "@/lib/pdf-processing";
import { PdfTextResultPanel } from "./PdfImageOcrTools";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  excelRowModeLabel,
  findPdf,
  inputClass,
  label,
  pdfAccept,
  primaryButtonClass,
  safePdfName,
  textPdfMarginLabel,
  wordPageSeparatorLabel,
  type PdfInputFile,
} from "./shared";

export { HeicToPdfTool, OcrPdfTool, PdfToImageTool } from "./PdfImageOcrTools";

const wordPageSeparators: PdfWordPageSeparator[] = ["page-break", "continuous"];
const excelRowModes: PdfExcelRowMode[] = ["page", "line"];
const textPdfPageSizes: TextPdfPageSize[] = ["a4", "letter"];
const textPdfMargins: TextPdfMargin[] = ["narrow", "medium", "wide"];

export function PdfToTextTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageBreaks, setPageBreaks] = useState(true);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<{ text: string; pageCount: number; file: PdfOutputFile } | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF text extraction failed.", "PDF 文本提取失败。"));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, pageBreaks]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Extracting text...", "正在提取文本...") : label(locale, "Extract Text", "提取文本")}
        </button>
      </div>
      <PdfTextResultPanel result={result} locale={locale} />
    </div>
  );
}

export function PdfToWordTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageSeparator, setPageSeparator] = useState<PdfWordPageSeparator>("page-break");
  const [includePageNumbers, setIncludePageNumbers] = useState(true);
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF to Word conversion failed.", "PDF 转 Word 失败。"));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, includePageNumbers, locale, pageSeparator]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page separation", "页面分隔")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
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
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating Word document...", "正在创建 Word 文档...") : label(locale, "Convert to Word", "转换为 Word")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-word"}.zip`} />
    </div>
  );
}

export function PdfToExcelTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [rowMode, setRowMode] = useState<PdfExcelRowMode>("line");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF to Excel conversion failed.", "PDF 转 Excel 失败。"));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, rowMode]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Workbook rows", "工作簿行")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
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
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating Excel workbook...", "正在创建 Excel 工作簿...") : label(locale, "Convert to Excel", "转换为 Excel")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-excel"}.zip`} />
    </div>
  );
}

export function PdfToPowerPointTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [slideTitle, setSlideTitle] = useState(label(locale, "PDF Page", "PDF 页面"));
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF to PowerPoint conversion failed.", "PDF 转 PPT 失败。"));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, locale, slideTitle]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PowerPoint deck...", "正在创建 PowerPoint...") : label(locale, "Convert to PowerPoint", "转换为 PowerPoint")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "pdf-to-ppt"}.zip`} />
    </div>
  );
}

export function OfficeToPdfTool({ locale, source }: { locale: Locale; source: "word" | "excel" }) {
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
    if (!selected) return;
    setFile({
      id: `${selected.name}-${selected.lastModified}-${Math.random().toString(36).slice(2)}`,
      file: selected,
      status: "ready",
    });
    setResult(null);
    setError("");
  }, [isWord]);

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
      setError(reason instanceof Error ? reason.message : label(locale, isWord ? "Word to PDF conversion failed." : "Excel to PDF conversion failed.", isWord ? "Word 转 PDF 失败。" : "Excel 转 PDF 失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, includeEmptyRows, isWord, locale, margin, pageSize]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {textPdfPageSizes.map((item) => (
                <button key={item} type="button" onClick={() => setPageSize(item)} className={pageSize === item ? activeCompactButtonClass : compactButtonClass}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Margins", "边距")}</p>
            <div className="grid gap-2 sm:grid-cols-3">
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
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

export function TextDocumentPdfTool({ locale, source }: { locale: Locale; source: TextPdfSource }) {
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
    if (!selected) return;
    setError("");
    setResult(null);
    try {
      setFileName(selected.name);
      setContent(await selected.text());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "File loading failed.", "文件读取失败。"));
    }
  }, [locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await textDocumentToPdf({ source, content, pageSize, margin, baseName: fileName }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF creation failed.", "PDF 创建失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [content, fileName, locale, margin, pageSize, source]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page size", "页面尺寸")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {textPdfPageSizes.map((item) => (
                <button key={item} type="button" onClick={() => setPageSize(item)} className={pageSize === item ? activeCompactButtonClass : compactButtonClass}>
                  {item.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Margins", "边距")}</p>
            <div className="grid gap-2 sm:grid-cols-3">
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!content.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PDF...", "正在创建 PDF...") : label(locale, "Create PDF", "创建 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${fileName.replace(/\.(html?|md|markdown)$/i, "") || "document"}.zip`} />
    </div>
  );
}

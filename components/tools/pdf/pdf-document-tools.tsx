"use client";

// PDF 文档生成类工具：Word/Excel 转 PDF、HTML/Markdown 转 PDF。
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError } from "@/lib/tool-feedback";
import {
  excelWorkbookToPdf,
  textDocumentToPdf,
  wordDocumentToPdf,
  type PdfProcessResult,
  type TextPdfMargin,
  type TextPdfPageSize,
  type TextPdfSource,
} from "@/lib/pdf-processing";
import type { PdfInputFile } from "./pdf-shared";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  inputClass,
  label,
  primaryButtonClass,
  textPdfMarginLabel,
  textPdfMargins,
  textPdfPageSizes,
} from "./pdf-shared";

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

export { OfficeToPdfTool, TextDocumentPdfTool };

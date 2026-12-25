"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { HandoffButtons } from "@/components/tools/HandoffButtons";
import { getPreference, setPreference } from "@/lib/tool-preferences";
import {
  convertHeicFilesToPdf,
  getPdfPageCount,
  ocrImageToText,
  ocrPdfToText,
  renderPdfPagesToImages,
} from "@/lib/pdf-lazy";
import type { HeicOutputEncoding, PdfImageFormat, PdfOcrProgress } from "@/lib/pdf-rendering";
import {
  moveArrayItem,
  parseOptionalPageFilter,
  reorderArray,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfOcrLanguage,
  type PdfOutputFile,
  type PdfProcessResult,
} from "@/lib/pdf-processing";
import { useSortableDrag } from "./SortableGrid";
import {
  FilePicker,
  PdfFileList,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  downloadOutput,
  downloadZip,
  findPdf,
  formatFileSize,
  heicAccept,
  inputClass,
  label,
  ocrLanguageLabel,
  pdfAccept,
  primaryButtonClass,
  renderScaleLabel,
  safePdfName,
  secondaryButtonClass,
  type PdfInputFile,
} from "./shared";

const renderScales = [1, 1.5, 2, 3];
const ocrLanguages: PdfOcrLanguage[] = ["eng", "chi_sim+eng", "jpn+eng"];

export function PdfTextResultPanel({ result, locale }: { result: { text: string; pageCount: number; file: PdfOutputFile } | null; locale: Locale }) {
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
        {label(locale, `Extracted text from ${result.pageCount} page${result.pageCount === 1 ? "" : "s"}.`, `已从 ${result.pageCount} 页提取文本。`)}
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

export function PdfToImageTool({ locale, fixedFormat }: { locale: Locale; fixedFormat?: PdfImageFormat }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [format, setFormat] = useState<PdfImageFormat>(fixedFormat || "jpg");
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.9);
  const [pageFilter, setPageFilter] = useState("");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [selectedNames, setSelectedNames] = useState<Set<string>>(new Set());
  const [isZipping, setIsZipping] = useState(false);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const allowFormatChoice = !fixedFormat;
  const extension = format === "jpg" ? "JPG" : "PNG";

  useEffect(() => {
    const savedScale = getPreference("pdfToJpgScale");
    if (savedScale) setScale(savedScale);
  }, []);

  // 为转换结果创建并正确回收 ObjectURL，避免内存泄漏。
  const previewUrls = useMemo(() => {
    if (!result?.files.length) return [] as Array<{ file: PdfOutputFile; url: string }>;
    return result.files.map((item) => ({
      file: item,
      url: URL.createObjectURL(new Blob([item.data as unknown as BlobPart], { type: item.mime })),
    }));
  }, [result]);

  useEffect(() => {
    return () => {
      previewUrls.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [previewUrls]);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setPageFilter("");
    setResult(null);
    setSelectedNames(new Set());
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
    setSelectedNames(new Set());
    try {
      const buffer = await file.file.arrayBuffer();
      const total = file.pageCount || await getPdfPageCount(buffer.slice(0));
      const pageNumbers = parseOptionalPageFilter(pageFilter, total);
      const res = await renderPdfPagesToImages(buffer, {
        format,
        scale,
        quality,
        pageNumbers,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      });
      setResult(res);
      setSelectedNames(new Set(res.files.map((item) => item.name)));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, `PDF to ${extension} failed.`, `PDF 转 ${extension} 失败。`));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [extension, file, format, locale, pageFilter, quality, scale]);

  const toggleItem = (name: string) => {
    setSelectedNames((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return next;
    });
  };

  const exportSelected = async () => {
    if (!result) return;
    const chosen = result.files.filter((item) => selectedNames.has(item.name));
    if (!chosen.length) return;
    if (chosen.length === 1) {
      downloadOutput(chosen[0]);
      return;
    }
    setIsZipping(true);
    try {
      await downloadZip(chosen, `${file ? safePdfName(file.file) : `pdf-${format}`}-${format}.zip`);
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setSelectedNames(new Set()); }} /> : null}
        {allowFormatChoice ? (
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Output format", "输出格式")}</p>
            <div className="grid gap-2 sm:grid-cols-2">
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
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {renderScales.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => {
                  setScale(item);
                  setPreference("pdfToJpgScale", item);
                }}
                className={scale === item ? activeCompactButtonClass : compactButtonClass}
              >
                {renderScaleLabel(item)}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Page range filter (optional)", "页码范围过滤（可选）")}</span>
          <input
            className={inputClass}
            value={pageFilter}
            onChange={(event) => setPageFilter(event.target.value)}
            placeholder={label(locale, "All pages (or e.g. 1-3, 5)", "留空转换全部页，如 1-3, 5")}
          />
        </label>
        {format === "jpg" ? (
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "JPG quality", "JPG 质量")} · {Math.round(quality * 100)}%</span>
            <input className="w-full accent-teal-600" type="range" min={0.3} max={1} step={0.05} value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
          </label>
        ) : null}
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Rendering pages...", "正在渲染页面...") : label(locale, `Convert to ${extension}`, `转换为 ${extension}`)}
        </button>
      </div>

      {/* 结果缩略图网格 + 勾选导出 */}
      {result ? (
        <div className="space-y-3 rounded border border-emerald-200 bg-emerald-50 p-4">
          <p className="text-sm font-black text-emerald-900">{result.message}</p>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex gap-2">
              <button type="button" onClick={() => setSelectedNames(new Set(result.files.map((f) => f.name)))} className="font-bold text-emerald-800 hover:underline">
                {label(locale, "Select all", "全选")}
              </button>
              <button type="button" onClick={() => setSelectedNames(new Set())} className="font-bold text-slate-600 hover:underline">
                {label(locale, "Clear", "清空")}
              </button>
            </div>
            <span className="font-semibold text-emerald-900">
              {selectedNames.size}/{result.files.length} {label(locale, "selected", "已选")}
            </span>
          </div>
          <button
            type="button"
            disabled={!selectedNames.size || isZipping}
            onClick={() => void exportSelected()}
            className="w-full rounded bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
          >
            {isZipping
              ? label(locale, "Preparing ZIP...", "正在打包...")
              : selectedNames.size === 1
                ? label(locale, "Download selected image", "下载选中图片")
                : label(locale, `Download ${selectedNames.size} selected (ZIP)`, `导出选中 ${selectedNames.size} 张 (ZIP)`)}
          </button>
          <div className="grid max-h-[420px] grid-cols-2 gap-2 overflow-auto pr-1">
            {previewUrls.map(({ file: outFile, url }) => {
              const checked = selectedNames.has(outFile.name);
              return (
                <div
                  key={outFile.name}
                  className={`flex flex-col gap-1 rounded border bg-white p-1.5 ${checked ? "border-emerald-500 ring-1 ring-emerald-400" : "border-slate-200"}`}
                >
                  <label className="relative block aspect-[3/4] cursor-pointer overflow-hidden rounded bg-slate-100">
                    <img src={url} alt={outFile.name} className="h-full w-full object-contain" />
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(outFile.name)}
                      className="absolute left-1.5 top-1.5 h-4 w-4 accent-emerald-600"
                    />
                  </label>
                  <div className="flex items-center justify-between gap-1 px-0.5 text-[10px]">
                    <span className="truncate font-semibold text-slate-700">{outFile.name}</span>
                    <button type="button" onClick={() => downloadOutput(outFile)} className="shrink-0 font-bold text-emerald-700 hover:underline">
                      {label(locale, "Save", "下")}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
          {label(locale, "Process PDF to preview thumbnails and select pages to export.", "转换后可预览缩略图并勾选单张或打包导出。")}
        </p>
      )}
    </div>
  );
}

interface HeicItem {
  id: string;
  file: File;
  thumbUrl: string | null;
  thumbStatus: "loading" | "ready" | "fallback";
}

export function HeicToPdfTool({ locale }: { locale: Locale }) {
  const [items, setItems] = useState<HeicItem[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>("a4");
  const [orientation, setOrientation] = useState<ImagePdfOrientation>("auto");
  const [margin, setMargin] = useState<ImagePdfMargin>("small");
  const [encoding, setEncoding] = useState<HeicOutputEncoding>("jpeg");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const thumbUrlsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    const urls = thumbUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const chooseFiles = useCallback((newFiles: File[]) => {
    const supported = newFiles.filter((file) => /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name));
    setResult(null);
    setProgress("");
    if (!supported.length) {
      setError(label(locale, "Choose at least one HEIC or HEIF image.", "请至少选择一张 HEIC 或 HEIF 图片。"));
      return;
    }
    setError("");
    const added: HeicItem[] = supported.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
      file,
      thumbUrl: null,
      thumbStatus: "loading",
    }));
    setItems((current) => [...current, ...added]);

    // 异步顺序尝试生成缩略图预览（失败时回退占位图，不阻塞转换）。
    void (async () => {
      try {
        const { default: heic2any } = await import("heic2any");
        for (const entry of added) {
          try {
            const output = await heic2any({ blob: entry.file, toType: "image/jpeg", quality: 0.45 });
            const blob = Array.isArray(output) ? output[0] : output;
            const url = URL.createObjectURL(blob);
            thumbUrlsRef.current.add(url);
            setItems((prev) => prev.map((it) => (it.id === entry.id ? { ...it, thumbUrl: url, thumbStatus: "ready" } : it)));
          } catch {
            setItems((prev) => prev.map((it) => (it.id === entry.id ? { ...it, thumbStatus: "fallback" } : it)));
          }
        }
      } catch {
        setItems((prev) => prev.map((it) => (it.thumbStatus === "loading" ? { ...it, thumbStatus: "fallback" } : it)));
      }
    })();
  }, [locale]);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setItems((current) => reorderArray(current, fromIndex, toIndex));
    setResult(null);
  }, []);

  const move = useCallback((index: number, direction: -1 | 1) => {
    setItems((current) => moveArrayItem(current, index, direction));
    setResult(null);
  }, []);

  const remove = useCallback((id: string) => {
    setItems((current) => {
      const target = current.find((it) => it.id === id);
      if (target?.thumbUrl) {
        URL.revokeObjectURL(target.thumbUrl);
        thumbUrlsRef.current.delete(target.thumbUrl);
      }
      return current.filter((it) => it.id !== id);
    });
  }, []);

  const { dragState, getDragProps } = useSortableDrag(items, reorder, "x");

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await convertHeicFilesToPdf(items.map((it) => it.file), {
        pageSize,
        orientation,
        margin,
        encoding,
        quality: 0.85,
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "HEIC to PDF conversion failed.", "HEIC 转 PDF 失败。"));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [encoding, items, locale, margin, orientation, pageSize]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept={heicAccept} multiple maxSizeMB={100} locale={locale} labelText={label(locale, "Choose HEIC or HEIF images", "选择 HEIC 或 HEIF 图片")} onFiles={chooseFiles} />
        {items.length ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              {label(locale, "Drag thumbnails to reorder, or use Left/Right buttons.", "拖拽缩略图调整顺序，移动端可用左右按钮兜底。")}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {items.map((item, index) => {
                const isOver = dragState.overId === item.id;
                const isDragging = dragState.draggingId === item.id;
                const indicatorClass = isOver
                  ? (dragState.insertPosition === "before" ? "border-l-4 border-l-teal-600" : "border-r-4 border-r-teal-600")
                  : "";
                return (
                  <div
                    key={item.id}
                    {...getDragProps(item.id)}
                    className={`flex cursor-grab flex-col gap-1.5 rounded border border-slate-200 bg-white p-2 active:cursor-grabbing ${isDragging ? "opacity-50" : ""} ${indicatorClass}`}
                  >
                    <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded bg-slate-100">
                      {item.thumbUrl ? (
                        <img src={item.thumbUrl} alt={item.file.name} draggable={false} className="h-full w-full object-contain" />
                      ) : (
                        <span className="px-2 text-center text-[10px] font-bold text-slate-500">
                          {item.thumbStatus === "loading" ? label(locale, "Preview...", "生成预览...") : "HEIC"}
                        </span>
                      )}
                      <span className="absolute left-1 top-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">{index + 1}</span>
                    </div>
                    <p className="truncate text-[11px] font-bold text-slate-800">{item.file.name}</p>
                    <p className="text-[10px] text-slate-500">{formatFileSize(item.file.size, locale)}</p>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex gap-1">
                        <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40">‹</button>
                        <button type="button" disabled={index === items.length - 1} onClick={() => move(index, 1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40">›</button>
                      </div>
                      <button type="button" onClick={() => remove(item.id)} className="rounded border border-red-200 px-1.5 py-0.5 text-[11px] font-bold text-red-700 hover:bg-red-50">✕</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        <div className="grid gap-4 md:grid-cols-3">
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
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Output encoding", "输出编码")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setEncoding("jpeg")} className={encoding === "jpeg" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "JPG 85% (Smaller PDF)", "JPG 85%（推荐，体积更小）")}
            </button>
            <button type="button" onClick={() => setEncoding("png")} className={encoding === "png" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "PNG (Lossless, larger)", "PNG（无损，体积较大）")}
            </button>
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Large iPhone photos can take a while to decode. If one browser cannot read a file, try exporting it as JPG first.", "较大的 iPhone 照片解码可能需要一些时间。如果浏览器无法读取某个文件，可先导出为 JPG。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!items.length || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Converting HEIC to PDF...", "正在转换 HEIC 为 PDF...") : label(locale, "Convert HEIC to PDF", "HEIC 转 PDF")}
        </button>
      </div>
      <div className="space-y-2">
        {result ? (
          <div className="rounded border border-emerald-200 bg-emerald-50 p-4">
            <p className="text-sm font-black text-emerald-900">{result.message}</p>
            <button type="button" onClick={() => downloadOutput(result.files[0])} className="mt-3 rounded bg-emerald-700 px-4 py-2 text-sm font-bold text-white hover:bg-emerald-800">
              {label(locale, "Download PDF", "下载 PDF")}
            </button>
            <HandoffButtons
              locale={locale}
              sourceSlug="heic-to-pdf"
              getPayload={() => {
                const single = result.files[0];
                return {
                  blob: new Blob([single.data as unknown as BlobPart], { type: single.mime }),
                  filename: single.name,
                  mimeType: single.mime,
                };
              }}
            />
          </div>
        ) : (
          <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
            {label(locale, "Process files to see download results.", "处理文件后即可下载结果。")}
          </p>
        )}
      </div>
    </div>
  );
}

export function OcrPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [isImageInput, setIsImageInput] = useState(false);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<PdfOcrLanguage>("eng");
  const [progress, setProgress] = useState<PdfOcrProgress | null>(null);
  const [result, setResult] = useState<{ text: string; pageCount: number; file: PdfOutputFile } | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = newFiles.find((item) => {
      const name = item.name.toLowerCase();
      return item.type === "application/pdf" || name.endsWith(".pdf") || /image\/(jpeg|png|webp)/i.test(item.type) || /\.(jpe?g|png|webp)$/i.test(name);
    });
    if (!selected) return;

    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setResult(null);
    setError("");
    setProgress(null);

    const isImg = !(/application\/pdf/i.test(selected.type) || /\.pdf$/i.test(selected.name));
    setIsImageInput(isImg);

    const item = createPdfInput(selected);
    if (isImg) {
      setImagePreviewUrl(URL.createObjectURL(selected));
      setFile({ ...item, status: "ready", pageCount: 1 });
      return;
    }

    setImagePreviewUrl(null);
    setFile(item);
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, [imagePreviewUrl]);

  const cancel = () => {
    abortRef.current?.abort();
  };

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      if (isImageInput) {
        setResult(await ocrImageToText(file.file, {
          language,
          baseName: file.file.name,
          signal: controller.signal,
          onProgress: setProgress,
        }));
      } else {
        setResult(await ocrPdfToText(await file.file.arrayBuffer(), {
          language,
          baseName: safePdfName(file.file),
          signal: controller.signal,
          onProgress: setProgress,
        }));
      }
    } catch (reason) {
      const code = reason && typeof reason === "object" && "code" in reason ? String((reason as { code?: unknown }).code) : "";
      if (code === "cancelled") {
        setError(label(locale, "OCR cancelled and worker memory released.", "已取消 OCR 并释放识别进程内存。"));
      } else {
        setError(reason instanceof Error ? reason.message : label(locale, "OCR failed for this file.", "OCR 识别失败。"));
      }
    } finally {
      abortRef.current = null;
      setIsProcessing(false);
    }
  }, [file, isImageInput, language, locale]);

  const progressText = progress
    ? `${progress.status} · ${progress.page}/${progress.totalPages}${progress.percent || progress.percent === 0 ? ` · ${progress.percent}%` : ""}`
    : "";

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? (
          <FilePicker
            accept=".pdf,application/pdf,.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
            multiple={false}
            labelText={label(locale, "Choose a scanned PDF or image (JPG/PNG/WebP)", "选择扫描版 PDF 或图片（JPG/PNG/WebP）")}
            onFiles={chooseFile}
          />
        ) : null}
        {file ? (
          <div className="space-y-2">
            <PdfFileList
              files={[file]}
              locale={locale}
              onRemove={() => {
                abortRef.current?.abort();
                if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
                setImagePreviewUrl(null);
                setFile(null);
                setResult(null);
                setProgress(null);
              }}
            />
            {imagePreviewUrl ? (
              <div className="flex justify-center rounded border border-slate-200 bg-white p-2">
                <img src={imagePreviewUrl} alt={file.file.name} className="max-h-56 w-auto object-contain" />
              </div>
            ) : null}
          </div>
        ) : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "OCR language", "OCR 语言")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {ocrLanguages.map((item) => (
              <button key={item} type="button" onClick={() => setLanguage(item)} className={language === item ? activeCompactButtonClass : compactButtonClass}>
                {ocrLanguageLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Supports scanned PDFs and direct JPG/PNG/WebP images. Outputs editable plain text (TXT / Copy).", "支持扫描版 PDF 及直接上传 JPG/PNG/WebP 图片，输出纯文本（可复制 / 下载 TXT）。")}
        </p>
        {progressText && isProcessing ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
            <span>{progressText}</span>
            <button type="button" onClick={cancel} className={`${secondaryButtonClass} px-2.5 py-1 text-xs`}>
              {label(locale, "Cancel", "取消")}
            </button>
          </div>
        ) : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <div className="flex gap-2">
          <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
            {isProcessing ? label(locale, "Running OCR...", "正在运行 OCR...") : label(locale, "Run OCR", "运行 OCR")}
          </button>
          {isProcessing ? (
            <button type="button" onClick={cancel} className={`${secondaryButtonClass} shrink-0`}>
              {label(locale, "Cancel", "取消")}
            </button>
          ) : null}
        </div>
      </div>
      <PdfTextResultPanel result={result} locale={locale} />
    </div>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { HandoffBanner } from "@/components/tools/HandoffBanner";
import { usePdfHandoff } from "./usePdfHandoff";
import {
  getPdfPageCount,
  imagesToPdf,
  loadPdfPreviewDocument,
  mergePdfFiles,
  organizePdfFile,
  rotatePdfFile,
  splitPdfFile,
} from "@/lib/pdf-lazy";
import type { PdfPreviewDocument } from "@/lib/pdf-rendering";
import {
  buildEveryNRanges,
  formatPageOrderExpression,
  moveArrayItem,
  normalizeRotation,
  parsePdfPageSequence,
  reorderArray,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfProcessResult,
  type PdfRotationAngle,
  type PdfSplitMode,
} from "@/lib/pdf-processing";
import { LazyObserveTile, useSortableDrag } from "./SortableGrid";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  findPdf,
  formatFileSize,
  imageFileToInput,
  inputClass,
  label,
  pageOrderFromCount,
  pdfAccept,
  primaryButtonClass,
  readImage,
  safePdfName,
  secondaryButtonClass,
  type ImageInputFile,
  type PdfInputFile,
} from "./shared";

export { CropPdfTool } from "./CropPdfTool";
export { CompressPdfTool } from "./CompressPdfTool";

const rotationAngles: PdfRotationAngle[] = [90, 180, 270];

export function MergePdfTool({ locale }: { locale: Locale }) {
  const [files, setFiles] = useState<PdfInputFile[]>([]);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const addFiles = useCallback((newFiles: File[]) => {
    const pdfs = newFiles.filter((file) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf"));
    const items: PdfInputFile[] = pdfs.map((file) => ({ id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`, file, status: "loading" }));
    setFiles((current) => [...current, ...items]);
    setResult(null);
    setError("");

    items.forEach((item) => {
      void item.file.arrayBuffer()
        .then((buffer) => getPdfPageCount(buffer))
        .then((pageCount) => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "ready", pageCount } : entry)))
        .catch(() => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "error" } : entry)));
    });
  }, []);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setFiles((current) => reorderArray(current, fromIndex, toIndex));
    setResult(null);
  }, []);

  const move = useCallback((index: number, direction: -1 | 1) => {
    setFiles((current) => moveArrayItem(current, index, direction));
    setResult(null);
  }, []);

  const { dragState, getDragProps } = useSortableDrag(files, reorder, "y");

  const totals = useMemo(() => {
    const totalBytes = files.reduce((sum, item) => sum + item.file.size, 0);
    const totalPages = files.reduce((sum, item) => sum + (item.pageCount || 0), 0);
    const hasLoading = files.some((item) => item.status === "loading");
    return { totalBytes, totalPages, hasLoading };
  }, [files]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const inputs = await Promise.all(files.map(async (item) => ({ name: item.file.name, data: await item.file.arrayBuffer() })));
      setResult(await mergePdfFiles(inputs));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF merge failed.", "PDF 合并失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [files, locale]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept=".pdf,application/pdf" multiple labelText={label(locale, "Choose PDF files", "选择 PDF 文件")} onFiles={addFiles} />
        {files.length > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <span>{label(locale, "Drag files to reorder, or use Up/Down buttons.", "拖拽文件调整顺序，或使用上移/下移按钮。")}</span>
              <span className="rounded bg-white px-2 py-1 font-bold text-slate-800 border border-slate-200">
                {files.length} {label(locale, "files", "个文件")} · {totals.totalPages}{totals.hasLoading ? "+" : ""} {label(locale, "pages", "页")} · {formatFileSize(totals.totalBytes, locale)}
              </span>
            </div>
            <div className="space-y-1.5">
              {files.map((item, index) => {
                const isOver = dragState.overId === item.id;
                const isDragging = dragState.draggingId === item.id;
                const indicatorClass = isOver
                  ? (dragState.insertPosition === "before" ? "border-t-4 border-t-teal-600" : "border-b-4 border-b-teal-600")
                  : "";
                return (
                  <div
                    key={item.id}
                    {...getDragProps(item.id)}
                    className={`grid cursor-grab gap-3 rounded border border-slate-200 bg-white px-3 py-3 text-sm transition active:cursor-grabbing md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center ${isDragging ? "opacity-50" : ""} ${indicatorClass}`}
                  >
                    <span className="hidden select-none text-base text-slate-400 md:inline" aria-hidden="true">⋮⋮</span>
                    <div className="min-w-0">
                      <p className="truncate font-black text-slate-950">
                        <span className="mr-1.5 inline-block rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">{index + 1}</span>
                        {item.file.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatFileSize(item.file.size, locale)}
                        {item.status === "loading" ? ` · ${label(locale, "reading pages", "正在读取页数")}` : ""}
                        {item.status === "ready" && item.pageCount ? ` · ${item.pageCount} ${label(locale, "pages", "页")}` : ""}
                        {item.status === "error" ? ` · ${label(locale, "invalid PDF", "PDF 无法读取")}` : ""}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`}>{label(locale, "Up", "上移")}</button>
                      <button type="button" disabled={index === files.length - 1} onClick={() => move(index, 1)} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`}>{label(locale, "Down", "下移")}</button>
                      <button type="button" onClick={() => setFiles((current) => current.filter((entry) => entry.id !== item.id))} className={`${secondaryButtonClass} px-2.5 py-1.5 text-xs`}>{label(locale, "Remove", "移除")}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={files.length < 2 || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Merging...", "合并中...") : label(locale, "Merge PDFs", "合并 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} sourceSlug="merge-pdf" zipName="merged-pdf.zip" />
    </div>
  );
}

export function SplitPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<PdfSplitMode>("every-page");
  const [ranges, setRanges] = useState("1-2, 3-4");
  const [pages, setPages] = useState("1, 3");
  const [everyN, setEveryN] = useState(2);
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
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const everyNPreview = useMemo(() => {
    if (mode !== "every-n" || !file?.pageCount || everyN < 1) return null;
    try {
      return buildEveryNRanges(file.pageCount, everyN);
    } catch {
      return null;
    }
  }, [everyN, file?.pageCount, mode]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const buffer = await file.file.arrayBuffer();
      setResult(await splitPdfFile(buffer, { mode, ranges, pages, everyN, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF split failed.", "PDF 拆分失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [everyN, file, locale, mode, pages, ranges]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept=".pdf,application/pdf" multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => setFile(null)} /> : null}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {(["every-page", "every-n", "by-range", "extract-pages"] as PdfSplitMode[]).map((item) => (
            <button key={item} type="button" onClick={() => setMode(item)} className={mode === item ? activeCompactButtonClass : secondaryButtonClass}>
              {item === "every-page"
                ? label(locale, "Every page", "每页拆分")
                : item === "every-n"
                  ? label(locale, "Every N pages", "每 N 页")
                  : item === "by-range"
                    ? label(locale, "Ranges", "页码范围")
                    : label(locale, "Extract", "提取页面")}
            </button>
          ))}
        </div>
        {mode === "every-n" ? (
          <div className="space-y-2">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Pages per split file (N)", "每份文件包含页数 (N)")}</span>
              <input
                className={inputClass}
                type="number"
                min={1}
                max={file?.pageCount || 9999}
                value={everyN}
                onChange={(event) => setEveryN(Math.max(1, Math.trunc(Number(event.target.value) || 1)))}
              />
            </label>
            {everyNPreview ? (
              <p className="text-xs leading-5 text-slate-600">
                {label(
                  locale,
                  `Will create ${everyNPreview.length} PDF file${everyNPreview.length === 1 ? "" : "s"} (${everyNPreview.slice(0, 6).map((r) => `${r.start}-${r.end}`).join(", ")}${everyNPreview.length > 6 ? ", ..." : ""}).`,
                  `将生成 ${everyNPreview.length} 个 PDF 文件（${everyNPreview.slice(0, 6).map((r) => `${r.start}-${r.end}`).join("、")}${everyNPreview.length > 6 ? " 等" : ""}）。`,
                )}
              </p>
            ) : null}
          </div>
        ) : null}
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Splitting...", "拆分中...") : label(locale, "Split PDF", "拆分 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "split"}.zip`} />
    </div>
  );
}

export function JpgToPdfTool({ locale }: { locale: Locale }) {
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
      const supported = files.filter((file) => /image\/(jpeg|png|webp)/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name));
      if (!supported.length) {
        setError(label(locale, "Choose JPG, PNG, or WebP images.", "请选择 JPG、PNG 或 WebP 图片。"));
        return;
      }
      const previews = await Promise.all(supported.map(readImage));
      setImages((current) => [...current, ...previews]);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "Image loading failed.", "图片读取失败。"));
    }
  }, [locale]);

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setImages((current) => reorderArray(current, fromIndex, toIndex));
    setResult(null);
  }, []);

  const move = useCallback((index: number, direction: -1 | 1) => {
    setImages((current) => moveArrayItem(current, index, direction));
    setResult(null);
  }, []);

  const { dragState, getDragProps } = useSortableDrag(images, reorder, "x");

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const inputs = await Promise.all(images.map(imageFileToInput));
      setResult(await imagesToPdf(inputs, { pageSize, orientation, margin }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF creation failed.", "PDF 创建失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [images, locale, margin, orientation, pageSize]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp" multiple maxSizeMB={100} locale={locale} labelText={label(locale, "Choose JPG, PNG, or WebP images", "选择 JPG、PNG 或 WebP 图片")} onFiles={(files) => void addImages(files)} />
        {images.length ? (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">
              {label(locale, "Drag thumbnails to reorder, or use Left/Right buttons.", "拖拽缩略图调整页面顺序，移动端可用左右按钮兜底。")}
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {images.map((image, index) => {
                const isOver = dragState.overId === image.id;
                const isDragging = dragState.draggingId === image.id;
                const indicatorClass = isOver
                  ? (dragState.insertPosition === "before" ? "border-l-4 border-l-teal-600" : "border-r-4 border-r-teal-600")
                  : "";
                return (
                  <div
                    key={image.id}
                    {...getDragProps(image.id)}
                    className={`flex cursor-grab flex-col gap-1.5 rounded border border-slate-200 bg-white p-2 active:cursor-grabbing ${isDragging ? "opacity-50" : ""} ${indicatorClass}`}
                  >
                    <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded bg-slate-100">
                      <img src={image.dataUrl} alt={image.file.name} draggable={false} className="h-full w-full object-contain" />
                      <span className="absolute left-1 top-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">{index + 1}</span>
                    </div>
                    <p className="truncate text-[11px] font-bold text-slate-800">{image.file.name}</p>
                    <p className="text-[10px] text-slate-500">{image.width}×{image.height} · {formatFileSize(image.file.size, locale)}</p>
                    <div className="flex items-center justify-between gap-1">
                      <div className="flex gap-1">
                        <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40" aria-label={label(locale, "Move earlier", "前移")}>‹</button>
                        <button type="button" disabled={index === images.length - 1} onClick={() => move(index, 1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40" aria-label={label(locale, "Move later", "后移")}>›</button>
                      </div>
                      <button type="button" onClick={() => setImages((current) => current.filter((item) => item.id !== image.id))} className="rounded border border-red-200 px-1.5 py-0.5 text-[11px] font-bold text-red-700 hover:bg-red-50" aria-label={label(locale, "Remove", "移除")}>✕</button>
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!images.length || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating PDF...", "正在创建 PDF...") : label(locale, "Create PDF", "创建 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} sourceSlug="jpg-to-pdf" zipName="images-pdf.zip" />
    </div>
  );
}

export function RotatePdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [angle, setAngle] = useState<PdfRotationAngle>(90);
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
      setResult(await rotatePdfFile(await file.file.arrayBuffer(), { angle, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF rotation failed.", "PDF 旋转失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [angle, file, locale]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Rotation angle", "旋转角度")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {rotationAngles.map((item) => (
              <button key={item} type="button" onClick={() => setAngle(item)} className={angle === item ? activeCompactButtonClass : compactButtonClass}>
                {item}°
              </button>
            ))}
          </div>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Rotating...", "旋转中...") : label(locale, "Rotate PDF", "旋转 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "rotated"}.zip`} />
    </div>
  );
}

interface OrganizePageItem {
  id: string;
  pageNumber: number;
}

export function OrganizePdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [entries, setEntries] = useState<OrganizePageItem[]>([]);
  const [rotations, setRotations] = useState<Record<number, number>>({});
  const [thumbnails, setThumbnails] = useState<Record<number, string>>({});
  const [pageOrder, setPageOrder] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const previewDocRef = useRef<PdfPreviewDocument | null>(null);
  const requestedThumbsRef = useRef<Set<number>>(new Set());

  useEffect(() => {
    return () => {
      void previewDocRef.current?.destroy();
      previewDocRef.current = null;
    };
  }, []);

  const syncEntriesAndText = useCallback((nextEntries: OrganizePageItem[]) => {
    setEntries(nextEntries);
    setPageOrder(formatPageOrderExpression(nextEntries.map((item) => item.pageNumber)));
    setResult(null);
  }, []);

  const renderThumb = useCallback((pageNumber: number) => {
    const doc = previewDocRef.current;
    if (!doc || requestedThumbsRef.current.has(pageNumber)) return;
    requestedThumbsRef.current.add(pageNumber);
    void doc.renderPageDataUrl(pageNumber, 0.28, "image/jpeg", 0.72)
      .then((rendered) => {
        setThumbnails((prev) => ({ ...prev, [pageNumber]: rendered.dataUrl }));
      })
      .catch(() => {
        requestedThumbsRef.current.delete(pageNumber);
      });
  }, []);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    void previewDocRef.current?.destroy();
    previewDocRef.current = null;
    requestedThumbsRef.current.clear();

    const item = createPdfInput(selected);
    setFile(item);
    setEntries([]);
    setRotations({});
    setThumbnails({});
    setPageOrder("");
    setResult(null);
    setError("");

    void selected.arrayBuffer()
      .then(async (buffer) => {
        const doc = await loadPdfPreviewDocument(buffer);
        previewDocRef.current = doc;
        const pageCount = doc.numPages;
        setFile({ ...item, status: "ready", pageCount });
        const initial = Array.from({ length: pageCount }, (_, i) => ({ id: `p-${i + 1}`, pageNumber: i + 1 }));
        setEntries(initial);
        setPageOrder(pageOrderFromCount(pageCount));
      })
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const { handoffNotice, dismissHandoff } = usePdfHandoff("organize-pdf", chooseFile);

  const handleExpressionChange = (value: string) => {
    setPageOrder(value);
    setResult(null);
    const total = file?.pageCount || 0;
    if (!total || !value.trim()) return;
    try {
      const seq = parsePdfPageSequence(value, total);
      setEntries(seq.map((pageNumber) => ({ id: `p-${pageNumber}`, pageNumber })));
      setError("");
    } catch {
      // 用户仍在输入时暂不报错，提交或有效时同步。
    }
  };

  const applyPreset = (preset: "original" | "reverse" | "odd" | "even") => {
    const pageCount = file?.pageCount || 0;
    if (!pageCount) return;
    const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
    const nextNums = preset === "reverse"
      ? [...pages].reverse()
      : preset === "odd"
        ? pages.filter((p) => p % 2 === 1)
        : preset === "even"
          ? pages.filter((p) => p % 2 === 0)
          : pages;
    if (preset === "original") setRotations({});
    syncEntriesAndText(nextNums.map((pageNumber) => ({ id: `p-${pageNumber}`, pageNumber })));
  };

  const reorder = useCallback((fromIndex: number, toIndex: number) => {
    setEntries((current) => {
      const next = reorderArray(current, fromIndex, toIndex);
      setPageOrder(formatPageOrderExpression(next.map((item) => item.pageNumber)));
      return next;
    });
    setResult(null);
  }, []);

  const move = useCallback((index: number, direction: -1 | 1) => {
    setEntries((current) => {
      const next = moveArrayItem(current, index, direction);
      setPageOrder(formatPageOrderExpression(next.map((item) => item.pageNumber)));
      return next;
    });
    setResult(null);
  }, []);

  const rotatePage = useCallback((pageNumber: number) => {
    setRotations((prev) => ({
      ...prev,
      [pageNumber]: normalizeRotation((prev[pageNumber] || 0) + 90),
    }));
    setResult(null);
  }, []);

  const deletePage = useCallback((pageNumber: number) => {
    setEntries((current) => {
      const next = current.filter((item) => item.pageNumber !== pageNumber);
      setPageOrder(formatPageOrderExpression(next.map((item) => item.pageNumber)));
      return next;
    });
    setResult(null);
  }, []);

  const { dragState, getDragProps } = useSortableDrag(entries, reorder, "x");

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await organizePdfFile(await file.file.arrayBuffer(), {
        pageOrder,
        pageRotations: rotations,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF organization failed.", "PDF 整理失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, pageOrder, rotations]);

  const removedCount = Math.max(0, (file?.pageCount || 0) - entries.length);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {handoffNotice ? (
          <HandoffBanner locale={locale} sourceSlug={handoffNotice.sourceSlug} filename={handoffNotice.filename} onDismiss={dismissHandoff} />
        ) : null}
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? (
          <PdfFileList
            files={[file]}
            locale={locale}
            onRemove={() => {
              void previewDocRef.current?.destroy();
              previewDocRef.current = null;
              setFile(null);
              setEntries([]);
              setRotations({});
              setThumbnails({});
              setPageOrder("");
              setResult(null);
            }}
          />
        ) : null}

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("original")} className={secondaryButtonClass}>{label(locale, "Original", "原顺序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("reverse")} className={secondaryButtonClass}>{label(locale, "Reverse", "倒序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("odd")} className={secondaryButtonClass}>{label(locale, "Odd", "奇数页")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("even")} className={secondaryButtonClass}>{label(locale, "Even", "偶数页")}</button>
        </div>

        {entries.length > 0 ? (
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-semibold text-slate-600">
              <span>
                {label(locale, `${entries.length} pages kept · Drag to reorder, rotate or delete pages.`, `保留 ${entries.length} 页 · 拖拽重排、单页旋转或删除。`)}
                {removedCount > 0 ? ` (${label(locale, `${removedCount} removed`, `已删 ${removedCount} 页`)})` : ""}
              </span>
              {file?.pageCount && file.pageCount > 50 ? (
                <span className="rounded bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 border border-amber-200">
                  {label(locale, "Lazy rendering thumbnails", "已启用缩略图分批懒渲染")}
                </span>
              ) : null}
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5">
              {entries.map((entry, index) => {
                const thumb = thumbnails[entry.pageNumber];
                const extraRot = rotations[entry.pageNumber] || 0;
                const isOver = dragState.overId === entry.id;
                const isDragging = dragState.draggingId === entry.id;
                const indicatorClass = isOver
                  ? (dragState.insertPosition === "before" ? "border-l-4 border-l-teal-600" : "border-r-4 border-r-teal-600")
                  : "";
                return (
                  <LazyObserveTile
                    key={entry.id}
                    onVisible={() => renderThumb(entry.pageNumber)}
                    className={`rounded border border-slate-200 bg-white p-1.5 ${isDragging ? "opacity-50" : ""} ${indicatorClass}`}
                  >
                    <div {...getDragProps(entry.id)} className="flex cursor-grab flex-col gap-1.5 active:cursor-grabbing">
                      <div className="relative flex aspect-[3/4] items-center justify-center overflow-hidden rounded bg-slate-100">
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={label(locale, `Page ${entry.pageNumber}`, `第 ${entry.pageNumber} 页`)}
                            draggable={false}
                            style={{ transform: extraRot ? `rotate(${extraRot}deg)` : undefined }}
                            className="h-full w-full object-contain transition-transform"
                          />
                        ) : (
                          <span className="text-xs font-bold text-slate-400">#{entry.pageNumber}</span>
                        )}
                        <span className="absolute left-1 top-1 rounded bg-slate-900/75 px-1.5 py-0.5 text-[10px] font-bold text-white">
                          {entry.pageNumber}
                        </span>
                        {extraRot ? (
                          <span className="absolute bottom-1 right-1 rounded bg-teal-700 px-1 py-0.5 text-[10px] font-bold text-white">
                            {extraRot}°
                          </span>
                        ) : null}
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <div className="flex gap-1">
                          <button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40" aria-label={label(locale, "Move earlier", "前移")}>‹</button>
                          <button type="button" disabled={index === entries.length - 1} onClick={() => move(index, 1)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 disabled:opacity-40" aria-label={label(locale, "Move later", "后移")}>›</button>
                        </div>
                        <div className="flex gap-1">
                          <button type="button" onClick={() => rotatePage(entry.pageNumber)} className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] font-bold text-slate-700 hover:border-teal-400" title={label(locale, "Rotate 90°", "顺时针旋转 90°")} aria-label={label(locale, "Rotate page", "旋转此页")}>↻</button>
                          <button type="button" onClick={() => deletePage(entry.pageNumber)} className="rounded border border-red-200 px-1.5 py-0.5 text-[11px] font-bold text-red-700 hover:bg-red-50" title={label(locale, "Remove page", "删除此页")} aria-label={label(locale, "Remove page", "删除此页")}>✕</button>
                        </div>
                      </div>
                    </div>
                  </LazyObserveTile>
                );
              })}
            </div>
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Page order expression (synced)", "页面顺序表达式（实时双向同步）")}</p>
          <textarea
            className={`${inputClass} min-h-20 resize-y leading-6`}
            value={pageOrder}
            onChange={(event) => handleExpressionChange(event.target.value)}
            placeholder="1, 3, 2, 4-6"
          />
          <p className="mt-1.5 text-xs leading-5 text-slate-500">
            {label(locale, "Changes to the thumbnails and this expression stay in sync. Omit pages you want to remove.", "缩略图拖拽/删页与上方页码表达式实时同步；省略的页面将被删除。")}
          </p>
        </div>

        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !pageOrder.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Organizing...", "整理中...") : label(locale, "Create Organized PDF", "生成整理后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} sourceSlug="organize-pdf" zipName={`${file ? safePdfName(file.file) : "organized"}.zip`} />
    </div>
  );
}

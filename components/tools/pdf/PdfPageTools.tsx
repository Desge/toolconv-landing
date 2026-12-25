"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  compressPdfByRasterizing,
  cropPdfFile,
  getPdfPageCount,
  imagesToPdf,
  mergePdfFiles,
  organizePdfFile,
  rotatePdfFile,
  splitPdfFile,
} from "@/lib/pdf-lazy";
import type { PdfCompressionLevel } from "@/lib/pdf-rendering";
import type {
  ImagePdfMargin,
  ImagePdfOrientation,
  ImagePdfPageSize,
  PdfCropMargins,
  PdfProcessResult,
  PdfRotationAngle,
  PdfSplitMode,
} from "@/lib/pdf-processing";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  compressionLevelLabel,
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

const rotationAngles: PdfRotationAngle[] = [90, 180, 270];
const compressionLevels: PdfCompressionLevel[] = ["light", "standard", "maximum"];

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

    // 读取页数仅用于界面确认，合并本身仍由 pdf-lib 在本地完成。
    items.forEach((item) => {
      void item.file.arrayBuffer()
        .then((buffer) => getPdfPageCount(buffer))
        .then((pageCount) => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "ready", pageCount } : entry)))
        .catch(() => setFiles((current) => current.map((entry) => entry.id === item.id ? { ...entry, status: "error" } : entry)));
    });
  }, []);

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
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept=".pdf,application/pdf" multiple labelText={label(locale, "Choose PDF files", "选择 PDF 文件")} onFiles={addFiles} />
        <PdfFileList files={files} locale={locale} onMove={move} onRemove={(id) => setFiles((current) => current.filter((item) => item.id !== id))} />
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={files.length < 2 || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Merging...", "合并中...") : label(locale, "Merge PDFs", "合并 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName="merged-pdf.zip" />
    </div>
  );
}

export function SplitPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<PdfSplitMode>("every-page");
  const [ranges, setRanges] = useState("1-2, 3-4");
  const [pages, setPages] = useState("1, 3");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = newFiles.find((item) => item.type === "application/pdf" || item.name.toLowerCase().endsWith(".pdf"));
    if (!selected) return;
    const item: PdfInputFile = { id: `${selected.name}-${selected.lastModified}`, file: selected, status: "loading" };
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
      const buffer = await file.file.arrayBuffer();
      setResult(await splitPdfFile(buffer, { mode, ranges, pages, baseName: safePdfName(file.file) }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF split failed.", "PDF 拆分失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, mode, pages, ranges]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept=".pdf,application/pdf" multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => setFile(null)} /> : null}
        <div className="grid gap-2 sm:grid-cols-3">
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
          <div className="grid gap-2">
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
      <ResultPanel result={result} locale={locale} zipName="images-pdf.zip" />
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

export function OrganizePdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [pageOrder, setPageOrder] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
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
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF organization failed.", "PDF 整理失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, pageOrder]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        <div className="grid gap-2 sm:grid-cols-4">
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("original")} className={secondaryButtonClass}>{label(locale, "Original", "原顺序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("reverse")} className={secondaryButtonClass}>{label(locale, "Reverse", "倒序")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("odd")} className={secondaryButtonClass}>{label(locale, "Odd", "奇数页")}</button>
          <button type="button" disabled={!file?.pageCount} onClick={() => applyPreset("even")} className={secondaryButtonClass}>{label(locale, "Even", "偶数页")}</button>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !pageOrder.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Organizing...", "整理中...") : label(locale, "Create Organized PDF", "生成整理后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "organized"}.zip`} />
    </div>
  );
}

export function CropPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [margins, setMargins] = useState<Omit<PdfCropMargins, "baseName">>({ top: 36, right: 36, bottom: 36, left: 36 });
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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF crop failed.", "PDF 裁剪失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, margins]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid gap-4 md:grid-cols-4">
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
        <div className="grid gap-2 sm:grid-cols-4">
          {[0, 18, 36, 72].map((value) => (
            <button key={value} type="button" onClick={() => applyPreset(value)} className={secondaryButtonClass}>
              {value === 0 ? label(locale, "No crop", "不裁剪") : `${value} pt`}
            </button>
          ))}
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Cropping...", "裁剪中...") : label(locale, "Crop PDF", "裁剪 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "cropped"}.zip`} />
    </div>
  );
}

export function CompressPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [level, setLevel] = useState<PdfCompressionLevel>("standard");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setResult(null);
    setError("");
    setIsEncrypted(false);
    setProgress("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch((reason) => {
        const message = reason instanceof Error ? reason.message : "";
        if (/encrypted|password/i.test(message)) {
          setIsEncrypted(true);
          setError(label(locale, "This PDF is password-protected. Unlock it before compressing.", "该 PDF 已加密，请先解锁后再压缩。"));
          setFile({ ...item, status: "ready" });
          return;
        }
        setFile({ ...item, status: "error" });
      });
  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setIsEncrypted(false);
    setResult(null);
    try {
      setResult(await compressPdfByRasterizing(await file.file.arrayBuffer(), {
        level,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      const code = reason && typeof reason === "object" && "code" in reason ? String((reason as { code?: unknown }).code) : "";
      const message = reason instanceof Error ? reason.message : "";
      if (code === "encrypted-pdf" || /encrypted|password/i.test(message)) {
        setIsEncrypted(true);
        setError(label(locale, "This PDF is password-protected and cannot be compressed until unlocked.", "该 PDF 受密码保护，解锁后才能压缩。"));
      } else {
        setError(message || label(locale, "PDF compression failed.", "PDF 压缩失败。"));
      }
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, level, locale]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} maxSizeMB={100} locale={locale} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setError(""); setIsEncrypted(false); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Compression level", "压缩级别")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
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
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progress}</p> : null}
        {error ? (
          <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            <p>{error}</p>
            {isEncrypted ? (
              <Link
                href="/tools/unlock-pdf/"
                className="mt-2 inline-flex items-center rounded border border-red-300 bg-white px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
              >
                {label(locale, "Go to Unlock PDF →", "前往解锁 PDF 工具 →")}
              </Link>
            ) : null}
          </div>
        ) : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Compressing...", "压缩中...") : label(locale, "Compress PDF", "压缩 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "compressed"}.zip`} />
    </div>
  );
}

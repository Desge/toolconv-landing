"use client";

// PDF 页面组织与整理工具：合并、拆分、图片转 PDF、旋转、水印、页码、整理、裁剪与压缩。
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import {
  addPageNumbersToPdf,
  addWatermarkToPdf,
  cropPdfFile,
  getPdfPageCount,
  imagesToPdf,
  mergePdfFiles,
  organizePdfFile,
  rotatePdfFile,
  splitPdfFile,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfCropMargins,
  type PdfPageNumberFormat,
  type PdfPageNumberPosition,
  type PdfProcessResult,
  type PdfRotationAngle,
  type PdfSplitMode,
  type PdfWatermarkFont,
  type PdfWatermarkPosition,
} from "@/lib/pdf-processing";
import { compressPdfByRasterizing, type PdfCompressionLevel } from "@/lib/pdf-rendering";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  compressionLevelLabel,
  compressionLevels,
  createPdfInput,
  findPdf,
  formatFileSize,
  imageFileToInput,
  inputClass,
  label,
  pageNumberFormatLabel,
  pageNumberFormats,
  pageNumberPositionLabel,
  pageNumberPositions,
  pageOrderFromCount,
  pdfAccept,
  primaryButtonClass,
  readImage,
  rotationAngles,
  safePdfName,
  secondaryButtonClass,
  watermarkPositionLabel,
  watermarkPositions,
} from "./pdf-shared";
import type { ImageInputFile, PdfInputFile } from "./pdf-shared";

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

export { MergePdfTool, SplitPdfTool, JpgToPdfTool, RotatePdfTool, WatermarkPdfTool, PageNumbersPdfTool, OrganizePdfTool, CropPdfTool, CompressPdfTool };

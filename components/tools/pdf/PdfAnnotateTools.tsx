"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { HandoffBanner } from "@/components/tools/HandoffBanner";
import { getPreference, setPreference } from "@/lib/tool-preferences";
import { usePdfHandoff } from "./usePdfHandoff";
import {
  addPageNumbersToPdf,
  addTextAnnotationToPdf,
  addWatermarkToPdf,
  getPdfPageCount,
} from "@/lib/pdf-lazy";
import {
  canvasPointToPdfPoint,
  findNonWinAnsiChars,
  renderTextOverlayPng,
  renderWatermarkOverlayPng,
  resolvePageNumberText,
  type PdfPageNumberFormat,
  type PdfPageNumberPosition,
  type PdfProcessResult,
  type PdfTextAnnotationItem,
  type PdfWatermarkFont,
  type PdfWatermarkPosition,
} from "@/lib/pdf-processing";
import { PdfPreviewPager, usePdfPreviewPages } from "./PdfPreviewFrame";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  findPdf,
  inputClass,
  label,
  pageNumberFormatLabel,
  pageNumberPositionLabel,
  pdfAccept,
  primaryButtonClass,
  safePdfName,
  secondaryButtonClass,
  watermarkPositionLabel,
  type PdfInputFile,
} from "./shared";

export { SignPdfTool } from "./SignPdfTool";

const watermarkPositions: PdfWatermarkPosition[] = ["center", "top-left", "top-right", "bottom-left", "bottom-right", "tile"];
const pageNumberPositions: PdfPageNumberPosition[] = ["top-left", "top-center", "top-right", "middle-left", "middle-center", "middle-right", "bottom-left", "bottom-center", "bottom-right"];
const pageNumberFormats: PdfPageNumberFormat[] = ["digits", "pageX", "xOfN", "dash"];

function useDebouncedValue<T>(value: T, delayMs = 150): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

function overlayNoticeBanner(locale: Locale) {
  return (
    <p role="note" className="mt-2 rounded border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold leading-5 text-sky-900">
      {label(
        locale,
        "Non-Latin/CJK characters detected: will be written as a transparent PNG overlay (does not modify original PDF text, but overlay text is not selectable).",
        "检测到中文/非拉丁字符：已使用透明图叠层写入，不破坏原正文，但叠加文字不可选中。",
      )}
    </p>
  );
}

function watermarkCssFontFamily(fontFamily: PdfWatermarkFont): string {
  if (fontFamily === "times") return "Georgia, 'Times New Roman', 'Songti SC', serif";
  if (fontFamily === "courier") return "Menlo, 'Courier New', monospace";
  return "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, sans-serif";
}

export function WatermarkPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [activePage, setActivePage] = useState(1);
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

  const preview = usePdfPreviewPages(file?.file || null, activePage, 1.0);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const hasNonWinAnsi = findNonWinAnsiChars(text).length > 0;

  useEffect(() => {
    const savedOpacity = getPreference("watermarkOpacity");
    if (savedOpacity !== undefined) {
      setOpacity(Math.min(0.8, Math.max(0.05, savedOpacity)));
    }
  }, []);

  const debouncedParams = useDebouncedValue(
    { text, opacity, fontSize, fontFamily, rotation, position, color },
    140,
  );

  // 使用防抖在缓存的 scale=1.0 背景图上方绘制实时水印叠层。
  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    const bg = preview.rendered;
    if (!canvas || !bg) return;
    canvas.width = bg.pdfWidth;
    canvas.height = bg.pdfHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const drawText = debouncedParams.text.trim();
    if (!drawText) return;
    const fs = Math.max(8, Math.min(160, debouncedParams.fontSize));
    const margin = Math.max(36, fs);
    ctx.save();
    ctx.globalAlpha = Math.max(0.02, Math.min(1, debouncedParams.opacity));
    ctx.fillStyle = debouncedParams.color || "#808080";
    ctx.font = `700 ${fs}px ${watermarkCssFontFamily(debouncedParams.fontFamily)}`;
    ctx.textBaseline = "middle";
    const textW = ctx.measureText(drawText).width;
    const rad = -(debouncedParams.rotation * Math.PI) / 180;

    const stamp = (cx: number, cy: number) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rad);
      ctx.textAlign = "center";
      ctx.fillText(drawText, 0, 0);
      ctx.restore();
    };

    if (debouncedParams.position === "tile") {
      const stepX = Math.max(textW + fs * 1.8, 120);
      const stepY = Math.max(fs * 2.8, 100);
      for (let x = 0; x < bg.pdfWidth + stepX; x += stepX) {
        for (let y = 0; y < bg.pdfHeight + stepY; y += stepY) {
          stamp(x, y);
        }
      }
    } else if (debouncedParams.position === "top-left") {
      stamp(margin + textW / 2, margin);
    } else if (debouncedParams.position === "top-right") {
      stamp(bg.pdfWidth - margin - textW / 2, margin);
    } else if (debouncedParams.position === "bottom-left") {
      stamp(margin + textW / 2, bg.pdfHeight - margin);
    } else if (debouncedParams.position === "bottom-right") {
      stamp(bg.pdfWidth - margin - textW / 2, bg.pdfHeight - margin);
    } else {
      stamp(bg.pdfWidth / 2, bg.pdfHeight / 2);
    }
    ctx.restore();
  }, [debouncedParams, preview.rendered]);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setActivePage(1);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const { handoffNotice: wmHandoff, dismissHandoff: dismissWmHandoff } = usePdfHandoff("watermark-pdf", chooseFile);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const overlayImage = hasNonWinAnsi
        ? renderWatermarkOverlayPng({ text, fontSize, fontFamily, color, opacity, rotation }) || undefined
        : undefined;
      setResult(await addWatermarkToPdf(await file.file.arrayBuffer(), {
        text,
        opacity,
        fontSize,
        fontFamily,
        rotation,
        position,
        color,
        overlayImage,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "Watermark failed.", "水印添加失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontFamily, fontSize, hasNonWinAnsi, locale, opacity, position, rotation, text]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {wmHandoff ? (
          <HandoffBanner locale={locale} sourceSlug={wmHandoff.sourceSlug} filename={wmHandoff.filename} onDismiss={dismissWmHandoff} />
        ) : null}
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setActivePage(1); }} /> : null}

        {file ? (
          <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
            <PdfPreviewPager locale={locale} pageNumber={activePage} pageCount={preview.pageCount || file.pageCount || 1} onChange={setActivePage} />
            {preview.rendered ? (
              <div className="flex justify-center overflow-hidden bg-slate-100 p-2">
                <div className="relative inline-block max-w-full shadow">
                  <img src={preview.rendered.dataUrl} alt="" className="block max-h-[420px] w-auto max-w-full select-none" />
                  <canvas ref={overlayCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                </div>
              </div>
            ) : preview.loading ? (
              <p className="py-10 text-center text-xs text-slate-500">{label(locale, "Loading preview...", "正在加载预览...")}</p>
            ) : null}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Watermark text", "水印文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => { setText(event.target.value); setError(""); }} placeholder="CONFIDENTIAL / 内部资料" />
          {hasNonWinAnsi ? overlayNoticeBanner(locale) : null}
        </label>
        <div className="grid gap-4 md:grid-cols-3">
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
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Opacity", "透明度")} · {opacity.toFixed(2)}</span>
            <input
              className="w-full accent-teal-600"
              type="range"
              min={0.05}
              max={0.8}
              step={0.01}
              value={opacity}
              onChange={(event) => {
                const next = Number(event.target.value);
                setOpacity(next);
                setPreference("watermarkOpacity", next);
              }}
            />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {watermarkPositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {watermarkPositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Adding watermark...", "正在添加水印...") : label(locale, "Add Watermark", "添加水印")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "watermarked"}.zip`} />
    </div>
  );
}

export function PageNumbersPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [position, setPosition] = useState<PdfPageNumberPosition>("bottom-center");
  const [startAt, setStartAt] = useState(1);
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [startPage, setStartPage] = useState(1);
  const [fontSize, setFontSize] = useState(10);
  const [format, setFormat] = useState<PdfPageNumberFormat>("digits");
  const [color, setColor] = useState("#000000");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const preview = usePdfPreviewPages(file?.file || null, activePage, 1.0);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const effectiveStartPage = skipFirstPage ? Math.max(2, startPage) : Math.max(1, startPage);

  const debounced = useDebouncedValue(
    { position, startAt, skipFirstPage, effectiveStartPage, fontSize, format, color, activePage },
    140,
  );

  useEffect(() => {
    const canvas = overlayCanvasRef.current;
    const bg = preview.rendered;
    if (!canvas || !bg) return;
    canvas.width = bg.pdfWidth;
    canvas.height = bg.pdfHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const total = preview.pageCount || file?.pageCount || 1;
    const text = resolvePageNumberText({
      pageIndex: Math.max(0, debounced.activePage - 1),
      totalPages: total,
      format: debounced.format,
      startAt: debounced.startAt,
      skipFirstPage: debounced.skipFirstPage,
      startPage: debounced.effectiveStartPage,
    });
    if (text === null) return;

    const fs = Math.max(6, Math.min(72, debounced.fontSize));
    const margin = Math.max(fs * 1.8, 18);
    ctx.font = `500 ${fs}px Helvetica, Arial, sans-serif`;
    ctx.fillStyle = debounced.color || "#000000";
    ctx.textBaseline = "middle";
    const textW = ctx.measureText(text).width;
    const [vertical, horizontal] = debounced.position.split("-") as ["top" | "middle" | "bottom", "left" | "center" | "right"];
    const x = horizontal === "left" ? margin : horizontal === "right" ? bg.pdfWidth - textW - margin : bg.pdfWidth / 2 - textW / 2;
    const y = vertical === "top" ? margin : vertical === "middle" ? bg.pdfHeight / 2 : bg.pdfHeight - margin;
    ctx.fillText(text, x, y);
  }, [debounced, file?.pageCount, preview.pageCount, preview.rendered]);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setActivePage(1);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const { handoffNotice: pnHandoff, dismissHandoff: dismissPnHandoff } = usePdfHandoff("page-numbers", chooseFile);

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
        skipFirstPage,
        startPage: effectiveStartPage,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "Adding page numbers failed.", "页码添加失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, effectiveStartPage, file, fontSize, format, locale, position, skipFirstPage, startAt]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {pnHandoff ? (
          <HandoffBanner locale={locale} sourceSlug={pnHandoff.sourceSlug} filename={pnHandoff.filename} onDismiss={dismissPnHandoff} />
        ) : null}
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setActivePage(1); }} /> : null}

        {file ? (
          <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
            <PdfPreviewPager locale={locale} pageNumber={activePage} pageCount={preview.pageCount || file.pageCount || 1} onChange={setActivePage} />
            {preview.rendered ? (
              <div className="flex justify-center overflow-hidden bg-slate-100 p-2">
                <div className="relative inline-block max-w-full shadow">
                  <img src={preview.rendered.dataUrl} alt="" className="block max-h-[420px] w-auto max-w-full select-none" />
                  <canvas ref={overlayCanvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />
                </div>
              </div>
            ) : preview.loading ? (
              <p className="py-10 text-center text-xs text-slate-500">{label(locale, "Loading preview...", "正在加载预览...")}</p>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex items-start gap-2.5 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={skipFirstPage}
              onChange={(event) => {
                const checked = event.target.checked;
                setSkipFirstPage(checked);
                if (checked && startPage < 2) setStartPage(2);
                if (!checked && startPage === 2) setStartPage(1);
                if (checked && activePage === 1 && (file?.pageCount || 1) > 1) setActivePage(2);
              }}
              className="mt-1 h-4 w-4 accent-teal-600"
            />
            <span>{label(locale, "Skip cover / first page", "跳过封面 / 首页")}</span>
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Start numbering on page", "从第几页开始编号")}</span>
            <input
              className={inputClass}
              type="number"
              min={skipFirstPage ? 2 : 1}
              max={file?.pageCount || 9999}
              value={effectiveStartPage}
              onChange={(event) => {
                const next = Math.max(1, Math.trunc(Number(event.target.value) || 1));
                setStartPage(next);
                setSkipFirstPage(next >= 2);
              }}
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Start number", "起始页码值")}</span>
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
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {pageNumberFormats.map((item) => (
              <button key={item} type="button" onClick={() => setFormat(item)} className={format === item ? activeCompactButtonClass : compactButtonClass}>
                {pageNumberFormatLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid grid-cols-3 gap-2">
            {pageNumberPositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {pageNumberPositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Adding page numbers...", "正在添加页码...") : label(locale, "Add Page Numbers", "添加页码")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "numbered"}.zip`} />
    </div>
  );
}

interface PlacedAnnotation extends PdfTextAnnotationItem {
  id: string;
}

const MAX_HISTORY = 40;

export function EditPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [text, setText] = useState("Approved");
  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [xPercent, setXPercent] = useState(12);
  const [yPercent, setYPercent] = useState(82);
  const [fontSize, setFontSize] = useState(18);
  const [color, setColor] = useState("#111827");

  const [placed, setPlaced] = useState<PlacedAnnotation[]>([]);
  const [history, setHistory] = useState<PlacedAnnotation[][]>([[]]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const preview = usePdfPreviewPages(file?.file || null, pageNumber, 1.0);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const hasNonWinAnsi = findNonWinAnsiChars(text).length > 0 || placed.some((a) => findNonWinAnsiChars(a.text).length > 0);

  const pushPlaced = useCallback((next: PlacedAnnotation[]) => {
    setPlaced(next);
    setHistory((prev) => {
      const sliced = prev.slice(0, historyIndex + 1);
      const updated = [...sliced, next];
      if (updated.length > MAX_HISTORY) updated.shift();
      return updated;
    });
    setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
    setResult(null);
  }, [historyIndex]);

  const undo = () => {
    if (historyIndex <= 0) return;
    const nextIdx = historyIndex - 1;
    setHistoryIndex(nextIdx);
    setPlaced(history[nextIdx] || []);
    setResult(null);
  };

  const redo = () => {
    if (historyIndex >= history.length - 1) return;
    const nextIdx = historyIndex + 1;
    setHistoryIndex(nextIdx);
    setPlaced(history[nextIdx] || []);
    setResult(null);
  };

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setPageNumber(1);
    setPlaced([]);
    setHistory([[]]);
    setHistoryIndex(0);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const handlePreviewClick = (event: React.MouseEvent<HTMLDivElement>) => {
    const wrap = previewWrapRef.current;
    if (!wrap || !preview.rendered) return;
    const rect = wrap.getBoundingClientRect();
    const pdfPt = canvasPointToPdfPoint({
      canvasX: event.clientX - rect.left,
      canvasY: event.clientY - rect.top,
      canvasWidth: rect.width,
      canvasHeight: rect.height,
      pageWidth: preview.rendered.pdfWidth,
      pageHeight: preview.rendered.pdfHeight,
    });
    const nextX = Math.round((pdfPt.x / Math.max(1, preview.rendered.pdfWidth)) * 100);
    const nextY = Math.round((pdfPt.y / Math.max(1, preview.rendered.pdfHeight)) * 100);
    setXPercent(nextX);
    setYPercent(nextY);

    if (text.trim()) {
      const nextItem: PlacedAnnotation = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: text.trim(),
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        xPercent: nextX,
        yPercent: nextY,
        fontSize,
        color,
      };
      pushPlaced([...placed, nextItem]);
    }
  };

  const removePlaced = (id: string) => {
    pushPlaced(placed.filter((item) => item.id !== id));
  };

  const run = useCallback(async () => {
    if (!file) return;
    const effectiveList: PdfTextAnnotationItem[] = placed.length
      ? placed.map((item) => {
          const needsOverlay = findNonWinAnsiChars(item.text).length > 0;
          return {
            text: item.text,
            pageNumber: item.pageNumber,
            xPercent: item.xPercent,
            yPercent: item.yPercent,
            fontSize: item.fontSize,
            color: item.color,
            overlayImage: needsOverlay ? renderTextOverlayPng({ text: item.text, fontSize: item.fontSize, color: item.color, scale: 3, fontWeight: "500" }) || undefined : undefined,
          };
        })
      : [{
          text,
          pageNumber: pageScope === "page" ? pageNumber : undefined,
          xPercent,
          yPercent,
          fontSize,
          color,
          overlayImage: findNonWinAnsiChars(text).length > 0
            ? renderTextOverlayPng({ text, fontSize, color, scale: 3, fontWeight: "500" }) || undefined
            : undefined,
        }];

    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await addTextAnnotationToPdf(await file.file.arrayBuffer(), {
        text: effectiveList[0]?.text || "",
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        xPercent,
        yPercent,
        fontSize,
        color,
        annotations: effectiveList,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF editing failed.", "PDF 编辑失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, locale, pageNumber, pageScope, placed, text, xPercent, yPercent]);

  const currentPageAnnotations = placed.filter((item) => !item.pageNumber || item.pageNumber === pageNumber);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setPlaced([]); setHistory([[]]); setHistoryIndex(0); setResult(null); }} /> : null}

        {file ? (
          <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex-1">
                <PdfPreviewPager
                  locale={locale}
                  pageNumber={pageNumber}
                  pageCount={preview.pageCount || file.pageCount || 1}
                  onChange={setPageNumber}
                  title={label(locale, "Click preview to place text", "点击预览页直接放置文字")}
                />
              </div>
              <div className="flex gap-1.5">
                <button type="button" disabled={historyIndex <= 0} onClick={undo} className={`${secondaryButtonClass} px-2.5 py-1 text-xs`}>
                  {label(locale, "Undo", "撤销")}
                </button>
                <button type="button" disabled={historyIndex >= history.length - 1} onClick={redo} className={`${secondaryButtonClass} px-2.5 py-1 text-xs`}>
                  {label(locale, "Redo", "重做")}
                </button>
              </div>
            </div>
            {preview.rendered ? (
              <div className="flex justify-center overflow-hidden bg-slate-100 p-2">
                <div
                  ref={previewWrapRef}
                  onClick={handlePreviewClick}
                  className="relative inline-block max-w-full cursor-crosshair select-none shadow"
                >
                  <img src={preview.rendered.dataUrl} alt="" draggable={false} className="block max-h-[460px] w-auto max-w-full select-none" />
                  {/* 显示已放置标注 */}
                  {currentPageAnnotations.map((item) => (
                    <span
                      key={item.id}
                      style={{
                        left: `${item.xPercent}%`,
                        bottom: `${item.yPercent}%`,
                        color: item.color,
                        fontSize: `${Math.max(10, Math.round(item.fontSize * 0.72))}px`,
                      }}
                      className="pointer-events-none absolute whitespace-nowrap rounded border border-teal-400/70 bg-white/60 px-1 leading-tight font-medium shadow-sm"
                    >
                      {item.text}
                    </span>
                  ))}
                  {/* 尚未点击放置时预览当前滑块位置 */}
                  {!placed.length && text.trim() ? (
                    <span
                      style={{
                        left: `${xPercent}%`,
                        bottom: `${yPercent}%`,
                        color,
                        fontSize: `${Math.max(10, Math.round(fontSize * 0.72))}px`,
                      }}
                      className="pointer-events-none absolute whitespace-nowrap rounded border border-dashed border-teal-600 bg-teal-50/70 px-1 leading-tight font-medium"
                    >
                      {text}
                    </span>
                  ) : null}
                </div>
              </div>
            ) : preview.loading ? (
              <p className="py-10 text-center text-xs text-slate-500">{label(locale, "Loading preview...", "正在加载预览...")}</p>
            ) : null}
            {placed.length > 0 ? (
              <div className="max-h-32 space-y-1 overflow-auto rounded border border-slate-200 bg-slate-50 p-2 text-xs">
                {placed.map((item) => (
                  <div key={item.id} className="flex items-center justify-between gap-2 rounded bg-white px-2 py-1">
                    <span className="truncate font-semibold text-slate-800">
                      {item.text} · {item.pageNumber ? `P${item.pageNumber}` : label(locale, "All", "全部")} ({item.xPercent}%, {item.yPercent}%)
                    </span>
                    <button type="button" onClick={() => removePlaced(item.id)} className="font-bold text-red-600 hover:underline">
                      {label(locale, "Remove", "删")}
                    </button>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Annotation text", "标注文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => { setText(event.target.value); setError(""); }} placeholder={label(locale, "Enter English or CJK text", "输入英文或中文标注")} />
          {hasNonWinAnsi ? overlayNoticeBanner(locale) : null}
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid grid-cols-2 gap-2">
            <button type="button" onClick={() => setPageScope("page")} className={pageScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "One page", "指定页面")}
            </button>
            <button type="button" onClick={() => setPageScope("all")} className={pageScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "全部页面")}
            </button>
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-4">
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || (!placed.length && !text.trim()) || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating edited PDF...", "正在生成编辑后的 PDF...") : label(locale, "Create Edited PDF", "生成编辑后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "edited"}.zip`} />
    </div>
  );
}

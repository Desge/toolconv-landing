"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { cropPdfFile, getPdfPageCount } from "@/lib/pdf-lazy";
import {
  canvasRectToCropMargins,
  cropMarginsToCanvasRect,
  updateCropRect,
  type CropHandle,
  type PdfCropMargins,
  type PdfProcessResult,
  type Rect,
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
  pdfAccept,
  primaryButtonClass,
  safePdfName,
  secondaryButtonClass,
  type PdfInputFile,
} from "./shared";

const HANDLE_CURSORS: Record<Exclude<CropHandle, "move">, string> = {
  nw: "nwse-resize",
  n: "ns-resize",
  ne: "nesw-resize",
  e: "ew-resize",
  se: "nwse-resize",
  s: "ns-resize",
  sw: "nesw-resize",
  w: "ew-resize",
};

const HANDLE_LIST: Array<{ handle: Exclude<CropHandle, "move">; className: string }> = [
  { handle: "nw", className: "-left-2 -top-2" },
  { handle: "n", className: "left-1/2 -top-2 -translate-x-1/2" },
  { handle: "ne", className: "-right-2 -top-2" },
  { handle: "e", className: "-right-2 top-1/2 -translate-y-1/2" },
  { handle: "se", className: "-bottom-2 -right-2" },
  { handle: "s", className: "-bottom-2 left-1/2 -translate-x-1/2" },
  { handle: "sw", className: "-bottom-2 -left-2" },
  { handle: "w", className: "-left-2 top-1/2 -translate-y-1/2" },
];

export function CropPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [activePage, setActivePage] = useState(1);
  const [margins, setMargins] = useState<Omit<PdfCropMargins, "baseName" | "pageNumber">>({
    top: 36,
    right: 36,
    bottom: 36,
    left: 36,
  });
  const [applyScope, setApplyScope] = useState<"all" | "page">("all");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const preview = usePdfPreviewPages(file?.file || null, activePage, 1.0);
  const containerRef = useRef<HTMLDivElement>(null);
  const [displaySize, setDisplaySize] = useState({ width: 0, height: 0 });
  const dragRef = useRef<{
    handle: CropHandle;
    startClientX: number;
    startClientY: number;
    startRect: Rect;
    boxWidth: number;
    boxHeight: number;
  } | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      setDisplaySize({ width: rect.width, height: rect.height });
    };
    sync();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, [preview.rendered]);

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

  const updateMargin = (key: "top" | "right" | "bottom" | "left", value: string) => {
    const next = Math.max(0, Number(value) || 0);
    setMargins((current) => ({ ...current, [key]: next }));
  };

  const applyPreset = (value: number) => {
    setMargins({ top: value, right: value, bottom: value, left: value });
  };

  const pageWidth = preview.rendered?.pdfWidth || 595.28;
  const pageHeight = preview.rendered?.pdfHeight || 841.89;
  const canvasWidth = displaySize.width || preview.rendered?.width || 1;
  const canvasHeight = displaySize.height || preview.rendered?.height || 1;

  const cropRect = cropMarginsToCanvasRect({
    margins,
    pageWidth,
    pageHeight,
    canvasWidth,
    canvasHeight,
  });

  const startDrag = (event: React.PointerEvent, handle: CropHandle) => {
    event.preventDefault();
    event.stopPropagation();
    const container = containerRef.current;
    if (!container || !preview.rendered) return;
    const bounds = container.getBoundingClientRect();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    dragRef.current = {
      handle,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startRect: cropMarginsToCanvasRect({
        margins,
        pageWidth: preview.rendered.pdfWidth,
        pageHeight: preview.rendered.pdfHeight,
        canvasWidth: bounds.width,
        canvasHeight: bounds.height,
      }),
      boxWidth: bounds.width,
      boxHeight: bounds.height,
    };
  };

  const moveDrag = (event: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag || !preview.rendered) return;
    event.preventDefault();
    const nextRect = updateCropRect({
      startRect: drag.startRect,
      handle: drag.handle,
      dx: event.clientX - drag.startClientX,
      dy: event.clientY - drag.startClientY,
      containerWidth: drag.boxWidth,
      containerHeight: drag.boxHeight,
      minSize: 20,
    });
    const nextMargins = canvasRectToCropMargins({
      rect: nextRect,
      pageWidth: preview.rendered.pdfWidth,
      pageHeight: preview.rendered.pdfHeight,
      canvasWidth: drag.boxWidth,
      canvasHeight: drag.boxHeight,
    });
    setMargins(nextMargins);
  };

  const endDrag = () => {
    dragRef.current = null;
  };

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await cropPdfFile(await file.file.arrayBuffer(), {
        ...margins,
        pageNumber: applyScope === "page" ? activePage : undefined,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF crop failed.", "PDF 裁剪失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [activePage, applyScope, file, locale, margins]);

  const outWidthPt = Math.max(0, Math.round(pageWidth - margins.left - margins.right));
  const outHeightPt = Math.max(0, Math.round(pageHeight - margins.top - margins.bottom));

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setActivePage(1); }} /> : null}

        {file ? (
          <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
            <PdfPreviewPager
              locale={locale}
              pageNumber={activePage}
              pageCount={preview.pageCount || file.pageCount || 1}
              onChange={setActivePage}
              title={label(locale, "Drag crop box or handles", "拖动裁剪框或 8 向手柄")}
            />
            {preview.loading && !preview.rendered ? (
              <p className="py-12 text-center text-xs text-slate-500">{label(locale, "Loading page preview...", "正在加载页面预览...")}</p>
            ) : preview.error ? (
              <p className="py-6 text-center text-xs font-semibold text-red-600">{preview.error}</p>
            ) : preview.rendered ? (
              <div className="flex justify-center overflow-hidden bg-slate-100 p-2">
                <div
                  ref={containerRef}
                  className="relative inline-block max-w-full select-none touch-none shadow"
                  style={{ touchAction: "none" }}
                  onPointerMove={moveDrag}
                  onPointerUp={endDrag}
                  onPointerCancel={endDrag}
                >
                  <img
                    src={preview.rendered.dataUrl}
                    alt={label(locale, `Page ${activePage}`, `第 ${activePage} 页`)}
                    draggable={false}
                    className="block max-h-[520px] w-auto max-w-full select-none"
                    onLoad={() => {
                      const el = containerRef.current;
                      if (el) {
                        const r = el.getBoundingClientRect();
                        setDisplaySize({ width: r.width, height: r.height });
                      }
                    }}
                  />
                  {/* 四周半透明遮罩 */}
                  <div className="pointer-events-none absolute inset-x-0 top-0 bg-slate-900/45" style={{ height: cropRect.y }} />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-slate-900/45" style={{ top: cropRect.y + cropRect.height }} />
                  <div className="pointer-events-none absolute left-0 bg-slate-900/45" style={{ top: cropRect.y, height: cropRect.height, width: cropRect.x }} />
                  <div className="pointer-events-none absolute right-0 bg-slate-900/45" style={{ top: cropRect.y, height: cropRect.height, left: cropRect.x + cropRect.width }} />

                  {/* 可拖拽裁剪框 */}
                  <div
                    role="region"
                    aria-label={label(locale, "Crop selection area", "裁剪选区")}
                    className="absolute cursor-move border-2 border-teal-500"
                    style={{
                      left: cropRect.x,
                      top: cropRect.y,
                      width: cropRect.width,
                      height: cropRect.height,
                      touchAction: "none",
                    }}
                    onPointerDown={(event) => startDrag(event, "move")}
                  >
                    {/* 三分线参考 */}
                    <div className="pointer-events-none absolute inset-y-0 left-1/3 border-l border-dashed border-teal-300/80" />
                    <div className="pointer-events-none absolute inset-y-0 left-2/3 border-l border-dashed border-teal-300/80" />
                    <div className="pointer-events-none absolute inset-x-0 top-1/3 border-t border-dashed border-teal-300/80" />
                    <div className="pointer-events-none absolute inset-x-0 top-2/3 border-t border-dashed border-teal-300/80" />
                    <span className="pointer-events-none absolute bottom-1 right-1 rounded bg-teal-700/85 px-1.5 py-0.5 text-[10px] font-bold text-white">
                      {outWidthPt} × {outHeightPt} pt
                    </span>

                    {HANDLE_LIST.map(({ handle, className }) => (
                      <div
                        key={handle}
                        onPointerDown={(event) => startDrag(event, handle)}
                        style={{ cursor: HANDLE_CURSORS[handle], touchAction: "none" }}
                        className={`absolute h-4 w-4 rounded-sm border-2 border-white bg-teal-600 shadow ${className}`}
                        aria-label={`${handle} handle`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply crop to", "应用范围")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setApplyScope("all")} className={applyScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "应用到全部页")}
            </button>
            <button type="button" onClick={() => setApplyScope("page")} className={applyScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, `Current page only (${activePage})`, `仅当前页（第 ${activePage} 页）`)}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["top", "right", "bottom", "left"] as const).map((key) => (
            <label key={key}>
              <span className="mb-1.5 block text-sm font-bold text-slate-700">
                {key === "top" ? label(locale, "Top (pt)", "上 (pt)") : key === "right" ? label(locale, "Right (pt)", "右 (pt)") : key === "bottom" ? label(locale, "Bottom (pt)", "下 (pt)") : label(locale, "Left (pt)", "左 (pt)")}
              </span>
              <input className={inputClass} type="number" min={0} max={9999} value={margins[key]} onChange={(event) => updateMargin(key, event.target.value)} />
            </label>
          ))}
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Margins use PDF points (72 pt = 1 in). Output box updates in real time as you drag.", "边距单位为 PDF points（72 pt = 1 英寸）。拖动框体或手柄时与数值实时双向同步。")}
        </p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[0, 18, 36, 72].map((value) => (
            <button key={value} type="button" onClick={() => applyPreset(value)} className={secondaryButtonClass}>
              {value === 0 ? label(locale, "Reset", "不裁剪") : `${value} pt`}
            </button>
          ))}
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Cropping...", "裁剪中...") : label(locale, "Crop PDF", "裁剪 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} sourceSlug="crop-pdf" zipName={`${file ? safePdfName(file.file) : "cropped"}.zip`} />
    </div>
  );
}

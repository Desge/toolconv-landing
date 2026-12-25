"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { addSignatureToPdf, getPdfPageCount } from "@/lib/pdf-lazy";
import {
  SIGNATURE_FONT_STACKS,
  canvasRectToPdfRect,
  findNonWinAnsiChars,
  renderSignatureOverlayPng,
  type PdfProcessResult,
  type PdfSignatureFontStyle,
  type PdfSignaturePosition,
  type Rect,
} from "@/lib/pdf-processing";
import { PdfPreviewPager, usePdfPreviewPages } from "./PdfPreviewFrame";
import { HandoffBanner } from "@/components/tools/HandoffBanner";
import { usePdfHandoff } from "./usePdfHandoff";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  createPdfInput,
  findPdf,
  formatFileSize,
  inputClass,
  label,
  pdfAccept,
  primaryButtonClass,
  readImage,
  safePdfName,
  secondaryButtonClass,
  signaturePositionLabel,
  type ImageInputFile,
  type PdfInputFile,
} from "./shared";

const signaturePositions: PdfSignaturePosition[] = ["bottom-right", "bottom-left", "top-right", "top-left", "center"];
const FONT_OPTIONS: Array<{ value: PdfSignatureFontStyle; en: string; zh: string }> = [
  { value: "cursive", en: "Cursive", zh: "手写连笔" },
  { value: "handwriting", en: "Handwriting", zh: "自然手写" },
  { value: "elegant", en: "Elegant", zh: "优雅衬线" },
  { value: "simple", en: "Simple", zh: "简洁无衬线" },
];

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer {
  const encoded = dataUrl.split(",")[1] || "";
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

export function SignPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<"draw" | "type" | "image">("draw");
  const [signatureText, setSignatureText] = useState("Your Name");
  const [fontStyle, setFontStyle] = useState<PdfSignatureFontStyle>("cursive");
  const [penColor, setPenColor] = useState("#111827");
  const [penWidth, setPenWidth] = useState(3);
  const [drawnDataUrl, setDrawnDataUrl] = useState<string | null>(null);
  const [signatureImage, setSignatureImage] = useState<ImageInputFile | null>(null);

  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [position, setPosition] = useState<PdfSignaturePosition>("bottom-right");
  const [fontSize, setFontSize] = useState(32);
  const [opacity, setOpacity] = useState(0.95);
  const [imageWidthPercent, setImageWidthPercent] = useState(24);
  const [includeDate, setIncludeDate] = useState(true);
  const [dateText, setDateText] = useState(new Date().toISOString().slice(0, 10));

  const [placedRect, setPlacedRect] = useState<Rect | null>(null);
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const previewWrapRef = useRef<HTMLDivElement>(null);
  const dragBoxRef = useRef<{
    kind: "move" | "resize";
    startX: number;
    startY: number;
    startRect: Rect;
    boundsW: number;
    boundsH: number;
  } | null>(null);

  const preview = usePdfPreviewPages(file?.file || null, pageNumber, 1.0);

  const chooseFile = useCallback((newFiles: File[]) => {
    const selected = findPdf(newFiles);
    if (!selected) return;
    const item = createPdfInput(selected);
    setFile(item);
    setPageNumber(1);
    setPlacedRect(null);
    setResult(null);
    setError("");
    void selected.arrayBuffer()
      .then((buffer) => getPdfPageCount(buffer))
      .then((pageCount) => setFile({ ...item, status: "ready", pageCount }))
      .catch(() => setFile({ ...item, status: "error" }));
  }, []);

  const { handoffNotice, dismissHandoff } = usePdfHandoff("sign-pdf", chooseFile);

  const chooseSignatureImage = useCallback(async (newFiles: File[]) => {
    const selected = newFiles.find((item) => /image\/(png|jpeg)/.test(item.type) || /\.(png|jpe?g)$/i.test(item.name));
    if (!selected) return;
    setError("");
    setResult(null);
    try {
      setSignatureImage(await readImage(selected));
      setMode("image");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "Signature image loading failed.", "签名图片读取失败。"));
    }
  }, [locale]);

  // 手写画板坐标换算
  const getCanvasPoint = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = drawCanvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / Math.max(1, rect.width)) * canvas.width,
      y: ((event.clientY - rect.top) / Math.max(1, rect.height)) * canvas.height,
    };
  };

  const handleDrawDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const canvas = drawCanvasRef.current;
    const point = getCanvasPoint(event);
    if (!canvas || !point) return;
    canvas.setPointerCapture?.(event.pointerId);
    isDrawingRef.current = true;
    lastPointRef.current = point;
  };

  const handleDrawMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current) return;
    event.preventDefault();
    const canvas = drawCanvasRef.current;
    const ctx = canvas?.getContext("2d");
    const point = getCanvasPoint(event);
    if (!canvas || !ctx || !point || !lastPointRef.current) return;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penWidth;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPointRef.current = point;
  };

  const handleDrawUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = drawCanvasRef.current;
    if (canvas) {
      setDrawnDataUrl(canvas.toDataURL("image/png"));
    }
  };

  const clearDrawCanvas = () => {
    const canvas = drawCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      ctx?.clearRect(0, 0, canvas.width, canvas.height);
    }
    setDrawnDataUrl(null);
  };

  // 生成实时预览签名图（手写 / 文字 / 上传）
  const activeSignaturePreview = (() => {
    if (mode === "draw") return drawnDataUrl;
    if (mode === "image") return signatureImage?.dataUrl || null;
    if (!signatureText.trim()) return null;
    return null;
  })();

  const hasNonWinAnsi = mode === "type" && findNonWinAnsiChars(`${signatureText}${includeDate ? dateText : ""}`).length > 0;

  // 预览页点击放置签名
  const handlePreviewClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (dragBoxRef.current) return;
    const container = previewWrapRef.current;
    if (!container) return;
    const bounds = container.getBoundingClientRect();
    const defaultW = Math.min(180, bounds.width * 0.34);
    const defaultH = Math.max(44, defaultW * 0.36);
    const x = Math.max(0, Math.min(bounds.width - defaultW, event.clientX - bounds.left - defaultW / 2));
    const y = Math.max(0, Math.min(bounds.height - defaultH, event.clientY - bounds.top - defaultH / 2));
    setPlacedRect({ x, y, width: defaultW, height: defaultH });
  };

  const startBoxDrag = (event: React.PointerEvent, kind: "move" | "resize") => {
    if (!placedRect || !previewWrapRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    const bounds = previewWrapRef.current.getBoundingClientRect();
    (event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId);
    dragBoxRef.current = {
      kind,
      startX: event.clientX,
      startY: event.clientY,
      startRect: { ...placedRect },
      boundsW: bounds.width,
      boundsH: bounds.height,
    };
  };

  const moveBoxDrag = (event: React.PointerEvent) => {
    const drag = dragBoxRef.current;
    if (!drag) return;
    event.preventDefault();
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (drag.kind === "move") {
      const x = Math.max(0, Math.min(drag.boundsW - drag.startRect.width, drag.startRect.x + dx));
      const y = Math.max(0, Math.min(drag.boundsH - drag.startRect.height, drag.startRect.y + dy));
      setPlacedRect({ ...drag.startRect, x, y });
    } else {
      const width = Math.max(48, Math.min(drag.boundsW - drag.startRect.x, drag.startRect.width + dx));
      const height = Math.max(24, Math.min(drag.boundsH - drag.startRect.y, drag.startRect.height + dy));
      setPlacedRect({ ...drag.startRect, width, height });
    }
  };

  const endBoxDrag = () => {
    window.setTimeout(() => {
      dragBoxRef.current = null;
    }, 0);
  };

  // 切换 PDF 页面时如果已放置签名则保留相对坐标并确保未越界
  useEffect(() => {
    if (!placedRect || !previewWrapRef.current) return;
    const bounds = previewWrapRef.current.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    setPlacedRect((prev) => {
      if (!prev) return null;
      const w = Math.min(prev.width, bounds.width);
      const h = Math.min(prev.height, bounds.height);
      return {
        x: Math.max(0, Math.min(bounds.width - w, prev.x)),
        y: Math.max(0, Math.min(bounds.height - h, prev.y)),
        width: w,
        height: h,
      };
    });
  }, [pageNumber]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);

    try {
      const containerBounds = previewWrapRef.current?.getBoundingClientRect();
      const placement = placedRect && preview.rendered && containerBounds && containerBounds.width > 0
        ? canvasRectToPdfRect({
            rect: placedRect,
            canvasWidth: containerBounds.width,
            canvasHeight: containerBounds.height,
            pageWidth: preview.rendered.pdfWidth,
            pageHeight: preview.rendered.pdfHeight,
          })
        : undefined;

      if (mode === "draw") {
        if (!drawnDataUrl) throw new Error(label(locale, "Draw your signature first.", "请先在画板中手写签名。"));
        setResult(await addSignatureToPdf(await file.file.arrayBuffer(), {
          image: { bytes: dataUrlToArrayBuffer(drawnDataUrl), mime: "image/png" },
          pageNumber: pageScope === "page" ? pageNumber : undefined,
          position,
          fontSize,
          color: penColor,
          opacity,
          imageWidthPercent,
          placement,
          baseName: safePdfName(file.file),
        }));
      } else if (mode === "image") {
        if (!signatureImage) throw new Error(label(locale, "Upload a signature image first.", "请先上传签名图片。"));
        const imageMime = signatureImage.file.type || (signatureImage.file.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg");
        setResult(await addSignatureToPdf(await file.file.arrayBuffer(), {
          image: { bytes: await signatureImage.file.arrayBuffer(), mime: imageMime },
          pageNumber: pageScope === "page" ? pageNumber : undefined,
          position,
          fontSize,
          color: penColor,
          opacity,
          imageWidthPercent,
          placement,
          baseName: safePdfName(file.file),
        }));
      } else {
        const useOverlay = hasNonWinAnsi || fontStyle !== "simple";
        const date = includeDate ? dateText.trim() : "";
        const overlayImage = useOverlay
          ? renderSignatureOverlayPng({ text: signatureText, fontStyle, color: penColor, fontSize, subText: date || undefined }) || undefined
          : undefined;
        setResult(await addSignatureToPdf(await file.file.arrayBuffer(), {
          text: signatureText,
          textFontFamily: fontStyle,
          overlayImage,
          pageNumber: pageScope === "page" ? pageNumber : undefined,
          position,
          fontSize,
          color: penColor,
          opacity,
          imageWidthPercent,
          includeDate,
          dateText,
          placement,
          baseName: safePdfName(file.file),
        }));
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF signing failed.", "PDF 签名失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [dateText, drawnDataUrl, file, fontSize, fontStyle, hasNonWinAnsi, imageWidthPercent, includeDate, locale, mode, opacity, pageNumber, pageScope, penColor, placedRect, position, preview.rendered, signatureImage, signatureText]);

  const canRun = Boolean(file) && !isProcessing && (
    (mode === "draw" && Boolean(drawnDataUrl)) ||
    (mode === "image" && Boolean(signatureImage)) ||
    (mode === "type" && Boolean(signatureText.trim()))
  );

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {handoffNotice ? (
          <HandoffBanner locale={locale} sourceSlug={handoffNotice.sourceSlug} filename={handoffNotice.filename} onDismiss={dismissHandoff} />
        ) : null}
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setPlacedRect(null); setResult(null); }} /> : null}

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Signature method", "签名方式")}</p>
          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => setMode("draw")} className={mode === "draw" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Draw", "手写画板")}
            </button>
            <button type="button" onClick={() => setMode("type")} className={mode === "type" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Type", "输入文字")}
            </button>
            <button type="button" onClick={() => setMode("image")} className={mode === "image" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Upload", "上传图片")}
            </button>
          </div>
        </div>

        {mode === "draw" ? (
          <div className="space-y-3 rounded border border-slate-200 bg-white p-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-1.5 font-bold text-slate-700">
                  {label(locale, "Color", "颜色")}
                  <input type="color" value={penColor} onChange={(e) => setPenColor(e.target.value)} className="h-7 w-9 rounded border border-slate-300 bg-white p-0.5" />
                </label>
                <label className="flex items-center gap-1.5 font-bold text-slate-700">
                  {label(locale, "Stroke", "粗细")} {penWidth}px
                  <input type="range" min={1} max={10} value={penWidth} onChange={(e) => setPenWidth(Number(e.target.value))} className="w-20 accent-teal-600" />
                </label>
              </div>
              <button type="button" onClick={clearDrawCanvas} className={`${secondaryButtonClass} px-2.5 py-1 text-xs`}>
                {label(locale, "Clear", "清空")}
              </button>
            </div>
            <canvas
              ref={drawCanvasRef}
              width={560}
              height={180}
              onPointerDown={handleDrawDown}
              onPointerMove={handleDrawMove}
              onPointerUp={handleDrawUp}
              onPointerLeave={handleDrawUp}
              onPointerCancel={handleDrawUp}
              style={{ touchAction: "none" }}
              className="h-40 w-full cursor-crosshair rounded border-2 border-dashed border-slate-300 bg-white"
            />
            <p className="text-xs text-slate-500">
              {label(locale, "Sign above using mouse or finger. Click on the PDF preview below to place it.", "在上方使用鼠标或触摸手写签名，再点击下方 PDF 预览页放置。")}
            </p>
          </div>
        ) : null}

        {mode === "type" ? (
          <div className="space-y-3 rounded border border-slate-200 bg-white p-3">
            <label className="block">
              <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Signature text", "签名文字")}</span>
              <input className={inputClass} value={signatureText} onChange={(event) => { setSignatureText(event.target.value); setError(""); }} placeholder={label(locale, "Type your name (Latin or CJK)", "输入中英文姓名")} />
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {FONT_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setFontStyle(opt.value)}
                  className={`rounded border px-2 py-2 text-center transition ${fontStyle === opt.value ? "border-teal-600 bg-teal-50 text-teal-900 ring-1 ring-teal-500" : "border-slate-200 bg-white text-slate-700 hover:border-teal-300"}`}
                >
                  <span className="block truncate text-lg leading-7" style={{ fontFamily: SIGNATURE_FONT_STACKS[opt.value], fontStyle: opt.value === "elegant" ? "italic" : "normal", color: penColor }}>
                    {signatureText || "Sign"}
                  </span>
                  <span className="block text-[11px] font-semibold text-slate-500">{label(locale, opt.en, opt.zh)}</span>
                </button>
              ))}
            </div>
            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_140px]">
              <label className="flex items-start gap-2.5 rounded border border-slate-200 bg-slate-50 p-2.5 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={includeDate} onChange={(event) => setIncludeDate(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
                <span>{label(locale, "Add date below signature", "在签名下方添加日期")}</span>
              </label>
              <label>
                <span className="mb-1 block text-xs font-bold text-slate-700">{label(locale, "Date", "日期")}</span>
                <input className={inputClass} value={dateText} disabled={!includeDate} onChange={(event) => setDateText(event.target.value)} />
              </label>
            </div>
            {hasNonWinAnsi ? (
              <p className="rounded border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold leading-5 text-sky-900">
                {label(locale, "Non-Latin/CJK characters detected: will be written as a transparent PNG overlay (keeps original PDF text intact, overlay text is not selectable).", "检测到中文/非拉丁字符：将自动使用高清透明 PNG 贴图叠层写入，不破坏原正文，但叠加签名不可选中。")}
              </p>
            ) : null}
          </div>
        ) : null}

        {mode === "image" ? (
          <div className="space-y-3">
            <FilePicker accept=".png,.jpg,.jpeg,image/png,image/jpeg" multiple={false} labelText={label(locale, "Upload signature image", "上传签名图片")} onFiles={(files) => void chooseSignatureImage(files)} />
            {signatureImage ? (
              <div className="flex items-center justify-between gap-3 rounded border border-slate-200 bg-white p-2">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={signatureImage.dataUrl} alt="" className="h-12 w-24 shrink-0 rounded border border-slate-200 bg-white object-contain" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-950">{signatureImage.file.name}</p>
                    <p className="text-xs text-slate-500">{signatureImage.width} × {signatureImage.height} · {formatFileSize(signatureImage.file.size, locale)}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setSignatureImage(null)} className={secondaryButtonClass}>{label(locale, "Remove", "移除")}</button>
              </div>
            ) : null}
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Default width", "默认宽度")} · {imageWidthPercent}%</span>
              <input className="w-full accent-teal-600" type="range" min={8} max={70} step={1} value={imageWidthPercent} onChange={(event) => setImageWidthPercent(Number(event.target.value))} />
            </label>
          </div>
        ) : null}

        {/* PDF 页面点击放置与拖拽调整大小 */}
        {file ? (
          <div className="space-y-2 rounded border border-slate-200 bg-white p-3">
            <PdfPreviewPager
              locale={locale}
              pageNumber={pageNumber}
              pageCount={preview.pageCount || file.pageCount || 1}
              onChange={setPageNumber}
              title={label(locale, "Click preview to place, drag to move/resize", "点击预览放置签名，拖拽移动或缩放")}
            />
            {preview.rendered ? (
              <div className="flex justify-center overflow-hidden bg-slate-100 p-2">
                <div
                  ref={previewWrapRef}
                  onClick={handlePreviewClick}
                  onPointerMove={moveBoxDrag}
                  onPointerUp={endBoxDrag}
                  onPointerCancel={endBoxDrag}
                  className="relative inline-block max-w-full cursor-crosshair select-none shadow"
                  style={{ touchAction: placedRect ? "none" : "auto" }}
                >
                  <img
                    src={preview.rendered.dataUrl}
                    alt={label(locale, `Page ${pageNumber}`, `第 ${pageNumber} 页`)}
                    draggable={false}
                    className="block max-h-[480px] w-auto max-w-full select-none"
                  />
                  {placedRect ? (
                    <div
                      onPointerDown={(event) => startBoxDrag(event, "move")}
                      onClick={(event) => event.stopPropagation()}
                      style={{
                        left: placedRect.x,
                        top: placedRect.y,
                        width: placedRect.width,
                        height: placedRect.height,
                        opacity,
                        touchAction: "none",
                      }}
                      className="absolute flex cursor-move flex-col items-center justify-center rounded border-2 border-teal-600 bg-teal-50/20 p-1"
                    >
                      {activeSignaturePreview ? (
                        <img src={activeSignaturePreview} alt="" draggable={false} className="h-full w-full object-contain" />
                      ) : (
                        <span
                          className="truncate text-center leading-tight"
                          style={{
                            fontFamily: SIGNATURE_FONT_STACKS[fontStyle],
                            fontStyle: fontStyle === "elegant" ? "italic" : "normal",
                            fontSize: Math.max(12, Math.min(36, placedRect.height * 0.45)),
                            color: penColor,
                          }}
                        >
                          {signatureText || "Sign"}
                        </span>
                      )}
                      {mode === "type" && includeDate && dateText ? (
                        <span className="text-[10px] leading-none" style={{ color: penColor }}>{dateText}</span>
                      ) : null}
                      <div
                        onPointerDown={(event) => startBoxDrag(event, "resize")}
                        style={{ touchAction: "none" }}
                        className="absolute -bottom-2 -right-2 h-4 w-4 cursor-nwse-resize rounded-sm border-2 border-white bg-teal-700 shadow"
                        aria-label={label(locale, "Resize signature", "调整签名大小")}
                      />
                    </div>
                  ) : null}
                </div>
              </div>
            ) : preview.loading ? (
              <p className="py-10 text-center text-xs text-slate-500">{label(locale, "Loading preview...", "正在加载预览...")}</p>
            ) : null}
            {placedRect ? (
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{label(locale, "Custom position active (dragged on preview).", "已启用预览页自定义坐标。")}</span>
                <button type="button" onClick={() => setPlacedRect(null)} className="font-bold text-teal-700 hover:underline">
                  {label(locale, "Use preset position", "改回预设位置")}
                </button>
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="grid gap-4 md:grid-cols-2">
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
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Opacity", "透明度")} · {opacity.toFixed(2)}</span>
            <input className="mt-2 w-full accent-teal-600" type="range" min={0.1} max={1} step={0.05} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
        </div>

        <div className="grid gap-3 md:grid-cols-3">
          <label>
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Page", "页码")}</span>
            <input className={inputClass} type="number" min={1} max={file?.pageCount || 9999} disabled={pageScope === "all"} value={pageNumber} onChange={(event) => setPageNumber(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Text size", "文字字号")}</span>
            <input className={inputClass} type="number" min={8} max={96} disabled={mode !== "type"} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 32)} />
          </label>
          <label>
            <span className="mb-1.5 block text-sm font-bold text-slate-700">{label(locale, "Ink color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1 disabled:opacity-50" type="color" disabled={mode === "image"} value={penColor} onChange={(event) => setPenColor(event.target.value)} />
          </label>
        </div>

        {!placedRect ? (
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Preset position", "预设位置")}</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {signaturePositions.map((item) => (
                <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                  {signaturePositionLabel(locale, item)}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Signing PDF...", "正在签名 PDF...") : label(locale, "Create Signed PDF", "生成签名 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "signed"}.zip`} />
    </div>
  );
}

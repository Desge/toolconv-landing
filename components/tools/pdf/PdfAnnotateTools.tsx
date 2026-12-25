"use client";

import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  addPageNumbersToPdf,
  addSignatureToPdf,
  addTextAnnotationToPdf,
  addWatermarkToPdf,
  getPdfPageCount,
} from "@/lib/pdf-lazy";
import {
  findNonWinAnsiChars,
  type PdfPageNumberFormat,
  type PdfPageNumberPosition,
  type PdfProcessResult,
  type PdfSignaturePosition,
  type PdfWatermarkFont,
  type PdfWatermarkPosition,
} from "@/lib/pdf-processing";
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
  pageNumberFormatLabel,
  pageNumberPositionLabel,
  pdfAccept,
  primaryButtonClass,
  readImage,
  safePdfName,
  secondaryButtonClass,
  signaturePositionLabel,
  watermarkPositionLabel,
  type ImageInputFile,
  type PdfInputFile,
} from "./shared";

const watermarkPositions: PdfWatermarkPosition[] = ["center", "top-left", "top-right", "bottom-left", "bottom-right", "tile"];
const pageNumberPositions: PdfPageNumberPosition[] = ["top-left", "top-center", "top-right", "middle-left", "middle-center", "middle-right", "bottom-left", "bottom-center", "bottom-right"];
const pageNumberFormats: PdfPageNumberFormat[] = ["digits", "pageX", "xOfN", "dash"];
const signaturePositions: PdfSignaturePosition[] = ["bottom-right", "bottom-left", "top-right", "top-left", "center"];

function nonWinAnsiWarning(locale: Locale, chars: string[], allowImageHint: boolean): string {
  const sample = chars.slice(0, 6).join(" ");
  if (allowImageHint) {
    return label(
      locale,
      `Built-in standard PDF fonts do not support non-Latin/CJK characters (${sample}). Use English/Latin text, or switch to an image signature/watermark.`,
      `内置标准 PDF 字体暂不支持中文/CJK 或特殊符号（${sample}），请改用英文/拉丁字符，或改用图片水印/图片签名。`,
    );
  }
  return label(
    locale,
    `Built-in standard PDF fonts do not support non-Latin/CJK characters (${sample}). Please use English/Latin characters.`,
    `内置标准 PDF 字体暂不支持中文/CJK 或特殊符号（${sample}），请改用英文/拉丁字符。`,
  );
}

export function WatermarkPdfTool({ locale }: { locale: Locale }) {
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
    const unsupported = findNonWinAnsiChars(text);
    if (unsupported.length) {
      setError(nonWinAnsiWarning(locale, unsupported, true));
      return;
    }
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
      setError(reason instanceof Error ? reason.message : label(locale, "Watermark failed.", "水印添加失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontFamily, fontSize, locale, opacity, position, rotation, text]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Watermark text", "水印文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => { setText(event.target.value); setError(""); }} placeholder="CONFIDENTIAL" />
          {findNonWinAnsiChars(text).length > 0 ? (
            <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-900">
              {nonWinAnsiWarning(locale, findNonWinAnsiChars(text), true)}
            </p>
          ) : null}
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
            <input className="w-full accent-teal-600" type="range" min={0.05} max={0.8} step={0.01} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1" type="color" value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {watermarkPositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {watermarkPositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || findNonWinAnsiChars(text).length > 0 || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Adding watermark...", "正在添加水印...") : label(locale, "Add Watermark", "添加水印")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "watermarked"}.zip`} />
    </div>
  );
}

export function PageNumbersPdfTool({ locale }: { locale: Locale }) {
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
      setResult(await addPageNumbersToPdf(await file.file.arrayBuffer(), {
        position,
        startAt,
        fontSize,
        format,
        color,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "Adding page numbers failed.", "页码添加失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, format, locale, position, startAt]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid gap-4 md:grid-cols-3">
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
          <div className="grid gap-2 sm:grid-cols-4">
            {pageNumberFormats.map((item) => (
              <button key={item} type="button" onClick={() => setFormat(item)} className={format === item ? activeCompactButtonClass : compactButtonClass}>
                {pageNumberFormatLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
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

export function EditPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  // 内置标准字体仅支持 WinAnsi 字符，默认示例统一使用英文避免中文页面开箱即报错。
  const [text, setText] = useState("Approved");
  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [xPercent, setXPercent] = useState(12);
  const [yPercent, setYPercent] = useState(12);
  const [fontSize, setFontSize] = useState(18);
  const [color, setColor] = useState("#111827");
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
    const unsupported = findNonWinAnsiChars(text);
    if (unsupported.length) {
      setError(nonWinAnsiWarning(locale, unsupported, false));
      return;
    }
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await addTextAnnotationToPdf(await file.file.arrayBuffer(), {
        text,
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        xPercent,
        yPercent,
        fontSize,
        color,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF editing failed.", "PDF 编辑失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, locale, pageNumber, pageScope, text, xPercent, yPercent]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Annotation text", "标注文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => { setText(event.target.value); setError(""); }} placeholder={label(locale, "Enter English/Latin text", "输入英文或拉丁字符")} />
          {findNonWinAnsiChars(text).length > 0 ? (
            <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-900">
              {nonWinAnsiWarning(locale, findNonWinAnsiChars(text), false)}
            </p>
          ) : null}
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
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
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Position uses PDF coordinates: X is left to right, Y is bottom to top.", "位置使用 PDF 坐标：X 从左到右，Y 从下到上。")}
        </p>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || findNonWinAnsiChars(text).length > 0 || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating edited PDF...", "正在生成编辑后的 PDF...") : label(locale, "Create Edited PDF", "生成编辑后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "edited"}.zip`} />
    </div>
  );
}

export function SignPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [signatureText, setSignatureText] = useState("Your Name");
  const [signatureImage, setSignatureImage] = useState<ImageInputFile | null>(null);
  const [pageScope, setPageScope] = useState<"all" | "page">("page");
  const [pageNumber, setPageNumber] = useState(1);
  const [position, setPosition] = useState<PdfSignaturePosition>("bottom-right");
  const [fontSize, setFontSize] = useState(32);
  const [color, setColor] = useState("#111827");
  const [opacity, setOpacity] = useState(0.9);
  const [imageWidthPercent, setImageWidthPercent] = useState(24);
  const [includeDate, setIncludeDate] = useState(true);
  const [dateText, setDateText] = useState(new Date().toISOString().slice(0, 10));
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

  const run = useCallback(async () => {
    if (!file) return;
    if (mode === "text") {
      const unsupported = findNonWinAnsiChars(`${signatureText}${includeDate ? dateText : ""}`);
      if (unsupported.length) {
        setError(nonWinAnsiWarning(locale, unsupported, true));
        return;
      }
    }
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      const imageMime = signatureImage
        ? signatureImage.file.type || (signatureImage.file.name.toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg")
        : "";
      setResult(await addSignatureToPdf(await file.file.arrayBuffer(), {
        text: mode === "text" ? signatureText : undefined,
        image: mode === "image" && signatureImage ? { bytes: await signatureImage.file.arrayBuffer(), mime: imageMime } : undefined,
        pageNumber: pageScope === "page" ? pageNumber : undefined,
        position,
        fontSize,
        color,
        opacity,
        imageWidthPercent,
        includeDate: mode === "text" ? includeDate : false,
        dateText,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : label(locale, "PDF signing failed.", "PDF 签名失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [color, dateText, file, fontSize, imageWidthPercent, includeDate, locale, mode, opacity, pageNumber, pageScope, position, signatureImage, signatureText]);

  const signatureUnsupported = mode === "text" ? findNonWinAnsiChars(`${signatureText}${includeDate ? dateText : ""}`) : [];
  const canRun = Boolean(file) && (mode === "text" ? signatureText.trim() && signatureUnsupported.length === 0 : signatureImage) && !isProcessing;

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Signature type", "签名类型")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setMode("text")} className={mode === "text" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Typed signature", "文字签名")}
            </button>
            <button type="button" onClick={() => setMode("image")} className={mode === "image" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Image signature", "图片签名")}
            </button>
          </div>
        </div>
        {mode === "text" ? (
          <div className="space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Signature text", "签名文字")}</span>
              <input className={inputClass} value={signatureText} onChange={(event) => { setSignatureText(event.target.value); setError(""); }} placeholder={label(locale, "Type your signature", "输入英文签名或改用图片签名")} />
              {signatureUnsupported.length > 0 ? (
                <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-900">
                  {nonWinAnsiWarning(locale, signatureUnsupported, true)}
                </p>
              ) : null}
            </label>
            <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
              <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={includeDate} onChange={(event) => setIncludeDate(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
                <span>{label(locale, "Add date below signature", "在签名下方添加日期")}</span>
              </label>
              <label>
                <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Date text", "日期文字")}</span>
                <input className={inputClass} value={dateText} disabled={!includeDate} onChange={(event) => setDateText(event.target.value)} />
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <FilePicker accept=".png,.jpg,.jpeg,image/png,image/jpeg" multiple={false} labelText={label(locale, "Upload signature image", "上传签名图片")} onFiles={(files) => void chooseSignatureImage(files)} />
            {signatureImage ? (
              <div className="flex items-center justify-between gap-3 rounded border border-slate-200 bg-white p-2">
                <div className="flex min-w-0 items-center gap-3">
                  <img src={signatureImage.dataUrl} alt="" className="h-12 w-24 shrink-0 rounded border border-slate-200 bg-white object-contain" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-black text-slate-950">{signatureImage.file.name}</p>
                    <p className="text-xs text-slate-500">{signatureImage.width} x {signatureImage.height} · {formatFileSize(signatureImage.file.size, locale)}</p>
                  </div>
                </div>
                <button type="button" onClick={() => setSignatureImage(null)} className={secondaryButtonClass}>{label(locale, "Remove", "移除")}</button>
              </div>
            ) : null}
            <label>
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Image width", "图片宽度")} · {imageWidthPercent}%</span>
              <input className="w-full accent-teal-600" type="range" min={8} max={70} step={1} value={imageWidthPercent} onChange={(event) => setImageWidthPercent(Number(event.target.value))} />
            </label>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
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
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Font size", "字号")}</span>
            <input className={inputClass} type="number" min={8} max={96} disabled={mode === "image"} value={fontSize} onChange={(event) => setFontSize(Number(event.target.value) || 32)} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Opacity", "透明度")} · {opacity.toFixed(2)}</span>
            <input className="w-full accent-teal-600" type="range" min={0.05} max={1} step={0.05} value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Color", "颜色")}</span>
            <input className="h-10 w-full rounded border border-slate-300 bg-white p-1 disabled:opacity-50" type="color" disabled={mode === "image"} value={color} onChange={(event) => setColor(event.target.value)} />
          </label>
        </div>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Position", "位置")}</p>
          <div className="grid gap-2 sm:grid-cols-3">
            {signaturePositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {signaturePositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Signing PDF...", "正在签名 PDF...") : label(locale, "Create Signed PDF", "生成签名 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "signed"}.zip`} />
    </div>
  );
}

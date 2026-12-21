"use client";

// PDF 编辑、签名、加密、解锁、HEIC 转 PDF 与 OCR 工具。
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import { convertHeicFilesToPdf, ocrPdfToText, type PdfOcrProgress } from "@/lib/pdf-rendering";
import {
  addSignatureToPdf,
  addTextAnnotationToPdf,
  getPdfPageCount,
  protectPdfFile,
  unlockPdfFile,
  type ImagePdfMargin,
  type ImagePdfOrientation,
  type ImagePdfPageSize,
  type PdfOcrLanguage,
  type PdfOutputFile,
  type PdfProcessResult,
  type PdfProtectionAlgorithm,
  type PdfSignaturePosition,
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
  heicAccept,
  inputClass,
  label,
  ocrLanguageLabel,
  ocrLanguages,
  pdfAccept,
  primaryButtonClass,
  protectionAlgorithms,
  readImage,
  safePdfName,
  secondaryButtonClass,
  signaturePositionLabel,
  signaturePositions,
} from "./pdf-shared";
import type { ImageInputFile, PdfInputFile } from "./pdf-shared";
import { PdfTextResultPanel } from "./pdf-convert-tools";

function EditPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [text, setText] = useState(label(locale, "Approved", "已确认"));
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
      setError(localizeToolError(locale, reason, label(locale, "PDF editing failed.", "PDF 编辑失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, file, fontSize, locale, pageNumber, pageScope, text, xPercent, yPercent]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Annotation text", "标注文字")}</span>
          <input className={inputClass} value={text} onChange={(event) => setText(event.target.value)} placeholder={label(locale, "Enter text to add", "输入要添加的文字")} />
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Apply to", "应用范围")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setPageScope("page")} className={pageScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "One page", "指定页面")}
            </button>
            <button type="button" onClick={() => setPageScope("all")} className={pageScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "全部页面")}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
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
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !text.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Creating edited PDF...", "正在生成编辑后的 PDF...") : label(locale, "Create Edited PDF", "生成编辑后的 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "edited"}.zip`} />
    </div>
  );
}

function SignPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<"text" | "image">("text");
  const [signatureText, setSignatureText] = useState(label(locale, "Your Name", "你的姓名"));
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

  const chooseSignatureImage = useCallback(async (newFiles: File[]) => {
    const selected = newFiles.find((item) => /image\/(png|jpeg)/.test(item.type) || /\.(png|jpe?g)$/i.test(item.name));
    if (!selected) {
      if (newFiles.length > 0) setError(label(locale, "Choose a JPG or PNG signature image.", "请选择 JPG 或 PNG 签名图片。"));
      return;
    }
    setError("");
    setResult(null);
    try {
      setSignatureImage(await readImage(selected));
      setMode("image");
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Signature image loading failed.", "签名图片读取失败。")));
    }
  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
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
      setError(localizeToolError(locale, reason, label(locale, "PDF signing failed.", "PDF 签名失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [color, dateText, file, fontSize, imageWidthPercent, includeDate, locale, mode, opacity, pageNumber, pageScope, position, signatureImage, signatureText]);

  const canRun = Boolean(file) && (mode === "text" ? signatureText.trim() : signatureImage) && !isProcessing;

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Signature type", "签名类型")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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
              <input className={inputClass} value={signatureText} onChange={(event) => setSignatureText(event.target.value)} placeholder={label(locale, "Type your signature", "输入签名文字")} />
            </label>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_140px]">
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => setPageScope("page")} className={pageScope === "page" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "One page", "指定页面")}
            </button>
            <button type="button" onClick={() => setPageScope("all")} className={pageScope === "all" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "All pages", "全部页面")}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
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
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {signaturePositions.map((item) => (
              <button key={item} type="button" onClick={() => setPosition(item)} className={position === item ? activeCompactButtonClass : compactButtonClass}>
                {signaturePositionLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Signing PDF...", "正在签名 PDF...") : label(locale, "Create Signed PDF", "生成签名 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "signed"}.zip`} />
    </div>
  );
}

function ProtectPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [algorithm, setAlgorithm] = useState<PdfProtectionAlgorithm>("AES-256");
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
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
    if (password !== confirmPassword) {
      setError(label(locale, "Passwords do not match.", "两次输入的密码不一致。"));
      return;
    }
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await protectPdfFile(await file.file.arrayBuffer(), {
        password,
        algorithm,
        allowPrinting,
        allowCopying,
        allowModifying,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF protection failed.", "PDF 加密失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [algorithm, allowCopying, allowModifying, allowPrinting, confirmPassword, file, locale, password]);

  const canRun = Boolean(file) && password.length >= 4 && confirmPassword.length >= 4 && !isProcessing;

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Password", "密码")}</span>
            <input className={inputClass} type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={label(locale, "At least 4 characters", "至少 4 个字符")} />
          </label>
          <label>
            <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Confirm password", "确认密码")}</span>
            <input className={inputClass} type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} placeholder={label(locale, "Repeat password", "再次输入密码")} />
          </label>
        </div>
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Show password fields", "显示密码")}</span>
        </label>
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Encryption", "加密算法")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {protectionAlgorithms.map((item) => (
              <button key={item} type="button" onClick={() => setAlgorithm(item)} className={algorithm === item ? activeCompactButtonClass : compactButtonClass}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowPrinting} onChange={(event) => setAllowPrinting(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow printing", "允许打印")}</span>
          </label>
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowCopying} onChange={(event) => setAllowCopying(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow copying", "允许复制")}</span>
          </label>
          <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={allowModifying} onChange={(event) => setAllowModifying(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
            <span>{label(locale, "Allow editing", "允许编辑")}</span>
          </label>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Use a strong password. Permission flags depend on PDF reader support and should not replace legal or access-control safeguards.", "请使用强密码。权限标记依赖 PDF 阅读器支持，不能替代法律或访问控制保护。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Protecting PDF...", "正在加密 PDF...") : label(locale, "Protect PDF", "加密 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "protected"}.zip`} />
    </div>
  );
}

function UnlockPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      .catch(() => setFile({ ...item, status: "ready" }));  }, [locale]);

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      setResult(await unlockPdfFile(await file.file.arrayBuffer(), {
        password,
        baseName: safePdfName(file.file),
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "PDF unlock failed. Check the password and encryption type.", "PDF 解锁失败，请检查密码和加密类型。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, password]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one protected PDF", "选择一个加密 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <label>
          <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "PDF password", "PDF 密码")}</span>
          <input className={inputClass} type={showPassword ? "text" : "password"} value={password} onChange={(event) => setPassword(event.target.value)} placeholder={label(locale, "Enter password", "输入密码")} />
        </label>
        <label className="flex items-start gap-3 rounded border border-slate-200 bg-white p-3 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="mt-1 h-4 w-4 accent-teal-600" />
          <span>{label(locale, "Show password", "显示密码")}</span>
        </label>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Only unlock PDFs you own or are authorized to access. Some uncommon encryption types may not be supported.", "仅解锁你拥有或有权访问的 PDF。部分非常规加密类型可能不受支持。")}
        </p>
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !password.trim() || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Unlocking PDF...", "正在解锁 PDF...") : label(locale, "Unlock PDF", "解锁 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "unlocked"}.zip`} />
    </div>
  );
}

function HeicToPdfTool({ locale }: { locale: Locale }) {
  const [files, setFiles] = useState<File[]>([]);
  const [pageSize, setPageSize] = useState<ImagePdfPageSize>("a4");
  const [orientation, setOrientation] = useState<ImagePdfOrientation>("auto");
  const [margin, setMargin] = useState<ImagePdfMargin>("small");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const chooseFiles = useCallback((newFiles: File[]) => {
    const supported = newFiles.filter((file) => /image\/hei[cf]/i.test(file.type) || /\.(heic|heif)$/i.test(file.name));
    setResult(null);
    setProgress("");
    if (!supported.length) {
      setError(label(locale, "Choose at least one HEIC or HEIF image.", "请至少选择一张 HEIC 或 HEIF 图片。"));
      return;
    }
    setError("");
    setFiles((current) => [...current, ...supported]);
  }, [locale]);

  const run = useCallback(async () => {
    setIsProcessing(true);
    setError("");
    setResult(null);
    try {
      // HEIC 解码依赖浏览器能力，先转换为 PNG 再复用现有图片转 PDF 流程。
      setResult(await convertHeicFilesToPdf(files, {
        pageSize,
        orientation,
        margin,
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "HEIC to PDF conversion failed.", "HEIC 转 PDF 失败。")));
    } finally {
      setIsProcessing(false);
      setProgress("");
    }
  }, [files, locale, margin, orientation, pageSize]);

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <FilePicker accept={heicAccept} multiple labelText={label(locale, "Choose HEIC or HEIF images", "选择 HEIC 或 HEIF 图片")} onFiles={chooseFiles} />
        {files.length ? (
          <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {files.map((file, index) => (
              <div key={`${file.name}-${file.lastModified}-${index}`} className="grid grid-cols-1 gap-3 px-3 py-3 text-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div className="min-w-0">
                  <p className="truncate font-black text-slate-950">{file.name}</p>
                  <p className="mt-1 text-xs text-slate-500">{formatFileSize(file.size, locale)}</p>
                </div>
                <button type="button" onClick={() => setFiles((current) => current.filter((_, fileIndex) => fileIndex !== index))} className={secondaryButtonClass}>
                  {label(locale, "Remove", "移除")}
                </button>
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
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "Large iPhone photos can take a while to decode. If one browser cannot read a file, try exporting it as JPG first.", "较大的 iPhone 照片解码可能需要一些时间。如果浏览器无法读取某个文件，可先导出为 JPG。")}
        </p>
        {progress ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{localizeToolText(locale, progress)}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!files.length || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Converting HEIC to PDF...", "正在转换 HEIC 为 PDF...") : label(locale, "Convert HEIC to PDF", "HEIC 转 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName="heic-to-pdf.zip" />
    </div>
  );
}

function OcrPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [language, setLanguage] = useState<PdfOcrLanguage>("eng");
  const [progress, setProgress] = useState<PdfOcrProgress | null>(null);
  const [result, setResult] = useState<{ text: string; pageCount: number; file: PdfOutputFile } | null>(null);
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
    setProgress(null);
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
      // OCR 会逐页渲染扫描 PDF，再把 Canvas 交给 Tesseract.js 识别。
      setResult(await ocrPdfToText(await file.file.arrayBuffer(), {
        language,
        baseName: safePdfName(file.file),
        onProgress: setProgress,
      }));
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "OCR failed for this PDF.", "此 PDF 的 OCR 识别失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, language, locale]);

  const progressText = progress
    ? `${localizeToolText(locale, progress.status)} · ${progress.page}/${progress.totalPages}${progress.percent || progress.percent === 0 ? ` · ${progress.percent}%` : ""}`
    : "";

  return (
    <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose a scanned PDF", "选择扫描版 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setProgress(null); }} /> : null}
        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "OCR language", "OCR 语言")}</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
            {ocrLanguages.map((item) => (
              <button key={item} type="button" onClick={() => setLanguage(item)} className={language === item ? activeCompactButtonClass : compactButtonClass}>
                {ocrLanguageLabel(locale, item)}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "OCR is for scanned image-only PDFs. Selectable PDFs are faster with the PDF to Text tool.", "OCR 适用于扫描图片型 PDF。可选择文字的 PDF 使用 PDF 转文本会更快。")}
        </p>
        {progressText && isProcessing ? <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{progressText}</p> : null}
        {error ? <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Running OCR...", "正在运行 OCR...") : label(locale, "Run OCR", "运行 OCR")}
        </button>
      </div>
      <PdfTextResultPanel result={result} locale={locale} />
    </div>
  );
}

export { EditPdfTool, SignPdfTool, ProtectPdfTool, UnlockPdfTool, HeicToPdfTool, OcrPdfTool };

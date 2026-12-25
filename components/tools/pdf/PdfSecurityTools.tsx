"use client";

import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import { getPdfPageCount, protectPdfFile, unlockPdfFile } from "@/lib/pdf-lazy";
import type { PdfProcessResult, PdfProtectionAlgorithm } from "@/lib/pdf-processing";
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
  type PdfInputFile,
} from "./shared";

const protectionAlgorithms: PdfProtectionAlgorithm[] = ["AES-256", "RC4"];

export function ProtectPdfTool({ locale }: { locale: Locale }) {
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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF protection failed.", "PDF 加密失败。"));
    } finally {
      setIsProcessing(false);
    }
  }, [algorithm, allowCopying, allowModifying, allowPrinting, confirmPassword, file, locale, password]);

  const canRun = Boolean(file) && password.length >= 4 && confirmPassword.length >= 4 && !isProcessing;

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {!file ? <FilePicker accept={pdfAccept} multiple={false} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); }} /> : null}
        <div className="grid gap-4 md:grid-cols-2">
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
          <div className="grid gap-2 sm:grid-cols-2">
            {protectionAlgorithms.map((item) => (
              <button key={item} type="button" onClick={() => setAlgorithm(item)} className={algorithm === item ? activeCompactButtonClass : compactButtonClass}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!canRun} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Protecting PDF...", "正在加密 PDF...") : label(locale, "Protect PDF", "加密 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "protected"}.zip`} />
    </div>
  );
}

export function UnlockPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
      .catch(() => setFile({ ...item, status: "ready" }));
  }, []);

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
      setError(reason instanceof Error ? reason.message : label(locale, "PDF unlock failed. Check the password and encryption type.", "PDF 解锁失败，请检查密码和加密类型。"));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, password]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
        {error ? <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p> : null}
        <button type="button" disabled={!file || !password || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Unlocking PDF...", "正在解锁 PDF...") : label(locale, "Unlock PDF", "解锁 PDF")}
        </button>
      </div>
      <ResultPanel result={result} locale={locale} sourceSlug="unlock-pdf" zipName={`${file ? safePdfName(file.file) : "unlocked"}.zip`} />
    </div>
  );
}

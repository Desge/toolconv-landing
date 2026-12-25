"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { HandoffBanner } from "@/components/tools/HandoffBanner";
import { compressPdfByRasterizing, compressPdfToTargetSize, getPdfPageCount } from "@/lib/pdf-lazy";
import type { PdfCompressionLevel } from "@/lib/pdf-rendering";
import { parseTargetSizeMB, type PdfProcessResult } from "@/lib/pdf-processing";
import { getPreference, setPreference } from "@/lib/tool-preferences";
import { usePdfHandoff } from "./usePdfHandoff";
import {
  FilePicker,
  PdfFileList,
  ResultPanel,
  activeCompactButtonClass,
  compactButtonClass,
  compressionLevelLabel,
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

const compressionLevels: PdfCompressionLevel[] = ["light", "standard", "maximum"];
const targetPresets = [1, 2, 5];

export function CompressPdfTool({ locale }: { locale: Locale }) {
  const [file, setFile] = useState<PdfInputFile | null>(null);
  const [mode, setMode] = useState<"preset" | "target">("preset");
  const [level, setLevel] = useState<PdfCompressionLevel>("standard");
  const [targetMB, setTargetMB] = useState("2");
  const [progress, setProgress] = useState("");
  const [result, setResult] = useState<PdfProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isEncrypted, setIsEncrypted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const savedMode = getPreference("pdfCompressMode");
    const savedPreset = getPreference("pdfCompressPreset");
    if (savedMode) setMode(savedMode);
    if (savedPreset) setLevel(savedPreset);
  }, []);

  const chooseMode = (next: "preset" | "target") => {
    setMode(next);
    setPreference("pdfCompressMode", next);
  };

  const chooseLevel = (next: PdfCompressionLevel) => {
    setLevel(next);
    setPreference("pdfCompressPreset", next);
  };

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

  const { handoffNotice, dismissHandoff } = usePdfHandoff("compress-pdf", chooseFile);

  const cancel = () => {
    abortRef.current?.abort();
  };

  const run = useCallback(async () => {
    if (!file) return;
    setIsProcessing(true);
    setError("");
    setIsEncrypted(false);
    setResult(null);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const buffer = await file.file.arrayBuffer();
      if (mode === "target") {
        const targetBytes = parseTargetSizeMB(targetMB);
        if (!targetBytes) {
          setError(label(locale, "Enter a valid target size between 0.1 and 500 MB.", "请输入 0.1 到 500 MB 之间的有效目标大小。"));
          setIsProcessing(false);
          return;
        }
        setResult(await compressPdfToTargetSize(buffer, {
          targetBytes,
          maxIterations: 6,
          baseName: safePdfName(file.file),
          signal: controller.signal,
          onProgress: (p) => {
            const lastLabel = p.lastOutputBytes !== undefined ? ` · ${(p.lastOutputBytes / 1024 / 1024).toFixed(2)} MB` : "";
            setProgress(label(
              locale,
              `Round ${p.iteration}/${p.maxIterations} · Page ${p.page}/${p.totalPages} (${p.scale}x, q=${Math.round(p.quality * 100)}%)${lastLabel}`,
              `第 ${p.iteration}/${p.maxIterations} 轮 · 第 ${p.page}/${p.totalPages} 页（${p.scale}x，质量 ${Math.round(p.quality * 100)}%）${lastLabel}`,
            ));
          },
        }));
      } else {
        setResult(await compressPdfByRasterizing(buffer, {
          level,
          baseName: safePdfName(file.file),
          onProgress: setProgress,
        }));
      }
    } catch (reason) {
      const code = reason && typeof reason === "object" && "code" in reason ? String((reason as { code?: unknown }).code) : "";
      const message = reason instanceof Error ? reason.message : "";
      if (code === "cancelled") {
        setError(label(locale, "Compression cancelled.", "已取消压缩。"));
      } else if (code === "encrypted-pdf" || /encrypted|password/i.test(message)) {
        setIsEncrypted(true);
        setError(label(locale, "This PDF is password-protected and cannot be compressed until unlocked.", "该 PDF 受密码保护，解锁后才能压缩。"));
      } else {
        setError(message || label(locale, "PDF compression failed.", "PDF 压缩失败。"));
      }
    } finally {
      abortRef.current = null;
      setIsProcessing(false);
      setProgress("");
    }
  }, [file, level, locale, mode, targetMB]);

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        {handoffNotice ? (
          <HandoffBanner locale={locale} sourceSlug={handoffNotice.sourceSlug} filename={handoffNotice.filename} onDismiss={dismissHandoff} />
        ) : null}
        {!file ? <FilePicker accept={pdfAccept} multiple={false} maxSizeMB={100} locale={locale} labelText={label(locale, "Choose one PDF", "选择一个 PDF")} onFiles={chooseFile} /> : null}
        {file ? <PdfFileList files={[file]} locale={locale} onRemove={() => { setFile(null); setResult(null); setError(""); setIsEncrypted(false); }} /> : null}

        <div>
          <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Compression mode", "压缩模式")}</p>
          <div className="grid gap-2 sm:grid-cols-2">
            <button type="button" onClick={() => chooseMode("preset")} className={mode === "preset" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Preset levels", "预设档位")}
            </button>
            <button type="button" onClick={() => chooseMode("target")} className={mode === "target" ? activeCompactButtonClass : compactButtonClass}>
              {label(locale, "Target file size (MB)", "目标文件大小 (MB)")}
            </button>
          </div>
        </div>

        {mode === "preset" ? (
          <div>
            <p className="mb-2 text-sm font-bold text-slate-700">{label(locale, "Compression level", "压缩级别")}</p>
            <div className="grid gap-2 sm:grid-cols-3">
              {compressionLevels.map((item) => (
                <button key={item} type="button" onClick={() => chooseLevel(item)} className={level === item ? activeCompactButtonClass : compactButtonClass}>
                  {compressionLevelLabel(locale, item)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-3 rounded border border-slate-200 bg-white p-3">
            <div className="grid grid-cols-3 gap-2">
              {targetPresets.map((mb) => (
                <button
                  key={mb}
                  type="button"
                  onClick={() => setTargetMB(String(mb))}
                  className={Number(targetMB) === mb ? activeCompactButtonClass : compactButtonClass}
                >
                  {mb} MB
                </button>
              ))}
            </div>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-slate-700">{label(locale, "Custom target (MB)", "自定义目标体积 (MB)")}</span>
              <input
                className={inputClass}
                type="number"
                min={0.1}
                max={500}
                step={0.1}
                value={targetMB}
                onChange={(event) => setTargetMB(event.target.value)}
                placeholder="2"
              />
            </label>
            <p className="text-xs leading-5 text-slate-500">
              {label(
                locale,
                "Runs up to 6 binary-search rounds adjusting scale & JPG quality while preserving original page dimensions (pt). You can cancel anytime.",
                "最多执行 6 轮二分迭代自动调整缩放与 JPG 质量，同时保持原始页面尺寸 (pt)。运行中可随时取消。",
              )}
            </p>
          </div>
        )}

        <p className="text-xs leading-5 text-slate-500">
          {label(locale, "This method rasterizes pages, which can reduce file size but makes text non-selectable.", "此方式会将页面栅格化，通常可减小体积，但文字将不可选中。")}
        </p>

        {progress ? (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800">
            <span>{progress}</span>
            {mode === "target" && isProcessing ? (
              <button type="button" onClick={cancel} className={`${secondaryButtonClass} px-2.5 py-1 text-xs`}>
                {label(locale, "Cancel", "取消")}
              </button>
            ) : null}
          </div>
        ) : null}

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

        <div className="flex gap-2">
          <button type="button" disabled={!file || isProcessing} onClick={() => void run()} className={primaryButtonClass}>
            {isProcessing
              ? label(locale, "Compressing...", "压缩中...")
              : mode === "target"
                ? label(locale, `Compress to ≤ ${targetMB || "?"} MB`, `压缩至 ≤ ${targetMB || "?"} MB`)
                : label(locale, "Compress PDF", "压缩 PDF")}
          </button>
          {isProcessing && mode === "target" ? (
            <button type="button" onClick={cancel} className={`${secondaryButtonClass} shrink-0`}>
              {label(locale, "Cancel", "取消")}
            </button>
          ) : null}
        </div>
      </div>
      <ResultPanel result={result} locale={locale} zipName={`${file ? safePdfName(file.file) : "compressed"}.zip`} />
    </div>
  );
}

"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolText } from "@/lib/tool-feedback";
import { DEFAULT_QR_DESIGN, parseBulkQrInput, renderQrSvg, safeQrFilename } from "@/lib/qr-processing";
import { Field, ToolFrame, primaryButtonClass, secondaryButtonClass, textAreaClass, tr } from "./qr-shared";

const BULK_QR_SAMPLE = "name,url\nHomepage,https://toolconv.com\nQR tools,https://toolconv.com/tools/url-qr-code-generator/\nDocs,https://example.com/docs";
const BULK_QR_DESIGN = { ...DEFAULT_QR_DESIGN, size: 512 };

function BulkQrTool({ locale }: { locale: Locale }) {
  const [input, setInput] = useState(BULK_QR_SAMPLE);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [previews, setPreviews] = useState<Array<{ name: string; src: string }>>([]);
  const cancelRef = useRef(false);

  const rows = useMemo(() => parseBulkQrInput(input), [input]);
  const validRows = useMemo(() => rows.filter((row) => row.valid), [rows]);
  const invalidRows = useMemo(() => rows.filter((row) => !row.valid), [rows]);

  const generate = useCallback(async () => {
    if (!validRows.length || busy) return;
    setBusy(true);
    setProgress(0);
    setMessage("");
    setPreviews([]);
    cancelRef.current = false;

    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const nextPreviews: Array<{ name: string; src: string }> = [];

      for (let index = 0; index < validRows.length; index += 1) {
        if (cancelRef.current) {
          setMessage(tr(locale, "Batch cancelled. No partial ZIP was downloaded.", "批量任务已取消，未下载不完整 ZIP。"));
          return;
        }

        const row = validRows[index];
        const result = renderQrSvg("url-qr-code-generator", { url: row.url }, BULK_QR_DESIGN);
        zip.file(safeQrFilename(row.name, index, "svg"), result.svg);
        if (index < 8) nextPreviews.push({ name: row.name, src: result.dataUrl });
        setProgress(Math.round(((index + 1) / validRows.length) * 85));
        if (index % 4 === 3) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }

      const manifest = ["name,url", ...validRows.map((row) => `"${row.name.replace(/"/g, "\"\"")}","${row.url.replace(/"/g, "\"\"")}"`)].join("\n");
      zip.file("manifest.csv", manifest);
      const blob = await zip.generateAsync(
        { type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } },
        (metadata) => setProgress(85 + Math.round(metadata.percent * 0.15))
      );
      if (cancelRef.current) return;

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "toolconv-qr-batch.zip";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setPreviews(nextPreviews);
      setMessage(`${validRows.length} ${tr(locale, "QR codes downloaded as ZIP.", "个二维码已打包下载。")}`);
      setProgress(100);
    } catch {
      setMessage(tr(locale, "Batch generation failed.", "批量生成失败。"));
    } finally {
      setBusy(false);
    }
  }, [busy, locale, validRows]);

  return (
    <ToolFrame
      title={tr(locale, "Bulk QR Code Generator", "批量二维码生成器")}
      intro={tr(locale, "Create up to 100 static URL QR codes in a local ZIP package.", "在本地一次生成最多 100 个 URL 静态二维码 ZIP 包。")}
      locale={locale}
    >
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "URLs or CSV", "URL 或 CSV")} htmlFor="bulk-qr-input">
            <textarea id="bulk-qr-input" rows={13} className={textAreaClass} value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
          </Field>
          <p className="text-xs leading-5 text-slate-500">
            {tr(locale, "Use plain URLs or name,url CSV rows. Header is optional. ZIP files are generated locally.", "支持纯 URL 或 name,url CSV；表头可选；ZIP 完全在浏览器本地生成。")}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
              {validRows.length} {tr(locale, "valid", "有效")}
            </div>
            <div className={`rounded border px-3 py-2 text-sm font-bold ${invalidRows.length ? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-600"}`}>
              {invalidRows.length} {tr(locale, "invalid", "无效")}
            </div>
          </div>
          {invalidRows.length > 0 && (
            <div className="space-y-1 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">
              {invalidRows.slice(0, 8).map((row) => (
                <p key={`${row.line}-${row.url}`}>{tr(locale, "Line", "第")} {row.line}{locale === "zh" ? " 行" : ""}: {localizeToolText(locale, row.error ?? "")}</p>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} disabled={!validRows.length || busy} onClick={() => void generate()}>
              {busy ? tr(locale, "Generating...", "正在生成...") : tr(locale, "Generate ZIP", "生成 ZIP")}
            </button>
            {busy && <button type="button" className={secondaryButtonClass} onClick={() => { cancelRef.current = true; }}>{tr(locale, "Cancel", "取消")}</button>}
            <button type="button" className={secondaryButtonClass} disabled={busy} onClick={() => setInput(BULK_QR_SAMPLE)}>{tr(locale, "Load sample", "加载示例")}</button>
          </div>
          {busy && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs font-bold text-slate-600">
              <progress max={100} value={progress} className="h-3 w-full accent-teal-600" />
              <span>{progress}%</span>
            </div>
          )}
          {message && <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{message}</p>}
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Batch preview", "批量预览")}</p>
          {previews.length ? (
            <div className="grid grid-cols-2 gap-3">
              {previews.map((item) => (
                <figure key={`${item.name}-${item.src}`} className="m-0 rounded border border-slate-200 bg-white p-3">
                  <img src={item.src} alt={`${item.name} QR`} className="block w-full" />
                  <figcaption className="mt-2 truncate text-xs font-semibold text-slate-600">{item.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 min-h-[300px] place-items-center rounded border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-slate-500">
              <p><strong className="block text-slate-700">{validRows.length} {tr(locale, "codes ready", "个二维码待生成")}</strong>{tr(locale, "Generate the ZIP to see the first eight previews.", "生成 ZIP 后可查看前 8 个预览。")}</p>
            </div>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}


export { BulkQrTool };

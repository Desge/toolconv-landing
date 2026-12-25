"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import FileDropzone from "@/components/tools/FileDropzone";
import type { Locale } from "@/lib/locale";
import {
  BULK_QR_PNG_SIZES,
  DEFAULT_QR_DESIGN,
  normalizeBulkQrFileContent,
  parseBulkQrInput,
  qrSvgToPngBlob,
  renderQrSvg,
  safeQrFilename,
  type BulkQrOutputFormat,
  type BulkQrPngSize,
} from "@/lib/qr-processing";
import { Field, ToolFrame, primaryButtonClass, secondaryButtonClass, textAreaClass, tr } from "./shared";

const BULK_QR_SAMPLE = "name,url\nHomepage,https://toolconv.com\nQR tools,https://toolconv.com/tools/url-qr-code-generator/\nDocs,https://example.com/docs";
const BULK_QR_DESIGN = { ...DEFAULT_QR_DESIGN, size: 512 };

export default function BulkQrTool({ locale }: { locale: Locale }) {
  const [input, setInput] = useState(BULK_QR_SAMPLE);
  const [outputFormat, setOutputFormat] = useState<BulkQrOutputFormat>("svg");
  const [pngSize, setPngSize] = useState<BulkQrPngSize>(512);
  const [loadedFileName, setLoadedFileName] = useState("");
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [previews, setPreviews] = useState<Array<{ name: string; src: string }>>([]);
  const cancelRef = useRef(false);

  const rows = useMemo(() => parseBulkQrInput(input), [input]);
  const validRows = useMemo(() => rows.filter((row) => row.valid), [rows]);
  const invalidRows = useMemo(() => rows.filter((row) => !row.valid), [rows]);

  const handleImportFile = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;
      try {
        const text = normalizeBulkQrFileContent(await file.text());
        if (!text) {
          setMessage(tr(locale, "The uploaded file is empty.", "上传的文件内容为空。"));
          return;
        }
        setInput(text);
        setLoadedFileName(file.name);
        setPreviews([]);
        setMessage(`${tr(locale, "Loaded", "已导入")} ${file.name}`);
      } catch {
        setMessage(tr(locale, "Could not read the uploaded file.", "文件读取失败，请检查编码后重试。"));
      }
    },
    [locale],
  );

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
      const manifestRows = ["name,url,file"];

      for (let index = 0; index < validRows.length; index += 1) {
        if (cancelRef.current) {
          setMessage(tr(locale, "Batch cancelled. No partial ZIP was downloaded.", "批量任务已取消，未下载不完整 ZIP。"));
          return;
        }

        const row = validRows[index];
        const result = renderQrSvg("url-qr-code-generator", { url: row.url }, BULK_QR_DESIGN);
        const filename = safeQrFilename(row.name, index, outputFormat);

        if (outputFormat === "png") {
          const pngBlob = await qrSvgToPngBlob(result.svg, pngSize);
          zip.file(filename, pngBlob);
        } else {
          zip.file(filename, result.svg);
        }

        manifestRows.push(`"${row.name.replace(/"/g, "\"\"")}","${row.url.replace(/"/g, "\"\"")}","${filename}"`);
        if (index < 8) nextPreviews.push({ name: row.name, src: result.dataUrl });
        setProgress(Math.round(((index + 1) / validRows.length) * 85));

        // 批量渲染 PNG 或大量 SVG 时按批让出主线程，避免界面卡顿并确保取消按钮可响应。
        if (outputFormat === "png" || index % 4 === 3) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
        }
      }

      zip.file("manifest.csv", manifestRows.join("\n"));
      const blob = await zip.generateAsync(
        { type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } },
        (metadata) => setProgress(85 + Math.round(metadata.percent * 0.15)),
      );
      if (cancelRef.current) return;

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `toolconv-qr-batch-${outputFormat}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setPreviews(nextPreviews);
      setMessage(
        `${validRows.length} ${outputFormat.toUpperCase()} ${tr(locale, "QR codes downloaded as ZIP.", "个二维码已打包下载。")}`,
      );
      setProgress(100);
    } catch {
      setMessage(tr(locale, "Batch generation failed.", "批量生成失败。"));
    } finally {
      setBusy(false);
    }
  }, [busy, locale, outputFormat, pngSize, validRows]);

  return (
    <ToolFrame
      title={tr(locale, "Bulk QR Code Generator", "批量二维码生成器")}
      intro={tr(
        locale,
        "Create up to 100 static URL QR codes as SVG or PNG in a local ZIP package.",
        "在本地一次生成最多 100 个 URL 静态二维码，支持 SVG / PNG 打包 ZIP。",
      )}
      locale={locale}
    >
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <FileDropzone
            accept=".csv,.txt,text/csv,text/plain"
            multiple={false}
            maxSizeMB={5}
            locale={locale}
            disabled={busy}
            labelText={tr(locale, "Drop or choose a .csv / .txt file", "拖放或选择 .csv / .txt 批量列表")}
            helperText={tr(
              locale,
              "One URL per line or name,url CSV rows (up to 100 rows).",
              "每行一个 URL 或 name,url CSV（最多 100 条）。",
            )}
            onFiles={(files) => void handleImportFile(files)}
          />

          {loadedFileName && (
            <p className="text-xs font-semibold text-teal-800">
              {tr(locale, "Imported file:", "已导入文件：")} {loadedFileName}
            </p>
          )}

          <Field label={tr(locale, "URLs or CSV", "URL 或 CSV")} htmlFor="bulk-qr-input">
            <textarea
              id="bulk-qr-input"
              rows={11}
              className={textAreaClass}
              value={input}
              onChange={(event) => {
                setInput(event.target.value);
                setLoadedFileName("");
              }}
              spellCheck={false}
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <span className="mb-1.5 block text-xs font-bold text-slate-700">
                {tr(locale, "Output format", "输出格式")}
              </span>
              <div className="grid grid-cols-2 gap-1 rounded border border-slate-300 bg-white p-1 text-xs font-bold">
                {(["svg", "png"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={busy}
                    onClick={() => setOutputFormat(fmt)}
                    className={`rounded px-2 py-1.5 uppercase ${
                      outputFormat === fmt ? "bg-teal-700 text-white" : "text-slate-700 hover:text-teal-700"
                    }`}
                  >
                    {fmt}
                  </button>
                ))}
              </div>
            </div>

            {outputFormat === "png" && (
              <div>
                <span className="mb-1.5 block text-xs font-bold text-slate-700">
                  {tr(locale, "PNG size", "PNG 尺寸")}
                </span>
                <div className="grid grid-cols-2 gap-1 rounded border border-slate-300 bg-white p-1 text-xs font-bold">
                  {BULK_QR_PNG_SIZES.map((size) => (
                    <button
                      key={size}
                      type="button"
                      disabled={busy}
                      onClick={() => setPngSize(size)}
                      className={`rounded px-2 py-1.5 ${
                        pngSize === size ? "bg-teal-700 text-white" : "text-slate-700 hover:text-teal-700"
                      }`}
                    >
                      {size}px
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <p className="text-xs leading-5 text-slate-500">
            {tr(
              locale,
              "Use plain URLs or name,url CSV rows. Header is optional. ZIP files are generated locally.",
              "支持纯 URL 或 name,url CSV；表头可选；ZIP 完全在浏览器本地生成。",
            )}
          </p>

          <div className="grid gap-2 sm:grid-cols-2">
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
                <p key={`${row.line}-${row.url}`}>
                  {tr(locale, "Line", "第")} {row.line}{locale === "zh" ? " 行" : ""}: {row.error}
                </p>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} disabled={!validRows.length || busy} onClick={() => void generate()}>
              {busy
                ? tr(locale, "Generating...", "正在生成...")
                : `${tr(locale, "Generate ZIP", "生成 ZIP")} (${outputFormat.toUpperCase()})`}
            </button>
            {busy && (
              <button type="button" className={secondaryButtonClass} onClick={() => { cancelRef.current = true; }}>
                {tr(locale, "Cancel", "取消")}
              </button>
            )}
            <button
              type="button"
              className={secondaryButtonClass}
              disabled={busy}
              onClick={() => {
                setInput(BULK_QR_SAMPLE);
                setLoadedFileName("");
              }}
            >
              {tr(locale, "Load sample", "加载示例")}
            </button>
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
            <div className="grid min-h-[300px] place-items-center rounded border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-slate-500">
              <p>
                <strong className="block text-slate-700">
                  {validRows.length} {tr(locale, "codes ready", "个二维码待生成")}
                </strong>
                {tr(locale, "Generate the ZIP to see the first eight previews.", "生成 ZIP 后可查看前 8 个预览。")}
              </p>
            </div>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}

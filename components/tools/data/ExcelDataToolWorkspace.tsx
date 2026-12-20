"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import {
  csvToExcel,
  excelToCsv,
  excelToJson,
  jsonToExcel,
  type ExcelDataToolSlug,
  type ExcelProcessResult,
} from "@/lib/excel-processing";

const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";

function label(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function title(slug: ExcelDataToolSlug, locale: Locale): string {
  const titles: Record<ExcelDataToolSlug, [string, string]> = {
    "excel-to-csv": ["Excel to CSV", "Excel 转 CSV"],
    "csv-to-excel": ["CSV to Excel", "CSV 转 Excel"],
    "excel-to-json": ["Excel to JSON", "Excel 转 JSON"],
    "json-to-excel": ["JSON to Excel", "JSON 转 Excel"],
  };
  const [en, zh] = titles[slug];
  return label(locale, en, zh);
}

function sample(slug: ExcelDataToolSlug): string {
  if (slug === "json-to-excel") return "[{\"id\":1,\"name\":\"Ada\",\"profile\":{\"role\":\"admin\"}},{\"id\":2,\"name\":\"Lin\",\"profile\":{\"role\":\"viewer\"}}]";
  return "id,name,role\n1,Ada,admin\n2,Lin,viewer";
}

function download(result: ExcelProcessResult) {
  const data = result.data.slice();
  const blob = new Blob([data.buffer], { type: result.mime });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = result.name;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export default function ExcelDataToolWorkspace({ toolSlug, locale }: { toolSlug: ExcelDataToolSlug; locale: Locale }) {
  const [text, setText] = useState(sample(toolSlug));
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ExcelProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const needsFile = toolSlug === "excel-to-csv" || toolSlug === "excel-to-json";
  const heading = useMemo(() => title(toolSlug, locale), [locale, toolSlug]);

  const run = useCallback(async () => {
    setError("");
    setResult(null);
    setIsProcessing(true);
    try {
      if (toolSlug === "excel-to-csv" || toolSlug === "excel-to-json") {
        if (!file) throw new Error(label(locale, "Select an .xlsx file first.", "请先选择 .xlsx 文件。"));
        const bytes = await file.arrayBuffer();
        setResult(toolSlug === "excel-to-csv" ? await excelToCsv(bytes) : await excelToJson(bytes));
      } else {
        if (!text.trim()) throw new Error(label(locale, "Add input data first.", "请先输入数据。"));
        setResult(toolSlug === "csv-to-excel" ? await csvToExcel(text) : await jsonToExcel(text));
      }
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Excel conversion failed.", "Excel 转换失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [file, locale, text, toolSlug]);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{heading}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {label(locale, "Spreadsheet data is processed locally in your browser. Only the first worksheet is converted.", "表格数据在当前浏览器本地处理。当前转换第一张工作表。")}
        </p>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          {needsFile ? (
            <label className="flex min-h-[180px] cursor-pointer flex-col items-center justify-center rounded border-2 border-dashed border-slate-300 bg-white px-4 py-8 text-center hover:border-teal-400 hover:bg-teal-50 focus-within:border-teal-500 focus-within:bg-teal-50 focus-within:ring-2 focus-within:ring-teal-500 focus-within:ring-offset-2">
              <span className="text-sm font-black text-slate-950">{file ? file.name : label(locale, "Choose an .xlsx file", "选择 .xlsx 文件")}</span>
              <span className="mt-2 text-xs text-slate-500">.xlsx</span>
              <input
                type="file"
                accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                className="sr-only"
                onChange={(event) => {
                  setFile(event.target.files?.[0] ?? null);
                  setResult(null);
                  setError("");
                }}
              />
            </label>
          ) : (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{label(locale, "Input", "输入")}</span>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={14}
                spellCheck={false}
                className={`${inputClass} font-mono leading-6`}
              />
            </label>
          )}

          {error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
          <button type="button" onClick={() => void run()} disabled={isProcessing} className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60">
            {isProcessing ? label(locale, "Converting...", "转换中...") : label(locale, "Convert", "转换")}
          </button>
          <p className="rounded border border-slate-200 bg-white px-3 py-2 text-xs leading-5 text-slate-600">
            {label(locale, "Privacy: files and data stay in this browser and are not uploaded.", "隐私：文件和数据只在当前浏览器中处理，不会上传。")}
          </p>
        </div>

        <div className="rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{label(locale, "Result", "结果")}</p>
          {result ? (
            <>
              <p className="mt-2 text-sm text-slate-600">{result.stats.map((stat) => localizeToolText(locale, stat)).join(" · ")}</p>
              <button type="button" onClick={() => download(result)} className="mt-4 w-full rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800">
                {label(locale, "Download result", "下载结果")}
              </button>
              <pre className="mt-4 max-h-[360px] overflow-auto rounded bg-slate-950 p-3 text-xs leading-5 text-slate-50">{result.preview}</pre>
            </>
          ) : (
            <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
              {label(locale, "Run the tool to see the result.", "运行工具后即可查看结果。")}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

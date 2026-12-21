"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import {
  dataToolHasControl,
  getDataToolSample,
  processDataTool,
  type DataProcessOptions,
  type DataProcessResult,
  type DataToolSlug,
} from "@/lib/data-processing";

function downloadText(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function toolTitle(slug: DataToolSlug, isZh: boolean): string {
  const titles: Record<DataToolSlug, { en: string; zh: string }> = {
    "json-formatter-validator": { en: "JSON Formatter & Validator", zh: "JSON 格式化与验证" },
    "json-diff": { en: "JSON Diff", zh: "JSON 差异对比" },
    "json-to-xml": { en: "JSON to XML", zh: "JSON 转 XML" },
    "xml-to-json": { en: "XML to JSON", zh: "XML 转 JSON" },
    "csv-to-json": { en: "CSV to JSON", zh: "CSV 转 JSON" },
    "json-to-csv": { en: "JSON to CSV", zh: "JSON 转 CSV" },
    "csv-viewer": { en: "CSV Viewer", zh: "CSV 查看器" },
    "csv-split": { en: "CSV Splitter", zh: "CSV 拆分" },
    "csv-merge": { en: "CSV Merger", zh: "CSV 合并" },
    "csv-remove-duplicates": { en: "Remove CSV Duplicates", zh: "CSV 去重" },
    "json-to-yaml": { en: "JSON to YAML", zh: "JSON 转 YAML" },
    "yaml-to-json": { en: "YAML to JSON", zh: "YAML 转 JSON" },
    "xml-formatter": { en: "XML Formatter", zh: "XML 格式化" },
    "yaml-validator": { en: "YAML Validator", zh: "YAML 验证器" },
    "sql-formatter": { en: "SQL Formatter", zh: "SQL 格式化" },
    "regex-tester": { en: "Regex Tester", zh: "正则测试器" },
    "unix-timestamp-converter": { en: "Unix Timestamp Converter", zh: "Unix 时间戳转换" },
  };
  return isZh ? titles[slug].zh : titles[slug].en;
}

function actionLabel(slug: DataToolSlug, isZh: boolean): string {
  if (slug === "json-formatter-validator") return isZh ? "格式化 JSON" : "Format JSON";
  if (slug === "json-diff") return isZh ? "对比 JSON" : "Compare JSON";
  if (slug === "json-to-xml") return isZh ? "转换为 XML" : "Convert to XML";
  if (slug === "xml-to-json") return isZh ? "转换为 JSON" : "Convert to JSON";
  if (slug === "csv-to-json") return isZh ? "转换为 JSON" : "Convert to JSON";
  if (slug === "json-to-csv") return isZh ? "转换为 CSV" : "Convert to CSV";
  if (slug === "csv-viewer") return isZh ? "生成表格预览" : "Build table preview";
  if (slug === "csv-split") return isZh ? "拆分 CSV" : "Split CSV";
  if (slug === "csv-merge") return isZh ? "合并 CSV" : "Merge CSV";
  if (slug === "csv-remove-duplicates") return isZh ? "移除重复行" : "Remove duplicates";
  if (slug === "json-to-yaml") return isZh ? "转换为 YAML" : "Convert to YAML";
  if (slug === "xml-formatter") return isZh ? "格式化 XML" : "Format XML";
  if (slug === "yaml-validator") return isZh ? "验证 YAML" : "Validate YAML";
  if (slug === "sql-formatter") return isZh ? "格式化 SQL" : "Format SQL";
  if (slug === "regex-tester") return isZh ? "运行匹配" : "Run matches";
  if (slug === "unix-timestamp-converter") return isZh ? "转换时间" : "Convert timestamps";
  return isZh ? "转换为 JSON" : "Convert to JSON";
}

export default function DataToolWorkspace({ toolSlug, locale }: { toolSlug: DataToolSlug; locale: Locale }) {
  const isZh = locale === "zh";
  const [input, setInput] = useState(getDataToolSample(toolSlug));
  const [result, setResult] = useState<DataProcessResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [options, setOptions] = useState<DataProcessOptions>({
    indent: 2,
    delimiter: ",",
    hasHeader: true,
    inferTypes: false,
    sortKeys: false,
    minify: false,
    chunkSize: 100,
    timestampUnit: "auto",
  });

  const title = useMemo(() => toolTitle(toolSlug, isZh), [isZh, toolSlug]);
  const showIndent = dataToolHasControl(toolSlug, "indent");
  const showDelimiter = dataToolHasControl(toolSlug, "delimiter");
  const showHasHeader = dataToolHasControl(toolSlug, "hasHeader");
  const showInferTypes = dataToolHasControl(toolSlug, "inferTypes");
  const showSortKeys = dataToolHasControl(toolSlug, "sortKeys");
  const showMinify = dataToolHasControl(toolSlug, "minify");
  const showChunkSize = dataToolHasControl(toolSlug, "chunkSize");
  const showTimestampUnit = dataToolHasControl(toolSlug, "timestampUnit");

  const run = useCallback(() => {
    setError("");
    setResult(null);
    setCopied(false);
    setIsProcessing(true);
    try {
      setResult(processDataTool(toolSlug, input, options));
    } catch (value) {
      setError(localizeToolError(locale, value, isZh ? "处理失败，请检查输入。" : "Processing failed. Check the input."));
    } finally {
      setIsProcessing(false);
    }
  }, [input, isZh, options, toolSlug]);

  const copyResult = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.output);
    setCopied(true);
  }, [result]);

  const updateOption = useCallback(<K extends keyof DataProcessOptions>(key: K, value: DataProcessOptions[K]) => {
    setOptions((current) => ({ ...current, [key]: value }));
  }, []);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isZh ? "数据在浏览器本地转换，不会上传到服务器。" : "Data is converted locally in your browser without server upload."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setInput(getDataToolSample(toolSlug));
              setResult(null);
              setError("");
            }}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {isZh ? "填入示例" : "Load sample"}
          </button>
          <button
            type="button"
            onClick={() => {
              setInput("");
              setResult(null);
              setError("");
            }}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {isZh ? "清空" : "Clear"}
          </button>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "输入" : "Input"}</span>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              rows={16}
              spellCheck={false}
              className="w-full rounded border border-slate-300 bg-white p-3 font-mono text-sm leading-6 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </label>

          {error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          {result && (
            <div className="rounded border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-950">{isZh ? "处理结果" : "Result"}</p>
                  <p className="mt-1 text-sm text-slate-600">{result.stats.map((stat) => localizeToolText(locale, stat)).join(" · ")}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={copyResult}
                    className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                  >
                    {copied ? (isZh ? "已复制" : "Copied") : (isZh ? "复制结果" : "Copy result")}
                  </button>
                  <button
                    type="button"
                    onClick={() => downloadText(result.output, result.filename, result.mimeType)}
                    className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
                  >
                    {isZh ? "下载" : "Download"}
                  </button>
                </div>
              </div>
              {result.warnings.length > 0 && (
                <div className="mt-3 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                  {result.warnings.map((warning) => <p key={warning}>{localizeToolText(locale, warning)}</p>)}
                </div>
              )}
              <textarea
                value={result.output}
                readOnly
                rows={14}
                spellCheck={false}
                className="mt-4 w-full rounded border border-slate-200 bg-white p-3 font-mono text-sm leading-6 text-slate-800"
              />
            </div>
          )}
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          {showIndent && (
            <label className="block" data-tool-option="indent">
              <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "缩进" : "Indent"}</span>
              <select
                value={options.indent}
                onChange={(event) => updateOption("indent", Number(event.target.value))}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
              >
                <option value={2}>{isZh ? "2 个空格" : "2 spaces"}</option>
                <option value={4}>{isZh ? "4 个空格" : "4 spaces"}</option>
              </select>
            </label>
          )}

          {(showSortKeys || showMinify) && (
            <div className="space-y-3">
              {showSortKeys && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.sortKeys)} onChange={(event) => updateOption("sortKeys", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "按键名排序" : "Sort keys"}
                </label>
              )}
              {showMinify && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.minify)} onChange={(event) => updateOption("minify", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "压缩为单行" : "Minify output"}
                </label>
              )}
            </div>
          )}

          {(showDelimiter || showHasHeader || showInferTypes || showChunkSize) && (
            <div className="space-y-4">
              {showDelimiter && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "分隔符" : "Delimiter"}</span>
                  <select
                    value={options.delimiter}
                    onChange={(event) => updateOption("delimiter", event.target.value as "," | ";" | "\t")}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                  >
                    <option value=",">{isZh ? "逗号" : "Comma"} (,)</option>
                    <option value=";">{isZh ? "分号" : "Semicolon"} (;)</option>
                    <option value="\t">Tab</option>
                  </select>
                </label>
              )}
              {showHasHeader && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.hasHeader)} onChange={(event) => updateOption("hasHeader", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "首行为表头" : "First row is header"}
                </label>
              )}
              {showInferTypes && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.inferTypes)} onChange={(event) => updateOption("inferTypes", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "推断数字/布尔类型" : "Infer numbers and booleans"}
                </label>
              )}
              {showChunkSize && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "每段行数" : "Rows per chunk"}</span>
                  <input
                    type="number"
                    min={1}
                    max={10000}
                    value={options.chunkSize}
                    onChange={(event) => updateOption("chunkSize", Number(event.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                  />
                </label>
              )}
            </div>
          )}

          {showTimestampUnit && (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "数字时间戳单位" : "Numeric timestamp unit"}</span>
              <select
                value={options.timestampUnit}
                onChange={(event) => updateOption("timestampUnit", event.target.value as "auto" | "seconds" | "milliseconds")}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
              >
                <option value="auto">{isZh ? "自动识别" : "Auto detect"}</option>
                <option value="seconds">{isZh ? "秒" : "Seconds"}</option>
                <option value="milliseconds">{isZh ? "毫秒" : "Milliseconds"}</option>
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={run}
            disabled={isProcessing}
            className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isProcessing ? (isZh ? "处理中..." : "Processing...") : actionLabel(toolSlug, isZh)}
          </button>

          <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
            {isZh
              ? "隐私：输入内容只在当前浏览器中处理。刷新页面会清空当前状态。"
              : "Privacy: your input is processed only in this browser. Refreshing clears the current state."}
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import CsvDedupePanel from "./CsvDedupePanel";
import CsvViewerPanel from "./CsvViewerPanel";
import JsonDiffPanel from "./JsonDiffPanel";
import RegexTesterPanel from "./RegexTesterPanel";
import {
  composeJsonDiffInput,
  composeRegexTesterInput,
  getDataToolSample,
  mergeCsvFileTexts,
  processDataTool,
  supportsIndentOption,
  type DataProcessOptions,
  type DataProcessResult,
  type DataToolSlug,
} from "@/lib/data-processing";

interface UploadedCsvFile {
  id: string;
  name: string;
  content: string;
}

const DEFAULT_JSON_LEFT = '{"name":"ToolConv","tools":107,"tags":["seo","tools"]}';
const DEFAULT_JSON_RIGHT = '{"name":"ToolConv","tools":119,"tags":["seo","tools","data"]}';
const DEFAULT_REGEX_PATTERN = "tool(conv)?";
const DEFAULT_REGEX_FLAGS = "gi";
const DEFAULT_REGEX_TEXT = "ToolConv ships converter tools. tool sites can migrate into ToolConv.";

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

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

export default function DataToolWorkspace({ toolSlug, locale }: { toolSlug: DataToolSlug; locale: Locale }) {
  const isZh = locale === "zh";
  const [input, setInput] = useState(getDataToolSample(toolSlug));
  const [jsonLeft, setJsonLeft] = useState(DEFAULT_JSON_LEFT);
  const [jsonRight, setJsonRight] = useState(DEFAULT_JSON_RIGHT);
  const [regexPattern, setRegexPattern] = useState(DEFAULT_REGEX_PATTERN);
  const [regexFlags, setRegexFlags] = useState(DEFAULT_REGEX_FLAGS);
  const [regexText, setRegexText] = useState(DEFAULT_REGEX_TEXT);
  const [csvFiles, setCsvFiles] = useState<UploadedCsvFile[]>([]);
  const [result, setResult] = useState<DataProcessResult | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [mdCopied, setMdCopied] = useState(false);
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
  const isCsvTool = ["csv-to-json", "json-to-csv", "csv-viewer", "csv-split", "csv-merge", "csv-remove-duplicates"].includes(toolSlug);
  const supportsCsvUpload = ["csv-viewer", "csv-merge", "csv-remove-duplicates"].includes(toolSlug);
  const isJsonFormatter = toolSlug === "json-formatter-validator";
  const showIndent = supportsIndentOption(toolSlug);

  const run = useCallback(() => {
    setError("");
    setResult(null);
    setCopied(false);
    setIsProcessing(true);
    try {
      let payload = input;
      if (toolSlug === "json-diff") {
        payload = composeJsonDiffInput(jsonLeft, jsonRight);
      } else if (toolSlug === "regex-tester") {
        payload = composeRegexTesterInput(regexPattern, regexFlags, regexText);
      } else if (toolSlug === "csv-merge" && csvFiles.length > 0) {
        payload = mergeCsvFileTexts(csvFiles);
      }
      setResult(processDataTool(toolSlug, payload, options));
    } catch (value) {
      setError(value instanceof Error ? value.message : (isZh ? "处理失败，请检查输入。" : "Processing failed. Check the input."));
    } finally {
      setIsProcessing(false);
    }
  }, [csvFiles, input, isZh, jsonLeft, jsonRight, options, regexFlags, regexPattern, regexText, toolSlug]);

  const handleCsvDrop = useCallback(
    async (files: File[]) => {
      if (!files.length) return;
      setError("");
      setResult(null);
      try {
        if (files[0].name.toLowerCase().endsWith(".tsv")) {
          setOptions((current) => ({ ...current, delimiter: "\t" }));
        }
        if (toolSlug === "csv-merge") {
          const loaded = await Promise.all(
            files.map(async (file) => ({
              id: `${file.name}-${file.lastModified}-${Math.random().toString(36).slice(2)}`,
              name: file.name,
              content: await file.text(),
            })),
          );
          setCsvFiles((current) => {
            const next = [...current, ...loaded];
            setInput(mergeCsvFileTexts(next));
            return next;
          });
          return;
        }
        const content = await files[0].text();
        setInput(content);
      } catch {
        setError(isZh ? "无法读取所选 CSV 文件。" : "Could not read the selected CSV file.");
      }
    },
    [isZh, toolSlug],
  );

  const removeCsvFile = useCallback((id: string) => {
    setCsvFiles((current) => {
      const next = current.filter((item) => item.id !== id);
      setInput(next.length ? mergeCsvFileTexts(next) : "");
      return next;
    });
    setResult(null);
  }, []);

  const loadSample = useCallback(() => {
    setResult(null);
    setError("");
    setCsvFiles([]);
    if (toolSlug === "json-diff") {
      setJsonLeft(DEFAULT_JSON_LEFT);
      setJsonRight(DEFAULT_JSON_RIGHT);
    } else if (toolSlug === "regex-tester") {
      setRegexPattern(DEFAULT_REGEX_PATTERN);
      setRegexFlags(DEFAULT_REGEX_FLAGS);
      setRegexText(DEFAULT_REGEX_TEXT);
    } else {
      setInput(getDataToolSample(toolSlug));
    }
  }, [toolSlug]);

  const clearAll = useCallback(() => {
    setResult(null);
    setError("");
    setCsvFiles([]);
    if (toolSlug === "json-diff") {
      setJsonLeft("");
      setJsonRight("");
    } else if (toolSlug === "regex-tester") {
      setRegexPattern("");
      setRegexFlags("g");
      setRegexText("");
    } else {
      setInput("");
    }
  }, [toolSlug]);

  const copyResult = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.output);
    setCopied(true);
  }, [result]);

  const copyCsvMarkdown = useCallback(async () => {
    try {
      const md = processDataTool("csv-viewer", input, options);
      await navigator.clipboard?.writeText(md.output);
      setMdCopied(true);
      window.setTimeout(() => setMdCopied(false), 1600);
    } catch (value) {
      setError(value instanceof Error ? value.message : (isZh ? "生成 Markdown 失败。" : "Failed to build Markdown."));
    }
  }, [input, isZh, options]);

  const downloadCsvMarkdown = useCallback(() => {
    try {
      const md = processDataTool("csv-viewer", input, options);
      downloadText(md.output, md.filename, md.mimeType);
    } catch (value) {
      setError(value instanceof Error ? value.message : (isZh ? "生成 Markdown 失败。" : "Failed to build Markdown."));
    }
  }, [input, isZh, options]);

  const updateOption = useCallback(<K extends keyof DataProcessOptions>(key: K, value: DataProcessOptions[K]) => {
    setOptions((current) => ({ ...current, [key]: value }));
  }, []);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
            {isZh ? "浏览器本地运行" : "Runs in your browser"}
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isZh ? "数据在浏览器本地转换，不会上传到服务器。" : "Data is converted locally in your browser without server upload."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={loadSample}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {isZh ? "填入示例" : "Load sample"}
          </button>
          <button
            type="button"
            onClick={clearAll}
            className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {isZh ? "清空" : "Clear"}
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-4">
          {supportsCsvUpload ? (
            <div className="space-y-3">
              <FileDropzone
                accept=".csv,.tsv,text/csv,text/tab-separated-values,text/plain"
                multiple={toolSlug === "csv-merge"}
                maxSizeMB={toolSlug === "csv-viewer" ? 50 : 100}
                locale={locale}
                labelText={
                  toolSlug === "csv-merge"
                    ? (isZh ? "拖入或选择 2 个以上 CSV/TSV 文件合并" : "Drop or choose 2+ CSV/TSV files to merge")
                    : (isZh ? "拖入或选择 CSV/TSV 文件导入" : "Drop or choose a CSV/TSV file to import")
                }
                helperText={
                  toolSlug === "csv-merge"
                    ? (isZh ? "支持一次拖入多个 CSV 文件，也可直接在下方文本框编辑。" : "Import multiple CSV files at once, or edit directly below.")
                    : (isZh ? "导入后会自动填充到下方文本框。" : "Imported content fills the text box below.")
                }
                onFiles={(files) => void handleCsvDrop(files)}
              />
              {toolSlug === "csv-merge" && csvFiles.length > 0 ? (
                <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
                  {csvFiles.map((file) => (
                    <div key={file.id} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                      <div className="min-w-0">
                        <p className="truncate font-bold text-slate-900">{file.name}</p>
                        <p className="text-xs text-slate-500">{formatBytes(new Blob([file.content]).size)}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeCsvFile(file.id)}
                        className="rounded border border-slate-300 px-3 py-1 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                      >
                        {isZh ? "移除" : "Remove"}
                      </button>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : null}

          {toolSlug === "json-diff" ? (
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "左侧 JSON（原始）" : "Left JSON (Original)"}</span>
                <textarea
                  value={jsonLeft}
                  onChange={(event) => setJsonLeft(event.target.value)}
                  rows={14}
                  spellCheck={false}
                  className="w-full rounded border border-slate-300 bg-white p-3 font-mono text-sm leading-6 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </label>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "右侧 JSON（新版）" : "Right JSON (Updated)"}</span>
                <textarea
                  value={jsonRight}
                  onChange={(event) => setJsonRight(event.target.value)}
                  rows={14}
                  spellCheck={false}
                  className="w-full rounded border border-slate-300 bg-white p-3 font-mono text-sm leading-6 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </label>
            </div>
          ) : toolSlug === "regex-tester" ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "正则表达式（Pattern）" : "Pattern"}</span>
                  <input
                    type="text"
                    value={regexPattern}
                    onChange={(event) => setRegexPattern(event.target.value)}
                    placeholder="tool(conv)?"
                    spellCheck={false}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </label>
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "标志位（Flags）" : "Flags"}</span>
                  <input
                    type="text"
                    value={regexFlags}
                    onChange={(event) => setRegexFlags(event.target.value)}
                    placeholder="gi"
                    spellCheck={false}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </label>
              </div>
              <label className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "测试文本（Test string）" : "Test string"}</span>
                <textarea
                  value={regexText}
                  onChange={(event) => setRegexText(event.target.value)}
                  rows={10}
                  spellCheck={false}
                  className="w-full rounded border border-slate-300 bg-white p-3 font-mono text-sm leading-6 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                />
              </label>
            </div>
          ) : (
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
          )}

          {error && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          {toolSlug === "csv-viewer" && (
            <CsvViewerPanel
              input={input}
              delimiter={options.delimiter ?? ","}
              hasHeader={options.hasHeader ?? true}
              locale={locale}
              copied={mdCopied}
              onCopyMarkdown={() => void copyCsvMarkdown()}
              onDownloadMarkdown={downloadCsvMarkdown}
            />
          )}

          {toolSlug === "csv-remove-duplicates" && (
            <CsvDedupePanel
              input={input}
              delimiter={options.delimiter ?? ","}
              hasHeader={options.hasHeader ?? true}
              locale={locale}
              onDownloadCsv={(csv) => downloadText(csv, "deduplicated.csv", "text/csv")}
            />
          )}

          {toolSlug === "json-diff" && (
            <JsonDiffPanel
              left={jsonLeft}
              right={jsonRight}
              locale={locale}
              onDownloadText={(content) => downloadText(content, "json-diff.txt", "text/plain")}
            />
          )}

          {toolSlug === "regex-tester" && (
            <RegexTesterPanel
              pattern={regexPattern}
              flags={regexFlags}
              text={regexText}
              locale={locale}
              onDownloadText={(content) => downloadText(content, "regex-matches.txt", "text/plain")}
            />
          )}

          {result && (
            <div className="rounded border border-slate-200 bg-slate-50 p-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black text-slate-950">{isZh ? "处理结果" : "Result"}</p>
                  <p className="mt-1 text-sm text-slate-600">{result.stats.join(" · ")}</p>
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
                  {result.warnings.map((warning) => <p key={warning}>{warning}</p>)}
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
          {showIndent ? (
            <label className="block">
              <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "缩进" : "Indent"}</span>
              <select
                value={options.indent}
                onChange={(event) => updateOption("indent", Number(event.target.value))}
                className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
              >
                <option value={2}>2 spaces</option>
                <option value={4}>4 spaces</option>
              </select>
            </label>
          ) : null}

          {isJsonFormatter && (
            <div className="space-y-3">
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={Boolean(options.sortKeys)} onChange={(event) => updateOption("sortKeys", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                {isZh ? "按键名排序" : "Sort keys"}
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input type="checkbox" checked={Boolean(options.minify)} onChange={(event) => updateOption("minify", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                {isZh ? "压缩为单行" : "Minify output"}
              </label>
            </div>
          )}

          {isCsvTool && (
            <div className="space-y-4">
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
              {(toolSlug === "csv-to-json" || toolSlug === "csv-viewer" || toolSlug === "csv-remove-duplicates") && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.hasHeader)} onChange={(event) => updateOption("hasHeader", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "首行为表头" : "First row is header"}
                </label>
              )}
              {toolSlug === "csv-to-json" && (
                <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <input type="checkbox" checked={Boolean(options.inferTypes)} onChange={(event) => updateOption("inferTypes", event.target.checked)} className="h-4 w-4 accent-teal-600" />
                  {isZh ? "推断数字/布尔类型" : "Infer numbers and booleans"}
                </label>
              )}
              {toolSlug === "csv-split" && (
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

          {toolSlug === "unix-timestamp-converter" && (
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

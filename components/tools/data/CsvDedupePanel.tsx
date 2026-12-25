"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { analyzeCsvDuplicates, parseCsvTable } from "./data-view-helpers";

const MAX_REMOVED_PREVIEW = 100;

interface CsvDedupePanelProps {
  input: string;
  delimiter: "," | ";" | "\t";
  hasHeader: boolean;
  locale: Locale;
  onDownloadCsv: (csv: string) => void;
}

export default function CsvDedupePanel({
  input,
  delimiter,
  hasHeader,
  locale,
  onDownloadCsv,
}: CsvDedupePanelProps) {
  const isZh = locale === "zh";
  const [selectionState, setSelectionState] = useState<{ headerKey: string; cols: number[] }>({
    headerKey: "",
    cols: [],
  });
  const [showRemoved, setShowRemoved] = useState(true);
  const [copied, setCopied] = useState(false);

  const tableInfo = useMemo(() => {
    try {
      const table = parseCsvTable(input, delimiter, hasHeader);
      return { headers: table.headers, error: "" };
    } catch (error) {
      return {
        headers: [] as string[],
        error: error instanceof Error ? error.message : (isZh ? "CSV 解析失败。" : "Failed to parse CSV."),
      };
    }
  }, [delimiter, hasHeader, input, isZh]);

  const headerKey = tableInfo.headers.join("\u0000");

  // 表头结构变化时默认勾选全部列，避免保留失效的列索引。
  const effectiveSelected = useMemo(() => {
    if (tableInfo.headers.length === 0) return [];
    if (selectionState.headerKey !== headerKey || selectionState.cols.length === 0) {
      return tableInfo.headers.map((_, index) => index);
    }
    const valid = selectionState.cols.filter((index) => index >= 0 && index < tableInfo.headers.length);
    return valid.length > 0 ? valid : tableInfo.headers.map((_, index) => index);
  }, [headerKey, selectionState, tableInfo.headers]);

  const analysis = useMemo(() => {
    if (tableInfo.error || tableInfo.headers.length === 0) return null;
    try {
      return analyzeCsvDuplicates(input, {
        delimiter,
        hasHeader,
        selectedColumns: effectiveSelected,
      });
    } catch {
      return null;
    }
  }, [delimiter, effectiveSelected, hasHeader, input, tableInfo.error, tableInfo.headers.length]);

  const toggleColumn = (index: number) => {
    setCopied(false);
    const exists = effectiveSelected.includes(index);
    if (exists && effectiveSelected.length === 1) return;
    const next = exists
      ? effectiveSelected.filter((item) => item !== index)
      : [...effectiveSelected, index].sort((a, b) => a - b);
    setSelectionState({ headerKey, cols: next });
  };

  const selectAllColumns = () => {
    setCopied(false);
    setSelectionState({ headerKey, cols: tableInfo.headers.map((_, index) => index) });
  };

  const copyCsv = async () => {
    if (!analysis) return;
    await navigator.clipboard?.writeText(analysis.csvOutput);
    setCopied(true);
  };

  if (tableInfo.error) {
    return (
      <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
        {tableInfo.error}
      </p>
    );
  }

  if (!analysis || tableInfo.headers.length === 0) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-6 text-center text-sm text-slate-600">
        {isZh ? "输入或导入 CSV 后即可选择去重列并实时查看统计。" : "Paste or import CSV data to choose deduplication columns and view live stats."}
      </p>
    );
  }

  const localeTag = isZh ? "zh-CN" : "en-US";
  const allSelected = effectiveSelected.length === tableInfo.headers.length;
  const previewRemoved = analysis.removedRows.slice(0, MAX_REMOVED_PREVIEW);

  return (
    <div className="min-w-0 space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-black text-slate-950">
            {isZh ? "按哪些列去重" : "Deduplicate by columns"}
          </p>
          <button
            type="button"
            disabled={allSelected}
            onClick={selectAllColumns}
            className="text-xs font-bold text-teal-700 hover:underline disabled:cursor-not-allowed disabled:text-slate-400 disabled:no-underline"
          >
            {isZh ? "全选所有列" : "Select all columns"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {tableInfo.headers.map((header, index) => {
            const checked = effectiveSelected.includes(index);
            return (
              <label
                key={`${index}-${header}`}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                  checked
                    ? "border-teal-500 bg-teal-50 text-teal-900"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-300"
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleColumn(index)}
                  className="h-3.5 w-3.5 accent-teal-600"
                />
                <span className="max-w-[180px] truncate" title={header}>{header}</span>
              </label>
            );
          })}
        </div>
        <p className="text-xs text-slate-500">
          {isZh ? "至少保留一列参与判重；默认为全列完全一致才视为重复。" : "At least one column must stay selected. By default, all columns must match."}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        <div className="rounded border border-slate-200 bg-white px-3 py-2.5 text-center">
          <p className="text-xs font-semibold text-slate-500">{isZh ? "原始行数" : "Original rows"}</p>
          <p className="mt-1 font-mono text-lg font-black text-slate-950">{analysis.totalRows.toLocaleString(localeTag)}</p>
        </div>
        <div className="rounded border border-emerald-200 bg-emerald-50/70 px-3 py-2.5 text-center">
          <p className="text-xs font-semibold text-emerald-800">{isZh ? "唯一行数" : "Unique rows"}</p>
          <p className="mt-1 font-mono text-lg font-black text-emerald-900">{analysis.uniqueCount.toLocaleString(localeTag)}</p>
        </div>
        <div className="rounded border border-amber-200 bg-amber-50/70 px-3 py-2.5 text-center">
          <p className="text-xs font-semibold text-amber-800">{isZh ? "移除重复行数" : "Duplicates removed"}</p>
          <p className="mt-1 font-mono text-lg font-black text-amber-900">{analysis.removedCount.toLocaleString(localeTag)}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setShowRemoved((current) => !current)}
          className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
        >
          {showRemoved
            ? (isZh ? `收起重复行预览（${analysis.removedCount}）` : `Hide removed duplicates (${analysis.removedCount})`)
            : (isZh ? `展开重复行预览（${analysis.removedCount}）` : `Preview removed duplicates (${analysis.removedCount})`)}
        </button>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copyCsv()}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {copied ? (isZh ? "已复制 CSV" : "Copied CSV") : (isZh ? "复制去重 CSV" : "Copy CSV")}
          </button>
          <button
            type="button"
            onClick={() => onDownloadCsv(analysis.csvOutput)}
            className="rounded bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            {isZh ? "下载 deduplicated.csv" : "Download CSV"}
          </button>
        </div>
      </div>

      {showRemoved ? (
        analysis.removedCount === 0 ? (
          <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            {isZh ? "当前所选列组合下没有发现重复行。" : "No duplicate rows found for the selected columns."}
          </p>
        ) : (
          <div className="min-w-0 space-y-2">
            {analysis.removedCount > MAX_REMOVED_PREVIEW ? (
              <p className="text-xs text-slate-600">
                {isZh
                  ? `仅预览前 ${MAX_REMOVED_PREVIEW} 条被移除的重复行（共 ${analysis.removedCount.toLocaleString(localeTag)} 条）。`
                  : `Showing the first ${MAX_REMOVED_PREVIEW} removed duplicates of ${analysis.removedCount.toLocaleString(localeTag)}.`}
              </p>
            ) : null}
            <div className="max-w-full overflow-x-auto rounded border border-red-200 bg-white">
              <table className="min-w-full border-collapse text-left text-xs">
                <thead className="bg-red-50 text-red-900">
                  <tr>
                    <th className="whitespace-nowrap border-b border-red-200 px-3 py-2 font-bold">
                      {isZh ? "原行号" : "Row #"}
                    </th>
                    <th className="whitespace-nowrap border-b border-red-200 px-3 py-2 font-bold">
                      {isZh ? "重复于" : "Dup of"}
                    </th>
                    {tableInfo.headers.map((header, index) => (
                      <th key={`${index}-${header}`} className="whitespace-nowrap border-b border-red-200 px-3 py-2 font-bold">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-red-100">
                  {previewRemoved.map((record) => (
                    <tr key={record.rowNumber} className="bg-red-50/30">
                      <td className="whitespace-nowrap px-3 py-2 font-mono font-bold text-red-700">#{record.rowNumber}</td>
                      <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-500">#{record.duplicateOfRowNumber}</td>
                      {record.cells.map((cell, cellIndex) => {
                        const isKeyColumn = effectiveSelected.includes(cellIndex);
                        return (
                          <td
                            key={cellIndex}
                            title={cell}
                            className={`max-w-[240px] truncate whitespace-nowrap px-3 py-2 font-mono ${
                              isKeyColumn ? "font-semibold text-red-900" : "text-slate-600"
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : null}
    </div>
  );
}

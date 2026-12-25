"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  filterCsvRows,
  paginateCsvRows,
  parseCsvTable,
  sortCsvRows,
  type CsvSortState,
} from "./data-view-helpers";

interface CsvViewerPanelProps {
  input: string;
  delimiter: "," | ";" | "\t";
  hasHeader: boolean;
  locale: Locale;
  copied: boolean;
  onCopyMarkdown: () => void;
  onDownloadMarkdown: () => void;
}

export default function CsvViewerPanel({
  input,
  delimiter,
  hasHeader,
  locale,
  copied,
  onCopyMarkdown,
  onDownloadMarkdown,
}: CsvViewerPanelProps) {
  const isZh = locale === "zh";
  const [query, setQuery] = useState("");
  const [pageSize, setPageSize] = useState<50 | 100>(50);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<CsvSortState | null>(null);

  const parsed = useMemo(() => {
    try {
      return { table: parseCsvTable(input, delimiter, hasHeader), error: "" };
    } catch (error) {
      return {
        table: { headers: [] as string[], rows: [] as string[][] },
        error: error instanceof Error ? error.message : (isZh ? "CSV 解析失败。" : "Failed to parse CSV."),
      };
    }
  }, [delimiter, hasHeader, input, isZh]);

  const filteredRows = useMemo(
    () => filterCsvRows(parsed.table.rows, query),
    [parsed.table.rows, query],
  );

  const sortedRows = useMemo(() => {
    if (sort && sort.columnIndex >= parsed.table.headers.length) return filteredRows;
    return sortCsvRows(filteredRows, sort);
  }, [filteredRows, parsed.table.headers.length, sort]);

  const pagination = useMemo(
    () => paginateCsvRows(sortedRows, page, pageSize),
    [page, pageSize, sortedRows],
  );

  const handleSortClick = (columnIndex: number) => {
    setPage(1);
    setSort((current) => {
      if (!current || current.columnIndex !== columnIndex) {
        return { columnIndex, direction: "asc" };
      }
      if (current.direction === "asc") {
        return { columnIndex, direction: "desc" };
      }
      return null;
    });
  };

  if (parsed.error) {
    return (
      <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
        {parsed.error}
      </p>
    );
  }

  if (parsed.table.headers.length === 0) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-6 text-center text-sm text-slate-600">
        {isZh ? "输入或导入 CSV 后即可实时查看表格预览。" : "Paste or import CSV data to preview it as a table."}
      </p>
    );
  }

  const localeTag = isZh ? "zh-CN" : "en-US";
  const isFiltered = query.trim().length > 0;
  const activeSort = sort && sort.columnIndex < parsed.table.headers.length ? sort : null;

  return (
    <div className="min-w-0 space-y-3 rounded border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-black text-slate-950">{isZh ? "表格预览" : "Table preview"}</p>
          <p className="mt-0.5 text-xs text-slate-600">
            {isFiltered
              ? (isZh
                ? `命中 ${sortedRows.length.toLocaleString(localeTag)} / 共 ${parsed.table.rows.length.toLocaleString(localeTag)} 行 · ${parsed.table.headers.length} 列`
                : `Showing ${sortedRows.length.toLocaleString(localeTag)} of ${parsed.table.rows.length.toLocaleString(localeTag)} rows · ${parsed.table.headers.length} columns`)
              : (isZh
                ? `共 ${parsed.table.rows.length.toLocaleString(localeTag)} 行 · ${parsed.table.headers.length} 列`
                : `${parsed.table.rows.length.toLocaleString(localeTag)} rows · ${parsed.table.headers.length} columns`)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onCopyMarkdown}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {copied ? (isZh ? "已复制 .md" : "Copied .md") : (isZh ? "复制 .md" : "Copy .md")}
          </button>
          <button
            type="button"
            onClick={onDownloadMarkdown}
            className="rounded bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            {isZh ? "下载 .md" : "Download .md"}
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          placeholder={isZh ? "搜索任意列关键词..." : "Filter rows by keyword..."}
          aria-label={isZh ? "搜索 CSV 行" : "Filter CSV rows"}
          className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
        <label className="flex shrink-0 items-center gap-2 text-xs font-bold text-slate-700">
          <span>{isZh ? "每页" : "Rows/page"}</span>
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value) === 100 ? 100 : 50);
              setPage(1);
            }}
            className="rounded border border-slate-300 bg-white px-2.5 py-2 text-xs font-bold text-slate-800 focus:border-teal-500 focus:outline-none"
          >
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </label>
      </div>

      <div className="max-w-full overflow-x-auto rounded border border-slate-200 bg-white">
        <table className="min-w-full border-collapse text-left text-xs">
          <thead className="bg-slate-100 text-slate-700">
            <tr>
              <th className="w-12 whitespace-nowrap border-b border-slate-200 px-3 py-2 font-bold text-slate-500">#</th>
              {parsed.table.headers.map((header, columnIndex) => {
                const isSorted = activeSort?.columnIndex === columnIndex;
                const arrow = isSorted ? (activeSort.direction === "asc" ? "▲" : "▼") : "↕";
                return (
                  <th
                    key={`${columnIndex}-${header}`}
                    className="whitespace-nowrap border-b border-slate-200 px-3 py-2 font-bold"
                  >
                    <button
                      type="button"
                      onClick={() => handleSortClick(columnIndex)}
                      className="inline-flex items-center gap-1.5 text-left font-bold text-slate-800 hover:text-teal-700"
                      aria-label={isZh ? `按 ${header} 排序` : `Sort by ${header}`}
                    >
                      <span className="max-w-[220px] truncate" title={header}>{header}</span>
                      <span className={isSorted ? "text-teal-700" : "text-slate-400"} aria-hidden="true">{arrow}</span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {pagination.pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={parsed.table.headers.length + 1}
                  className="px-3 py-6 text-center text-sm text-slate-500"
                >
                  {isZh ? "没有匹配当前关键词的数据行。" : "No rows match your search."}
                </td>
              </tr>
            ) : (
              pagination.pageRows.map((row, rowOffset) => (
                <tr key={pagination.startIndex + rowOffset} className="hover:bg-teal-50/40">
                  <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-400">
                    {(pagination.startIndex + rowOffset + 1).toLocaleString(localeTag)}
                  </td>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      title={cell}
                      className="max-w-[300px] truncate whitespace-nowrap px-3 py-2 font-mono text-slate-800"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-2 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
        <span>
          {pagination.totalRows === 0
            ? (isZh ? "第 0 条" : "0 rows")
            : (isZh
              ? `显示第 ${(pagination.startIndex + 1).toLocaleString(localeTag)}–${pagination.endIndex.toLocaleString(localeTag)} 行 / 共 ${pagination.totalRows.toLocaleString(localeTag)} 行`
              : `Rows ${(pagination.startIndex + 1).toLocaleString(localeTag)}–${pagination.endIndex.toLocaleString(localeTag)} of ${pagination.totalRows.toLocaleString(localeTag)}`)}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={pagination.currentPage <= 1}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isZh ? "上一页" : "Prev"}
          </button>
          <span className="font-mono font-bold text-slate-800">
            {pagination.currentPage} / {pagination.totalPages}
          </span>
          <button
            type="button"
            disabled={pagination.currentPage >= pagination.totalPages}
            onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isZh ? "下一页" : "Next"}
          </button>
        </div>
      </div>
    </div>
  );
}

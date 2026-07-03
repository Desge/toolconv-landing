// CSV 处理函数。
// 算法与 toolconv.com 项目 lib/data-processing.ts 一致，仅调整对外签名（options 可选）。

import type { DataProcessOptions, DataProcessResult } from "./types";
import { DataProcessingError } from "./types";
import {
  type ResolvedOptions,
  optionsWithDefaults,
  parseCsv,
  stableStringify,
  stringifyCsv,
} from "./internal";

function csvViewerImpl(input: string, options: ResolvedOptions): DataProcessResult {
  const rows = parseCsv(input, options.delimiter);
  if (rows.length === 0) throw new DataProcessingError("CSV has no rows.", "empty-csv");
  const maxColumns = Math.max(...rows.map((row) => row.length));
  const normalized = rows.map((row) => Array.from({ length: maxColumns }, (_, index) => row[index] ?? ""));
  const headers = options.hasHeader ? normalized[0] : normalized[0].map((_, index) => `Column ${index + 1}`);
  const body = options.hasHeader ? normalized.slice(1) : normalized;
  const escapeMarkdown = (value: string) => value.replaceAll("|", "\\|").replace(/\r?\n/g, " ");
  const output = [
    `| ${headers.map(escapeMarkdown).join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...body.map((row) => `| ${row.map(escapeMarkdown).join(" | ")} |`),
  ].join("\n");
  return {
    output,
    filename: "csv-preview.md",
    mimeType: "text/markdown",
    warnings: [],
    stats: [`${body.length} rows`, `${headers.length} columns`],
  };
}

function csvSplitImpl(input: string, options: ResolvedOptions): DataProcessResult {
  const rows = parseCsv(input, options.delimiter);
  if (rows.length === 0) throw new DataProcessingError("CSV has no rows.", "empty-csv");
  const chunkSize = Math.max(1, Math.min(10000, Math.floor(options.chunkSize || 100)));
  const header = options.hasHeader ? rows[0] : null;
  const dataRows = options.hasHeader ? rows.slice(1) : rows;
  const chunks: string[] = [];
  for (let index = 0; index < dataRows.length; index += chunkSize) {
    const chunkRows = dataRows.slice(index, index + chunkSize);
    const outputRows = header ? [header, ...chunkRows] : chunkRows;
    chunks.push(`# chunk-${chunks.length + 1}.csv\n${stringifyCsv(outputRows, options.delimiter)}`);
  }
  return {
    output: chunks.join("\n\n"),
    filename: "csv-chunks.txt",
    mimeType: "text/plain",
    warnings: ["Download output is a multi-section text file. Copy each section into a separate CSV when needed."],
    stats: [`${chunks.length} chunks`, `${dataRows.length} data rows`],
  };
}

function csvMergeImpl(input: string, options: ResolvedOptions): DataProcessResult {
  const blocks = input.split(/\n(?:---|===|---FILE---)\n/).map((part) => part.trim()).filter(Boolean);
  if (blocks.length < 2) throw new DataProcessingError("Add at least two CSV blocks separated by a line containing ---.", "csv-merge-separator");
  const parsed = blocks.map((block) => parseCsv(block, options.delimiter));
  const firstHeader = options.hasHeader ? parsed[0][0] : null;
  const rows: string[][] = firstHeader ? [firstHeader] : [];
  for (const [index, table] of parsed.entries()) {
    if (table.length === 0) continue;
    if (firstHeader) {
      const header = table[0] ?? [];
      if (stableStringify(header) !== stableStringify(firstHeader)) {
        throw new DataProcessingError(`CSV block ${index + 1} has a different header.`, "csv-header-mismatch");
      }
      rows.push(...table.slice(1));
    } else {
      rows.push(...table);
    }
  }
  const output = stringifyCsv(rows, options.delimiter);
  return {
    output,
    filename: "merged.csv",
    mimeType: "text/csv",
    warnings: [],
    stats: [`${blocks.length} files`, `${Math.max(0, rows.length - (firstHeader ? 1 : 0))} data rows`],
  };
}

function csvRemoveDuplicatesImpl(input: string, options: ResolvedOptions): DataProcessResult {
  const rows = parseCsv(input, options.delimiter);
  if (rows.length === 0) throw new DataProcessingError("CSV has no rows.", "empty-csv");
  const header = options.hasHeader ? rows[0] : null;
  const dataRows = options.hasHeader ? rows.slice(1) : rows;
  const seen = new Set<string>();
  const unique: string[][] = [];
  let duplicates = 0;
  for (const row of dataRows) {
    const key = stableStringify(row);
    if (seen.has(key)) duplicates += 1;
    else {
      seen.add(key);
      unique.push(row);
    }
  }
  const output = stringifyCsv(header ? [header, ...unique] : unique, options.delimiter);
  return {
    output,
    filename: "deduplicated.csv",
    mimeType: "text/csv",
    warnings: [],
    stats: [`${duplicates} duplicates removed`, `${unique.length} data rows`],
  };
}

// ============ 对外导出（options 可选） ============

export function csvViewer(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return csvViewerImpl(input, optionsWithDefaults(options));
}

export function csvSplit(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return csvSplitImpl(input, optionsWithDefaults(options));
}

export function csvMerge(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return csvMergeImpl(input, optionsWithDefaults(options));
}

export function csvRemoveDuplicates(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return csvRemoveDuplicatesImpl(input, optionsWithDefaults(options));
}

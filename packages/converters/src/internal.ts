// 共享内部 helper，不对外导出。
// 仅在包内部使用，调用方应使用各模块导出的转换函数。

import type { DataProcessOptions } from "./types";
import { DataProcessingError } from "./types";

/** 合并默认值后的完整选项（内部函数签名使用，对外仍接受可选 DataProcessOptions）。 */
export type ResolvedOptions = Required<DataProcessOptions>;

export const DEFAULT_OPTIONS: ResolvedOptions = {
  indent: 2,
  delimiter: ",",
  hasHeader: true,
  inferTypes: false,
  sortKeys: false,
  minify: false,
  chunkSize: 100,
  timestampUnit: "auto",
};

/** 将用户传入的部分选项与默认值合并。 */
export function optionsWithDefaults(options: DataProcessOptions = {}): ResolvedOptions {
  return { ...DEFAULT_OPTIONS, ...options };
}

// ---- JSON helpers ----

export function parseJson(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch (error) {
    throw new DataProcessingError(
      error instanceof Error ? error.message : "Invalid JSON.",
      "invalid-json"
    );
  }
}

export function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.keys(value as Record<string, unknown>)
        .sort()
        .map((key) => [key, sortObjectKeys((value as Record<string, unknown>)[key])])
    );
  }
  return value;
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(sortObjectKeys(value));
}

// ---- 文档分隔 helper ----

export function splitTwoDocuments(input: string, code = "missing-separator"): [string, string] {
  const parts = input.split(/\n(?:---|===|---FILE---)\n/);
  if (parts.length < 2) {
    throw new DataProcessingError(
      "Add two input blocks separated by a line containing ---.",
      code
    );
  }
  return [parts[0].trim(), parts.slice(1).join("\n---\n").trim()];
}

export function pathLabel(path: Array<string | number>): string {
  if (path.length === 0) return "$";
  return `$${path.map((item) => (typeof item === "number" ? `[${item}]` : `.${item}`)).join("")}`;
}

// ---- XML helpers ----

export function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

export function safeXmlName(name: string): string {
  const cleaned = name.trim().replace(/[^A-Za-z0-9_.:-]/g, "-");
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : `item-${cleaned || "value"}`;
}

// ---- CSV helpers ----

export function parseCsv(input: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    const next = input[index + 1];

    if (char === "\"") {
      if (inQuotes && next === "\"") {
        field += "\"";
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === delimiter) {
      row.push(field);
      field = "";
      continue;
    }

    if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(field);
      if (row.some((cell) => cell !== "")) rows.push(row);
      row = [];
      field = "";
      continue;
    }

    field += char;
  }

  if (inQuotes) {
    throw new DataProcessingError(
      "CSV contains an unclosed quoted field.",
      "invalid-csv"
    );
  }
  row.push(field);
  if (row.some((cell) => cell !== "")) rows.push(row);
  return rows;
}

export function csvEscape(value: unknown, delimiter: string): string {
  const text = value == null ? "" : String(value);
  if (text.includes("\"") || text.includes("\n") || text.includes("\r") || text.includes(delimiter)) {
    return `"${text.replaceAll("\"", "\"\"")}"`;
  }
  return text;
}

export function stringifyCsv(rows: unknown[][], delimiter: string): string {
  return rows.map((row) => row.map((cell) => csvEscape(cell, delimiter)).join(delimiter)).join("\n");
}

export function parseScalar(value: string): string | number | boolean | null {
  const trimmed = value.trim();
  if (trimmed === "") return "";
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (trimmed === "null") return null;
  if (/^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?$/.test(trimmed) && !/^0\d+/.test(trimmed)) {
    return Number(trimmed);
  }
  return value;
}

export function flattenRecord(
  value: Record<string, unknown>,
  prefix = "",
  out: Record<string, unknown> = {}
): Record<string, unknown> {
  for (const [key, item] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(item)) out[path] = JSON.stringify(item);
    else if (item && typeof item === "object") flattenRecord(item as Record<string, unknown>, path, out);
    else out[path] = item;
  }
  return out;
}

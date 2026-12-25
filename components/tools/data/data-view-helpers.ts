import {
  DataProcessingError,
  parseCsv,
  parseJson,
  pathLabel,
  stableStringify,
  stringifyCsv,
} from "@/lib/data-processing";

export interface CsvTableData {
  headers: string[];
  rows: string[][];
}

export interface CsvSortState {
  columnIndex: number;
  direction: "asc" | "desc";
}

export interface CsvPaginationResult {
  pageRows: string[][];
  currentPage: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  totalRows: number;
}

const NUMERIC_CELL_PATTERN = /^-?\d+(?:\.\d+)?$/;

/**
 * 将 CSV 文本解析为列数对齐的表头与数据行，供表格渲染与去重复用。
 */
export function parseCsvTable(input: string, delimiter: string, hasHeader: boolean): CsvTableData {
  if (!input.trim()) return { headers: [], rows: [] };
  const rawRows = parseCsv(input, delimiter);
  if (rawRows.length === 0) return { headers: [], rows: [] };

  let maxColumns = 0;
  for (const row of rawRows) {
    if (row.length > maxColumns) maxColumns = row.length;
  }

  const normalized = rawRows.map((row) =>
    Array.from({ length: maxColumns }, (_, index) => row[index] ?? ""),
  );

  if (hasHeader) {
    const headers = normalized[0].map((cell, index) => cell || `Column ${index + 1}`);
    return { headers, rows: normalized.slice(1) };
  }

  const headers = Array.from({ length: maxColumns }, (_, index) => `Column ${index + 1}`);
  return { headers, rows: normalized };
}

/**
 * 按关键词不区分大小写过滤 CSV 行，任意单元格命中即保留。
 */
export function filterCsvRows(rows: string[][], query: string): string[][] {
  const needle = query.trim().toLowerCase();
  if (!needle) return rows;
  return rows.filter((row) => row.some((cell) => cell.toLowerCase().includes(needle)));
}

/**
 * 对 CSV 行执行不修改原数组的稳定排序；空值始终置后，纯数字按数值大小比较。
 */
export function sortCsvRows(rows: string[][], sort: CsvSortState | null): string[][] {
  if (!sort) return [...rows];
  const { columnIndex, direction } = sort;
  const factor = direction === "asc" ? 1 : -1;

  return rows
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      const a = (left.row[columnIndex] ?? "").trim();
      const b = (right.row[columnIndex] ?? "").trim();

      if (a === "" && b === "") return left.index - right.index;
      if (a === "") return 1;
      if (b === "") return -1;

      if (NUMERIC_CELL_PATTERN.test(a) && NUMERIC_CELL_PATTERN.test(b)) {
        const diff = Number(a) - Number(b);
        if (diff !== 0) return diff * factor;
        return left.index - right.index;
      }

      const cmp = a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
      if (cmp !== 0) return cmp * factor;
      return left.index - right.index;
    })
    .map((item) => item.row);
}

/**
 * 对 CSV 行进行安全分页，避免超大 CSV（>10,000 行）一次性挂载全部 DOM 节点导致卡顿。
 */
export function paginateCsvRows(rows: string[][], page: number, pageSize: number): CsvPaginationResult {
  const safePageSize = Math.max(1, Math.floor(Number.isFinite(pageSize) ? pageSize : 50));
  const totalRows = rows.length;
  const totalPages = Math.max(1, Math.ceil(totalRows / safePageSize));
  const currentPage = Math.max(1, Math.min(totalPages, Math.floor(Number.isFinite(page) ? page : 1)));
  const startIndex = (currentPage - 1) * safePageSize;
  const endIndex = Math.min(totalRows, startIndex + safePageSize);
  return {
    pageRows: rows.slice(startIndex, endIndex),
    currentPage,
    totalPages,
    startIndex,
    endIndex,
    totalRows,
  };
}

export interface CsvDuplicateRowRecord {
  rowNumber: number;
  duplicateOfRowNumber: number;
  cells: string[];
}

export interface CsvDedupeAnalysis {
  headers: string[];
  selectedColumns: number[];
  totalRows: number;
  uniqueCount: number;
  removedCount: number;
  uniqueRows: string[][];
  removedRows: CsvDuplicateRowRecord[];
  csvOutput: string;
}

/**
 * 按指定列组合对 CSV 去重，返回唯一行、被移除重复行及其首次出现行号和可直接下载的 CSV 文本。
 */
export function analyzeCsvDuplicates(
  input: string,
  options: {
    delimiter?: "," | ";" | "\t";
    hasHeader?: boolean;
    selectedColumns?: number[];
  } = {},
): CsvDedupeAnalysis {
  const delimiter = options.delimiter ?? ",";
  const hasHeader = options.hasHeader ?? true;
  const table = parseCsvTable(input, delimiter, hasHeader);

  if (table.headers.length === 0) {
    return {
      headers: [],
      selectedColumns: [],
      totalRows: 0,
      uniqueCount: 0,
      removedCount: 0,
      uniqueRows: [],
      removedRows: [],
      csvOutput: "",
    };
  }

  const allColumns = table.headers.map((_, index) => index);
  const selectedColumns =
    options.selectedColumns === undefined
      ? allColumns
      : Array.from(
          new Set(options.selectedColumns.filter((index) => Number.isInteger(index) && index >= 0 && index < table.headers.length)),
        ).sort((a, b) => a - b);

  if (selectedColumns.length === 0) {
    throw new DataProcessingError("Select at least one column for deduplication.", "no-dedupe-columns");
  }

  const seen = new Map<string, number>();
  const uniqueRows: string[][] = [];
  const removedRows: CsvDuplicateRowRecord[] = [];

  for (let index = 0; index < table.rows.length; index += 1) {
    const row = table.rows[index];
    const rowNumber = index + 1;
    const key = stableStringify(selectedColumns.map((colIndex) => row[colIndex] ?? ""));
    const firstSeen = seen.get(key);

    if (firstSeen !== undefined) {
      removedRows.push({
        rowNumber,
        duplicateOfRowNumber: firstSeen,
        cells: row,
      });
    } else {
      seen.set(key, rowNumber);
      uniqueRows.push(row);
    }
  }

  const outputRows = hasHeader ? [table.headers, ...uniqueRows] : uniqueRows;
  return {
    headers: table.headers,
    selectedColumns,
    totalRows: table.rows.length,
    uniqueCount: uniqueRows.length,
    removedCount: removedRows.length,
    uniqueRows,
    removedRows,
    csvOutput: stringifyCsv(outputRows, delimiter),
  };
}

export type JsonDiffKind = "added" | "removed" | "changed";

export interface JsonDiffEntry {
  path: string;
  kind: JsonDiffKind;
  oldValue?: unknown;
  newValue?: unknown;
}

export interface JsonDiffSummary {
  added: number;
  removed: number;
  changed: number;
  total: number;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function collectStructuredDiffs(
  left: unknown,
  right: unknown,
  path: Array<string | number>,
  entries: JsonDiffEntry[],
): void {
  if (stableStringify(left) === stableStringify(right)) return;

  if (Array.isArray(left) && Array.isArray(right)) {
    const maxLen = Math.max(left.length, right.length);
    for (let index = 0; index < maxLen; index += 1) {
      if (index >= left.length) {
        entries.push({ path: pathLabel([...path, index]), kind: "added", newValue: right[index] });
      } else if (index >= right.length) {
        entries.push({ path: pathLabel([...path, index]), kind: "removed", oldValue: left[index] });
      } else {
        collectStructuredDiffs(left[index], right[index], [...path, index], entries);
      }
    }
    return;
  }

  if (isPlainObject(left) && isPlainObject(right)) {
    const keys = Array.from(new Set([...Object.keys(left), ...Object.keys(right)])).sort();
    for (const key of keys) {
      const hasLeft = Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = Object.prototype.hasOwnProperty.call(right, key);
      if (!hasLeft) {
        entries.push({ path: pathLabel([...path, key]), kind: "added", newValue: right[key] });
      } else if (!hasRight) {
        entries.push({ path: pathLabel([...path, key]), kind: "removed", oldValue: left[key] });
      } else {
        collectStructuredDiffs(left[key], right[key], [...path, key], entries);
      }
    }
    return;
  }

  entries.push({
    path: pathLabel(path),
    kind: "changed",
    oldValue: left,
    newValue: right,
  });
}

function parseJsonWithSide(input: string, side: "Left" | "Right"): unknown {
  try {
    return parseJson(input);
  } catch (error) {
    const detail = error instanceof Error ? error.message : "Invalid JSON.";
    throw new DataProcessingError(`${side} JSON: ${detail}`, "invalid-json");
  }
}

/**
 * 对比两份 JSON 文档并生成结构化差异列表（新增、删除、修改及旧值/新值）。
 */
export function diffJsonStructured(leftInput: string, rightInput: string): JsonDiffEntry[] {
  if (!leftInput.trim() || !rightInput.trim()) {
    throw new DataProcessingError("Enter JSON in both Left and Right panels.", "empty-input");
  }
  const left = parseJsonWithSide(leftInput, "Left");
  const right = parseJsonWithSide(rightInput, "Right");
  const entries: JsonDiffEntry[] = [];
  collectStructuredDiffs(left, right, [], entries);
  return entries;
}

export function summarizeJsonDiff(entries: JsonDiffEntry[]): JsonDiffSummary {
  let added = 0;
  let removed = 0;
  let changed = 0;
  for (const entry of entries) {
    if (entry.kind === "added") added += 1;
    else if (entry.kind === "removed") removed += 1;
    else changed += 1;
  }
  return { added, removed, changed, total: entries.length };
}

export function formatJsonDiffValue(value: unknown): string {
  if (value === undefined) return "";
  return JSON.stringify(value);
}

export function formatStructuredDiffText(entries: JsonDiffEntry[]): string {
  if (entries.length === 0) return "No differences.";
  return entries
    .map((entry) => {
      if (entry.kind === "added") return `${entry.path} added: ${formatJsonDiffValue(entry.newValue)}`;
      if (entry.kind === "removed") return `${entry.path} removed: ${formatJsonDiffValue(entry.oldValue)}`;
      return `${entry.path} changed: ${formatJsonDiffValue(entry.oldValue)} -> ${formatJsonDiffValue(entry.newValue)}`;
    })
    .join("\n");
}

export const REGEX_MAX_INPUT_LENGTH = 100_000;
export const REGEX_MAX_MATCHES = 1_000;

export interface RegexMatchItem {
  index: number;
  end: number;
  match: string;
  groups: Array<string | undefined>;
  namedGroups: Record<string, string | undefined>;
  isZeroLength: boolean;
}

export interface RegexHighlightSegment {
  text: string;
  matched: boolean;
  matchIndex?: number;
  zeroWidth?: boolean;
}

export interface RegexSafeResult {
  matches: RegexMatchItem[];
  totalMatches: number;
  truncated: boolean;
  segments: RegexHighlightSegment[];
  flagsUsed: string;
  error?: string;
  warning?: string;
}

function advanceLastIndex(text: string, currentIndex: number, unicode: boolean): number {
  if (unicode && currentIndex < text.length) {
    const code = text.charCodeAt(currentIndex);
    if (code >= 0xd800 && code <= 0xdbff && currentIndex + 1 < text.length) {
      return currentIndex + 2;
    }
  }
  return currentIndex + 1;
}

function buildRegexSegments(text: string, matches: RegexMatchItem[]): RegexHighlightSegment[] {
  if (!text) return [];
  if (matches.length === 0) return [{ text, matched: false }];

  const segments: RegexHighlightSegment[] = [];
  let cursor = 0;

  for (let i = 0; i < matches.length; i += 1) {
    const item = matches[i];
    if (item.index < cursor) continue;

    if (item.index > cursor) {
      segments.push({ text: text.slice(cursor, item.index), matched: false });
    }

    if (item.isZeroLength) {
      segments.push({ text: "", matched: true, matchIndex: i, zeroWidth: true });
    } else {
      segments.push({ text: text.slice(item.index, item.end), matched: true, matchIndex: i });
      cursor = item.end;
    }
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), matched: false });
  }
  return segments;
}

/**
 * 安全执行正则匹配：防御超长输入、无效语法、匹配数量爆炸及零宽匹配死循环。
 */
export function runRegexSafely(
  pattern: string,
  flags: string,
  text: string,
  options: { maxInputLength?: number; maxMatches?: number } = {},
): RegexSafeResult {
  const maxInputLength = options.maxInputLength ?? REGEX_MAX_INPUT_LENGTH;
  const maxMatches = options.maxMatches ?? REGEX_MAX_MATCHES;
  const flagsUsed = Array.from(new Set(flags.replace(/[^dgimsuvy]/g, "").split(""))).join("");

  if (text.length > maxInputLength) {
    return {
      matches: [],
      totalMatches: 0,
      truncated: false,
      segments: [{ text: text.slice(0, maxInputLength), matched: false }],
      flagsUsed,
      error: `Test string exceeds maximum safe length (${maxInputLength.toLocaleString("en-US")} characters).`,
    };
  }

  if (!pattern) {
    return {
      matches: [],
      totalMatches: 0,
      truncated: false,
      segments: text ? [{ text, matched: false }] : [],
      flagsUsed,
    };
  }

  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flagsUsed);
  } catch (error) {
    return {
      matches: [],
      totalMatches: 0,
      truncated: false,
      segments: text ? [{ text, matched: false }] : [],
      flagsUsed,
      error: error instanceof Error ? error.message : "Invalid regular expression.",
    };
  }

  const matches: RegexMatchItem[] = [];
  let truncated = false;
  const isGlobal = flagsUsed.includes("g");
  const isUnicode = flagsUsed.includes("u") || flagsUsed.includes("v");

  if (isGlobal) {
    let match: RegExpExecArray | null;
    while ((match = regex.exec(text)) !== null) {
      const value = match[0];
      const start = match.index;
      matches.push({
        index: start,
        end: start + value.length,
        match: value,
        groups: match.slice(1),
        namedGroups: match.groups ? { ...match.groups } : {},
        isZeroLength: value.length === 0,
      });

      if (matches.length >= maxMatches) {
        // 检查是否还有下一个匹配，仅在确实被截断时标记 warning。
        if (value.length === 0) {
          regex.lastIndex = advanceLastIndex(text, regex.lastIndex, isUnicode);
        }
        if (regex.lastIndex <= text.length && regex.exec(text) !== null) {
          truncated = true;
        }
        break;
      }

      // 零宽匹配时必须手动推进 lastIndex，防止同一位置反复命中造成死循环。
      if (value.length === 0) {
        const nextIndex = advanceLastIndex(text, regex.lastIndex, isUnicode);
        if (nextIndex > text.length) break;
        regex.lastIndex = nextIndex;
      }
    }
  } else {
    const match = regex.exec(text);
    if (match) {
      const value = match[0];
      const start = match.index;
      matches.push({
        index: start,
        end: start + value.length,
        match: value,
        groups: match.slice(1),
        namedGroups: match.groups ? { ...match.groups } : {},
        isZeroLength: value.length === 0,
      });
    }
  }

  return {
    matches,
    totalMatches: matches.length,
    truncated,
    segments: buildRegexSegments(text, matches),
    flagsUsed,
    warning: truncated ? `Match preview truncated at ${maxMatches.toLocaleString("en-US")} matches.` : undefined,
  };
}

export function formatRegexMatchesText(result: RegexSafeResult): string {
  if (result.matches.length === 0) return "No matches.";
  return result.matches
    .map((item, idx) => {
      const groupPart = item.groups.length > 0 ? ` groups=${JSON.stringify(item.groups)}` : "";
      const namedEntries = Object.entries(item.namedGroups);
      const namedPart = namedEntries.length > 0 ? ` named=${JSON.stringify(item.namedGroups)}` : "";
      return `${idx + 1}. index ${item.index}: ${JSON.stringify(item.match)}${groupPart}${namedPart}`;
    })
    .join("\n");
}

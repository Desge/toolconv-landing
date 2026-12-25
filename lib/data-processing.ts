export type DataToolSlug =
  | "json-formatter-validator"
  | "json-diff"
  | "json-to-xml"
  | "xml-to-json"
  | "csv-to-json"
  | "json-to-csv"
  | "csv-viewer"
  | "csv-split"
  | "csv-merge"
  | "csv-remove-duplicates"
  | "json-to-yaml"
  | "yaml-to-json"
  | "xml-formatter"
  | "yaml-validator"
  | "sql-formatter"
  | "regex-tester"
  | "unix-timestamp-converter";

export interface DataProcessOptions {
  indent?: number;
  delimiter?: "," | ";" | "\t";
  hasHeader?: boolean;
  inferTypes?: boolean;
  sortKeys?: boolean;
  minify?: boolean;
  chunkSize?: number;
  timestampUnit?: "auto" | "seconds" | "milliseconds";
}

export interface DataProcessResult {
  output: string;
  filename: string;
  mimeType: string;
  stats: string[];
  warnings: string[];
}

export class DataProcessingError extends Error {
  constructor(message: string, public code = "data-processing-error") {
    super(message);
    this.name = "DataProcessingError";
  }
}

const DEFAULT_OPTIONS: Required<DataProcessOptions> = {
  indent: 2,
  delimiter: ",",
  hasHeader: true,
  inferTypes: false,
  sortKeys: false,
  minify: false,
  chunkSize: 100,
  timestampUnit: "auto",
};

function optionsWithDefaults(options: DataProcessOptions): Required<DataProcessOptions> {
  return { ...DEFAULT_OPTIONS, ...options };
}

export function parseJson(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch (error) {
    throw new DataProcessingError(error instanceof Error ? error.message : "Invalid JSON.", "invalid-json");
  }
}

function sortObjectKeys(value: unknown): unknown {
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

function splitTwoDocuments(input: string, code = "missing-separator"): [string, string] {
  const parts = input.split(/\n(?:---|===|---FILE---)\n/);
  if (parts.length < 2) {
    throw new DataProcessingError("Add two input blocks separated by a line containing ---.", code);
  }
  return [parts[0].trim(), parts.slice(1).join("\n---\n").trim()];
}

export function pathLabel(path: Array<string | number>): string {
  if (path.length === 0) return "$";
  return `$${path.map((item) => typeof item === "number" ? `[${item}]` : `.${item}`).join("")}`;
}

export function stableStringify(value: unknown): string {
  return JSON.stringify(sortObjectKeys(value));
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

function safeXmlName(name: string): string {
  const cleaned = name.trim().replace(/[^A-Za-z0-9_.:-]/g, "-");
  return /^[A-Za-z_]/.test(cleaned) ? cleaned : `item-${cleaned || "value"}`;
}

function parseScalar(value: string): string | number | boolean | null {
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

  if (inQuotes) throw new DataProcessingError("CSV contains an unclosed quoted field.", "invalid-csv");
  row.push(field);
  if (row.some((cell) => cell !== "")) rows.push(row);
  return rows;
}

function csvEscape(value: unknown, delimiter: string): string {
  const text = value == null ? "" : String(value);
  if (text.includes("\"") || text.includes("\n") || text.includes("\r") || text.includes(delimiter)) {
    return `"${text.replaceAll("\"", "\"\"")}"`;
  }
  return text;
}

export function stringifyCsv(rows: unknown[][], delimiter: string): string {
  return rows.map((row) => row.map((cell) => csvEscape(cell, delimiter)).join(delimiter)).join("\n");
}

function flattenRecord(value: Record<string, unknown>, prefix = "", out: Record<string, unknown> = {}): Record<string, unknown> {
  for (const [key, item] of Object.entries(value)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(item)) out[path] = JSON.stringify(item);
    else if (item && typeof item === "object") flattenRecord(item as Record<string, unknown>, path, out);
    else out[path] = item;
  }
  return out;
}

function jsonToCsv(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = parseJson(input);
  if (!Array.isArray(value)) throw new DataProcessingError("JSON to CSV requires a root array of objects.", "json-array-required");
  const records = value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new DataProcessingError(`Item ${index + 1} is not an object.`, "json-object-required");
    }
    return flattenRecord(item as Record<string, unknown>);
  });
  const fields = Array.from(new Set(records.flatMap((record) => Object.keys(record))));
  const rows = [fields, ...records.map((record) => fields.map((field) => record[field] ?? ""))];
  const output = stringifyCsv(rows, options.delimiter);
  return {
    output,
    filename: "converted.csv",
    mimeType: "text/csv",
    warnings: records.some((record) => Object.values(record).some((item) => typeof item === "string" && /^[\[{]/.test(item)))
      ? ["Nested arrays or objects are stored as JSON strings in the CSV output."]
      : [],
    stats: [`${records.length} rows`, `${fields.length} columns`],
  };
}

function csvToJson(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const rows = parseCsv(input, options.delimiter);
  if (rows.length === 0) {
    return { output: "[]", filename: "converted.json", mimeType: "application/json", warnings: [], stats: ["0 rows"] };
  }
  const headers = options.hasHeader ? rows[0] : rows[0].map((_, index) => `column_${index + 1}`);
  const dataRows = options.hasHeader ? rows.slice(1) : rows;
  const records = dataRows.map((row) =>
    Object.fromEntries(headers.map((header, index) => [header || `column_${index + 1}`, options.inferTypes ? parseScalar(row[index] ?? "") : row[index] ?? ""]))
  );
  const output = JSON.stringify(records, null, options.indent);
  return {
    output,
    filename: "converted.json",
    mimeType: "application/json",
    warnings: [],
    stats: [`${records.length} objects`, `${headers.length} fields`],
  };
}

function scalarToYaml(value: unknown): string {
  if (value === null) return "null";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  const text = String(value);
  if (text === "" || /^[-?:,[\]{}#&*!|>'"%@`]/.test(text) || /\s$|:\s|\n/.test(text)) {
    return JSON.stringify(text);
  }
  return text;
}

function toYaml(value: unknown, indent = 0): string {
  const space = " ".repeat(indent);
  if (Array.isArray(value)) {
    if (value.length === 0) return "[]";
    return value.map((item) => {
      if (item && typeof item === "object") return `${space}-\n${toYaml(item, indent + 2)}`;
      return `${space}- ${scalarToYaml(item)}`;
    }).join("\n");
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries.map(([key, item]) => {
      if (item && typeof item === "object") return `${space}${key}:\n${toYaml(item, indent + 2)}`;
      return `${space}${key}: ${scalarToYaml(item)}`;
    }).join("\n");
  }
  return `${space}${scalarToYaml(value)}`;
}

function parseYamlScalar(value: string): unknown {
  const trimmed = value.trim();
  if (trimmed === "null") return null;
  if (trimmed === "true") return true;
  if (trimmed === "false") return false;
  if (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if ((trimmed.startsWith("\"") && trimmed.endsWith("\"")) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
    try {
      return JSON.parse(trimmed.replace(/^'/, "\"").replace(/'$/, "\""));
    } catch {
      return trimmed.slice(1, -1);
    }
  }
  if (trimmed.startsWith("[") || trimmed.startsWith("{")) {
    try {
      return JSON.parse(trimmed);
    } catch {
      return trimmed;
    }
  }
  return trimmed;
}

function parseSimpleYaml(input: string): unknown {
  const lines = input
    .split(/\r?\n/)
    .map((raw) => ({ raw, indent: raw.match(/^ */)?.[0].length ?? 0, text: raw.trim() }))
    .filter((line) => line.text && !line.text.startsWith("#"));

  function parseBlock(start: number, indent: number): { value: unknown; next: number } {
    const isArray = lines[start]?.text.startsWith("- ");
    if (isArray) {
      const array: unknown[] = [];
      let index = start;
      while (index < lines.length && lines[index].indent === indent && lines[index].text.startsWith("- ")) {
        const rest = lines[index].text.slice(2).trim();
        if (rest === "") {
          const child = parseBlock(index + 1, indent + 2);
          array.push(child.value);
          index = child.next;
        } else {
          array.push(parseYamlScalar(rest));
          index += 1;
        }
      }
      return { value: array, next: index };
    }

    const object: Record<string, unknown> = {};
    let index = start;
    while (index < lines.length && lines[index].indent === indent && !lines[index].text.startsWith("- ")) {
      const match = lines[index].text.match(/^([^:]+):(.*)$/);
      if (!match) throw new DataProcessingError(`Unsupported YAML line: ${lines[index].raw}`, "invalid-yaml");
      const key = match[1].trim();
      const rest = match[2].trim();
      if (rest === "") {
        const child = parseBlock(index + 1, indent + 2);
        object[key] = child.value;
        index = child.next;
      } else {
        object[key] = parseYamlScalar(rest);
        index += 1;
      }
    }
    return { value: object, next: index };
  }

  if (lines.length === 0) return {};
  const parsed = parseBlock(0, lines[0].indent);
  return parsed.value;
}

function collectJsonDiffs(left: unknown, right: unknown, path: Array<string | number> = [], diffs: string[] = []): string[] {
  if (stableStringify(left) === stableStringify(right)) return diffs;
  if (Array.isArray(left) && Array.isArray(right)) {
    if (left.length !== right.length) diffs.push(`${pathLabel(path)} length changed: ${left.length} -> ${right.length}`);
    const max = Math.max(left.length, right.length);
    for (let index = 0; index < max; index += 1) {
      if (index >= left.length) diffs.push(`${pathLabel([...path, index])} added: ${JSON.stringify(right[index])}`);
      else if (index >= right.length) diffs.push(`${pathLabel([...path, index])} removed: ${JSON.stringify(left[index])}`);
      else collectJsonDiffs(left[index], right[index], [...path, index], diffs);
    }
    return diffs;
  }
  if (left && right && typeof left === "object" && typeof right === "object" && !Array.isArray(left) && !Array.isArray(right)) {
    const keys = Array.from(new Set([...Object.keys(left as Record<string, unknown>), ...Object.keys(right as Record<string, unknown>)]));
    for (const key of keys.sort()) {
      const hasLeft = Object.prototype.hasOwnProperty.call(left, key);
      const hasRight = Object.prototype.hasOwnProperty.call(right, key);
      if (!hasLeft) diffs.push(`${pathLabel([...path, key])} added: ${JSON.stringify((right as Record<string, unknown>)[key])}`);
      else if (!hasRight) diffs.push(`${pathLabel([...path, key])} removed: ${JSON.stringify((left as Record<string, unknown>)[key])}`);
      else collectJsonDiffs((left as Record<string, unknown>)[key], (right as Record<string, unknown>)[key], [...path, key], diffs);
    }
    return diffs;
  }
  diffs.push(`${pathLabel(path)} changed: ${JSON.stringify(left)} -> ${JSON.stringify(right)}`);
  return diffs;
}

function jsonDiff(input: string): DataProcessResult {
  const [leftInput, rightInput] = splitTwoDocuments(input, "json-diff-separator");
  const diffs = collectJsonDiffs(parseJson(leftInput), parseJson(rightInput));
  const output = diffs.length > 0 ? diffs.join("\n") : "No differences.";
  return {
    output,
    filename: "json-diff.txt",
    mimeType: "text/plain",
    warnings: [],
    stats: [`${diffs.length} differences`],
  };
}

function valueToXml(value: unknown, name = "root", level = 0, indentSize = 2): string {
  const tag = safeXmlName(name);
  const space = " ".repeat(level * indentSize);
  if (Array.isArray(value)) {
    return value.map((item) => valueToXml(item, tag, level, indentSize)).join("\n");
  }
  if (value && typeof value === "object") {
    const children = Object.entries(value as Record<string, unknown>)
      .map(([key, item]) => valueToXml(item, key, level + 1, indentSize))
      .join("\n");
    return `${space}<${tag}>\n${children}\n${space}</${tag}>`;
  }
  return `${space}<${tag}>${escapeXml(value)}</${tag}>`;
}

function jsonToXml(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = parseJson(input);
  const output = `<?xml version="1.0" encoding="UTF-8"?>\n${valueToXml(value, "root", 0, options.indent)}\n`;
  return {
    output,
    filename: "converted.xml",
    mimeType: "application/xml",
    warnings: ["Arrays are emitted as repeated XML elements."],
    stats: [`${output.trimEnd().split("\n").length} lines`],
  };
}

interface XmlNode {
  name: string;
  attributes: Record<string, string>;
  children: XmlNode[];
  text: string[];
}

function decodeXml(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", "\"")
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

function parseAttributes(input: string): Record<string, string> {
  const attributes: Record<string, string> = {};
  const pattern = /([A-Za-z_:][A-Za-z0-9_.:-]*)\s*=\s*("([^"]*)"|'([^']*)')/g;
  for (const match of input.matchAll(pattern)) attributes[match[1]] = decodeXml(match[3] ?? match[4] ?? "");
  return attributes;
}

function parseXml(input: string): XmlNode {
  const cleaned = input
    .replace(/<\?xml[^>]*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trim();
  if (!cleaned) throw new DataProcessingError("Add XML before processing.", "empty-xml");

  const root: XmlNode = { name: "__root__", attributes: {}, children: [], text: [] };
  const stack: XmlNode[] = [root];
  const tokens = cleaned.match(/<[^>]+>|[^<]+/g) ?? [];

  // 轻量 XML 解析器覆盖常见工具输入；复杂 DTD、命名空间语义和 CDATA 留给后续专业解析库。
  for (const token of tokens) {
    if (!token.startsWith("<")) {
      const text = decodeXml(token.trim());
      if (text) stack[stack.length - 1].text.push(text);
      continue;
    }
    if (/^<!/.test(token)) continue;
    if (/^<\//.test(token)) {
      const closeName = token.replace(/^<\//, "").replace(/>$/, "").trim();
      const current = stack.pop();
      if (!current || current.name !== closeName) throw new DataProcessingError(`Mismatched XML closing tag: ${closeName}.`, "invalid-xml");
      continue;
    }

    const selfClosing = /\/>$/.test(token);
    const body = token.slice(1, selfClosing ? -2 : -1).trim();
    const name = body.split(/\s+/, 1)[0];
    if (!name) throw new DataProcessingError("Invalid XML tag.", "invalid-xml");
    const node: XmlNode = { name, attributes: parseAttributes(body.slice(name.length)), children: [], text: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }

  if (stack.length !== 1) throw new DataProcessingError("XML contains unclosed tags.", "invalid-xml");
  if (root.children.length !== 1) throw new DataProcessingError("XML must have a single root element.", "invalid-xml");
  return root.children[0];
}

function xmlNodeToJson(node: XmlNode): unknown {
  const grouped: Record<string, unknown> = {};
  for (const child of node.children) {
    const value = xmlNodeToJson(child);
    if (Object.prototype.hasOwnProperty.call(grouped, child.name)) {
      const current = grouped[child.name];
      grouped[child.name] = Array.isArray(current) ? [...current, value] : [current, value];
    } else {
      grouped[child.name] = value;
    }
  }
  const text = node.text.join(" ").trim();
  if (Object.keys(node.attributes).length === 0 && node.children.length === 0) return text;
  return {
    ...(Object.keys(node.attributes).length > 0 ? { "@attributes": node.attributes } : {}),
    ...(text ? { "#text": text } : {}),
    ...grouped,
  };
}

function xmlToJson(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const root = parseXml(input);
  const output = JSON.stringify({ [root.name]: xmlNodeToJson(root) }, null, options.indent);
  return {
    output,
    filename: "converted.json",
    mimeType: "application/json",
    warnings: ["Attributes are stored under @attributes and mixed text under #text."],
    stats: [`root: ${root.name}`, `${output.split("\n").length} lines`],
  };
}

function formatXml(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  parseXml(input);
  const tokens = input.replace(/>\s+</g, "><").match(/<[^>]+>|[^<]+/g) ?? [];
  let level = 0;
  const lines: string[] = [];
  for (const token of tokens.map((item) => item.trim()).filter(Boolean)) {
    if (/^<\//.test(token)) level = Math.max(0, level - 1);
    lines.push(`${" ".repeat(level * options.indent)}${token}`);
    if (/^<[^!?/][^>]*[^/]?>$/.test(token)) level += 1;
  }
  const output = `${lines.join("\n")}\n`;
  return {
    output,
    filename: "formatted.xml",
    mimeType: "application/xml",
    warnings: [],
    stats: [`${lines.length} lines`],
  };
}

function csvViewer(input: string, options: Required<DataProcessOptions>): DataProcessResult {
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

function csvSplit(input: string, options: Required<DataProcessOptions>): DataProcessResult {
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

function csvMerge(input: string, options: Required<DataProcessOptions>): DataProcessResult {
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

function csvRemoveDuplicates(input: string, options: Required<DataProcessOptions>): DataProcessResult {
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

function yamlValidator(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = parseSimpleYaml(input);
  const output = JSON.stringify({ valid: true, normalized: value }, null, options.indent);
  return {
    output,
    filename: "yaml-validation.json",
    mimeType: "application/json",
    warnings: ["This validator covers common YAML maps, arrays, and scalars."],
    stats: ["valid YAML subset"],
  };
}

function sqlFormatter(input: string): DataProcessResult {
  const lineBreakKeywords = ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "JOIN", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "OUTER JOIN", "VALUES", "SET"];
  let output = input.replace(/\s+/g, " ").trim();
  for (const keyword of lineBreakKeywords.sort((a, b) => b.length - a.length)) {
    output = output.replace(new RegExp(`\\b${keyword.replace(" ", "\\s+")}\\b`, "gi"), `\n${keyword}`);
  }
  output = output
    .replace(/,\s*/g, ",\n  ")
    .replace(/\s+(AND|OR)\s+/gi, "\n  $1 ")
    .replace(/^\n/, "")
    .trim();
  return {
    output: `${output}\n`,
    filename: "formatted.sql",
    mimeType: "application/sql",
    warnings: ["Lightweight SQL formatting does not parse vendor-specific syntax."],
    stats: [`${output.split("\n").length} lines`],
  };
}

function regexTester(input: string): DataProcessResult {
  const [patternInput, text] = splitTwoDocuments(input, "regex-separator");
  const literal = patternInput.match(/^\/(.+)\/([dgimsuvy]*)$/);
  const pattern = literal ? literal[1] : patternInput;
  const rawFlags = literal ? literal[2] : "g";
  const flags = Array.from(new Set(`${rawFlags}g`.split(""))).join("");
  let regex: RegExp;
  try {
    regex = new RegExp(pattern, flags);
  } catch (error) {
    throw new DataProcessingError(error instanceof Error ? error.message : "Invalid regular expression.", "invalid-regex");
  }
  const matches: string[] = [];
  for (const match of text.matchAll(regex)) {
    matches.push(`${matches.length + 1}. index ${match.index ?? 0}: ${JSON.stringify(match[0])}${match.length > 1 ? ` groups=${JSON.stringify(match.slice(1))}` : ""}`);
    if (match[0] === "") break;
  }
  const output = matches.length > 0 ? matches.join("\n") : "No matches.";
  return {
    output,
    filename: "regex-matches.txt",
    mimeType: "text/plain",
    warnings: [],
    stats: [`${matches.length} matches`],
  };
}

function unixTimestampConverter(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const rows = input.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const outputRows = [["input", "iso", "unix_seconds", "unix_milliseconds"]];
  for (const row of rows) {
    let date: Date;
    if (/^-?\d+(\.\d+)?$/.test(row)) {
      const numeric = Number(row);
      const milliseconds = options.timestampUnit === "seconds" || (options.timestampUnit === "auto" && Math.abs(numeric) < 100000000000)
        ? numeric * 1000
        : numeric;
      date = new Date(milliseconds);
    } else {
      date = new Date(row);
    }
    if (Number.isNaN(date.getTime())) throw new DataProcessingError(`Invalid timestamp or date: ${row}`, "invalid-timestamp");
    outputRows.push([row, date.toISOString(), String(Math.floor(date.getTime() / 1000)), String(date.getTime())]);
  }
  return {
    output: stringifyCsv(outputRows, ","),
    filename: "timestamps.csv",
    mimeType: "text/csv",
    warnings: [],
    stats: [`${rows.length} converted`],
  };
}

function jsonToYaml(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = parseJson(input);
  const output = `${toYaml(value, 0)}\n`;
  return {
    output,
    filename: "converted.yaml",
    mimeType: "application/yaml",
    warnings: ["JSON conversion cannot create YAML comments, anchors, or custom tags."],
    stats: [`${output.trimEnd().split("\n").length} lines`, `${options.indent} space indent`],
  };
}

function yamlToJson(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = parseSimpleYaml(input);
  const output = JSON.stringify(value, null, options.indent);
  return {
    output,
    filename: "converted.json",
    mimeType: "application/json",
    warnings: ["This lightweight parser supports common YAML maps, arrays, and scalars. Comments and anchors are not preserved."],
    stats: [`${output.split("\n").length} lines`],
  };
}

function formatJson(input: string, options: Required<DataProcessOptions>): DataProcessResult {
  const value = options.sortKeys ? sortObjectKeys(parseJson(input)) : parseJson(input);
  const output = JSON.stringify(value, null, options.minify ? 0 : options.indent);
  return {
    output,
    filename: options.minify ? "minified.json" : "formatted.json",
    mimeType: "application/json",
    warnings: [],
    stats: [`${output.split("\n").length} lines`, `${output.length} characters`],
  };
}

export function processDataTool(slug: DataToolSlug, input: string, options: DataProcessOptions = {}): DataProcessResult {
  if (!input.trim()) throw new DataProcessingError("Add data before processing.", "empty-input");
  const normalized = optionsWithDefaults(options);
  if (slug === "json-formatter-validator") return formatJson(input, normalized);
  if (slug === "json-diff") return jsonDiff(input);
  if (slug === "json-to-xml") return jsonToXml(input, normalized);
  if (slug === "xml-to-json") return xmlToJson(input, normalized);
  if (slug === "csv-to-json") return csvToJson(input, normalized);
  if (slug === "json-to-csv") return jsonToCsv(input, normalized);
  if (slug === "csv-viewer") return csvViewer(input, normalized);
  if (slug === "csv-split") return csvSplit(input, normalized);
  if (slug === "csv-merge") return csvMerge(input, normalized);
  if (slug === "csv-remove-duplicates") return csvRemoveDuplicates(input, normalized);
  if (slug === "json-to-yaml") return jsonToYaml(input, normalized);
  if (slug === "yaml-to-json") return yamlToJson(input, normalized);
  if (slug === "xml-formatter") return formatXml(input, normalized);
  if (slug === "yaml-validator") return yamlValidator(input, normalized);
  if (slug === "sql-formatter") return sqlFormatter(input);
  if (slug === "regex-tester") return regexTester(input);
  if (slug === "unix-timestamp-converter") return unixTimestampConverter(input, normalized);
  throw new DataProcessingError("Unsupported data tool.", "unsupported-tool");
}

export function isMigratedDataTool(slug: string): slug is DataToolSlug {
  return [
    "json-formatter-validator",
    "json-diff",
    "json-to-xml",
    "xml-to-json",
    "csv-to-json",
    "json-to-csv",
    "csv-viewer",
    "csv-split",
    "csv-merge",
    "csv-remove-duplicates",
    "json-to-yaml",
    "yaml-to-json",
    "xml-formatter",
    "yaml-validator",
    "sql-formatter",
    "regex-tester",
    "unix-timestamp-converter",
  ].includes(slug);
}

const INDENT_ENABLED_TOOLS = new Set<DataToolSlug>([
  "json-formatter-validator",
  "json-to-xml",
  "xml-to-json",
  "csv-to-json",
  "json-to-yaml",
  "yaml-to-json",
  "xml-formatter",
  "yaml-validator",
]);

/**
 * 仅在缩进参数确实会影响输出的工具中展示缩进选项。
 */
export function supportsIndentOption(slug: DataToolSlug): boolean {
  return INDENT_ENABLED_TOOLS.has(slug);
}

export function composeJsonDiffInput(left: string, right: string): string {
  if (!left.trim() || !right.trim()) {
    throw new DataProcessingError("Enter JSON in both Left and Right panels.", "empty-input");
  }
  return `${left.trim()}\n---\n${right.trim()}`;
}

export function composeRegexTesterInput(pattern: string, flags: string, testString: string): string {
  const trimmedPattern = pattern.trim();
  if (!trimmedPattern) {
    throw new DataProcessingError("Enter a regular expression pattern.", "invalid-regex");
  }
  const safeFlags = Array.from(new Set(flags.replace(/[^dgimsuvy]/g, "").split(""))).join("");
  return `/${trimmedPattern}/${safeFlags}\n---\n${testString}`;
}

export function mergeCsvFileTexts(files: Array<{ content: string }>): string {
  return files
    .map((file) => file.content.trim())
    .filter(Boolean)
    .join("\n---\n");
}

export function getDataToolSample(slug: DataToolSlug): string {
  const samples: Record<DataToolSlug, string> = {
    "json-formatter-validator": "{\"project\":\"ToolConv\",\"private\":true,\"formats\":[\"JSON\",\"CSV\",\"YAML\"],\"stats\":{\"tools\":148}}",
    "json-diff": "{\"name\":\"ToolConv\",\"tools\":107,\"tags\":[\"seo\",\"tools\"]}\n---\n{\"name\":\"ToolConv\",\"tools\":119,\"tags\":[\"seo\",\"tools\",\"data\"]}",
    "json-to-xml": "{\"project\":{\"name\":\"ToolConv\",\"tools\":148,\"categories\":[\"data\",\"pdf\",\"media\"]}}",
    "xml-to-json": "<project enabled=\"true\"><name>ToolConv</name><tools>148</tools><category>data</category><category>pdf</category></project>",
    "csv-to-json": "id,name,code,active\n1,Ada,00123,true\n2,Lin,00456,false",
    "json-to-csv": "[{\"id\":1,\"name\":\"Ada\",\"address\":{\"city\":\"London\"},\"tags\":[\"admin\",\"editor\"]},{\"id\":2,\"name\":\"Lin\",\"address\":{\"city\":\"Shanghai\"},\"tags\":[\"viewer\"]}]",
    "csv-viewer": "id,name,role\n1,Ada,admin\n2,Lin,viewer",
    "csv-split": "id,name\n1,Ada\n2,Lin\n3,Grace\n4,Alan",
    "csv-merge": "id,name\n1,Ada\n2,Lin\n---\nid,name\n3,Grace\n4,Alan",
    "csv-remove-duplicates": "id,name\n1,Ada\n2,Lin\n1,Ada\n3,Grace",
    "json-to-yaml": "{\"service\":{\"name\":\"toolconv\",\"private\":true,\"ports\":[3000,8080]}}",
    "yaml-to-json": "service:\n  name: toolconv\n  private: true\n  ports:\n    - 3000\n    - 8080\n",
    "xml-formatter": "<project><name>ToolConv</name><tools>148</tools><category>data</category></project>",
    "yaml-validator": "service:\n  name: toolconv\n  private: true\n  ports:\n    - 3000\n    - 8080\n",
    "sql-formatter": "select id, name, created_at from users where active = true and role = 'admin' order by created_at desc limit 20",
    "regex-tester": "/tool(conv)?/gi\n---\nToolConv ships converter tools. tool sites can migrate into ToolConv.",
    "unix-timestamp-converter": "1719792000\n2026-07-01T00:00:00Z\n1719792000000",
  };
  return samples[slug];
}

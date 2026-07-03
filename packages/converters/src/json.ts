// JSON / YAML / XML 转换函数。
// 算法与 toolconv.com 项目 lib/data-processing.ts 一致，仅调整对外签名（options 可选）。

import type { DataProcessOptions, DataProcessResult } from "./types";
import { DataProcessingError } from "./types";
import {
  type ResolvedOptions,
  escapeXml,
  flattenRecord,
  optionsWithDefaults,
  parseCsv,
  parseJson,
  parseScalar,
  pathLabel,
  safeXmlName,
  sortObjectKeys,
  splitTwoDocuments,
  stableStringify,
  stringifyCsv,
} from "./internal";

// ============ YAML helpers ============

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
    return value
      .map((item) => {
        if (item && typeof item === "object") return `${space}-\n${toYaml(item, indent + 2)}`;
        return `${space}- ${scalarToYaml(item)}`;
      })
      .join("\n");
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return entries
      .map(([key, item]) => {
        if (item && typeof item === "object") return `${space}${key}:\n${toYaml(item, indent + 2)}`;
        return `${space}${key}: ${scalarToYaml(item)}`;
      })
      .join("\n");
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

export function parseSimpleYaml(input: string): unknown {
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

// ============ JSON Diff ============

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

// ============ XML helpers ============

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

/** 内部 XML 解析器，供 format.ts 的 formatXml 复用（仅做合法性校验）。 */
export { parseXml };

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

// ============ 内部实现（接受已合并默认值的 ResolvedOptions） ============

function jsonToCsvImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function csvToJsonImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function jsonToXmlImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function xmlToJsonImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function jsonToYamlImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function yamlToJsonImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function formatJsonImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function jsonDiffImpl(input: string): DataProcessResult {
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

// ============ 对外导出（options 可选） ============

export function formatJson(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return formatJsonImpl(input, optionsWithDefaults(options));
}

export function jsonDiff(input: string): DataProcessResult {
  return jsonDiffImpl(input);
}

export function jsonToXml(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return jsonToXmlImpl(input, optionsWithDefaults(options));
}

export function xmlToJson(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return xmlToJsonImpl(input, optionsWithDefaults(options));
}

export function jsonToCsv(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return jsonToCsvImpl(input, optionsWithDefaults(options));
}

export function csvToJson(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return csvToJsonImpl(input, optionsWithDefaults(options));
}

export function jsonToYaml(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return jsonToYamlImpl(input, optionsWithDefaults(options));
}

export function yamlToJson(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return yamlToJsonImpl(input, optionsWithDefaults(options));
}

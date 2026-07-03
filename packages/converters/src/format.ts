// 格式化 / 校验类转换函数。
// 算法与 toolconv.com 项目 lib/data-processing.ts 一致，仅调整对外签名（options 可选）。

import type { DataProcessOptions, DataProcessResult } from "./types";
import { DataProcessingError } from "./types";
import { type ResolvedOptions, optionsWithDefaults, splitTwoDocuments, stringifyCsv } from "./internal";
import { parseXml } from "./json";
import { parseSimpleYaml } from "./json";

function formatXmlImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function yamlValidatorImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

function sqlFormatterImpl(input: string): DataProcessResult {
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

function regexTesterImpl(input: string): DataProcessResult {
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

function unixTimestampConverterImpl(input: string, options: ResolvedOptions): DataProcessResult {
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

// ============ 对外导出（options 可选） ============

export function formatXml(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return formatXmlImpl(input, optionsWithDefaults(options));
}

export function yamlValidator(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return yamlValidatorImpl(input, optionsWithDefaults(options));
}

export function sqlFormatter(input: string): DataProcessResult {
  return sqlFormatterImpl(input);
}

export function regexTester(input: string): DataProcessResult {
  return regexTesterImpl(input);
}

export function unixTimestampConverter(input: string, options: DataProcessOptions = {}): DataProcessResult {
  return unixTimestampConverterImpl(input, optionsWithDefaults(options));
}

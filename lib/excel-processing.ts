import JSZip from "jszip";

export type ExcelDataToolSlug = "excel-to-csv" | "csv-to-excel" | "excel-to-json" | "json-to-excel";

export interface ExcelProcessResult {
  name: string;
  mime: string;
  data: Uint8Array;
  preview: string;
  stats: string[];
}

const XLSX_MIME = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

export function isMigratedExcelDataTool(slug: string): slug is ExcelDataToolSlug {
  return ["excel-to-csv", "csv-to-excel", "excel-to-json", "json-to-excel"].includes(slug);
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

function decodeXml(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", "\"")
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

function csvEscape(value: unknown, delimiter: string): string {
  const text = value == null ? "" : String(value);
  if (text.includes("\"") || text.includes("\n") || text.includes("\r") || text.includes(delimiter)) {
    return `"${text.replaceAll("\"", "\"\"")}"`;
  }
  return text;
}

function stringifyCsv(rows: unknown[][], delimiter = ","): string {
  return rows.map((row) => row.map((cell) => csvEscape(cell, delimiter)).join(delimiter)).join("\n");
}

function parseCsv(input: string, delimiter = ","): string[][] {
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
    } else if (!inQuotes && char === delimiter) {
      row.push(field);
      field = "";
    } else if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && next === "\n") index += 1;
      row.push(field);
      if (row.some(Boolean)) rows.push(row);
      row = [];
      field = "";
    } else {
      field += char;
    }
  }
  row.push(field);
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function columnName(index: number): string {
  let value = index + 1;
  let name = "";
  while (value > 0) {
    const remainder = (value - 1) % 26;
    name = String.fromCharCode(65 + remainder) + name;
    value = Math.floor((value - 1) / 26);
  }
  return name;
}

function columnIndex(ref: string): number {
  const letters = ref.replace(/\d+/g, "");
  let index = 0;
  for (const letter of letters) index = index * 26 + letter.charCodeAt(0) - 64;
  return Math.max(0, index - 1);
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

function jsonToRows(input: string): string[][] {
  let value: unknown;
  try {
    value = JSON.parse(input);
  } catch (error) {
    throw new Error(error instanceof Error ? error.message : "Invalid JSON.");
  }
  if (!Array.isArray(value)) throw new Error("JSON to Excel requires an array of objects.");
  const records = value.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) throw new Error(`Item ${index + 1} is not an object.`);
    return flattenRecord(item as Record<string, unknown>);
  });
  const headers = Array.from(new Set(records.flatMap((record) => Object.keys(record))));
  return [headers, ...records.map((record) => headers.map((header) => String(record[header] ?? "")))];
}

function readTag(input: string, tag: string): string {
  return input.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`))?.[1] ?? "";
}

function readSharedStrings(xml: string): string[] {
  return Array.from(xml.matchAll(/<si[^>]*>([\s\S]*?)<\/si>/g), (match) =>
    Array.from(match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g), (textMatch) => decodeXml(textMatch[1])).join("")
  );
}

function readCellValue(cellXml: string, sharedStrings: string[]): string {
  const type = cellXml.match(/<c\b[^>]*\bt="([^"]+)"/)?.[1] ?? "";
  if (type === "inlineStr") return decodeXml(readTag(readTag(cellXml, "is"), "t"));
  const raw = readTag(cellXml, "v");
  if (type === "s") return sharedStrings[Number(raw)] ?? "";
  if (type === "b") return raw === "1" ? "TRUE" : "FALSE";
  return decodeXml(raw);
}

export async function parseFirstSheet(bytes: ArrayBuffer): Promise<string[][]> {
  const zip = await JSZip.loadAsync(bytes);
  const workbookXml = await zip.file("xl/workbook.xml")?.async("string");
  if (!workbookXml) throw new Error("Workbook metadata is missing.");
  const firstSheetRid = workbookXml.match(/<sheet\b[^>]*r:id="([^"]+)"/)?.[1];
  if (!firstSheetRid) throw new Error("Workbook has no visible sheet.");
  const relsXml = await zip.file("xl/_rels/workbook.xml.rels")?.async("string");
  if (!relsXml) throw new Error("Workbook relationships are missing.");
  const target = relsXml.match(new RegExp(`<Relationship[^>]*Id="${firstSheetRid}"[^>]*Target="([^"]+)"`))?.[1];
  if (!target) throw new Error("First sheet relationship is missing.");
  const sheetPath = `xl/${target.replace(/^\//, "").replace(/^xl\//, "")}`;
  const sheetXml = await zip.file(sheetPath)?.async("string");
  if (!sheetXml) throw new Error("First sheet XML is missing.");
  const sharedXml = await zip.file("xl/sharedStrings.xml")?.async("string");
  const sharedStrings = sharedXml ? readSharedStrings(sharedXml) : [];
  const rows: string[][] = [];

  // 这里只读取第一张表的普通单元格，覆盖主站 CSV/JSON 互转需要的二维表场景。
  for (const rowMatch of sheetXml.matchAll(/<row\b[^>]*>([\s\S]*?)<\/row>/g)) {
    const row: string[] = [];
    for (const cellMatch of rowMatch[1].matchAll(/<c\b[^>]*\br="([^"]+)"[^>]*>([\s\S]*?)<\/c>/g)) {
      row[columnIndex(cellMatch[1])] = readCellValue(cellMatch[0], sharedStrings);
    }
    rows.push(row.map((cell) => cell ?? ""));
  }
  return rows.filter((row) => row.some((cell) => cell !== ""));
}

function rowsToSheetXml(rows: string[][]): string {
  const rowXml = rows.map((row, rowIndex) => {
    const cells = row.map((value, column) => {
      const ref = `${columnName(column)}${rowIndex + 1}`;
      const text = String(value ?? "");
      const numeric = text.trim() !== "" && /^-?(0|[1-9]\d*)(\.\d+)?$/.test(text.trim());
      if (numeric) return `<c r="${ref}"><v>${escapeXml(text)}</v></c>`;
      return `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(text)}</t></is></c>`;
    }).join("");
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join("");
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${rowXml}</sheetData></worksheet>`;
}

export async function createXlsxFromRows(rows: string[][]): Promise<Uint8Array> {
  const zip = new JSZip();
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Sheet1" sheetId="1" r:id="rId1"/></sheets></workbook>`);
  zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>`);
  zip.file("xl/worksheets/sheet1.xml", rowsToSheetXml(rows));
  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export async function excelToCsv(bytes: ArrayBuffer): Promise<ExcelProcessResult> {
  const rows = await parseFirstSheet(bytes);
  const output = stringifyCsv(rows);
  return {
    name: "converted.csv",
    mime: "text/csv",
    data: new TextEncoder().encode(output),
    preview: output.slice(0, 4000),
    stats: [`${Math.max(0, rows.length - 1)} data rows`, `${rows[0]?.length ?? 0} columns`],
  };
}

export async function excelToJson(bytes: ArrayBuffer): Promise<ExcelProcessResult> {
  const rows = await parseFirstSheet(bytes);
  const headers = rows[0] ?? [];
  const records = rows.slice(1).map((row) => Object.fromEntries(headers.map((header, index) => [header || `column_${index + 1}`, row[index] ?? ""])));
  const output = JSON.stringify(records, null, 2);
  return {
    name: "converted.json",
    mime: "application/json",
    data: new TextEncoder().encode(output),
    preview: output.slice(0, 4000),
    stats: [`${records.length} objects`, `${headers.length} fields`],
  };
}

export async function csvToExcel(input: string): Promise<ExcelProcessResult> {
  const rows = parseCsv(input);
  const data = await createXlsxFromRows(rows);
  return {
    name: "converted.xlsx",
    mime: XLSX_MIME,
    data,
    preview: stringifyCsv(rows).slice(0, 4000),
    stats: [`${Math.max(0, rows.length - 1)} data rows`, `${rows[0]?.length ?? 0} columns`],
  };
}

export async function jsonToExcel(input: string): Promise<ExcelProcessResult> {
  const rows = jsonToRows(input);
  const data = await createXlsxFromRows(rows);
  return {
    name: "converted.xlsx",
    mime: XLSX_MIME,
    data,
    preview: stringifyCsv(rows).slice(0, 4000),
    stats: [`${Math.max(0, rows.length - 1)} data rows`, `${rows[0]?.length ?? 0} columns`],
  };
}

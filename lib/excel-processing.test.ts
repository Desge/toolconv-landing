import assert from "node:assert/strict";
import test from "node:test";
import { createXlsxFromRows, csvToExcel, excelToCsv, excelToJson, isMigratedExcelDataTool, jsonToExcel, parseFirstSheet } from "./excel-processing";

function toArrayBuffer(data: Uint8Array): ArrayBuffer {
  const copy = data.slice();
  return copy.buffer;
}

test("recognizes migrated Excel data tools", () => {
  assert.equal(isMigratedExcelDataTool("excel-to-csv"), true);
  assert.equal(isMigratedExcelDataTool("json-to-excel"), true);
  assert.equal(isMigratedExcelDataTool("json-diff"), false);
});

test("creates and parses a minimal XLSX workbook", async () => {
  const bytes = await createXlsxFromRows([
    ["id", "name"],
    ["1", "Ada"],
    ["2", "Lin"],
  ]);
  const rows = await parseFirstSheet(toArrayBuffer(bytes));
  assert.deepEqual(rows, [
    ["id", "name"],
    ["1", "Ada"],
    ["2", "Lin"],
  ]);
});

test("converts Excel to CSV and JSON", async () => {
  const bytes = await createXlsxFromRows([
    ["id", "name"],
    ["1", "Ada"],
  ]);
  const input = toArrayBuffer(bytes);
  const csv = await excelToCsv(input);
  assert.equal(new TextDecoder().decode(csv.data), "id,name\n1,Ada");
  const json = await excelToJson(input);
  assert.deepEqual(JSON.parse(new TextDecoder().decode(json.data)), [{ id: "1", name: "Ada" }]);
});

test("converts CSV and JSON to downloadable XLSX", async () => {
  const fromCsv = await csvToExcel("id,name\n1,Ada");
  assert.equal(fromCsv.mime, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  assert.deepEqual(await parseFirstSheet(toArrayBuffer(fromCsv.data)), [["id", "name"], ["1", "Ada"]]);

  const fromJson = await jsonToExcel("[{\"id\":1,\"profile\":{\"name\":\"Ada\"}}]");
  assert.deepEqual(await parseFirstSheet(toArrayBuffer(fromJson.data)), [["id", "profile.name"], ["1", "Ada"]]);
});

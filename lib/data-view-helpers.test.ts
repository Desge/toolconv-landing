import assert from "node:assert/strict";
import test from "node:test";
import { DataProcessingError } from "./data-processing";
import {
  REGEX_MAX_INPUT_LENGTH,
  analyzeCsvDuplicates,
  diffJsonStructured,
  filterCsvRows,
  formatRegexMatchesText,
  formatStructuredDiffText,
  paginateCsvRows,
  parseCsvTable,
  runRegexSafely,
  sortCsvRows,
  summarizeJsonDiff,
} from "../components/tools/data/data-view-helpers";

test("parseCsvTable aligns ragged rows and supports headerless mode", () => {
  const withHeader = parseCsvTable("id,name,role\n1,Ada\n2,Lin,admin", ",", true);
  assert.deepEqual(withHeader.headers, ["id", "name", "role"]);
  assert.deepEqual(withHeader.rows, [
    ["1", "Ada", ""],
    ["2", "Lin", "admin"],
  ]);

  const noHeader = parseCsvTable("a,b\n1,2", ",", false);
  assert.deepEqual(noHeader.headers, ["Column 1", "Column 2"]);
  assert.equal(noHeader.rows.length, 2);

  const empty = parseCsvTable("   \n  ", ",", true);
  assert.deepEqual(empty, { headers: [], rows: [] });
});

test("filterCsvRows performs case-insensitive keyword matching", () => {
  const rows = [
    ["1", "Ada Lovelace", "Engineer"],
    ["2", "Grace Hopper", "Admiral"],
    ["3", "Linus", "Maintainer"],
  ];
  assert.deepEqual(filterCsvRows(rows, "AD"), [rows[0], rows[1]]);
  assert.deepEqual(filterCsvRows(rows, "  "), rows);
  assert.deepEqual(filterCsvRows(rows, "nonexistent"), []);
});

test("sortCsvRows sorts numbers numerically, keeps empty cells last, and does not mutate input", () => {
  const rows = [
    ["b", "10"],
    ["a", ""],
    ["c", "2"],
    ["d", "100"],
  ];
  const asc = sortCsvRows(rows, { columnIndex: 1, direction: "asc" });
  assert.deepEqual(asc.map((row) => row[1]), ["2", "10", "100", ""]);
  const desc = sortCsvRows(rows, { columnIndex: 1, direction: "desc" });
  assert.deepEqual(desc.map((row) => row[1]), ["100", "10", "2", ""]);
  // 确认原数组顺序未被修改。
  assert.deepEqual(rows.map((row) => row[1]), ["10", "", "2", "100"]);
});

test("paginateCsvRows handles large datasets (>10,000 rows) and clamps page bounds", () => {
  const rows = Array.from({ length: 10501 }, (_, i) => [String(i + 1)]);
  const first = paginateCsvRows(rows, 1, 50);
  assert.equal(first.totalRows, 10501);
  assert.equal(first.totalPages, 211);
  assert.equal(first.pageRows.length, 50);
  assert.equal(first.startIndex, 0);
  assert.equal(first.endIndex, 50);

  const clampedLast = paginateCsvRows(rows, 999, 100);
  assert.equal(clampedLast.currentPage, 106);
  assert.equal(clampedLast.pageRows.length, 1);
  assert.equal(clampedLast.pageRows[0][0], "10501");
});

test("analyzeCsvDuplicates supports selected columns and records removed duplicate rows", () => {
  const csv = [
    "id,email,city",
    "1,ada@example.com,London",
    "2,lin@example.com,Shanghai",
    "3,ada@example.com,Paris",
    "1,ada@example.com,London",
  ].join("\n");

  const fullRow = analyzeCsvDuplicates(csv);
  assert.equal(fullRow.totalRows, 4);
  assert.equal(fullRow.uniqueCount, 3);
  assert.equal(fullRow.removedCount, 1);
  assert.equal(fullRow.removedRows[0].rowNumber, 4);
  assert.equal(fullRow.removedRows[0].duplicateOfRowNumber, 1);

  const byEmail = analyzeCsvDuplicates(csv, { selectedColumns: [1] });
  assert.equal(byEmail.totalRows, 4);
  assert.equal(byEmail.uniqueCount, 2);
  assert.equal(byEmail.removedCount, 2);
  assert.equal(byEmail.removedRows[0].rowNumber, 3);
  assert.equal(byEmail.removedRows[0].duplicateOfRowNumber, 1);
  assert.equal(byEmail.csvOutput, "id,email,city\n1,ada@example.com,London\n2,lin@example.com,Shanghai");

  assert.throws(
    () => analyzeCsvDuplicates(csv, { selectedColumns: [] }),
    (err) => err instanceof DataProcessingError && err.code === "no-dedupe-columns",
  );
});

test("diffJsonStructured produces typed added/removed/changed entries and summaries", () => {
  const left = JSON.stringify({ a: 1, b: "old", removed: true, arr: [1, 2] });
  const right = JSON.stringify({ a: 1, b: "new", added: 42, arr: [1, 3, 4] });
  const entries = diffJsonStructured(left, right);
  const summary = summarizeJsonDiff(entries);

  assert.deepEqual(summary, { added: 2, removed: 1, changed: 2, total: 5 });
  assert.deepEqual(entries.find((item) => item.path === "$.added"), {
    path: "$.added",
    kind: "added",
    newValue: 42,
  });
  assert.deepEqual(entries.find((item) => item.path === "$.removed"), {
    path: "$.removed",
    kind: "removed",
    oldValue: true,
  });
  assert.deepEqual(entries.find((item) => item.path === "$.b"), {
    path: "$.b",
    kind: "changed",
    oldValue: "old",
    newValue: "new",
  });

  const text = formatStructuredDiffText(entries);
  assert.match(text, /\$\.b changed: "old" -> "new"/);
  assert.equal(formatStructuredDiffText(diffJsonStructured('{"a":1,"b":2}', '{"b":2,"a":1}')), "No differences.");

  assert.throws(
    () => diffJsonStructured("{bad", '{"a":1}'),
    (err) => err instanceof DataProcessingError && err.code === "invalid-json" && /Left JSON/.test(err.message),
  );
});

test("runRegexSafely captures numbered/named groups and builds highlight segments", () => {
  const result = runRegexSafely("(?<word>tool)(conv)?", "gi", "ToolConv and tool");
  assert.equal(result.error, undefined);
  assert.equal(result.totalMatches, 2);
  assert.deepEqual(result.matches[0].groups, ["Tool", "Conv"]);
  assert.deepEqual(result.matches[0].namedGroups, { word: "Tool" });
  assert.deepEqual(result.matches[1].groups, ["tool", undefined]);
  assert.equal(result.segments.filter((s) => s.matched).length, 2);
  assert.match(formatRegexMatchesText(result), /named=\{"word":"Tool"\}/);
});

test("runRegexSafely handles zero-width matches without infinite loop and honors non-global flag", () => {
  const zeroWidth = runRegexSafely("(?=a)|$", "g", "aba", { maxMatches: 20 });
  assert.equal(zeroWidth.error, undefined);
  assert.equal(zeroWidth.truncated, false);
  assert.ok(zeroWidth.totalMatches >= 3);
  assert.ok(zeroWidth.matches.every((item) => item.isZeroLength));
  assert.ok(zeroWidth.segments.some((segment) => segment.zeroWidth));

  // Unicode 零宽匹配不应撕裂代理对（emoji）。
  const emojiZero = runRegexSafely("^", "gu", "😀a");
  assert.equal(emojiZero.error, undefined);
  assert.equal(emojiZero.totalMatches, 1);

  const single = runRegexSafely("ab", "i", "ab AB ab");
  assert.equal(single.totalMatches, 1);
  assert.equal(single.matches[0].index, 0);
});

test("runRegexSafely guards invalid syntax, oversized input, and match explosion", () => {
  const invalid = runRegexSafely("[unclosed", "g", "abc");
  assert.ok(invalid.error);
  assert.equal(invalid.totalMatches, 0);

  const oversized = runRegexSafely("a", "g", "a".repeat(REGEX_MAX_INPUT_LENGTH + 1));
  assert.match(oversized.error ?? "", /exceeds maximum safe length/);

  const exploded = runRegexSafely("a", "g", "a".repeat(50), { maxMatches: 10 });
  assert.equal(exploded.totalMatches, 10);
  assert.equal(exploded.truncated, true);
  assert.match(exploded.warning ?? "", /truncated at 10/);
});

import assert from "node:assert/strict";
import test from "node:test";
import {
  DataProcessingError,
  composeJsonDiffInput,
  composeRegexTesterInput,
  isMigratedDataTool,
  mergeCsvFileTexts,
  processDataTool,
  supportsIndentOption,
} from "./data-processing";

test("formats and sorts JSON", () => {
  const result = processDataTool("json-formatter-validator", "{\"b\":2,\"a\":1}", { sortKeys: true, indent: 2 });
  assert.equal(result.output, "{\n  \"a\": 1,\n  \"b\": 2\n}");
  assert.equal(result.filename, "formatted.json");
});

test("converts CSV to JSON with type inference", () => {
  const result = processDataTool("csv-to-json", "id,name,active\n1,Ada,true\n2,Lin,false", { inferTypes: true });
  assert.deepEqual(JSON.parse(result.output), [
    { id: 1, name: "Ada", active: true },
    { id: 2, name: "Lin", active: false },
  ]);
});

test("recognizes migrated data text tools", () => {
  assert.equal(isMigratedDataTool("json-diff"), true);
  assert.equal(isMigratedDataTool("json-to-xml"), true);
  assert.equal(isMigratedDataTool("csv-remove-duplicates"), true);
  assert.equal(isMigratedDataTool("regex-tester"), true);
  assert.equal(isMigratedDataTool("excel-to-csv"), false);
});

test("compares JSON documents separated by marker", () => {
  const result = processDataTool("json-diff", "{\"a\":1,\"b\":2}\n---\n{\"a\":1,\"b\":3,\"c\":4}", {});
  assert.match(result.output, /\$\.b changed/);
  assert.match(result.output, /\$\.c added/);
});

test("converts JSON and XML both ways", () => {
  const xml = processDataTool("json-to-xml", "{\"project\":{\"name\":\"ToolConv\",\"tools\":148}}", {});
  assert.match(xml.output, /<project>/);
  assert.match(xml.output, /<name>ToolConv<\/name>/);

  const json = processDataTool("xml-to-json", "<project enabled=\"true\"><name>ToolConv</name><category>data</category><category>pdf</category></project>", {});
  const parsed = JSON.parse(json.output);
  assert.equal(parsed.project["@attributes"].enabled, "true");
  assert.deepEqual(parsed.project.category, ["data", "pdf"]);
});

test("converts JSON array to CSV and quotes delimiters", () => {
  const result = processDataTool("json-to-csv", "[{\"id\":1,\"name\":\"Ada, Lovelace\"}]", {});
  assert.equal(result.output, "id,name\n1,\"Ada, Lovelace\"");
});

test("renders, splits, merges, and deduplicates CSV", () => {
  const preview = processDataTool("csv-viewer", "id,name\n1,Ada\n2,Lin", {});
  assert.match(preview.output, /\| id \| name \|/);

  const split = processDataTool("csv-split", "id,name\n1,Ada\n2,Lin\n3,Grace", { chunkSize: 2 });
  assert.match(split.output, /# chunk-1\.csv/);
  assert.match(split.output, /# chunk-2\.csv/);

  const merged = processDataTool("csv-merge", "id,name\n1,Ada\n---\nid,name\n2,Lin", {});
  assert.equal(merged.output, "id,name\n1,Ada\n2,Lin");

  const deduped = processDataTool("csv-remove-duplicates", "id,name\n1,Ada\n1,Ada\n2,Lin", {});
  assert.equal(deduped.output, "id,name\n1,Ada\n2,Lin");
});

test("converts JSON to simple YAML", () => {
  const result = processDataTool("json-to-yaml", "{\"service\":{\"name\":\"toolconv\",\"ports\":[3000,8080]}}", {});
  assert.match(result.output, /service:/);
  assert.match(result.output, /ports:/);
  assert.match(result.output, /- 3000/);
});

test("converts simple YAML to JSON", () => {
  const result = processDataTool("yaml-to-json", "service:\n  name: toolconv\n  private: true\n  ports:\n    - 3000\n    - 8080\n", {});
  assert.deepEqual(JSON.parse(result.output), {
    service: {
      name: "toolconv",
      private: true,
      ports: [3000, 8080],
    },
  });
});

test("formats XML, validates YAML, formats SQL, tests regex, and converts timestamps", () => {
  const xml = processDataTool("xml-formatter", "<root><item>one</item><item>two</item></root>", {});
  assert.match(xml.output, /\n  <item>/);
  assert.match(xml.output, /\n    one/);

  const yaml = processDataTool("yaml-validator", "name: toolconv\nactive: true\n", {});
  assert.equal(JSON.parse(yaml.output).valid, true);

  const sql = processDataTool("sql-formatter", "select id, name from users where active = true and role = 'admin'", {});
  assert.match(sql.output, /^SELECT/m);
  assert.match(sql.output, /FROM users/);

  const regex = processDataTool("regex-tester", "/tool(conv)?/gi\n---\nToolConv and tool", {});
  assert.match(regex.output, /index 0/);
  assert.match(regex.output, /index 13/);

  const timestamps = processDataTool("unix-timestamp-converter", "1719792000\n2026-07-01T00:00:00Z", {});
  assert.match(timestamps.output, /2024-07-01T00:00:00.000Z/);
  assert.match(timestamps.output, /2026-07-01T00:00:00.000Z/);
});

test("reports invalid JSON", () => {
  assert.throws(
    () => processDataTool("json-formatter-validator", "{bad", {}),
    (error) => error instanceof DataProcessingError && error.code === "invalid-json"
  );
});

test("supportsIndentOption enables indent only for formatting tools", () => {
  assert.equal(supportsIndentOption("json-formatter-validator"), true);
  assert.equal(supportsIndentOption("json-to-yaml"), true);
  assert.equal(supportsIndentOption("xml-formatter"), true);
  assert.equal(supportsIndentOption("json-diff"), false);
  assert.equal(supportsIndentOption("regex-tester"), false);
  assert.equal(supportsIndentOption("sql-formatter"), false);
  assert.equal(supportsIndentOption("csv-viewer"), false);
  assert.equal(supportsIndentOption("csv-merge"), false);
  assert.equal(supportsIndentOption("csv-remove-duplicates"), false);
});

test("helper composers support split json-diff, regex-tester, and multi-file csv-merge", () => {
  const diffInput = composeJsonDiffInput('{"a":1}', '{"a":2}');
  const diff = processDataTool("json-diff", diffInput);
  assert.match(diff.output, /\$\.a changed: 1 -> 2/);

  const regexInput = composeRegexTesterInput("ab+", "gi", "ab abb ABBB");
  const regex = processDataTool("regex-tester", regexInput);
  assert.match(regex.output, /3 matches|index 7/);

  const mergedInput = mergeCsvFileTexts([
    { content: "id,name\n1,Ada\n" },
    { content: "id,name\n2,Grace\n" },
  ]);
  const merged = processDataTool("csv-merge", mergedInput);
  assert.equal(merged.output, "id,name\n1,Ada\n2,Grace");
});

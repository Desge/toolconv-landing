// @toolconv/converters 单元测试。
// 不依赖测试框架，使用 node:assert 内联运行：npx tsx src/__tests__/converters.test.ts

import assert from "node:assert/strict";
import {
  csvToJson,
  csvMerge,
  csvRemoveDuplicates,
  csvSplit,
  csvViewer,
  formatJson,
  formatXml,
  jsonDiff,
  jsonToCsv,
  jsonToXml,
  jsonToYaml,
  regexTester,
  sqlFormatter,
  unixTimestampConverter,
  xmlToJson,
  yamlToJson,
  yamlValidator,
  DataProcessingError,
} from "../index";

let passed = 0;
const failures: string[] = [];

function test(name: string, fn: () => void): void {
  try {
    fn();
    passed += 1;
    console.log(`  ok - ${name}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    failures.push(`${name}: ${message}`);
    console.error(`  FAIL - ${name}`);
    console.error(`        ${message}`);
  }
}

console.log("\n@toolconv/converters — running tests\n");

// ---- formatJson ----
test("formatJson 格式化压缩 JSON 并缩进", () => {
  const result = formatJson('{"a":1,"b":[2,3]}', { indent: 2 });
  assert.equal(result.output, '{\n  "a": 1,\n  "b": [\n    2,\n    3\n  ]\n}');
  assert.equal(result.mimeType, "application/json");
  assert.equal(result.filename, "formatted.json");
});

test("formatJson minify 产出单行", () => {
  const result = formatJson('{\n  "a": 1\n}', { minify: true });
  assert.equal(result.output, '{"a":1}');
  assert.equal(result.filename, "minified.json");
});

test("formatJson sortKeys 按字母排序键", () => {
  const result = formatJson('{"b":1,"a":2}', { sortKeys: true });
  assert.equal(result.output, '{\n  "a": 2,\n  "b": 1\n}');
});

test("formatJson 非法 JSON 抛 DataProcessingError", () => {
  assert.throws(
    () => formatJson("{invalid}"),
    (err) => err instanceof DataProcessingError && err.code === "invalid-json"
  );
});

// ---- jsonToCsv ----
test("jsonToCsv 数组对象转 CSV，嵌套对象扁平化", () => {
  const input = '[{"id":1,"name":"Ada","address":{"city":"London"}},{"id":2,"name":"Lin","address":{"city":"Shanghai"}}]';
  const result = jsonToCsv(input);
  const lines = result.output.split("\n");
  assert.equal(lines[0], "id,name,address.city");
  assert.equal(lines[1], "1,Ada,London");
  assert.equal(lines[2], "2,Lin,Shanghai");
  assert.deepEqual(result.stats, ["2 rows", "3 columns"]);
  assert.equal(result.mimeType, "text/csv");
});

test("jsonToCsv 含逗号字段自动加引号", () => {
  const input = '[{"name":"Ada, B"}]';
  const result = jsonToCsv(input);
  assert.equal(result.output, 'name\n"Ada, B"');
});

test("jsonToCsv 非数组根抛错", () => {
  assert.throws(
    () => jsonToCsv('{"a":1}'),
    (err) => err instanceof DataProcessingError && err.code === "json-array-required"
  );
});

// ---- csvToJson ----
test("csvToJson 默认有表头，结果为对象数组", () => {
  const input = "id,name,active\n1,Ada,true\n2,Lin,false";
  const result = csvToJson(input);
  const parsed = JSON.parse(result.output);
  assert.deepEqual(parsed, [
    { id: "1", name: "Ada", active: "true" },
    { id: "2", name: "Lin", active: "false" },
  ]);
  assert.deepEqual(result.stats, ["2 objects", "3 fields"]);
});

test("csvToJson inferTypes 推断布尔/数字/null", () => {
  const input = "id,active,score,note\n1,true,3.14,null";
  const result = csvToJson(input, { inferTypes: true });
  const parsed = JSON.parse(result.output);
  assert.deepEqual(parsed, [{ id: 1, active: true, score: 3.14, note: null }]);
});

test("csvToJson 引号字段与换行处理", () => {
  const input = 'name,desc\n"Ada","line1\nline2"';
  const result = csvToJson(input);
  const parsed = JSON.parse(result.output);
  assert.equal(parsed[0].desc, "line1\nline2");
});

// ---- jsonToXml / xmlToJson ----
test("jsonToXml 生成 XML 声明与标签", () => {
  const input = '{"project":{"name":"ToolConv","tools":148}}';
  const result = jsonToXml(input);
  assert.equal(
    result.output,
    '<?xml version="1.0" encoding="UTF-8"?>\n<root>\n  <project>\n    <name>ToolConv</name>\n    <tools>148</tools>\n  </project>\n</root>\n'
  );
  assert.equal(result.mimeType, "application/xml");
});

test("xmlToJson 还原结构，属性入 @attributes", () => {
  const input = '<project enabled="true"><name>ToolConv</name><tools>148</tools></project>';
  const result = xmlToJson(input);
  const parsed = JSON.parse(result.output);
  assert.deepEqual(parsed, {
    project: { "@attributes": { enabled: "true" }, name: "ToolConv", tools: "148" },
  });
});

test("xmlToJson 重复标签合并为数组", () => {
  const input = "<list><item>a</item><item>b</item></list>";
  const result = xmlToJson(input);
  const parsed = JSON.parse(result.output);
  assert.deepEqual(parsed, { list: { item: ["a", "b"] } });
});

// ---- jsonToYaml / yamlToJson ----
test("jsonToYaml 生成缩进 YAML", () => {
  const input = '{"service":{"name":"toolconv","ports":[3000,8080]}}';
  const result = jsonToYaml(input);
  assert.equal(
    result.output,
    "service:\n  name: toolconv\n  ports:\n    - 3000\n    - 8080\n"
  );
});

test("yamlToJson 解析 map/array/标量", () => {
  const input = "service:\n  name: toolconv\n  private: true\n  ports:\n    - 3000\n    - 8080\n";
  const result = yamlToJson(input);
  const parsed = JSON.parse(result.output);
  assert.deepEqual(parsed, { service: { name: "toolconv", private: true, ports: [3000, 8080] } });
});

// ---- jsonDiff ----
test("jsonDiff 输出字段差异", () => {
  const input = '{"name":"ToolConv","tools":107}\n---\n{"name":"ToolConv","tools":119,"tags":["data"]}';
  const result = jsonDiff(input);
  assert.ok(result.output.includes("changed: 107 -> 119"));
  assert.ok(result.output.includes("added"));
  assert.deepEqual(result.stats, ["2 differences"]);
});

test("jsonDiff 相同文档输出 No differences", () => {
  const input = '{"a":1}\n---\n{"a":1}';
  const result = jsonDiff(input);
  assert.equal(result.output, "No differences.");
});

// ---- formatXml ----
test("formatXml 缩进重排（文本与开标签分行）", () => {
  const input = "<project><name>ToolConv</name><tools>148</tools></project>";
  const result = formatXml(input);
  // 原 formatXml 算法：开标签触发 level+1，因此文本节点出现在更深一级缩进。
  assert.equal(
    result.output,
    "<project>\n  <name>\n    ToolConv\n  </name>\n  <tools>\n    148\n  </tools>\n</project>\n"
  );
});

// ---- yamlValidator ----
test("yamlValidator 返回 valid 与 normalized", () => {
  const input = "name: toolconv\nprivate: true\n";
  const result = yamlValidator(input);
  const parsed = JSON.parse(result.output);
  assert.equal(parsed.valid, true);
  assert.deepEqual(parsed.normalized, { name: "toolconv", private: true });
});

// ---- sqlFormatter ----
test("sqlFormatter 关键字换行", () => {
  const input = "select id, name from users where active = true and role = 'admin' order by created_at desc limit 20";
  const result = sqlFormatter(input);
  assert.ok(result.output.startsWith("SELECT"));
  assert.ok(result.output.includes("\nFROM"));
  assert.ok(result.output.includes("\nWHERE"));
  assert.ok(result.output.includes("  and role"));
});

// ---- regexTester ----
test("regexTester 返回匹配结果", () => {
  const input = "/tool(conv)?/gi\n---\nToolConv ships converter tools. tool sites can migrate.";
  const result = regexTester(input);
  assert.ok(result.output.includes("ToolConv"));
  assert.ok(result.output.includes("tool"));
  assert.deepEqual(result.stats, ["3 matches"]);
});

test("regexTester 无匹配输出 No matches", () => {
  const input = "/xyz\n---\nhello world";
  const result = regexTester(input);
  assert.equal(result.output, "No matches.");
});

// ---- unixTimestampConverter ----
test("unixTimestampConverter 自动识别秒级时间戳", () => {
  const result = unixTimestampConverter("1719792000", { timestampUnit: "auto" });
  const lines = result.output.split("\n");
  assert.equal(lines[0], "input,iso,unix_seconds,unix_milliseconds");
  assert.equal(lines[1].split(",")[0], "1719792000");
  assert.equal(lines[1].split(",")[2], "1719792000");
  assert.equal(lines[1].split(",")[3], "1719792000000");
});

// ---- csvViewer ----
test("csvViewer 生成 Markdown 表格", () => {
  const input = "id,name\n1,Ada\n2,Lin";
  const result = csvViewer(input);
  const lines = result.output.split("\n");
  assert.equal(lines[0], "| id | name |");
  assert.equal(lines[1], "| --- | --- |");
  assert.equal(lines[2], "| 1 | Ada |");
});

// ---- csvSplit ----
test("csvSplit 按块切分", () => {
  const input = "id,name\n1,Ada\n2,Lin\n3,Grace\n4,Alan";
  const result = csvSplit(input, { chunkSize: 2 });
  const chunks = result.output.split("\n\n");
  assert.equal(chunks.length, 2);
  assert.ok(chunks[0].includes("1,Ada"));
  assert.ok(chunks[0].includes("2,Lin"));
  assert.deepEqual(result.stats, ["2 chunks", "4 data rows"]);
});

// ---- csvMerge ----
test("csvMerge 合并相同表头", () => {
  const input = "id,name\n1,Ada\n---\nid,name\n2,Lin";
  const result = csvMerge(input);
  const lines = result.output.split("\n");
  assert.equal(lines[0], "id,name");
  assert.equal(lines.length, 3);
  assert.ok(result.output.includes("1,Ada"));
  assert.ok(result.output.includes("2,Lin"));
});

test("csvMerge 表头不一致抛错", () => {
  const input = "id,name\n1,Ada\n---\nid,age\n2,36";
  assert.throws(
    () => csvMerge(input),
    (err) => err instanceof DataProcessingError && err.code === "csv-header-mismatch"
  );
});

// ---- csvRemoveDuplicates ----
test("csvRemoveDuplicates 去重保留首行", () => {
  const input = "id,name\n1,Ada\n2,Lin\n1,Ada\n3,Grace";
  const result = csvRemoveDuplicates(input);
  const lines = result.output.split("\n");
  assert.deepEqual(lines, ["id,name", "1,Ada", "2,Lin", "3,Grace"]);
  assert.deepEqual(result.stats, ["1 duplicates removed", "3 data rows"]);
});

// ---- 总结 ----
console.log(`\n${passed} passed, ${failures.length} failed\n`);
if (failures.length > 0) {
  console.error("Failures:");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

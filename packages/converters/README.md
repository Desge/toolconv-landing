# @toolconv/converters

Zero-dependency, client-side data converters for JSON, CSV, YAML, XML, SQL, regex, and Unix timestamps.
Extracted from [toolconv.com](https://toolconv.com) — 150+ free online tools that run entirely in your browser.

## Why

Most online converter sites upload your files to a server. This library does the
opposite: everything runs locally, with zero network calls. The same code powers
toolconv.com.

## Install

```bash
npm install @toolconv/converters
```

## Usage

```ts
import { jsonToCsv, csvToJson, yamlToJson } from "@toolconv/converters";

// 所有函数接收字符串输入，返回 DataProcessResult。
const csv = jsonToCsv('[{"name":"Ada","age":36},{"name":"Alan","age":41}]');
console.log(csv.output);
// name,age
// Ada,36
// Alan,41

const json = csvToJson(csv.output);
console.log(json.output);
// [
//   {
//     "name": "Ada",
//     "age": "36"
//   },
//   ...
// ]

const yaml = yamlToJson("service:\n  name: toolconv\n  ports:\n    - 3000\n");
console.log(yaml.output);
// {
//   "service": {
//     "name": "toolconv",
//     "ports": [3000]
//   }
// }
```

## Features

- 100% client-side, zero network calls — safe for sensitive data
- Zero runtime dependencies (TypeScript standard library only)
- Tree-shakeable ESM
- Handles edge cases: nested objects, quoted CSV fields, mixed line endings
- TypeScript-native with full type inference

## API

所有函数签名统一为 `(input: string, options?: DataProcessOptions) => DataProcessResult`，
其中 `DataProcessResult` 包含 `output`、`filename`、`mimeType`、`stats`、`warnings`。
错误通过抛出 `DataProcessingError`（带 `code` 字段）表达。

### JSON / YAML / XML

| Function | Description | Options |
|---|---|---|
| `formatJson` | 格式化 / 压缩 JSON，支持键排序 | `indent`, `sortKeys`, `minify` |
| `jsonDiff` | 比较两段 JSON 文档（用 `---` 分隔），输出路径级差异 | — |
| `jsonToXml` | JSON 转 XML，数组渲染为重复元素 | `indent` |
| `xmlToJson` | XML 转 JSON，属性存入 `@attributes`，混合文本存入 `#text` | `indent` |
| `jsonToCsv` | JSON 对象数组转 CSV，嵌套对象自动扁平化 | `delimiter` |
| `csvToJson` | CSV 转 JSON 对象数组，可推断标量类型 | `delimiter`, `hasHeader`, `inferTypes`, `indent` |
| `jsonToYaml` | JSON 转 YAML | `indent` |
| `yamlToJson` | 轻量 YAML 转 JSON（支持 map / array / 标量） | `indent` |

### CSV

| Function | Description | Options |
|---|---|---|
| `csvViewer` | 把 CSV 渲染为 Markdown 表格预览 | `delimiter`, `hasHeader` |
| `csvSplit` | 按行数切分 CSV 为多个块 | `delimiter`, `hasHeader`, `chunkSize` |
| `csvMerge` | 合并多个 CSV（用 `---` 分隔），要求表头一致 | `delimiter`, `hasHeader` |
| `csvRemoveDuplicates` | 按整行去重 | `delimiter`, `hasHeader` |

### Format / Validate

| Function | Description | Options |
|---|---|---|
| `formatXml` | 缩进重排 XML | `indent` |
| `yamlValidator` | 校验 YAML 子集并输出规范化 JSON | `indent` |
| `sqlFormatter` | 轻量 SQL 格式化（关键字换行） | — |
| `regexTester` | 用正则匹配文本，列出所有匹配（用 `---` 分隔模式与文本） | — |
| `unixTimestampConverter` | Unix 时间戳与 ISO 日期互转 | `timestampUnit` |

### Options

```ts
interface DataProcessOptions {
  indent?: number;                       // 缩进空格数，默认 2
  delimiter?: "," | ";" | "\t";          // CSV 分隔符，默认 ","
  hasHeader?: boolean;                   // CSV 是否有表头，默认 true
  inferTypes?: boolean;                  // CSV→JSON 是否推断布尔/数字/null，默认 false
  sortKeys?: boolean;                    // formatJson 是否按键排序，默认 false
  minify?: boolean;                      // formatJson 是否压缩为单行，默认 false
  chunkSize?: number;                    // csvSplit 每块行数，默认 100
  timestampUnit?: "auto" | "seconds" | "milliseconds"; // 时间戳单位推断，默认 "auto"
}
```

## Try it in your browser

All converters are available as interactive tools at [toolconv.com/categories/data/](https://toolconv.com/categories/data/)
— no install, no sign-up, files never leave your device.

## License

MIT

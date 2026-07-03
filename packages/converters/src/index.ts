// @toolconv/converters
// 零运行时依赖的数据转换库，从 toolconv.com 抽离。
// 所有转换函数签名：(input: string, options?: DataProcessOptions) => DataProcessResult

export type { DataProcessOptions, DataProcessResult } from "./types";
export { DataProcessingError } from "./types";

// JSON / YAML / XML 转换
export {
  formatJson,
  jsonDiff,
  jsonToXml,
  xmlToJson,
  jsonToCsv,
  csvToJson,
  jsonToYaml,
  yamlToJson,
} from "./json";

// CSV 处理
export {
  csvViewer,
  csvSplit,
  csvMerge,
  csvRemoveDuplicates,
} from "./csv";

// 格式化 / 校验
export {
  formatXml,
  yamlValidator,
  sqlFormatter,
  regexTester,
  unixTimestampConverter,
} from "./format";

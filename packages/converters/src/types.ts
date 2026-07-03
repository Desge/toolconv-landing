// 数据转换库的公共类型定义。
// 从 toolconv.com 项目 lib/data-processing.ts 抽离，保持与原站点一致的契约。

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

/**
 * 转换过程中抛出的标准错误。
 * code 字段用于区分具体失败原因（如 invalid-json、invalid-csv 等）。
 */
export class DataProcessingError extends Error {
  constructor(message: string, public code = "data-processing-error") {
    super(message);
    this.name = "DataProcessingError";
  }
}

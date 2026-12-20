import assert from "node:assert/strict";
import test from "node:test";
import { localizeToolError, localizeToolText, translateToolMessageToZh } from "./tool-feedback";

test("localizeToolError keeps English messages on English pages and translates known messages on Chinese pages", () => {
  assert.equal(localizeToolError("en", new Error("Old value cannot be zero."), "Calculation failed."), "Old value cannot be zero.");
  assert.equal(localizeToolError("zh", new Error("Old value cannot be zero."), "计算失败。"), "原值不能为 0。");
  assert.equal(localizeToolError("zh", new Error("Add data before processing."), "处理失败。"), "请先添加数据再处理。");
  assert.equal(localizeToolError("zh", new Error("A JWT must contain three segments."), "JWT 解码失败。"), "JWT 必须包含三个段。");
  assert.equal(localizeToolError("zh", new Error("Select at least two PDF files to merge."), "PDF 合并失败。"), "请至少选择两个要合并的 PDF 文件。");
});

test("localizeToolError translates dynamic messages and falls back for unknown or non-Error values", () => {
  assert.equal(localizeToolError("zh", new Error("Item 3 is not an object."), "转换失败。"), "第 3 项不是对象。");
  assert.equal(
    localizeToolError("zh", new Error("Range 4-9 is outside this 12-page PDF."), "PDF 拆分失败。"),
    "范围 4-9 超出了这份 12 页 PDF 的范围。",
  );
  assert.equal(localizeToolError("zh", new Error("Website URL is required."), "无法生成二维码。"), "网站 URL 为必填项。");
  assert.equal(
    localizeToolError("zh", new Error("Rate limit exceeded. Try again in 42 seconds."), "远程检查失败。"),
    "请求过于频繁，请在 42 秒后重试。",
  );
  assert.equal(localizeToolError("zh", new Error("Some unexpected vendor error."), "处理失败。"), "处理失败。");
  assert.equal(localizeToolError("zh", "plain string", "处理失败。"), "处理失败。");
  assert.equal(localizeToolError("zh", new Error("已经是中文提示"), "处理失败。"), "已经是中文提示");
});

test("localizeToolText translates result stats, warnings, progress and remote summaries on Chinese pages", () => {
  assert.equal(localizeToolText("en", "3 rows"), "3 rows");
  assert.equal(localizeToolText("zh", "3 rows"), "3 行");
  assert.equal(localizeToolText("zh", "2 columns"), "2 列");
  assert.equal(localizeToolText("zh", "12 duplicates removed"), "已移除 12 条重复项");
  assert.equal(localizeToolText("zh", "root: rss"), "根节点：rss");
  assert.equal(localizeToolText("zh", "valid YAML subset"), "有效 YAML 子集");
  assert.equal(
    localizeToolText("zh", "Arrays are emitted as repeated XML elements."),
    "数组会输出为重复的 XML 元素。",
  );
  assert.equal(localizeToolText("zh", "Rendering page 2/5"), "正在渲染第 2/5 页");
  assert.equal(localizeToolText("zh", "Merged 2 PDFs into 8 pages."), "已将 2 个 PDF 合并为 8 页。");
  assert.equal(localizeToolText("zh", "HTTP 200 · 2 recommended security headers missing."), "HTTP 200 · 缺少 2 个推荐安全响应头。");
  assert.equal(localizeToolText("zh", "Enter a complete URL."), "请输入完整 URL。");
  assert.equal(localizeToolText("zh", "Only HTTP and HTTPS URLs are supported."), "仅支持 HTTP 和 HTTPS URL。");
  assert.equal(localizeToolText("zh", "Invalid CSV row."), "无效的 CSV 行。");
  assert.equal(localizeToolText("zh", "Batch limit is 100 rows."), "批量上限为 100 行。");
  assert.equal(
    localizeToolText("zh", "GTIN-13 / EAN-13 requires 12 digits to calculate or 13 digits to validate."),
    "GTIN-13 / EAN-13 需要 12 位数字才能计算，或 13 位数字才能校验。",
  );
  assert.equal(localizeToolText("zh", "Unknown custom warning."), "Unknown custom warning.");
  assert.equal(translateToolMessageToZh("Compressed 3 pages. Size change: 2.00 MB to 1.50 MB (25.0% smaller)."), "已压缩 3 页，体积从 2.00 MB 变为 1.50 MB（减少 25.0%）。");
});

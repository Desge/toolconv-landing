import assert from "node:assert/strict";
import test from "node:test";
import { clampMetaDescription } from "./meta-description";

test("短描述保持原样", () => {
  assert.equal(clampMetaDescription("Short description."), "Short description.");
  assert.equal(clampMetaDescription("  多余   空白\n换行  "), "多余 空白 换行");
});

test("长描述优先保留完整句子且不超过上限", () => {
  const text =
    "toolconv provides free tools for jobs like putting PDF pages in order, preparing an image for a form, and turning a spreadsheet export into structured data. You can open a tool and start working without creating an account.";
  const result = clampMetaDescription(text);
  assert.ok([...result].length <= 160);
  assert.ok(result.endsWith("structured data."));
  assert.ok(!result.includes("account."));
});

test("中文长描述在句号处截断，不硬切句子", () => {
  const sentence = "这是一个用于测试的中文描述句子，用来确认按句号截断的行为是否正确。";
  const text = sentence.repeat(5);
  const result = clampMetaDescription(text);
  assert.ok([...result].length <= 160);
  assert.ok(result.endsWith("。"));
  assert.ok(text.startsWith(result));
});

test("首句超长时退回到词边界或字符边界截断", () => {
  const english = "word ".repeat(60).trim();
  const result = clampMetaDescription(english);
  assert.ok([...result].length <= 160);
  assert.ok(result.endsWith("…"));
  assert.ok(!result.endsWith("wor…"));

  const chinese = "无空格中文描述".repeat(30);
  const zhResult = clampMetaDescription(chinese);
  assert.ok([...zhResult].length <= 160);
  assert.ok(zhResult.endsWith("…"));
});

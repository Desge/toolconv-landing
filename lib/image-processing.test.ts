import assert from "node:assert/strict";
import test from "node:test";
import { FAVICON_HEAD_SNIPPET, ratioCropBox } from "./image-processing";

test("favicon head 片段只引用实际生成的 PNG 图标，不包含未提供的 manifest", () => {
  const lines = FAVICON_HEAD_SNIPPET.split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[0], /sizes="32x32" href="\/favicon-32x32\.png"/);
  assert.match(lines[1], /sizes="16x16" href="\/favicon-16x16\.png"/);
  assert.match(lines[2], /rel="apple-touch-icon" sizes="180x180" href="\/favicon-180x180\.png"/);
  assert.ok(!FAVICON_HEAD_SNIPPET.includes("manifest"));
});

test("裁剪比例按钮在横向图片上仍保持 9:16 等纵向比例且不越界", () => {
  const wide = ratioCropBox({ width: 2000, height: 1000 }, 9, 16);
  assert.ok(wide.height <= 1000 && wide.width <= 2000);
  assert.ok(Math.abs(wide.width / wide.height - 9 / 16) < 0.01, `${wide.width}x${wide.height}`);
  assert.equal(wide.x, Math.round((2000 - wide.width) / 2));
  const square = ratioCropBox({ width: 800, height: 600 }, 1, 1);
  assert.deepEqual(square, { x: 100, y: 0, width: 600, height: 600 });
});

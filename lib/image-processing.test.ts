import assert from "node:assert/strict";
import test from "node:test";
import { FAVICON_HEAD_SNIPPET } from "./image-processing";

test("favicon head 片段只引用实际生成的 PNG 图标，不包含未提供的 manifest", () => {
  const lines = FAVICON_HEAD_SNIPPET.split("\n");
  assert.equal(lines.length, 3);
  assert.match(lines[0], /sizes="32x32" href="\/favicon-32x32\.png"/);
  assert.match(lines[1], /sizes="16x16" href="\/favicon-16x16\.png"/);
  assert.match(lines[2], /rel="apple-touch-icon" sizes="180x180" href="\/favicon-180x180\.png"/);
  assert.ok(!FAVICON_HEAD_SNIPPET.includes("manifest"));
});


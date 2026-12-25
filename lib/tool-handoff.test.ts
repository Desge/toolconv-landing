import assert from "node:assert/strict";
import test from "node:test";
import { isWhitelistedPath } from "../data/routing-whitelist";
import {
  clearHandoff,
  consumeHandoff,
  getHandoffDisplayName,
  getHandoffSuggestions,
  handoffToFile,
  hasPendingHandoff,
  setHandoff,
} from "./tool-handoff";

test("all configured handoff suggestions point to whitelisted routes", () => {
  const sources = [
    "merge-pdf",
    "unlock-pdf",
    "organize-pdf",
    "crop-pdf",
    "jpg-to-pdf",
    "heic-to-pdf",
    "remove-exif",
    "image-compress",
    "image-crop",
  ];

  for (const source of sources) {
    const items = getHandoffSuggestions(source);
    assert.ok(items.length >= 2 && items.length <= 3, `expected 2-3 targets for ${source}`);
    for (const item of items) {
      assert.equal(isWhitelistedPath(item.href), true, `${item.href} must be whitelisted`);
    }
  }
  assert.deepEqual(getHandoffSuggestions("unknown-tool"), []);
});

test("setHandoff rejects non-whitelisted target slugs", () => {
  clearHandoff();
  const ok = setHandoff({
    blob: new Blob(["hello"], { type: "text/plain" }),
    filename: "a.txt",
    sourceSlug: "merge-pdf",
    targetSlug: "not-in-whitelist-tool",
  });
  assert.equal(ok, false);
  assert.equal(hasPendingHandoff(), false);
});

test("consumeHandoff is one-shot and clears memory reference", () => {
  clearHandoff();
  const blob = new Blob(["%PDF-1.4"], { type: "application/pdf" });
  const ok = setHandoff({
    blob,
    filename: "merged.pdf",
    mimeType: "application/pdf",
    sourceSlug: "merge-pdf",
    targetSlug: "compress-pdf",
  });
  assert.equal(ok, true);
  assert.equal(hasPendingHandoff(), true);

  const payload = consumeHandoff("compress-pdf");
  assert.ok(payload);
  assert.equal(payload.filename, "merged.pdf");
  assert.equal(payload.sourceSlug, "merge-pdf");
  assert.equal(payload.targetSlug, "compress-pdf");
  assert.equal(hasPendingHandoff(), false);

  // 第二次消费必须返回 null
  assert.equal(consumeHandoff("compress-pdf"), null);
});

test("consumeHandoff releases reference on target mismatch or expiration", () => {
  clearHandoff();
  setHandoff({
    blob: new Blob(["data"], { type: "image/jpeg" }),
    filename: "clean.jpg",
    sourceSlug: "remove-exif",
    targetSlug: "image-compress",
  });
  // 目标工具不匹配时返回 null 并释放引用
  assert.equal(consumeHandoff("image-resize"), null);
  assert.equal(hasPendingHandoff(), false);

  setHandoff({
    blob: new Blob(["data"], { type: "image/jpeg" }),
    filename: "clean.jpg",
    sourceSlug: "remove-exif",
    targetSlug: "image-compress",
  });
  // 超过 5 分钟 TTL 后返回 null 并释放引用
  assert.equal(consumeHandoff("image-compress", Date.now() + 6 * 60 * 1000), null);
  assert.equal(hasPendingHandoff(), false);
});

test("clearHandoff explicitly drops pending blob and handoffToFile wraps it", async () => {
  setHandoff({
    blob: new Blob(["abc"], { type: "application/pdf" }),
    filename: "doc.pdf",
    sourceSlug: "crop-pdf",
    targetSlug: "watermark-pdf",
  });
  clearHandoff();
  assert.equal(hasPendingHandoff(), false);
  assert.equal(consumeHandoff(), null);

  setHandoff({
    blob: new Blob(["abc"], { type: "application/pdf" }),
    filename: "doc.pdf",
    mimeType: "application/pdf",
    sourceSlug: "crop-pdf",
    targetSlug: "watermark-pdf",
  });
  const payload = consumeHandoff("watermark-pdf");
  assert.ok(payload);
  const file = handoffToFile(payload);
  assert.equal(file.name, "doc.pdf");
  assert.equal(file.type, "application/pdf");
  assert.equal(await file.text(), "abc");
  assert.equal(getHandoffDisplayName("merge-pdf", "zh"), "合并 PDF");
  assert.equal(getHandoffDisplayName("merge-pdf", "en"), "Merge PDF");
});

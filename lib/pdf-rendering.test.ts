import assert from "node:assert/strict";
import test from "node:test";
import { PdfProcessingError } from "./pdf-processing";
import { computePdfSizeChange, isEncryptedPdfError, resolveHeicEncoding } from "./pdf-rendering";

test("computePdfSizeChange reports smaller files accurately", () => {
  const stats = computePdfSizeChange(1000, 400);
  assert.equal(stats.isLarger, false);
  assert.equal(stats.deltaPercent, 60);
});

test("computePdfSizeChange reports larger files without clamping to 0%", () => {
  const stats = computePdfSizeChange(1000, 1450);
  assert.equal(stats.isLarger, true);
  assert.equal(Math.round(stats.deltaPercent), -45);
});

test("computePdfSizeChange handles zero source size safely", () => {
  const stats = computePdfSizeChange(0, 500);
  assert.equal(stats.isLarger, false);
  assert.equal(stats.deltaPercent, 0);
});

test("isEncryptedPdfError detects password and encryption errors", () => {
  assert.equal(isEncryptedPdfError(new PdfProcessingError("locked", "encrypted-pdf")), true);
  const passwordErr = new Error("No password given");
  passwordErr.name = "PasswordException";
  assert.equal(isEncryptedPdfError(passwordErr), true);
  assert.equal(isEncryptedPdfError(new Error("Input document is encrypted")), true);
  assert.equal(isEncryptedPdfError(new Error("Canvas failed")), false);
});

test("resolveHeicEncoding defaults to JPG 85% and supports lossless PNG", () => {
  assert.deepEqual(resolveHeicEncoding(), { mime: "image/jpeg", extension: ".jpg", quality: 0.85 });
  assert.deepEqual(resolveHeicEncoding("jpeg", 0.9), { mime: "image/jpeg", extension: ".jpg", quality: 0.9 });
  assert.deepEqual(resolveHeicEncoding("png"), { mime: "image/png", extension: ".png", quality: undefined });
});

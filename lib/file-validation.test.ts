import assert from "node:assert/strict";
import test from "node:test";
import { acceptsPdf, hasPdfMagicBytes, validateDropzoneFiles } from "./file-validation";

function makeFile(name: string, content: Uint8Array | string, type = "application/octet-stream"): File {
  const bytes = typeof content === "string" ? new TextEncoder().encode(content) : new Uint8Array(content);
  return new File([bytes], name, { type });
}

test("acceptsPdf detects .pdf and application/pdf tokens only", () => {
  assert.equal(acceptsPdf(".pdf"), true);
  assert.equal(acceptsPdf(".pdf,application/pdf"), true);
  assert.equal(acceptsPdf("APPLICATION/PDF"), true);
  assert.equal(acceptsPdf("image/*,.pdf"), true);
  assert.equal(acceptsPdf("image/png,image/jpeg"), false);
  assert.equal(acceptsPdf(".csv,text/csv"), false);
});

test("hasPdfMagicBytes checks the %PDF- header", () => {
  assert.equal(hasPdfMagicBytes(new TextEncoder().encode("%PDF-1.7\n")), true);
  assert.equal(hasPdfMagicBytes(new TextEncoder().encode("%PDF-")), true);
  assert.equal(hasPdfMagicBytes(new TextEncoder().encode("%PDF")), false);
  assert.equal(hasPdfMagicBytes(new TextEncoder().encode("not a pdf")), false);
  assert.equal(hasPdfMagicBytes(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d])), false);
});

test("validateDropzoneFiles enforces maxSizeMB in English and Chinese", async () => {
  const big = new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.pdf", { type: "application/pdf" });
  const en = await validateDropzoneFiles([big], { accept: ".pdf", maxSizeMB: 2, locale: "en" });
  assert.equal(en.valid.length, 0);
  assert.match(en.error ?? "", /exceeds the 2 MB limit.*big\.pdf/);

  const zh = await validateDropzoneFiles([big], { accept: ".pdf", maxSizeMB: 2, locale: "zh" });
  assert.equal(zh.valid.length, 0);
  assert.match(zh.error ?? "", /超过 2 MB 上限.*big\.pdf/);
});

test("validateDropzoneFiles rejects spoofed PDF files and accepts valid PDFs", async () => {
  const fakePdf = makeFile("fake.pdf", "hello world", "application/pdf");
  const rejected = await validateDropzoneFiles([fakePdf], { accept: ".pdf,application/pdf", locale: "en" });
  assert.equal(rejected.valid.length, 0);
  assert.match(rejected.error ?? "", /not a valid PDF/);

  const realPdf = makeFile("real.pdf", "%PDF-1.4\n%content", "application/pdf");
  const accepted = await validateDropzoneFiles([realPdf], { accept: ".pdf,application/pdf", maxSizeMB: 5, locale: "zh" });
  assert.equal(accepted.error, null);
  assert.equal(accepted.valid.length, 1);
});

test("validateDropzoneFiles skips PDF header checks for non-PDF accepts and mixed non-PDF files", async () => {
  const csv = makeFile("data.csv", "a,b\n1,2", "text/csv");
  const csvResult = await validateDropzoneFiles([csv], { accept: ".csv,text/csv", maxSizeMB: 5 });
  assert.equal(csvResult.error, null);
  assert.equal(csvResult.valid.length, 1);

  const img = makeFile("photo.png", "not-pdf-bytes", "image/png");
  const mixedResult = await validateDropzoneFiles([img], { accept: "image/png,.pdf", maxSizeMB: 5 });
  assert.equal(mixedResult.error, null);
  assert.equal(mixedResult.valid.length, 1);
});

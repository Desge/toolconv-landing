import assert from "node:assert/strict";
import test from "node:test";
import { PDFDocument } from "pdf-lib";
import {
  addPageNumbersToPdf,
  addSignatureToPdf,
  addTextAnnotationToPdf,
  addWatermarkToPdf,
  buildEveryNRanges,
  canvasPointToPdfPoint,
  canvasRectToCropMargins,
  canvasRectToPdfRect,
  cropMarginsToCanvasRect,
  cropPdfFile,
  formatPageOrderExpression,
  getPdfPageCount,
  moveArrayItem,
  normalizeRotation,
  organizePdfFile,
  paramsForCompressionRatio,
  parseOptionalPageFilter,
  parseTargetSizeMB,
  pdfPointToCanvasPoint,
  pdfRectToCanvasRect,
  reorderArray,
  resolvePageNumberText,
  searchTargetCompressedPdf,
  splitPdfFile,
  updateCropRect,
} from "./pdf-processing";

// 1x1 透明 PNG，用于 Node 单测验证透明贴图叠层写入分支。
const ONE_PX_PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);
const ONE_PX_PNG_AB = ONE_PX_PNG.buffer.slice(ONE_PX_PNG.byteOffset, ONE_PX_PNG.byteOffset + ONE_PX_PNG.byteLength) as ArrayBuffer;

async function makePdf(pageCount: number, size: [number, number] = [400, 600]): Promise<ArrayBuffer> {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pageCount; i += 1) {
    const page = doc.addPage(size);
    page.drawText(`Page ${i + 1}`, { x: 40, y: size[1] / 2, size: 16 });
  }
  const bytes = await doc.save();
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

test("canvas ↔ pdf-lib point and rect conversions round-trip accurately", () => {
  const pdfPt = canvasPointToPdfPoint({
    canvasX: 100,
    canvasY: 150,
    canvasWidth: 200,
    canvasHeight: 300,
    pageWidth: 400,
    pageHeight: 600,
  });
  assert.deepEqual(pdfPt, { x: 200, y: 300 });

  const backCanvas = pdfPointToCanvasPoint({
    pdfX: pdfPt.x,
    pdfY: pdfPt.y,
    canvasWidth: 200,
    canvasHeight: 300,
    pageWidth: 400,
    pageHeight: 600,
  });
  assert.deepEqual(backCanvas, { x: 100, y: 150 });

  // 顶部右侧矩形：canvas y=30, h=60 -> PDF bottom y=600-(30+60)*2=420
  const pdfRect = canvasRectToPdfRect({
    rect: { x: 50, y: 30, width: 80, height: 60 },
    canvasWidth: 200,
    canvasHeight: 300,
    pageWidth: 400,
    pageHeight: 600,
  });
  assert.deepEqual(pdfRect, { x: 100, y: 420, width: 160, height: 120 });

  const backRect = pdfRectToCanvasRect({
    rect: pdfRect,
    canvasWidth: 200,
    canvasHeight: 300,
    pageWidth: 400,
    pageHeight: 600,
  });
  assert.deepEqual(backRect, { x: 50, y: 30, width: 80, height: 60 });
});

test("crop margins and 8-handle resize math stay within container bounds", () => {
  const rect = cropMarginsToCanvasRect({
    margins: { top: 60, right: 40, bottom: 120, left: 20 },
    pageWidth: 400,
    pageHeight: 600,
    canvasWidth: 200,
    canvasHeight: 300,
  });
  assert.deepEqual(rect, { x: 10, y: 30, width: 170, height: 210 });

  const backMargins = canvasRectToCropMargins({
    rect,
    pageWidth: 400,
    pageHeight: 600,
    canvasWidth: 200,
    canvasHeight: 300,
  });
  assert.deepEqual(backMargins, { top: 60, right: 40, bottom: 120, left: 20 });

  // 框体拖动贴边不越界
  const moved = updateCropRect({
    startRect: { x: 10, y: 10, width: 100, height: 100 },
    handle: "move",
    dx: 500,
    dy: -50,
    containerWidth: 200,
    containerHeight: 200,
  });
  assert.deepEqual(moved, { x: 100, y: 0, width: 100, height: 100 });

  // 8 向手柄调整 nw 与 se
  const nw = updateCropRect({
    startRect: { x: 40, y: 40, width: 100, height: 100 },
    handle: "nw",
    dx: -20,
    dy: 10,
    containerWidth: 200,
    containerHeight: 200,
  });
  assert.deepEqual(nw, { x: 20, y: 50, width: 120, height: 90 });

  const se = updateCropRect({
    startRect: { x: 40, y: 40, width: 100, height: 100 },
    handle: "se",
    dx: 300,
    dy: -200,
    containerWidth: 200,
    containerHeight: 200,
    minSize: 20,
  });
  assert.deepEqual(se, { x: 40, y: 40, width: 160, height: 20 });
});

test("reorder, move, rotation normalization, and page order expression sync", () => {
  assert.deepEqual(reorderArray(["a", "b", "c", "d"], 3, 1), ["a", "d", "b", "c"]);
  assert.deepEqual(moveArrayItem(["a", "b", "c"], 1, -1), ["b", "a", "c"]);
  assert.deepEqual(moveArrayItem(["a", "b", "c"], 0, -1), ["a", "b", "c"]);
  assert.equal(normalizeRotation(450), 90);
  assert.equal(normalizeRotation(-90), 270);
  assert.equal(formatPageOrderExpression([1, 2, 3, 5, 4, 7, 8]), "1-3, 5, 4, 7-8");
  assert.equal(formatPageOrderExpression([]), "");
});

test("organizePdfFile applies per-page rotation and cropPdfFile supports single-page crop", async () => {
  const pdf = await makePdf(3);
  const organized = await organizePdfFile(pdf, {
    pageOrder: "3, 1",
    pageRotations: { 3: 90, 1: 180 },
    baseName: "test.pdf",
  });
  const orgDoc = await PDFDocument.load(organized.files[0].data);
  assert.equal(orgDoc.getPageCount(), 2);
  assert.equal(orgDoc.getPages()[0].getRotation().angle, 90);
  assert.equal(orgDoc.getPages()[1].getRotation().angle, 180);

  const cropped = await cropPdfFile(pdf, {
    top: 20,
    right: 20,
    bottom: 20,
    left: 20,
    pageNumber: 2,
    baseName: "test.pdf",
  });
  const cropDoc = await PDFDocument.load(cropped.files[0].data);
  assert.equal(cropDoc.getPages()[0].getCropBox().x, 0);
  assert.equal(cropDoc.getPages()[1].getCropBox().x, 20);
  assert.equal(cropDoc.getPages()[2].getCropBox().x, 0);
});

test("buildEveryNRanges and splitPdfFile every-n mode split accurately", async () => {
  assert.deepEqual(buildEveryNRanges(10, 2), [
    { start: 1, end: 2 },
    { start: 3, end: 4 },
    { start: 5, end: 6 },
    { start: 7, end: 8 },
    { start: 9, end: 10 },
  ]);
  assert.deepEqual(buildEveryNRanges(5, 2), [
    { start: 1, end: 2 },
    { start: 3, end: 4 },
    { start: 5, end: 5 },
  ]);
  assert.throws(() => buildEveryNRanges(5, 0), /positive integer/);

  const pdf = await makePdf(10);
  const split = await splitPdfFile(pdf, { mode: "every-n", everyN: 2, baseName: "deck.pdf" });
  assert.equal(split.files.length, 5);
  assert.equal(await getPdfPageCount(split.files[0].data.buffer as ArrayBuffer), 2);
  assert.equal(await getPdfPageCount(split.files[4].data.buffer as ArrayBuffer), 2);
});

test("parseOptionalPageFilter filters, deduplicates, and validates bounds", () => {
  assert.deepEqual(parseOptionalPageFilter("", 4), [1, 2, 3, 4]);
  assert.deepEqual(parseOptionalPageFilter("3, 1-2, 2", 5), [1, 2, 3]);
  assert.throws(() => parseOptionalPageFilter("1-6", 5), /outside/);
  assert.throws(() => parseOptionalPageFilter("abc", 5), /page ranges/);
});

test("resolvePageNumberText handles skipFirstPage and custom startPage", async () => {
  assert.equal(resolvePageNumberText({ pageIndex: 0, totalPages: 5, format: "digits", startAt: 1, skipFirstPage: true }), null);
  assert.equal(resolvePageNumberText({ pageIndex: 1, totalPages: 5, format: "digits", startAt: 1, skipFirstPage: true }), "1");
  assert.equal(resolvePageNumberText({ pageIndex: 1, totalPages: 5, format: "xOfN", startAt: 1, skipFirstPage: true }), "1 / 4");
  assert.equal(resolvePageNumberText({ pageIndex: 1, totalPages: 5, format: "pageX", startAt: 1, startPage: 3 }), null);
  assert.equal(resolvePageNumberText({ pageIndex: 2, totalPages: 5, format: "pageX", startAt: 5, startPage: 3 }), "Page 5");

  const pdf = await makePdf(4);
  const res = await addPageNumbersToPdf(pdf, {
    position: "bottom-center",
    startAt: 1,
    fontSize: 10,
    format: "xOfN",
    color: "#000000",
    skipFirstPage: true,
    baseName: "book.pdf",
  });
  assert.ok(res.message.includes("3 pages"));
});

test("target file size binary search converges, cancels, and reports unreachable floor", async () => {
  assert.equal(parseTargetSizeMB("2"), 2 * 1024 * 1024);
  assert.equal(parseTargetSizeMB("0"), null);
  assert.equal(parseTargetSizeMB("abc"), null);
  assert.ok(paramsForCompressionRatio(0).quality < paramsForCompressionRatio(1).quality);

  // 模拟单调体积函数：size = 100 + 900 * quality
  const converged = await searchTargetCompressedPdf<string>({
    targetBytes: 500,
    maxIterations: 6,
    renderAttempt: async (params) => ({
      size: Math.round(100 + 900 * params.quality),
      payload: `q=${params.quality}`,
    }),
  });
  assert.equal(converged.reachedTarget, true);
  assert.ok(converged.outputBytes <= 500);
  assert.ok(converged.iterations <= 6);

  // 不可达下限
  const unreachable = await searchTargetCompressedPdf<string>({
    targetBytes: 50,
    maxIterations: 6,
    renderAttempt: async (params) => ({
      size: Math.round(200 + 800 * params.quality),
      payload: `q=${params.quality}`,
    }),
  });
  assert.equal(unreachable.reachedTarget, false);
  assert.equal(unreachable.iterations, 2); // 第 1 轮中档 + 第 2 轮探底直接停止

  // 中途取消
  let count = 0;
  const cancelled = await searchTargetCompressedPdf<string>({
    targetBytes: 500,
    maxIterations: 6,
    isCancelled: () => count >= 1,
    renderAttempt: async (params) => {
      count += 1;
      return { size: 900, payload: `q=${params.quality}` };
    },
  });
  assert.equal(cancelled.cancelled, true);
  assert.equal(cancelled.iterations, 1);
});

test("transparent PNG overlay writes CJK text cleanly for watermark, edit, sign, and page-numbers", async () => {
  const pdf = await makePdf(2);
  const overlay = { bytes: ONE_PX_PNG_AB, widthPts: 120, heightPts: 36, mime: "image/png" };

  const wm = await addWatermarkToPdf(pdf, {
    text: "内部资料",
    opacity: 0.25,
    fontSize: 36,
    fontFamily: "helvetica",
    rotation: 45,
    position: "tile",
    color: "#808080",
    overlayImage: overlay,
    baseName: "cn.pdf",
  });
  assert.equal(wm.usedRasterOverlay, true);
  assert.equal(await getPdfPageCount(wm.files[0].data.buffer as ArrayBuffer), 2);

  const edited = await addTextAnnotationToPdf(pdf, {
    text: "已审核",
    pageNumber: 1,
    xPercent: 20,
    yPercent: 70,
    fontSize: 16,
    color: "#111827",
    annotations: [
      { text: "已审核", pageNumber: 1, xPercent: 20, yPercent: 70, fontSize: 16, color: "#111827", overlayImage: overlay },
      { text: "OK", pageNumber: 2, xPercent: 10, yPercent: 20, fontSize: 14, color: "#000000" },
    ],
    baseName: "cn.pdf",
  });
  assert.equal(edited.usedRasterOverlay, true);
  assert.equal(await getPdfPageCount(edited.files[0].data.buffer as ArrayBuffer), 2);

  const signed = await addSignatureToPdf(pdf, {
    text: "张三",
    pageNumber: 1,
    position: "bottom-right",
    fontSize: 28,
    color: "#111827",
    opacity: 0.9,
    imageWidthPercent: 25,
    placement: { x: 180, y: 60, width: 140, height: 42 },
    overlayImage: overlay,
    baseName: "cn.pdf",
  });
  assert.equal(signed.usedRasterOverlay, true);
  assert.equal(await getPdfPageCount(signed.files[0].data.buffer as ArrayBuffer), 2);

  const numbered = await addPageNumbersToPdf(pdf, {
    position: "bottom-center",
    startAt: 1,
    fontSize: 10,
    format: "digits",
    color: "#000000",
    renderOverlay: () => overlay,
    baseName: "cn.pdf",
  });
  assert.equal(await getPdfPageCount(numbered.files[0].data.buffer as ArrayBuffer), 2);
});

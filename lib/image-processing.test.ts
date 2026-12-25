import assert from "node:assert/strict";
import test from "node:test";
import {
  applyCropDrag,
  clampCropRect,
  compressToTargetSize,
  computeCenteredAspectCrop,
  computeSizeDelta,
  TARGET_SIZE_PRESETS_KB,
} from "./image-processing";
import { parseJpegExifSummary } from "../components/tools/image/exif-utils";

/**
 * 构造包含 APP1/EXIF TIFF 结构的测试 JPEG 字节缓冲区（支持小端 II 与大端 MM）。
 */
function buildSyntheticExifJpeg({
  littleEndian = true,
  make,
  model,
  software,
  dateTimeOriginal,
  orientation,
  includeGps = false,
}: {
  littleEndian?: boolean;
  make?: string;
  model?: string;
  software?: string;
  dateTimeOriginal?: string;
  orientation?: number;
  includeGps?: boolean;
}): ArrayBuffer {
  const bytes = new Uint8Array(1024);
  const view = new DataView(bytes.buffer);
  const encoder = new TextEncoder();

  // JPEG SOI
  view.setUint16(0, 0xffd8, false);
  // APP1 marker
  view.setUint16(2, 0xffe1, false);
  // length placeholder at offset 4 (updated later)
  bytes.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 6); // "Exif\0\0"

  const tiffStart = 12;
  view.setUint16(tiffStart, littleEndian ? 0x4949 : 0x4d4d, false);
  view.setUint16(tiffStart + 2, 0x002a, littleEndian);
  view.setUint32(tiffStart + 4, 8, littleEndian); // IFD0 offset

  const ifd0Start = tiffStart + 8;
  const ifd0Tags: Array<{ tag: number; type: number; count: number; value?: number; text?: string }> = [];
  if (make) ifd0Tags.push({ tag: 0x010f, type: 2, count: make.length + 1, text: make });
  if (model) ifd0Tags.push({ tag: 0x0110, type: 2, count: model.length + 1, text: model });
  if (orientation !== undefined) ifd0Tags.push({ tag: 0x0112, type: 3, count: 1, value: orientation });
  if (software) ifd0Tags.push({ tag: 0x0131, type: 2, count: software.length + 1, text: software });
  if (dateTimeOriginal) ifd0Tags.push({ tag: 0x8769, type: 4, count: 1, value: 0 }); // placeholder
  if (includeGps) ifd0Tags.push({ tag: 0x8825, type: 4, count: 1, value: 0 }); // placeholder

  let cursor = ifd0Start + 2 + ifd0Tags.length * 12 + 4;
  view.setUint16(ifd0Start, ifd0Tags.length, littleEndian);

  let exifPointerOffset = -1;
  let gpsPointerOffset = -1;

  ifd0Tags.forEach((entry, index) => {
    const entryOff = ifd0Start + 2 + index * 12;
    view.setUint16(entryOff, entry.tag, littleEndian);
    view.setUint16(entryOff + 2, entry.type, littleEndian);
    view.setUint32(entryOff + 4, entry.count, littleEndian);
    if (entry.text !== undefined) {
      const encoded = encoder.encode(`${entry.text}\0`);
      if (encoded.length <= 4) {
        bytes.set(encoded, entryOff + 8);
      } else {
        view.setUint32(entryOff + 8, cursor - tiffStart, littleEndian);
        bytes.set(encoded, cursor);
        cursor += encoded.length;
      }
    } else if (entry.tag === 0x8769) {
      exifPointerOffset = entryOff + 8;
    } else if (entry.tag === 0x8825) {
      gpsPointerOffset = entryOff + 8;
    } else if (entry.type === 3) {
      view.setUint16(entryOff + 8, entry.value ?? 0, littleEndian);
    } else {
      view.setUint32(entryOff + 8, entry.value ?? 0, littleEndian);
    }
  });

  if (exifPointerOffset !== -1 && dateTimeOriginal) {
    const exifStart = cursor;
    view.setUint32(exifPointerOffset, exifStart - tiffStart, littleEndian);
    view.setUint16(exifStart, 1, littleEndian);
    const entryOff = exifStart + 2;
    const encoded = encoder.encode(`${dateTimeOriginal}\0`);
    cursor = exifStart + 2 + 12 + 4;
    view.setUint16(entryOff, 0x9003, littleEndian);
    view.setUint16(entryOff + 2, 2, littleEndian);
    view.setUint32(entryOff + 4, encoded.length, littleEndian);
    view.setUint32(entryOff + 8, cursor - tiffStart, littleEndian);
    bytes.set(encoded, cursor);
    cursor += encoded.length;
  }

  if (gpsPointerOffset !== -1) {
    const gpsStart = cursor;
    view.setUint32(gpsPointerOffset, gpsStart - tiffStart, littleEndian);
    view.setUint16(gpsStart, 1, littleEndian);
    const entryOff = gpsStart + 2;
    view.setUint16(entryOff, 0x0001, littleEndian); // GPSLatitudeRef
    view.setUint16(entryOff + 2, 2, littleEndian);
    view.setUint32(entryOff + 4, 2, littleEndian);
    bytes[entryOff + 8] = 0x4e; // 'N'
    bytes[entryOff + 9] = 0;
    cursor = gpsStart + 2 + 12 + 4;
  }

  const app1Length = cursor - 4;
  view.setUint16(4, app1Length, false);
  // JPEG EOI
  view.setUint16(cursor, 0xffd9, false);
  return bytes.buffer.slice(0, cursor + 2);
}

test("computeCenteredAspectCrop returns centered maximum inscribed rect for portrait and ultrawide images", () => {
  // 竖图点击 16:9：占满宽，高度按 16:9 缩放并垂直居中，不越界
  const portrait16x9 = computeCenteredAspectCrop(1080, 1920, 16, 9);
  assert.equal(portrait16x9.width, 1080);
  assert.equal(portrait16x9.height, Math.round(1080 * 9 / 16));
  assert.equal(portrait16x9.x, 0);
  assert.equal(portrait16x9.y, Math.floor((1920 - portrait16x9.height) / 2));
  assert.ok(portrait16x9.y + portrait16x9.height <= 1920);

  // 超宽图点击 16:9：占满高，宽度按 16:9 缩放并水平居中
  const ultrawide16x9 = computeCenteredAspectCrop(3440, 1440, 16, 9);
  assert.equal(ultrawide16x9.height, 1440);
  assert.equal(ultrawide16x9.width, 2560);
  assert.equal(ultrawide16x9.x, 440);
  assert.equal(ultrawide16x9.y, 0);

  // 竖图点击 1:1：居中正方形
  const square = computeCenteredAspectCrop(600, 1000, 1, 1);
  assert.deepEqual(square, { x: 0, y: 200, width: 600, height: 600 });

  // 宽图点击 9:16：占满高，水平居中
  const landscape9x16 = computeCenteredAspectCrop(1920, 1080, 9, 16);
  assert.equal(landscape9x16.height, 1080);
  assert.equal(landscape9x16.width, Math.round(1080 * 9 / 16));
  assert.equal(landscape9x16.x, Math.floor((1920 - landscape9x16.width) / 2));
  assert.equal(landscape9x16.y, 0);
});

test("clampCropRect and applyCropDrag enforce bounds and aspect ratio lock", () => {
  assert.deepEqual(clampCropRect({ x: -20, y: 950, width: 500, height: 200 }, 1000, 1000), {
    x: 0,
    y: 800,
    width: 500,
    height: 200,
  });

  // 框体平移不越界
  const moved = applyCropDrag({ x: 700, y: 700, width: 200, height: 200 }, "move", 500, -900, 1000, 1000, 0);
  assert.deepEqual(moved, { x: 800, y: 0, width: 200, height: 200 });

  // 锁 1:1 比例拖拽 SE 手柄
  const resized = applyCropDrag({ x: 100, y: 100, width: 300, height: 300 }, "se", 200, 50, 1000, 1000, 1);
  assert.equal(resized.x, 100);
  assert.equal(resized.y, 100);
  assert.equal(resized.width, resized.height);
  assert.ok(resized.x + resized.width <= 1000 && resized.y + resized.height <= 1000);

  // 锁 16:9 比例拖拽 NW 手柄靠近左上边界仍不越界不畸变
  const nw = applyCropDrag({ x: 100, y: 100, width: 320, height: 180 }, "nw", -200, -200, 1000, 1000, 16 / 9);
  assert.ok(nw.x >= 0 && nw.y >= 0);
  assert.ok(nw.x + nw.width <= 1000 && nw.y + nw.height <= 1000);
  assert.ok(Math.abs(nw.width / nw.height - 16 / 9) < 0.05);
});

test("computeSizeDelta accurately reports smaller, larger, and unchanged sizes", () => {
  assert.deepEqual(computeSizeDelta(1000, 400), { deltaBytes: -600, percent: 60, isLarger: false, isSame: false });
  // 变大时必须返回 isLarger=true，禁止截断为 0% 更小
  assert.deepEqual(computeSizeDelta(1000, 1250), { deltaBytes: 250, percent: 25, isLarger: true, isSame: false });
  assert.deepEqual(computeSizeDelta(1000, 1000), { deltaBytes: 0, percent: 0, isLarger: false, isSame: true });
  assert.deepEqual(computeSizeDelta(1000, 1002), { deltaBytes: 2, percent: 1, isLarger: true, isSame: false });
});

test("parseJpegExifSummary handles non-JPEG, clean JPEG, little-endian and big-endian EXIF safely", () => {
  // PNG header
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).buffer;
  assert.deepEqual(parseJpegExifSummary(png), { isJpeg: false, hasExif: false, hasGps: false, fields: [] });

  // Clean JPEG without APP1
  const cleanJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xda, 0x00, 0x02, 0xff, 0xd9]).buffer;
  assert.deepEqual(parseJpegExifSummary(cleanJpeg), { isJpeg: true, hasExif: false, hasGps: false, fields: [] });

  // Little-endian JPEG with GPS, camera, software, capture time, orientation
  const leJpeg = buildSyntheticExifJpeg({
    littleEndian: true,
    make: "Apple",
    model: "iPhone 16 Pro",
    software: "iOS 19.1",
    dateTimeOriginal: "2026:12:20 10:30:00",
    orientation: 6,
    includeGps: true,
  });
  const leSummary = parseJpegExifSummary(leJpeg);
  assert.equal(leSummary.isJpeg, true);
  assert.equal(leSummary.hasExif, true);
  assert.equal(leSummary.hasGps, true);
  assert.equal(leSummary.make, "Apple");
  assert.equal(leSummary.model, "iPhone 16 Pro");
  assert.equal(leSummary.software, "iOS 19.1");
  assert.equal(leSummary.dateTime, "2026:12:20 10:30:00");
  assert.equal(leSummary.orientation, 6);
  assert.ok(leSummary.fields.some((field) => field.key === "gps" && field.sensitive));

  // Big-endian JPEG
  const beJpeg = buildSyntheticExifJpeg({
    littleEndian: false,
    make: "Sony",
    model: "A7IV",
    includeGps: false,
  });
  const beSummary = parseJpegExifSummary(beJpeg);
  assert.equal(beSummary.isJpeg, true);
  assert.equal(beSummary.hasExif, true);
  assert.equal(beSummary.hasGps, false);
  assert.equal(beSummary.make, "Sony");
  assert.equal(beSummary.model, "A7IV");

  // Truncated buffer must not throw
  assert.doesNotThrow(() => parseJpegExifSummary(leJpeg.slice(0, 20)));
});

test("compressToTargetSize converges within round cap, detects unreachable target, and respects cancel", async () => {
  assert.deepEqual(TARGET_SIZE_PRESETS_KB, [100, 200, 500, 1024]);

  // 模拟单调体积模型：size = 50KB + quality * 400KB
  const mockEncode = async (quality: number) => ({ size: Math.round(50_000 + quality * 400_000), q: quality });
  const progressRounds: number[] = [];
  const res = await compressToTargetSize(mockEncode, 200_000, {
    maxRounds: 6,
    onProgress: (attempt) => progressRounds.push(attempt.round),
  });
  assert.equal(res.reached, true);
  assert.equal(res.cancelled, false);
  assert.ok(res.item.size <= 200_000);
  assert.ok(res.rounds <= 6);
  assert.equal(progressRounds.length, res.rounds);

  // 目标低于最低质量下限体积 -> 明确返回不可达与建议缩放比例
  const unreachable = await compressToTargetSize(
    async (quality) => ({ size: Math.round(300_000 + quality * 500_000), q: quality }),
    100_000,
    { maxRounds: 6 },
  );
  assert.equal(unreachable.reached, false);
  assert.equal(unreachable.reason, "min-quality-exceeded");
  assert.ok(typeof unreachable.suggestedScale === "number" && unreachable.suggestedScale > 0 && unreachable.suggestedScale < 1);

  // 支持中途取消
  let calls = 0;
  const cancelled = await compressToTargetSize(
    async (quality) => {
      calls += 1;
      return { size: Math.round(50_000 + quality * 600_000), q: quality };
    },
    100_000,
    {
      maxRounds: 6,
      shouldCancel: () => calls >= 2,
    },
  );
  assert.equal(cancelled.cancelled, true);
  assert.equal(cancelled.reason, "cancelled");
  assert.equal(calls, 2);
});

import { PdfProcessingError, type PdfPageNumberFormat } from "./types";
import { clamp } from "./utils";

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropHandle = "move" | "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

export interface PdfMargins {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/**
 * 将 Canvas 左上角原点坐标换算为 pdf-lib 左下角原点坐标。
 */
export function canvasPointToPdfPoint(params: {
  canvasX: number;
  canvasY: number;
  canvasWidth: number;
  canvasHeight: number;
  pageWidth: number;
  pageHeight: number;
}): { x: number; y: number } {
  const safeW = Math.max(1, params.canvasWidth);
  const safeH = Math.max(1, params.canvasHeight);
  const x = (params.canvasX / safeW) * params.pageWidth;
  const y = params.pageHeight - (params.canvasY / safeH) * params.pageHeight;
  return { x, y };
}

/**
 * 将 pdf-lib 左下角原点坐标换算为 Canvas 左上角原点坐标。
 */
export function pdfPointToCanvasPoint(params: {
  pdfX: number;
  pdfY: number;
  canvasWidth: number;
  canvasHeight: number;
  pageWidth: number;
  pageHeight: number;
}): { x: number; y: number } {
  const safeW = Math.max(1, params.pageWidth);
  const safeH = Math.max(1, params.pageHeight);
  const x = (params.pdfX / safeW) * params.canvasWidth;
  const y = ((params.pageHeight - params.pdfY) / safeH) * params.canvasHeight;
  return { x, y };
}

/**
 * 将 Canvas 矩形（左上角原点）换算为 pdf-lib 矩形（左下角原点）。
 */
export function canvasRectToPdfRect(params: {
  rect: Rect;
  canvasWidth: number;
  canvasHeight: number;
  pageWidth: number;
  pageHeight: number;
}): Rect {
  const scaleX = params.pageWidth / Math.max(1, params.canvasWidth);
  const scaleY = params.pageHeight / Math.max(1, params.canvasHeight);
  const width = Math.max(1, params.rect.width * scaleX);
  const height = Math.max(1, params.rect.height * scaleY);
  const x = clamp(params.rect.x * scaleX, 0, Math.max(0, params.pageWidth - width));
  const topFromPdfTop = params.rect.y * scaleY;
  const y = clamp(params.pageHeight - topFromPdfTop - height, 0, Math.max(0, params.pageHeight - height));
  return { x, y, width, height };
}

/**
 * 将 pdf-lib 矩形（左下角原点）换算为 Canvas 矩形（左上角原点）。
 */
export function pdfRectToCanvasRect(params: {
  rect: Rect;
  canvasWidth: number;
  canvasHeight: number;
  pageWidth: number;
  pageHeight: number;
}): Rect {
  const scaleX = params.canvasWidth / Math.max(1, params.pageWidth);
  const scaleY = params.canvasHeight / Math.max(1, params.pageHeight);
  const width = params.rect.width * scaleX;
  const height = params.rect.height * scaleY;
  const x = params.rect.x * scaleX;
  const y = (params.pageHeight - params.rect.y - params.rect.height) * scaleY;
  return { x, y, width, height };
}

/**
 * 将 PDF points 裁剪边距换算为预览容器中的矩形。
 */
export function cropMarginsToCanvasRect(params: {
  margins: PdfMargins;
  pageWidth: number;
  pageHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}): Rect {
  const scaleX = params.canvasWidth / Math.max(1, params.pageWidth);
  const scaleY = params.canvasHeight / Math.max(1, params.pageHeight);
  const x = clamp(params.margins.left * scaleX, 0, params.canvasWidth - 1);
  const y = clamp(params.margins.top * scaleY, 0, params.canvasHeight - 1);
  const right = clamp(params.margins.right * scaleX, 0, params.canvasWidth - x - 1);
  const bottom = clamp(params.margins.bottom * scaleY, 0, params.canvasHeight - y - 1);
  return {
    x,
    y,
    width: Math.max(1, params.canvasWidth - x - right),
    height: Math.max(1, params.canvasHeight - y - bottom),
  };
}

/**
 * 将预览容器中的裁剪矩形换算为 PDF points 上/右/下/左边距。
 */
export function canvasRectToCropMargins(params: {
  rect: Rect;
  pageWidth: number;
  pageHeight: number;
  canvasWidth: number;
  canvasHeight: number;
}): PdfMargins {
  const scaleX = params.pageWidth / Math.max(1, params.canvasWidth);
  const scaleY = params.pageHeight / Math.max(1, params.canvasHeight);
  const left = Math.max(0, Math.round(params.rect.x * scaleX));
  const top = Math.max(0, Math.round(params.rect.y * scaleY));
  const right = Math.max(0, Math.round((params.canvasWidth - (params.rect.x + params.rect.width)) * scaleX));
  const bottom = Math.max(0, Math.round((params.canvasHeight - (params.rect.y + params.rect.height)) * scaleY));
  return { top, right, bottom, left };
}

/**
 * 根据 8 向手柄或框体平移计算新的裁剪矩形，并限制在容器边界内。
 */
export function updateCropRect(params: {
  startRect: Rect;
  handle: CropHandle;
  dx: number;
  dy: number;
  containerWidth: number;
  containerHeight: number;
  minSize?: number;
}): Rect {
  const { startRect, handle, dx, dy, containerWidth, containerHeight } = params;
  const minSize = Math.min(params.minSize ?? 24, containerWidth, containerHeight);

  if (handle === "move") {
    const x = clamp(startRect.x + dx, 0, Math.max(0, containerWidth - startRect.width));
    const y = clamp(startRect.y + dy, 0, Math.max(0, containerHeight - startRect.height));
    return { x, y, width: startRect.width, height: startRect.height };
  }

  let left = startRect.x;
  let right = startRect.x + startRect.width;
  let top = startRect.y;
  let bottom = startRect.y + startRect.height;

  if (handle.includes("w")) left = clamp(startRect.x + dx, 0, right - minSize);
  if (handle.includes("e")) right = clamp(startRect.x + startRect.width + dx, left + minSize, containerWidth);
  if (handle.includes("n")) top = clamp(startRect.y + dy, 0, bottom - minSize);
  if (handle.includes("s")) bottom = clamp(startRect.y + startRect.height + dy, top + minSize, containerHeight);

  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * 将数组中的某一项移动到目标索引。
 */
export function reorderArray<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

/**
 * 按方向上移(-1)或下移(+1)数组元素。
 */
export function moveArrayItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (index < 0 || target < 0 || target >= list.length) return list;
  return reorderArray(list, index, target);
}

/**
 * 将页面序号数组压缩为紧凑的页码表达式，例如 [1, 2, 3, 5, 4] -> "1-3, 5, 4"。
 */
export function formatPageOrderExpression(pages: number[]): string {
  if (!pages.length) return "";
  const tokens: string[] = [];
  let start = pages[0];
  let end = pages[0];

  for (let i = 1; i < pages.length; i += 1) {
    const current = pages[i];
    if (current === end + 1) {
      end = current;
    } else {
      tokens.push(start === end ? String(start) : `${start}-${end}`);
      start = current;
      end = current;
    }
  }
  tokens.push(start === end ? String(start) : `${start}-${end}`);
  return tokens.join(", ");
}

/**
 * 旋转角度归一化到 0/90/180/270。
 */
export function normalizeRotation(angle: number): 0 | 90 | 180 | 270 {
  const normalized = ((Math.round(angle) % 360) + 360) % 360;
  if (normalized === 90) return 90;
  if (normalized === 180) return 180;
  if (normalized === 270) return 270;
  return 0;
}

/**
 * 生成“每 N 页拆为一份”的区间数组。
 */
export function buildEveryNRanges(totalPages: number, groupSize: number): Array<{ start: number; end: number }> {
  const total = Math.trunc(totalPages);
  const size = Math.trunc(groupSize);
  if (!Number.isFinite(total) || total < 1) {
    throw new PdfProcessingError("The PDF has no pages to split.", "empty-pdf");
  }
  if (!Number.isFinite(size) || size < 1) {
    throw new PdfProcessingError("Pages per file must be a positive integer.", "invalid-every-n");
  }
  const ranges: Array<{ start: number; end: number }> = [];
  for (let start = 1; start <= total; start += size) {
    ranges.push({ start, end: Math.min(total, start + size - 1) });
  }
  return ranges;
}

/**
 * 解析可选页码范围过滤表达式（为空时返回全部页码，去重并保持升序）。
 */
export function parseOptionalPageFilter(value: string, totalPages: number): number[] {
  const trimmed = value.trim();
  if (!trimmed) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const parts = trimmed.split(",").map((part) => part.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    const match = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) {
      throw new PdfProcessingError("Enter page ranges like 1-3, 5.", "invalid-range");
    }
    const start = Number(match[1]);
    const end = Number(match[2] ?? match[1]);
    if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end < start) {
      throw new PdfProcessingError("Page ranges must use positive page numbers.", "invalid-range");
    }
    if (end > totalPages) {
      throw new PdfProcessingError(`Range ${start}-${end} is outside this ${totalPages}-page PDF.`, "range-out-of-bounds");
    }
    for (let page = start; page <= end; page += 1) {
      selected.add(page);
    }
  }

  return Array.from(selected).sort((a, b) => a - b);
}

/**
 * 计算页码文本，支持“跳过首页 / 起始页”配置。返回 null 表示该页不绘制页码。
 */
export function resolvePageNumberText(params: {
  pageIndex: number;
  totalPages: number;
  format: PdfPageNumberFormat;
  startAt: number;
  skipFirstPage?: boolean;
  startPage?: number;
}): string | null {
  const { pageIndex, totalPages, format } = params;
  const startAt = Math.max(1, Math.trunc(params.startAt || 1));
  const rawStartPage = params.startPage !== undefined ? Math.trunc(params.startPage) : params.skipFirstPage ? 2 : 1;
  const firstPage = clamp(rawStartPage || 1, 1, Math.max(1, totalPages + 1));
  const firstIndex = firstPage - 1;
  if (pageIndex < firstIndex) return null;

  const displayNumber = startAt + (pageIndex - firstIndex);
  const displayTotal = firstIndex > 0 ? Math.max(1, totalPages - firstIndex) : totalPages;

  if (format === "pageX") return `Page ${displayNumber}`;
  if (format === "xOfN") return `${displayNumber} / ${displayTotal}`;
  if (format === "dash") return `- ${displayNumber} -`;
  return String(displayNumber);
}

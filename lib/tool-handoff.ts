// 跨工具纯内存 Blob 交接模块（P2-2）。
// 仅使用模块级内存变量暂存单次交接数据，严禁写入 localStorage、IndexedDB 或服务端。
import { isWhitelistedPath } from "../data/routing-whitelist";
import type { Locale } from "./locale";
import { toolRoutePath } from "./tool-route";

export interface ToolHandoffPayload {
  blob: Blob;
  filename: string;
  mimeType: string;
  sourceSlug: string;
  targetSlug: string;
  createdAt: number;
}

export interface HandoffSuggestion {
  slug: string;
  href: string;
  labelEn: string;
  labelZh: string;
}

interface RawSuggestion {
  slug: string;
  labelEn: string;
  labelZh: string;
}

// 源工具名称映射（用于目标工具页来源提示条展示）
const TOOL_DISPLAY_NAMES: Record<string, { en: string; zh: string }> = {
  "merge-pdf": { en: "Merge PDF", zh: "合并 PDF" },
  "unlock-pdf": { en: "Unlock PDF", zh: "解锁 PDF" },
  "organize-pdf": { en: "Organize PDF", zh: "整理 PDF 页面" },
  "crop-pdf": { en: "Crop PDF", zh: "裁剪 PDF" },
  "jpg-to-pdf": { en: "JPG to PDF", zh: "JPG 转 PDF" },
  "heic-to-pdf": { en: "HEIC to PDF", zh: "HEIC 转 PDF" },
  "compress-pdf": { en: "Compress PDF", zh: "压缩 PDF" },
  "page-numbers": { en: "Page Numbers", zh: "添加页码" },
  "watermark-pdf": { en: "Watermark PDF", zh: "PDF 水印" },
  "sign-pdf": { en: "Sign PDF", zh: "签署 PDF" },
  "remove-exif": { en: "Remove EXIF", zh: "清除 EXIF" },
  "image-compress": { en: "Image Compress", zh: "图片压缩" },
  "image-crop": { en: "Image Crop", zh: "图片裁剪" },
  "image-resize": { en: "Image Resize", zh: "图片缩放" },
  "image-watermark": { en: "Image Watermark", zh: "图片水印" },
};

// 严格限定为白名单内的跨工具「继续处理」链路。
const NEXT_TOOL_MAP: Record<string, readonly RawSuggestion[]> = {
  // PDF 链路
  "merge-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "page-numbers", labelEn: "Add Page Numbers", labelZh: "添加页码" },
    { slug: "watermark-pdf", labelEn: "Add Watermark", labelZh: "添加水印" },
  ],
  "unlock-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "organize-pdf", labelEn: "Organize Pages", labelZh: "整理页面" },
  ],
  "organize-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "page-numbers", labelEn: "Add Page Numbers", labelZh: "添加页码" },
    { slug: "sign-pdf", labelEn: "Sign PDF", labelZh: "签署 PDF" },
  ],
  "crop-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "watermark-pdf", labelEn: "Add Watermark", labelZh: "添加水印" },
  ],
  "jpg-to-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "watermark-pdf", labelEn: "Add Watermark", labelZh: "添加水印" },
    { slug: "sign-pdf", labelEn: "Sign PDF", labelZh: "签署 PDF" },
  ],
  "heic-to-pdf": [
    { slug: "compress-pdf", labelEn: "Compress PDF", labelZh: "压缩 PDF" },
    { slug: "watermark-pdf", labelEn: "Add Watermark", labelZh: "添加水印" },
    { slug: "sign-pdf", labelEn: "Sign PDF", labelZh: "签署 PDF" },
  ],
  // 图片链路
  "remove-exif": [
    { slug: "image-compress", labelEn: "Compress Image", labelZh: "压缩图片" },
    { slug: "image-watermark", labelEn: "Add Watermark", labelZh: "添加水印" },
    { slug: "image-resize", labelEn: "Resize Image", labelZh: "调整尺寸" },
  ],
  "image-compress": [
    { slug: "image-resize", labelEn: "Resize Image", labelZh: "调整尺寸" },
    { slug: "image-crop", labelEn: "Crop Image", labelZh: "裁剪图片" },
  ],
  "image-crop": [
    { slug: "image-compress", labelEn: "Compress Image", labelZh: "压缩图片" },
    { slug: "image-watermark", labelEn: "Add Watermark", labelZh: "添加水印" },
  ],
};

// 单例内存槽位，页面刷新后自然释放，无任何持久化副作用。
let pendingHandoff: ToolHandoffPayload | null = null;

// 交接有效期上限（5 分钟），避免异常跳转后 Blob 长期驻留内存。
const HANDOFF_TTL_MS = 5 * 60 * 1000;

export function getHandoffDisplayName(slug: string, locale: Locale): string {
  const entry = TOOL_DISPLAY_NAMES[slug];
  if (!entry) return slug;
  return locale === "zh" ? entry.zh : entry.en;
}

export function getHandoffSuggestions(sourceSlug?: string): HandoffSuggestion[] {
  if (!sourceSlug) return [];
  const raw = NEXT_TOOL_MAP[sourceSlug];
  if (!raw?.length) return [];
  return raw
    .map((item) => ({
      ...item,
      href: toolRoutePath(item.slug),
    }))
    .filter((item) => isWhitelistedPath(item.href));
}

export function setHandoff(input: {
  blob: Blob;
  filename: string;
  mimeType?: string;
  sourceSlug: string;
  targetSlug: string;
}): boolean {
  const targetHref = toolRoutePath(input.targetSlug);
  if (!isWhitelistedPath(targetHref)) {
    return false;
  }
  pendingHandoff = {
    blob: input.blob,
    filename: input.filename,
    mimeType: input.mimeType || input.blob.type || "application/octet-stream",
    sourceSlug: input.sourceSlug,
    targetSlug: input.targetSlug,
    createdAt: Date.now(),
  };
  return true;
}

// 一次性消费交接数据：无论是否命中目标、是否过期，消费后立即释放内存引用。
export function consumeHandoff(expectedTargetSlug?: string, now = Date.now()): ToolHandoffPayload | null {
  const current = pendingHandoff;
  pendingHandoff = null;
  if (!current) return null;
  if (now - current.createdAt > HANDOFF_TTL_MS) return null;
  if (expectedTargetSlug && current.targetSlug !== expectedTargetSlug) return null;
  return current;
}

export function clearHandoff(): void {
  pendingHandoff = null;
}

export function hasPendingHandoff(): boolean {
  return pendingHandoff !== null;
}

export function handoffToFile(payload: ToolHandoffPayload): File {
  return new File([payload.blob], payload.filename, {
    type: payload.mimeType || payload.blob.type || "application/octet-stream",
  });
}

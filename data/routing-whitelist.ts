// 排毒恢复期主域白名单：与 toolconv-cf-recovery-kit/data/routing-policy.json 的 keep_whitelist_50 保持逐条一致。
// Cloudflare Worker 只放行这 50 条（尾斜杠）及其静态资源，其余路径返回 HTTP 410。
export const KEEP_WHITELIST_50 = [
  "/",
  "/about/",
  "/compare/heic-vs-jpg/",
  "/compare/json-vs-yaml/",
  "/compare/pdf-vs-word/",
  "/compare/png-vs-webp/",
  "/contact/",
  "/convert/heic-to-pdf/",
  "/convert/jpg-to-pdf/",
  "/convert/pdf-to-jpg/",
  "/convert/pdf-to-word/",
  "/convert/video-to-gif/",
  "/guides/how-to-compress-pdf/",
  "/guides/how-to-reduce-pdf-size-for-email/",
  "/guides/organize-pdf-before-sending-contract/",
  "/privacy/",
  "/terms/",
  "/tools/bulk-qr-code-generator/",
  "/tools/compress-pdf/",
  "/tools/crop-pdf/",
  "/tools/csv-merge/",
  "/tools/csv-remove-duplicates/",
  "/tools/csv-viewer/",
  "/tools/edit-pdf/",
  "/tools/favicon-generator/",
  "/tools/image-compress/",
  "/tools/image-crop/",
  "/tools/image-resize/",
  "/tools/image-rotate/",
  "/tools/image-watermark/",
  "/tools/instagram-grid/",
  "/tools/json-diff/",
  "/tools/json-formatter-validator/",
  "/tools/jwt-decoder/",
  "/tools/merge-pdf/",
  "/tools/ocr-pdf/",
  "/tools/organize-pdf/",
  "/tools/page-numbers/",
  "/tools/qr-code-with-logo/",
  "/tools/regex-tester/",
  "/tools/remove-exif/",
  "/tools/rotate-pdf/",
  "/tools/screenshot-beautify/",
  "/tools/sign-pdf/",
  "/tools/split-pdf/",
  "/tools/sql-formatter/",
  "/tools/svg-editor/",
  "/tools/unlock-pdf/",
  "/tools/watermark-pdf/",
  "/tools/wifi-qr-code-generator/",
] as const;

const WHITELIST_SET = new Set<string>(KEEP_WHITELIST_50);

// 统一为尾斜杠形式，避免 /tools/x 与 /tools/x/ 两种写法造成误判。
export function normalizeSitePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function isWhitelistedPath(pathname: string): boolean {
  return WHITELIST_SET.has(normalizeSitePath(pathname));
}

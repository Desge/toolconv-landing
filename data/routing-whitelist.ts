// 排毒恢复期主域白名单：
// - KEEP_WHITELIST_50 与 toolconv-cf-recovery-kit/data/routing-policy.json 的 keep_whitelist_50 逐条一致（Phase 1 / T1.3）。
// - PHASE2_GUIDE_ROUTES 对应 T2.3 解锁的 13 条指南路由（/guides/ 聚合页 + 12 篇新指南）。
// - PHASE2_UNIT_BATCH1_ROUTES 对应首批解锁的 5 个高频单位换算类别聚合页（仅英文无前缀路径）。
// 仓库内构建、sitemap、llms 与内链校验统一动态读取 WHITELIST；生产 Cloudflare Worker 白名单由协调者同步发布。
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

// 与 routing-policy.json#phase2_guide_routes_to_unlock 保持一致。
export const PHASE2_GUIDE_ROUTES = [
  "/guides/",
  "/guides/why-pdf-to-word-breaks-formatting/",
  "/guides/scanned-pdf-vs-searchable-pdf-ocr/",
  "/guides/browser-pdf-tools-vs-cloud-upload-privacy/",
  "/guides/how-to-remove-pdf-restrictions-safely/",
  "/guides/heic-vs-jpg-vs-webp-complete-guide/",
  "/guides/what-exif-data-reveals-before-sharing-photos/",
  "/guides/favicon-sizes-and-manifest-checklist-2026/",
  "/guides/optimize-images-for-core-web-vitals/",
  "/guides/video-to-gif-fps-and-file-size-tradeoff/",
  "/guides/fix-common-json-syntax-errors/",
  "/guides/clean-and-merge-large-csv-without-excel-crash/",
  "/guides/jwt-structure-and-debugging-checklist/",
] as const;

// 首批解锁的 5 个高频单位换算器类别聚合页（63 -> 68，不含 /zh/ 与旧 unit 子域换算对矩阵）。
export const PHASE2_UNIT_BATCH1_ROUTES = [
  "/tools/length-converter/",
  "/tools/weight-converter/",
  "/tools/temperature-converter/",
  "/tools/volume-converter/",
  "/tools/data-storage-converter/",
] as const;

// 当前站点严格放行的全部白名单路径（50 原有 + 13 指南 + 5 高频单位换算器 = 68）。
export const WHITELIST = [
  ...KEEP_WHITELIST_50,
  ...PHASE2_GUIDE_ROUTES,
  ...PHASE2_UNIT_BATCH1_ROUTES,
] as const;

const WHITELIST_SET = new Set<string>(WHITELIST);

// 统一为尾斜杠形式，避免 /tools/x 与 /tools/x/ 两种写法造成误判。
export function normalizeSitePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const withLeadingSlash = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return withLeadingSlash.endsWith("/") ? withLeadingSlash : `${withLeadingSlash}/`;
}

export function isWhitelistedPath(pathname: string): boolean {
  return WHITELIST_SET.has(normalizeSitePath(pathname));
}

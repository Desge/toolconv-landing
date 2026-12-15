// 供 Cloudflare 与 Vercel 边缘缓存复用的静态资产与 SEO 文件响应头。
// 注意：仅针对 public/ 下的明确静态资源设置缓存头，不覆盖 HTML 页面、/api/*、308 跳转或 404 响应。
export const SEO_STATIC_CACHE_CONTROL = "public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400";
export const ASSET_STATIC_CACHE_CONTROL = "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400";

const SEO_STATIC_SOURCES = [
  "/robots.txt",
  "/ads.txt",
  "/llms.txt",
  "/llms-full.txt",
  "/sitemap.xml",
  "/:file(sitemap-[a-z0-9-]+\\.xml)",
  "/messages/:path*",
];

const ASSET_STATIC_SOURCES = [
  "/og-image.png",
  "/og-image.svg",
  "/pdf.worker.min.mjs",
  "/media-ffmpeg-worker.js",
  "/ffmpeg/:path*",
];

export function staticAssetHeaders() {
  return [
    ...SEO_STATIC_SOURCES.map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: SEO_STATIC_CACHE_CONTROL }],
    })),
    ...ASSET_STATIC_SOURCES.map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: ASSET_STATIC_CACHE_CONTROL }],
    })),
  ];
}

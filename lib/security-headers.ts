// 全站基础安全响应头。不引入严格 CSP，避免阻断 Next.js 运行时内联脚本与样式。
// 这些头只关注浏览器侧防护，不涉及缓存策略；静态资产 Cache-Control 仍由 staticAssetHeaders() 单独声明。
export const SITE_SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

export function securityHeaders() {
  return [
    {
      source: "/:path*",
      headers: SITE_SECURITY_HEADERS,
    },
  ];
}

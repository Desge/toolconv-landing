import path from "node:path";
import type { NextConfig } from "next";
import { rootRedirects } from "./lib/root-redirects";
import { staticAssetHeaders } from "./lib/static-headers";
import { securityHeaders } from "./lib/security-headers";

const projectRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  // 显式固定工作区根目录，避免主目录锁文件导致 Next.js 推断错误与无关目录扫描。
  turbopack: {
    root: projectRoot,
  },
  outputFileTracingRoot: projectRoot,
  // 关闭 Next.js 默认的 X-Powered-By 响应头，减少技术栈暴露。
  poweredByHeader: false,
  // Web 远程检查工具需要服务端 API，不能使用纯静态导出模式。
  trailingSlash: true,
  // 已知页面在进入路由前一次收敛，未知地址直接交给 404。
  skipTrailingSlashRedirect: true,
  experimental: {
    caseSensitiveRoutes: true,
    // 多根布局下未匹配任何路由时，内置 404 不带 lang；启用后可自带 html/body 声明语言。
    globalNotFound: true,
  },
  async redirects() {
    return rootRedirects();
  },
  async headers() {
    return [...staticAssetHeaders(), ...securityHeaders()];
  },
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;

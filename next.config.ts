import type { NextConfig } from "next";
import { rootRedirects } from "./lib/root-redirects";
import { staticAssetHeaders } from "./lib/static-headers";

const nextConfig: NextConfig = {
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
    return staticAssetHeaders();
  },
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Web 远程检查工具需要服务端 API，不能使用纯静态导出模式。
  trailingSlash: true,
  async redirects() {
    return [
      {
        source: "/en",
        destination: "/",
        permanent: true,
      },
      {
        source: "/en/:path*",
        destination: "/:path*",
        permanent: true,
      },
    ];
  },
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default nextConfig;

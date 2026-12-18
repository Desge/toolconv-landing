import type { Metadata } from "next";

// 站点图标资产与根文档 head 声明共用，英语和中文根布局必须输出同一组图标链接。
export const SITE_ICONS = {
  icon: [
    { url: "/favicon.ico", type: "image/x-icon", sizes: "16x16 32x32 48x48" },
    { url: "/icon.svg", type: "image/svg+xml" },
  ],
} satisfies Metadata["icons"];

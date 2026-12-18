import { NotFoundContent } from "@/components/layout/NotFoundContent";
import "./globals.css";

// 全局 404：多根布局下未匹配任何路由时使用，需自带 html/body 声明语言与站点图标。
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <head>
        <title>404 - toolconv</title>
        <link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="16x16 32x32 48x48" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <NotFoundContent />
      </body>
    </html>
  );
}

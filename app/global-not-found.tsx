import { headers } from "next/headers";
import { NotFoundContent } from "@/components/layout/NotFoundContent";
import SiteFrame from "@/components/layout/SiteFrame";
import type { Locale } from "@/lib/locale";
import "./globals.css";

// 全局 404：多根布局下未匹配任何路由时使用，需自带 html/body 声明语言与站点图标。
// 代理层为 /zh/ 请求注入 x-site-locale 请求头，使中文路径在服务端直接输出中文文档与完整站点外壳。
export default async function GlobalNotFound() {
  const requestHeaders = await headers();
  const locale: Locale = requestHeaders.get("x-site-locale") === "zh" ? "zh" : "en";

  return (
    <html lang={locale}>
      <head>
        <title>404 - toolconv</title>
        <link rel="icon" href="/favicon.ico" type="image/x-icon" sizes="16x16 32x32 48x48" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <SiteFrame locale={locale}>
          <NotFoundContent locale={locale} />
        </SiteFrame>
      </body>
    </html>
  );
}

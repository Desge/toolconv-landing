import { NotFoundContent } from "@/components/layout/NotFoundContent";
import "./globals.css";

// 全局 404：多根布局下未匹配任何路由时使用，需自带 html/body 声明语言。
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <title>404 - toolconv</title>
        <NotFoundContent />
      </body>
    </html>
  );
}

import type { Locale } from "@/lib/locale";
import ClientTelemetry from "@/components/monitoring/ClientTelemetry";

// 各语言根布局共用同一文档外壳，lang 由所在路由组决定，保证服务端 HTML 声明正确语言。
export default function RootDocument({ lang, children }: { lang: Locale; children: React.ReactNode }) {
  return (
    <html lang={lang}>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <ClientTelemetry />
        {children}
      </body>
    </html>
  );
}

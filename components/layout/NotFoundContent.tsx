import Link from "@/components/common/AppLink";
import ToolSearch from "@/components/tools/ToolSearch";
import { DEFAULT_LOCALE, localizedPath, type Locale } from "@/lib/locale";
import { getToolSearchItems } from "@/lib/tool-search-index";

/**
 * 404 页面内容（服务端渲染）。
 * locale 由所在路由组或全局 404 的请求语言决定，保证服务端 HTML 直接输出对应语言文案与站内搜索入口。
 */
export function NotFoundContent({ locale = DEFAULT_LOCALE }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const searchItems = getToolSearchItems(locale);
  const copy = isZh
    ? {
        h1: "页面未找到",
        p: "您访问的页面不存在或可能已被移动。",
        home: "返回首页",
        tools: "浏览全部工具",
        search: "搜索站内工具",
      }
    : {
        h1: "Page Not Found",
        p: "The page you are looking for does not exist or may have been moved.",
        home: "Go Home",
        tools: "Browse all tools",
        search: "Search for a tool",
      };

  return (
    <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
      <p className="mb-4 text-sm font-black uppercase tracking-wide text-teal-700">404</p>
      <h1 className="mb-2 text-2xl font-black text-slate-950">{copy.h1}</h1>
      <p className="mb-6 text-slate-600">{copy.p}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link
          href={localizedPath(locale)}
          className="rounded bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
        >
          {copy.home}
        </Link>
        <Link
          href={localizedPath(locale, "/tools/")}
          className="rounded border border-slate-300 bg-white px-5 py-2.5 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
        >
          {copy.tools}
        </Link>
      </div>
      <div className="mt-8 w-full max-w-md text-left">
        <p className="mb-2 text-sm font-semibold text-slate-700">{copy.search}</p>
        <ToolSearch tools={searchItems} locale={locale} />
      </div>
    </div>
  );
}

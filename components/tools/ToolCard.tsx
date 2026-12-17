import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import { toolRoutePath } from "@/lib/tool-routes";

// 卡片只需当前语言的短字段；服务端页面与客户端目录共用同一结构。
export interface ToolCardItem {
  slug: string;
  category: string;
  title: string;
  description: string;
}

export default function ToolCard({ tool, locale }: { tool: ToolCardItem; locale: Locale }) {
  return (
    <Link
      href={localizedPath(locale, toolRoutePath(tool.slug))}
      className="group block rounded border border-slate-200 bg-white p-4 transition hover:border-teal-300 hover:bg-teal-50/50"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-11 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-black uppercase text-slate-600 group-hover:bg-white group-hover:text-teal-700">
          {tool.category.slice(0, 2)}
        </span>
        <div className="min-w-0">
          <h3 className="truncate text-sm font-bold text-slate-950 group-hover:text-teal-700">
            {tool.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
            {tool.description}
          </p>
        </div>
      </div>
    </Link>
  );
}

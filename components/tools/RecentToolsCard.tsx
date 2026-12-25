"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import { getHandoffDisplayName } from "@/lib/tool-handoff";
import { getRecentTools, recordRecentTool } from "@/lib/tool-preferences";
import { toolRoutePath } from "@/lib/tool-route";

// 轻量侧栏「最近使用」卡片：仅记录与展示白名单工具 slug，无记录时不渲染避免布局偏移。
export default function RecentToolsCard({
  currentSlug,
  locale,
}: {
  currentSlug: string;
  locale: Locale;
}) {
  const [recentSlugs, setRecentSlugs] = useState<string[]>([]);
  const isZh = locale === "zh";

  useEffect(() => {
    const updated = recordRecentTool(currentSlug);
    const others = updated.filter((slug) => slug !== currentSlug);
    setRecentSlugs(others.length ? others : getRecentTools(currentSlug));
  }, [currentSlug]);

  if (recentSlugs.length === 0) return null;

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <h3 className="font-black text-slate-950">{isZh ? "最近使用" : "Recent tools"}</h3>
      <div className="mt-3 flex flex-wrap gap-2">
        {recentSlugs.map((slug) => (
          <Link
            key={slug}
            prefetch={false}
            href={toolRoutePath(slug)}
            className="rounded border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {getHandoffDisplayName(slug, locale)}
          </Link>
        ))}
      </div>
    </div>
  );
}

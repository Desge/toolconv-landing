"use client";

import { useRouter } from "next/navigation";
import { useMemo } from "react";
import type { Locale } from "@/lib/locale";
import { getHandoffSuggestions, setHandoff } from "@/lib/tool-handoff";

// 跨工具「继续处理」白名单按钮组：写入纯内存交接槽位并由 Next 路由跳转目标工具页。
export function HandoffButtons({
  locale,
  sourceSlug,
  getPayload,
}: {
  locale: Locale;
  sourceSlug?: string;
  getPayload: () => { blob: Blob; filename: string; mimeType?: string } | null;
}) {
  const router = useRouter();
  const suggestions = useMemo(() => getHandoffSuggestions(sourceSlug), [sourceSlug]);

  if (!sourceSlug || suggestions.length === 0) return null;

  const isZh = locale === "zh";

  const handleContinue = (targetSlug: string, href: string) => {
    const payload = getPayload();
    if (!payload) return;
    const stored = setHandoff({
      blob: payload.blob,
      filename: payload.filename,
      mimeType: payload.mimeType,
      sourceSlug,
      targetSlug,
    });
    if (stored) {
      router.push(href);
    }
  };

  return (
    <div className="mt-4 border-t border-slate-200/80 pt-3">
      <p className="mb-2 text-xs font-black text-slate-700">
        {isZh ? "继续处理" : "Continue with"}
      </p>
      <div className="flex flex-wrap gap-2">
        {suggestions.map((item) => (
          <button
            key={item.slug}
            type="button"
            onClick={() => handleContinue(item.slug, item.href)}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:border-teal-400 hover:text-teal-800"
          >
            {isZh ? item.labelZh : item.labelEn} →
          </button>
        ))}
      </div>
    </div>
  );
}

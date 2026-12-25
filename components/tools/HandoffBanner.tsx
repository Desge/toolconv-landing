"use client";

import type { Locale } from "@/lib/locale";
import { getHandoffDisplayName } from "@/lib/tool-handoff";

export function HandoffBanner({
  locale,
  sourceSlug,
  filename,
  onDismiss,
}: {
  locale: Locale;
  sourceSlug: string;
  filename?: string;
  onDismiss: () => void;
}) {
  const isZh = locale === "zh";
  const sourceName = getHandoffDisplayName(sourceSlug, locale);

  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-between gap-2 rounded border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900"
    >
      <span className="min-w-0 break-words">
        {isZh
          ? `已从「${sourceName}」自动载入${filename ? ` ${filename}` : "文件"}（仅内存交接，刷新即清空）`
          : `Loaded ${filename ? `"${filename}" ` : "file "}from ${sourceName} (in-memory only, cleared on refresh)`}
      </span>
      <button
        type="button"
        onClick={onDismiss}
        aria-label={isZh ? "关闭提示" : "Dismiss notice"}
        className="shrink-0 rounded border border-teal-300 bg-white px-2 py-0.5 text-xs font-bold text-teal-800 hover:bg-teal-100"
      >
        {isZh ? "关闭" : "Dismiss"}
      </button>
    </div>
  );
}

"use client";

import { useId, useMemo, useState } from "react";
import Link from "@/components/common/AppLink";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { toolRoutePath } from "@/data/tools-registry";

export default function ToolSearch({ tools, locale }: { tools: ToolIndexMeta[]; locale: Locale }) {
  const router = useRouter();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);

  const filtered = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return tools.filter(
      (t) =>
        t.title[locale].toLowerCase().includes(q) ||
        t.description[locale].toLowerCase().includes(q) ||
        t.slug.includes(q) ||
        t.keywords[locale].some((k) => k.toLowerCase().includes(q))
    ).slice(0, 12);
  }, [query, tools, locale]);
  const hasQuery = query.trim().length > 0;
  const hasResults = filtered.length > 0;
  const activeTool = filtered[activeIndex];

  function updateQuery(value: string) {
    setQuery(value);
    setActiveIndex(0);
  }

  function openActiveTool() {
    if (!activeTool) return;
    setQuery("");
    router.push(localizedPath(locale, toolRoutePath(activeTool.slug)));
  }

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => updateQuery(e.target.value)}
        onKeyDown={(event) => {
          if (!hasResults) return;
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setActiveIndex((index) => (index + 1) % filtered.length);
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setActiveIndex((index) => (index - 1 + filtered.length) % filtered.length);
          }
          if (event.key === "Enter") {
            event.preventDefault();
            openActiveTool();
          }
          if (event.key === "Escape") {
            setQuery("");
          }
        }}
        placeholder={locale === "zh" ? "搜索工具...（如：压缩、PDF、计算器）" : "Search tools... (e.g., compress, PDF, calculator)"}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={hasQuery}
        aria-controls={hasQuery ? listId : undefined}
        aria-activedescendant={activeTool ? `${listId}-${activeTool.slug}` : undefined}
        aria-label={locale === "zh" ? "搜索 ToolConv 工具" : "Search ToolConv tools"}
        className="w-full rounded border border-slate-300 bg-white px-4 py-3 text-slate-950 placeholder-slate-400 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
      />
      {hasQuery && (
        <div
          id={listId}
          role="listbox"
          aria-label={locale === "zh" ? "搜索建议" : "Search suggestions"}
          className="absolute top-full z-50 mt-2 w-full rounded border border-slate-200 bg-white p-2 shadow-xl"
        >
          {hasResults ? filtered.map((tool, index) => (
            <Link
              key={tool.slug}
              id={`${listId}-${tool.slug}`}
              role="option"
              aria-selected={index === activeIndex}
              href={localizedPath(locale, toolRoutePath(tool.slug))}
              onClick={() => setQuery("")}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex items-center gap-3 rounded px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 ${index === activeIndex ? "bg-teal-50" : ""}`}
            >
              <span className="flex h-8 w-10 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-black uppercase text-slate-600">
                {tool.category.slice(0, 2)}
              </span>
              <div>
                <p className="font-semibold text-slate-950">{tool.title[locale]}</p>
                <p className="text-xs text-slate-500">{tool.description[locale]}</p>
              </div>
            </Link>
          )) : (
            <div className="rounded bg-slate-50 px-3 py-3 text-sm text-slate-600" role="status">
              <p className="font-semibold text-slate-900">
                {locale === "zh" ? "没有找到匹配工具" : "No matching tools found"}
              </p>
              <p className="mt-1 text-xs leading-5">
                {locale === "zh"
                  ? "试试 PDF、image、QR、calculator、compress 或 converter 等关键词。"
                  : "Try keywords like PDF, image, QR, calculator, compress, or converter."}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

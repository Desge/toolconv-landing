"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";
import ToolCard from "./ToolCard";

export default function ToolSearch({ tools, locale }: { tools: ToolIndexMeta[]; locale: Locale }) {
  const [query, setQuery] = useState("");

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

  return (
    <div className="relative">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={locale === "zh" ? "搜索工具...（如：压缩、PDF、计算器）" : "Search tools... (e.g., compress, PDF, calculator)"}
        className="w-full rounded-lg border border-gray-700 bg-gray-800 px-4 py-3 text-gray-100 placeholder-gray-500 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
      />
      {filtered.length > 0 && (
        <div className="absolute top-full z-50 mt-2 w-full rounded-lg border border-gray-700 bg-gray-900 p-2 shadow-xl">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/${locale}/tools/${tool.slug}/`}
              onClick={() => setQuery("")}
              className="flex items-center gap-3 rounded-md px-3 py-2 text-sm text-gray-300 hover:bg-gray-800"
            >
              <span className="text-lg">{tool.icon}</span>
              <div>
                <p className="font-medium text-gray-100">{tool.title[locale]}</p>
                <p className="text-xs text-gray-500">{tool.description[locale]}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

import Link from "next/link";
import type { Locale } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { getToolUrl } from "@/data/tools-registry";

export default function ToolCard({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const href = getToolUrl(tool, locale);
  return (
    <div className="group rounded-lg border border-gray-800 bg-gray-900 p-4 transition-all hover:border-teal-500/50 hover:shadow-lg hover:shadow-teal-500/5">
      <div className="mb-2 text-2xl">{tool.icon}</div>
      <h3 className="mb-1 text-sm font-semibold text-gray-100 group-hover:text-teal-400">
        {tool.title[locale]}
      </h3>
      <p className="mb-3 line-clamp-2 text-xs text-gray-400">
        {tool.description[locale]}
      </p>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-md bg-teal-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-teal-500"
      >
        {locale === "zh" ? "使用工具" : "Use Tool"} →
      </a>
    </div>
  );
}

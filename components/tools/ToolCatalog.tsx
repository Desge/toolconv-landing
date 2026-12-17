"use client";

import type { Locale } from "@/lib/locale";
import type { ToolSearchItem } from "@/lib/tool-search-index";
import ToolCard from "./ToolCard";

// 客户端目录复用服务端传入的精简条目，避免 148 张卡片树在 RSC 载荷中重复序列化。
export default function ToolCatalog({
  tools,
  category,
  locale,
}: {
  tools: ToolSearchItem[];
  category: string;
  locale: Locale;
}) {
  return (
    <>
      {tools
        .filter((tool) => tool.category === category)
        .map((tool) => (
          <ToolCard key={tool.slug} tool={tool} locale={locale} />
        ))}
    </>
  );
}

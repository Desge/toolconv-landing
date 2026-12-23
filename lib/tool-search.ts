import type { Locale } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";

// 搜索只需要精简后的索引字段；服务端负责裁剪后再传给客户端，避免完整工具注册表进入 RSC payload。
export interface SearchTool {
  slug: string;
  category: string;
  title: string;
  description: string;
  keywords: string[];
}

export function toSearchTools(tools: ToolIndexMeta[], locale: Locale): SearchTool[] {
  return tools.map((tool) => ({
    slug: tool.slug,
    category: tool.category,
    title: tool.title[locale],
    description: tool.description[locale],
    keywords: tool.keywords[locale],
  }));
}

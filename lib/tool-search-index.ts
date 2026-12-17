import type { Locale } from "./locale";
import { ALL_TOOLS } from "../data/tools-registry";

// 客户端搜索与目录卡片只需要当前语言的短字段，避免把 FAQ、正文等长文本序列化进页面载荷。
export interface ToolSearchItem {
  slug: string;
  category: string;
  title: string;
  description: string;
  keywords: string[];
}

export function getToolSearchItems(locale: Locale): ToolSearchItem[] {
  return ALL_TOOLS.map((tool) => ({
    slug: tool.slug,
    category: tool.category,
    title: tool.title[locale],
    description: tool.description[locale],
    keywords: tool.keywords[locale],
  }));
}

import { ALL_TOOLS, getRelatedTools, toolRoutePath, type ToolIndexMeta } from "./tools-registry";
import { isWhitelistedPath, normalizeSitePath } from "./routing-whitelist";

// 白名单内的工具集合：首页、导航、related tools 与搜索都只展示这些工具，避免指向 410 页面。
export const WHITELISTED_TOOLS: ToolIndexMeta[] = ALL_TOOLS.filter((tool) =>
  isWhitelistedPath(toolRoutePath(tool.slug)),
);

export function isWhitelistedTool(tool: ToolIndexMeta): boolean {
  return isWhitelistedPath(toolRoutePath(tool.slug));
}

export function getWhitelistedToolByPath(pathname: string): ToolIndexMeta | undefined {
  const target = normalizeSitePath(pathname);
  return WHITELISTED_TOOLS.find((tool) => toolRoutePath(tool.slug) === target);
}

export function getWhitelistedToolsByCategory(category: string): ToolIndexMeta[] {
  return WHITELISTED_TOOLS.filter((tool) => tool.category === category);
}

export function getWhitelistedRelatedTools(tool: ToolIndexMeta, limit = 8): ToolIndexMeta[] {
  // 先取足够多的候选，再按白名单过滤，避免过滤后数量不足。
  return getRelatedTools(tool, ALL_TOOLS.length)
    .filter(isWhitelistedTool)
    .slice(0, limit);
}

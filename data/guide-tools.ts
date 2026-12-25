import type { ToolIndexMeta } from "./tools-registry";
import { GUIDES, type Guide } from "./guides";
import { getWhitelistedToolByPath } from "./whitelist-tools";
import { normalizeSitePath } from "./routing-whitelist";

// 指南底部仅展示该篇 target_tools 对应的白名单工具卡片。
export function getGuideTargetTools(guide: Guide): ToolIndexMeta[] {
  return guide.targetTools
    .map((pathname) => getWhitelistedToolByPath(pathname))
    .filter((tool): tool is ToolIndexMeta => Boolean(tool));
}

// 工具页/对比页底部的反向指南入口：按 targetTools 自动生成，保证 Hub-and-Spoke 双向可达。
export function getGuidesForPath(pathname: string): Guide[] {
  const target = normalizeSitePath(pathname);
  return GUIDES.filter((guide) => guide.targetTools.some((toolPath) => normalizeSitePath(toolPath) === target));
}

import type { ToolIndexMeta } from "./tools-registry";
import type { Guide } from "./guides";
import { getWhitelistedToolByPath } from "./whitelist-tools";

// 指南底部仅展示该篇 target_tools 对应的白名单工具卡片。
export function getGuideTargetTools(guide: Guide): ToolIndexMeta[] {
  return guide.targetTools
    .map((pathname) => getWhitelistedToolByPath(pathname))
    .filter((tool): tool is ToolIndexMeta => Boolean(tool));
}

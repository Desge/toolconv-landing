// ═══════════════════════════════════════════════════════════
// ToolConv \u5de5\u5177\u6ce8\u518c\u8868 — \u4ece 9 \u4e2a\u5b50\u7ad9\u63d0\u53d6\u7684\u5b8c\u6574\u5de5\u5177\u5143\u6570\u636e
// \u751f\u6210\u65f6\u95f4: auto-generated
// \u7ef4\u62a4: \u624b\u52a8\u66f4\u65b0\u6216\u901a\u8fc7 scripts/extract-tools.ts \u91cd\u65b0\u63d0\u53d6
// ═══════════════════════════════════════════════════════════

import { localizedPath, type Locale } from "../lib/locale";
import { isConvertSlug, toolRoutePath } from "../lib/tool-routes";
import { TOOL_CONTENT } from "./tool-content";
import type { ToolIndexMeta } from "./tools-registry.types";
import { AUDIO_TOOLS } from "./tools-registry.audio";
import { CALC_TOOLS } from "./tools-registry.calc";
import { DATA_TOOLS } from "./tools-registry.data";
import { IMAGE_TOOLS } from "./tools-registry.image";
import { PDF_TOOLS } from "./tools-registry.pdf";
import { QR_TOOLS } from "./tools-registry.qr";
import { UNIT_TOOLS } from "./tools-registry.unit";
import { VIDEO_TOOLS } from "./tools-registry.video";
import { WEB_TOOLS } from "./tools-registry.web";

export type { ToolIndexMeta } from "./tools-registry.types";

// 按分类条目文件合并为完整注册表（顺序与拆分前保持一致，影响分类环内链与目录展示顺序）。
export const ALL_TOOLS: ToolIndexMeta[] = [
  ...IMAGE_TOOLS,
  ...PDF_TOOLS,
  ...CALC_TOOLS,
  ...AUDIO_TOOLS,
  ...DATA_TOOLS,
  ...QR_TOOLS,
  ...VIDEO_TOOLS,
  ...WEB_TOOLS,
  ...UNIT_TOOLS,
];

// \u5c06 tool-content.ts \u4e2d\u6279\u91cf\u9884\u751f\u6210\u7684\u5dee\u5f02\u5316\u5185\u5bb9\uff08intro/howToSteps/useCases/faq
// /features + \u5185\u94fe/\u9690\u79c1/\u683c\u5f0f\u5b57\u6bb5\uff09\u5408\u5e76\u8fdb ALL_TOOLS\u3002
// \u5206\u79bb\u5b58\u50a8\u4fbf\u4e8e\u300c\u6279\u91cf\u9884\u751f\u6210 + \u4eba\u5de5\u62bd\u68c0\u300d\uff0c\u4e14\u4fdd\u8bc1 relatedSlugs \u80fd\u5582\u7ed9\u4e0b\u65b9\u53cd\u5411\u7d22\u5f15\u3002
for (const tool of ALL_TOOLS) {
  const content = TOOL_CONTENT[tool.slug];
  if (content) Object.assign(tool, content);
}

export function getToolBySlug(slug: string): ToolIndexMeta | undefined {
  return ALL_TOOLS.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: string): ToolIndexMeta[] {
  return ALL_TOOLS.filter((t) => t.category === category);
}

// 转换类工具判定与路由路径实现位于 lib/tool-routes.ts，此处重新导出以保持既有引用。
export { isConvertSlug, toolRoutePath };

export function getToolUrl(tool: ToolIndexMeta, locale: Locale): string {
  return localizedPath(locale, toolRoutePath(tool.slug));
}

export function getLegacyToolUrl(tool: ToolIndexMeta, locale: Locale): string {
  return `https://${tool.subdomain}.toolconv.com${locale === "zh" ? "/zh/" : "/"}${tool.subdomainSlug}/`;
}

// \u6784\u5efa\u5168\u7ad9\u53cd\u5411\u94fe\u63a5\u7d22\u5f15\uff1a\u8bb0\u5f55\u6bcf\u4e2a\u5de5\u5177\u88ab\u54ea\u4e9b\u5de5\u5177\u7684 relatedSlugs \u6307\u5411
// \u7528\u4e8e\u4fdd\u8bc1\u5185\u94fe\u53cc\u5411\u6027\u3001\u6d88\u9664\u5b64\u513f\u9875\uff08\u6bcf\u9875\u81f3\u5c11\u80fd\u62ff\u5230\u5165\u94fe\uff09
const reverseRelatedIndex: Map<string, Set<string>> = (() => {
  const index = new Map<string, Set<string>>();
  for (const tool of ALL_TOOLS) {
    for (const target of tool.relatedSlugs || []) {
      if (!index.has(target)) index.set(target, new Set());
      index.get(target)!.add(tool.slug);
    }
  }
  return index;
})();

// \u5206\u7c7b\u73af\u7d22\u5f15\uff1a\u6bcf\u4e2a\u5206\u7c7b\u5185\u7684\u5de5\u5177\u6309\u6ce8\u518c\u987a\u5e8f\u6392\u6210\u73af\u3002
// \u5de5\u5177 i \u5f3a\u5236\u94fe\u63a5\u73af\u4e0a\u7684 {i-1, i+1, i+2}\uff0c\u4ece\u56fe\u8bba\u4e0a\u4fdd\u8bc1\uff1a
//   \u5f53\u5206\u7c7b\u5185\u5de5\u5177\u6570 ≥4 \u65f6\uff0c\u6bcf\u4e2a\u5de5\u5177\u5728\u540c\u7c7b\u5185\u5165\u94fe\u6070\u4e3a 3\u3001\u65e0\u5b64\u513f\u9875\u3002
// \u8fd9\u662f\u6d88\u9664\u5b64\u513f\u9875\u7684\u786e\u5b9a\u6027\u4fdd\u8bc1\uff0c\u66ff\u4ee3\u539f\u5148"\u53d6\u524d N \u4e2a"\u6216"\u6309\u5206\u6570\u96c6\u4e2d"\u5bfc\u81f4\u7684\u6743\u91cd\u4e0d\u5747\u3002
const categoryRingNeighbors: Map<string, string[]> = (() => {
  const map = new Map<string, string[]>();
  const byCategory = new Map<string, ToolIndexMeta[]>();
  for (const tool of ALL_TOOLS) {
    if (!byCategory.has(tool.category)) byCategory.set(tool.category, []);
    byCategory.get(tool.category)!.push(tool);
  }
  for (const tools of byCategory.values()) {
    const n = tools.length;
    for (let i = 0; i < n; i++) {
      const neighbors = new Set<string>();
      // \u524d 1 + \u540e 2\uff0c\u73af\u5f62\u53d6\u6a21\uff1b\u53bb\u6389\u81ea\u8eab\u4e0e\u91cd\u590d\uff08\u5c0f\u5206\u7c7b\u4f1a\u81ea\u7136\u9000\u5316\uff09
      for (const offset of [-1, 1, 2]) {
        const idx = ((i + offset) % n + n) % n;
        if (idx !== i) neighbors.add(tools[idx].slug);
      }
      map.set(tools[i].slug, [...neighbors]);
    }
  }
  return map;
})();

// \u8ba1\u7b97\u4e24\u4e2a\u5de5\u5177\u7684\u76f8\u5173\u5ea6\u5206\u6570\uff1a\u5173\u952e\u8bcd/\u6807\u9898 token \u91cd\u53e0 + \u540c\u7c7b\u52a0\u6743
// \u7528\u4e8e\u5728\u73af\u90bb\u5c45\u4e4b\u5916\uff0c\u6309\u8bed\u4e49\u76f8\u5173\u5ea6\u8865\u8db3\u5185\u94fe\uff0c\u66ff\u4ee3\u65e0\u8111 slice(0,N)
function relatednessScore(a: ToolIndexMeta, b: ToolIndexMeta): number {
  let score = 0;

  // \u540c\u5206\u7c7b\u57fa\u7840\u52a0\u6743
  if (a.category === b.category) score += 3;

  // \u5173\u952e\u8bcd\uff08en\uff09token \u91cd\u53e0\uff1a\u6bcf\u4e2a\u5171\u4eab\u8bcd +2
  const aKw = new Set(a.keywords.en.flatMap((k) => k.toLowerCase().split(/\s+/)));
  const bKw = new Set(b.keywords.en.flatMap((k) => k.toLowerCase().split(/\s+/)));
  for (const w of aKw) if (bKw.has(w) && w.length > 2) score += 2;

  // \u6807\u9898 token \u91cd\u53e0\uff1a\u6bcf\u4e2a\u5171\u4eab\u8bcd +1\uff08\u6355\u6349 image/pdf/video \u7b49\u5b9e\u4f53\u8bcd\uff09
  const aTitle = new Set(a.title.en.toLowerCase().split(/\s+/));
  const bTitle = new Set(b.title.en.toLowerCase().split(/\s+/));
  for (const w of aTitle) if (bTitle.has(w) && w.length > 2) score += 1;

  return score;
}

// \u91cd\u5199\u540e\u7684\u76f8\u5173\u5de5\u5177\uff08\u6d88\u9664\u5b64\u513f\u9875 + \u8bed\u4e49\u76f8\u5173 + \u53cc\u5411\uff09\uff1a
// ① \u624b\u5de5\u6307\u5b9a\u7684 relatedSlugs\uff08\u6700\u7cbe\u51c6\uff0c\u4f18\u5148\uff09
// ② \u5206\u7c7b\u73af\u90bb\u5c45\uff08\u4fdd\u8bc1\u6bcf\u4e2a\u5de5\u5177\u90fd\u88ab\u94fe\u63a5\uff0c\u6d88\u9664\u5b64\u513f\u9875\u7684\u6838\u5fc3\uff09
// ③ \u53cd\u5411\u94fe\u63a5\uff08\u4fdd\u8bc1\u53cc\u5411\u6027\uff09
// ④ \u76f8\u5173\u5ea6\u6253\u5206\u8865\u8db3\uff08\u542b\u8de8\u5206\u7c7b\u5173\u952e\u8bcd\u91cd\u53e0\uff09\uff0c\u66ff\u4ee3\u539f\u5148\u7684 category slice(0,N)
export function getRelatedTools(tool: ToolIndexMeta, limit = 6): ToolIndexMeta[] {
  const picked: ToolIndexMeta[] = [];
  const seen = new Set<string>([tool.slug]);

  const push = (slug: string) => {
    if (seen.has(slug) || picked.length >= limit) return;
    const t = getToolBySlug(slug);
    if (t) {
      picked.push(t);
      seen.add(slug);
    }
  };

  // ① \u624b\u5de5\u6307\u5b9a\u7684\u9ad8\u76f8\u5173\u5de5\u5177
  (tool.relatedSlugs || []).forEach(push);

  // ② \u5206\u7c7b\u73af\u90bb\u5c45\uff1a\u786e\u5b9a\u6027\u5730\u4fdd\u8bc1\u5185\u94fe\u8986\u76d6\uff0c\u65e0\u5b64\u513f\u9875
  (categoryRingNeighbors.get(tool.slug) || []).forEach(push);

  // ③ \u53cd\u5411\u94fe\u63a5\uff1a\u8c01\u628a\u5f53\u524d\u5de5\u5177\u5217\u4e3a\u76f8\u5173\uff0c\u5c31\u4e92\u76f8\u94fe\u63a5\uff08\u53cc\u5411\uff09
  const backlinks = reverseRelatedIndex.get(tool.slug);
  if (backlinks) backlinks.forEach(push);

  // ④ \u76f8\u5173\u5ea6\u6253\u5206\u8865\u8db3\uff08\u542b\u540c\u7c7b\u4f18\u5148 + \u8de8\u7c7b\u5173\u952e\u8bcd\u91cd\u53e0\uff09
  if (picked.length < limit) {
    const scored = ALL_TOOLS.filter((t) => !seen.has(t.slug))
      .map((t) => ({ t, score: relatednessScore(tool, t) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score || a.t.slug.localeCompare(b.t.slug));
    for (const { t } of scored) {
      if (picked.length >= limit) break;
      push(t.slug);
    }
  }

  return picked.slice(0, limit);
}

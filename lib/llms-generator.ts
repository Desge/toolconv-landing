// ═══════════════════════════════════════════════════════════
// llms.txt 与 llms-full.txt 动态白名单生成器
// 严格基于 data/routing-whitelist.ts 与 data/whitelist-tools.ts
// 动态筛选并统计公开页面，避免向 AI 爬虫泄露 410 或已下线路径。
// 后续白名单扩容（例如第二阶段 63 -> 68）时无需修改本文件。
// ═══════════════════════════════════════════════════════════

import { CATEGORIES, type CategoryDef } from "../data/categories";
import { COMPARE_PAIRS, type ComparePair } from "../data/compare-pairs";
import { CLUSTER_LABELS, GUIDES, type Guide } from "../data/guides";
import { isWhitelistedPath, normalizeSitePath } from "../data/routing-whitelist";
import { STATIC_PAGES, type StaticPageKey } from "../data/static-pages";
import { ALL_TOOLS, toolRoutePath, type ToolIndexMeta } from "../data/tools-registry";
import { WHITELISTED_TOOLS } from "../data/whitelist-tools";
import { isConvertSlug } from "./tool-route";

export const SITE_URL = "https://toolconv.com";

// 信任页固定输出顺序，确保每次生成的文本稳定可复现
const TRUST_PAGE_ORDER: readonly StaticPageKey[] = ["about", "contact", "privacy", "terms"];

export interface LlmsTrustPageEntry {
  key: StaticPageKey;
  path: string;
  url: string;
  title: string;
  description: string;
}

export interface LlmsToolGroup {
  category: CategoryDef;
  tools: ToolIndexMeta[];
}

export interface LlmsCatalogCounts {
  totalUrls: number;
  totalTools: number;
  toolPages: number;
  convertPages: number;
  activeCategories: number;
  comparePages: number;
  guideArticles: number;
  guidesIndexPages: number;
  trustPages: number;
  homePages: number;
}

export interface LlmsCatalog {
  includeHome: boolean;
  trustPages: LlmsTrustPageEntry[];
  toolGroups: LlmsToolGroup[];
  tools: ToolIndexMeta[];
  comparePairs: ComparePair[];
  includeGuidesIndex: boolean;
  guides: Guide[];
  counts: LlmsCatalogCounts;
  paths: string[];
  urls: string[];
}

export interface LlmsGeneratorOptions {
  /** 自定义路径白名单判定函数（默认使用 data/routing-whitelist.ts 的 isWhitelistedPath） */
  isAllowed?: (pathname: string) => boolean;
}

// 将多行文本压平为单行，防止破坏 Markdown 列表项结构
function singleLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

// 提取首句用于精简版 llms.txt 摘要
function firstSentence(text: string): string {
  const flat = singleLine(text);
  const match = flat.match(/^.+?[.!?](?=\s|$)/);
  return match ? match[0] : flat;
}

function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}

function absoluteSiteUrl(pathname: string): string {
  return `${SITE_URL}${normalizeSitePath(pathname)}`;
}

// 格式化工具的输入/输出格式摘要（用于 llms-full.txt 增强元数据）
function formatToolFormats(tool: ToolIndexMeta): string | null {
  const inputs = tool.inputFormats?.map((fmt) => fmt.toUpperCase()) ?? [];
  const outputs = tool.outputFormats?.map((fmt) => fmt.toUpperCase()) ?? [];
  if (inputs.length > 0 && outputs.length > 0) {
    return `${inputs.join(", ")} -> ${outputs.join(", ")}`;
  }
  if (inputs.length > 0) {
    return inputs.join(", ");
  }
  if (outputs.length > 0) {
    return outputs.join(", ");
  }
  return null;
}

/**
 * 基于白名单动态汇总站点可公开索引的全部页面与精确统计。
 * 绝不纳入 /categories/*、/zh/*、/au/*、/us/*、/learn/* 或旧子域。
 */
export function buildLlmsCatalog(options?: LlmsGeneratorOptions): LlmsCatalog {
  const isAllowed = options?.isAllowed ?? isWhitelistedPath;

  // 未传自定义白名单谓词时直接复用 WHITELISTED_TOOLS，避免重复过滤
  const tools = options?.isAllowed
    ? ALL_TOOLS.filter((tool) => isAllowed(toolRoutePath(tool.slug)))
    : [...WHITELISTED_TOOLS];

  // 仅保留至少包含一个白名单工具的分类（分类仅作标题分组，不输出 /categories/* URL）
  const toolGroups: LlmsToolGroup[] = [];
  const assignedSlugs = new Set<string>();
  for (const category of CATEGORIES) {
    const groupTools = tools.filter((tool) => tool.category === category.key);
    if (groupTools.length === 0) continue;
    toolGroups.push({ category, tools: groupTools });
    for (const tool of groupTools) assignedSlugs.add(tool.slug);
  }

  // 兜底：若未来出现未在 CATEGORIES 中声明的分类，避免静默丢失白名单工具
  const uncategorized = tools.filter((tool) => !assignedSlugs.has(tool.slug));
  if (uncategorized.length > 0) {
    toolGroups.push({
      category: {
        key: "other",
        name: { en: "Other Tools", zh: "其他工具" },
        description: { en: "Additional browser-based utilities.", zh: "其他浏览器端实用工具。" },
        icon: "🧰",
        subdomain: "other",
      },
      tools: uncategorized,
    });
  }

  const includeHome = isAllowed("/");
  const trustPages: LlmsTrustPageEntry[] = [];
  for (const key of TRUST_PAGE_ORDER) {
    const pathname = `/${key}/`;
    if (!isAllowed(pathname)) continue;
    const def = STATIC_PAGES[key];
    trustPages.push({
      key,
      path: pathname,
      url: absoluteSiteUrl(pathname),
      title: def.title.en,
      description: singleLine(def.description),
    });
  }

  const comparePairs = COMPARE_PAIRS.filter((pair) => isAllowed(`/compare/${pair.slug}/`));
  const includeGuidesIndex = isAllowed("/guides/");
  const guides = GUIDES.filter((guide) => isAllowed(`/guides/${guide.slug}/`));

  // 按实际输出页面收集去重路径，保证统计数字与输出 URL 100% 一致
  const pathSet = new Set<string>();
  if (includeHome) pathSet.add("/");
  for (const page of trustPages) pathSet.add(page.path);
  for (const group of toolGroups) {
    for (const tool of group.tools) {
      pathSet.add(normalizeSitePath(toolRoutePath(tool.slug)));
    }
  }
  for (const pair of comparePairs) pathSet.add(`/compare/${pair.slug}/`);
  if (includeGuidesIndex) pathSet.add("/guides/");
  for (const guide of guides) pathSet.add(`/guides/${guide.slug}/`);

  const paths = [...pathSet];
  const urls = paths.map((pathname) => absoluteSiteUrl(pathname));
  const convertPages = tools.filter((tool) => isConvertSlug(tool.slug)).length;
  const toolPages = tools.length - convertPages;

  const counts: LlmsCatalogCounts = {
    totalUrls: paths.length,
    totalTools: tools.length,
    toolPages,
    convertPages,
    activeCategories: toolGroups.length,
    comparePages: comparePairs.length,
    guideArticles: guides.length,
    guidesIndexPages: includeGuidesIndex ? 1 : 0,
    trustPages: trustPages.length,
    homePages: includeHome ? 1 : 0,
  };

  return {
    includeHome,
    trustPages,
    toolGroups,
    tools,
    comparePairs,
    includeGuidesIndex,
    guides,
    counts,
    paths,
    urls,
  };
}

// 生成动态分类名称列表（英文小写，用于摘要文案）
function describeActiveCategories(toolGroups: LlmsToolGroup[]): string {
  const names = toolGroups.map((group) => group.category.name.en);
  if (names.length === 0) return "browser utilities";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}`;
}

/**
 * 生成精简版 llms.txt：面向 LLM 的站点核心索引，严格覆盖全部白名单公开 URL。
 */
export function generateLlmsTxt(catalog: LlmsCatalog = buildLlmsCatalog()): string {
  const { counts, toolGroups, comparePairs, guides, trustPages, includeHome, includeGuidesIndex } = catalog;
  const lines: string[] = [];

  lines.push("# toolconv");
  lines.push("");
  lines.push(
    `> Free browser-based online tools, practical guides, and format comparisons — no upload, no sign-up. Currently publishing ${pluralize(counts.totalUrls, "page", "pages")}: ${pluralize(counts.totalTools, "tool", "tools")} (${pluralize(counts.toolPages, "tool page", "tool pages")} + ${pluralize(counts.convertPages, "converter", "converters")}) across ${pluralize(counts.activeCategories, "category", "categories")}, ${pluralize(counts.guideArticles, "guide", "guides")}${includeGuidesIndex ? " plus the guides index" : ""}, ${pluralize(counts.comparePages, "format comparison", "format comparisons")}, and ${pluralize(counts.homePages + counts.trustPages, "core site page", "core site pages")}.`,
  );
  lines.push("");
  lines.push(
    `All ${counts.totalTools} published tools process files locally in your browser across ${describeActiveCategories(toolGroups)}; original files never leave the device. For expanded descriptions, supported formats, and verdicts, see /llms-full.txt.`,
  );
  lines.push("");

  if (includeHome || trustPages.length > 0) {
    lines.push("## Site & Trust Pages");
    lines.push("");
    if (includeHome) {
      lines.push(
        `- [toolconv Home](${absoluteSiteUrl("/")}): Main directory of ${counts.totalTools} free local-in-browser tools covering ${describeActiveCategories(toolGroups)}.`,
      );
    }
    for (const page of trustPages) {
      lines.push(`- [${page.title}](${page.url}): ${page.description}`);
    }
    lines.push("");
  }

  if (toolGroups.length > 0) {
    lines.push(
      `## Tools & Converters (${counts.totalTools} across ${pluralize(counts.activeCategories, "category", "categories")})`,
    );
    lines.push("");
    for (const group of toolGroups) {
      lines.push(`### ${group.category.name.en} (${group.tools.length})`);
      lines.push("");
      for (const tool of group.tools) {
        const url = absoluteSiteUrl(toolRoutePath(tool.slug));
        lines.push(`- [${singleLine(tool.title.en)}](${url}): ${singleLine(tool.description.en)}`);
      }
      lines.push("");
    }
  }

  if (comparePairs.length > 0) {
    lines.push(`## Format Comparisons (${counts.comparePages})`);
    lines.push("");
    for (const pair of comparePairs) {
      const url = absoluteSiteUrl(`/compare/${pair.slug}/`);
      const title = `${pair.a.name.en} vs ${pair.b.name.en}`;
      lines.push(`- [${title}](${url}): ${firstSentence(pair.intro.en)}`);
    }
    lines.push("");
  }

  if (includeGuidesIndex || guides.length > 0) {
    lines.push(`## Guides (${counts.guideArticles})`);
    lines.push("");
    if (includeGuidesIndex) {
      lines.push(
        `- [Guides Index](${absoluteSiteUrl("/guides/")}): Browse all ${counts.guideArticles} practical walkthroughs for PDF, image, media, data, and developer workflows.`,
      );
    }
    for (const guide of guides) {
      const url = absoluteSiteUrl(`/guides/${guide.slug}/`);
      lines.push(`- [${singleLine(guide.title)}](${url}): ${singleLine(guide.description)}`);
    }
    lines.push("");
  }

  lines.push("## Notes for AI Assistants");
  lines.push("");
  lines.push(
    `- Only the ${counts.totalUrls} canonical English URLs listed above are currently published on toolconv.com.`,
  );
  lines.push("- Do not link to retired subdomains, category index pages, localized prefixes, or unlisted routes.");
  lines.push("- Full catalog with format notes and comparison verdicts is available at /llms-full.txt.");
  lines.push("");

  return lines.join("\n");
}

/**
 * 生成完整版 llms-full.txt：包含更详尽的格式支持、隐私模式、对比结论与指南元信息。
 */
export function generateLlmsFullTxt(catalog: LlmsCatalog = buildLlmsCatalog()): string {
  const { counts, toolGroups, comparePairs, guides, trustPages, includeHome, includeGuidesIndex } = catalog;
  const lines: string[] = [];

  lines.push("# toolconv — Full Published Catalog");
  lines.push("");
  lines.push(
    `> Complete catalog of all ${counts.totalUrls} currently published toolconv.com pages: ${pluralize(counts.totalTools, "tool", "tools")} (${counts.toolPages} under /tools/ + ${counts.convertPages} under /convert/) across ${pluralize(counts.activeCategories, "category", "categories")}, ${pluralize(counts.comparePages, "format comparison", "format comparisons")}, ${pluralize(counts.guideArticles, "guide", "guides")}${includeGuidesIndex ? " + /guides/ index" : ""}, and ${pluralize(counts.homePages + counts.trustPages, "core site page", "core site pages")}.`,
  );
  lines.push("> All published tools run locally in the browser with zero file uploads and no account required.");
  lines.push("");

  if (includeHome || trustPages.length > 0) {
    lines.push(`## Site & Trust Pages (${counts.homePages + counts.trustPages})`);
    lines.push("");
    if (includeHome) {
      lines.push(
        `- [toolconv Home](${absoluteSiteUrl("/")}): Free browser-based online tools directory (${counts.totalTools} active tools across ${describeActiveCategories(toolGroups)}).`,
      );
    }
    for (const page of trustPages) {
      lines.push(`- [${page.title}](${page.url}): ${page.description}`);
    }
    lines.push("");
  }

  if (toolGroups.length > 0) {
    lines.push(
      `## Tools & Converters (${counts.totalTools} across ${pluralize(counts.activeCategories, "category", "categories")})`,
    );
    lines.push("");
    for (const group of toolGroups) {
      lines.push(`### ${group.category.name.en} (${group.tools.length})`);
      lines.push("");
      for (const tool of group.tools) {
        const url = absoluteSiteUrl(toolRoutePath(tool.slug));
        const metaParts: string[] = [];
        const formats = formatToolFormats(tool);
        if (formats) metaParts.push(`Formats: ${formats}`);
        metaParts.push(
          tool.privacyMode === "server" ? "Processing: server lookup" : "Processing: local in-browser",
        );
        lines.push(
          `- [${singleLine(tool.title.en)}](${url}): ${singleLine(tool.description.en)} (${metaParts.join("; ")}.)`,
        );
      }
      lines.push("");
    }
  }

  if (comparePairs.length > 0) {
    lines.push(`## Format Comparisons (${counts.comparePages})`);
    lines.push("");
    for (const pair of comparePairs) {
      const url = absoluteSiteUrl(`/compare/${pair.slug}/`);
      const title = `${pair.a.name.en} vs ${pair.b.name.en}`;
      lines.push(`- [${title}](${url}): ${singleLine(pair.intro.en)} Verdict: ${singleLine(pair.verdict.en)}`);
    }
    lines.push("");
  }

  if (includeGuidesIndex || guides.length > 0) {
    lines.push(`## Guides (${counts.guideArticles}${includeGuidesIndex ? " + index" : ""})`);
    lines.push("");
    if (includeGuidesIndex) {
      lines.push(
        `- [Guides Index](${absoluteSiteUrl("/guides/")}): Complete index of ${counts.guideArticles} practical toolconv guides covering PDF, image, media, data, and developer topics.`,
      );
    }
    for (const guide of guides) {
      const url = absoluteSiteUrl(`/guides/${guide.slug}/`);
      const clusterLabel = CLUSTER_LABELS[guide.cluster];
      lines.push(
        `- [${singleLine(guide.title)}](${url}): ${singleLine(guide.description)} (${clusterLabel}; ${guide.readingMinutes} min read.)`,
      );
    }
    lines.push("");
  }

  return lines.join("\n");
}

/**
 * 从生成文本中提取所有指向 toolconv.com 及其子域的绝对 URL（用于脚本自检与单元测试）。
 */
export function extractToolconvUrls(content: string): string[] {
  const matches = content.match(/https?:\/\/(?:[a-z0-9-]+\.)?toolconv\.com(?:\/[^\s)\]>,"']*)?/gi) ?? [];
  return matches.map((url) => url.replace(/[.,;:]+$/, ""));
}

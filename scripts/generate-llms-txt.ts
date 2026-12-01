// ═══════════════════════════════════════════════════════════
// 生成 llms.txt 与 llms-full.txt —— GEO 动作 G2
// llms.txt 协议：https://llmstxt.org
// 供 ChatGPT/Claude/Cursor 等 LLM 工具读取的站点目录，
// 让 AI 工具能高效发现并理解 toolconv 的工具体系。
// 运行：npx tsx scripts/generate-llms-txt.ts
// 已纳入 npm run build（见 package.json build 脚本）。
// ═══════════════════════════════════════════════════════════

import { writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { ALL_TOOLS, toolRoutePath } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { localizedPath } from "../lib/locale";
import type { Locale } from "../lib/locale";

const SITE = "https://toolconv.com";

const __dirname = dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = resolve(__dirname, "..", "public");

// 分类中文名映射，用于工具描述的本地化（llms.txt 以英文为主，便于 LLM 引用）
const CATEGORY_BY_KEY = new Map(CATEGORIES.map((c) => [c.key, c]));

// 生成工具的绝对 URL（默认 en，无前缀）。转换类工具走 /convert/，其余 /tools/
function toolUrl(slug: string, locale: Locale = "en"): string {
  return `${SITE}${localizedPath(locale, toolRoutePath(slug))}`;
}

function categoryUrl(key: string, locale: Locale = "en"): string {
  return `${SITE}${localizedPath(locale, `/categories/${key}/`)}`;
}

// ── llms.txt：精简版，LLM 友好的站点目录 ──
function generateLlmsTxt(): string {
  const lines: string[] = [];

  lines.push("# toolconv");
  lines.push("");
  lines.push("> Free tools for image, PDF, data, video, audio, QR, unit conversion, web diagnostics, and calculations. No account is required.");
  lines.push("");
  lines.push("File tools process files in the browser. Remote website diagnostics send the public URL or domain entered by the user for a lookup.");
  lines.push("");
  lines.push("## Categories");
  lines.push("");
  for (const cat of CATEGORIES) {
    lines.push(`- [${cat.name.en}](${categoryUrl(cat.key)}): ${cat.description.en}`);
  }
  lines.push("");
  lines.push("## Key Tools (by category)");
  lines.push("");
  for (const cat of CATEGORIES) {
    const tools = ALL_TOOLS.filter((t) => t.category === cat.key);
    lines.push(`### ${cat.name.en}`);
    lines.push("");
    for (const t of tools) {
      // 每行：[标题](URL): 一句描述
      lines.push(`- [${t.title.en}](${toolUrl(t.slug)}): ${t.description.en}`);
    }
    lines.push("");
  }
  lines.push("## About");
  lines.push("");
  lines.push("Read [About toolconv](https://toolconv.com/about/) for processing details or browse the [full catalog](https://toolconv.com/llms-full.txt).");
  lines.push("");

  return lines.join("\n");
}

// ── llms-full.txt：完整工具目录，扁平结构，便于 LLM 全量索引 ──
function generateLlmsFullTxt(): string {
  const lines: string[] = [];

  lines.push("# toolconv — Full Tool Catalog");
  lines.push("");
  lines.push("> Complete catalog of all toolconv tools. Each entry: title, URL, one-line definition, category.");
  lines.push(`> Total: ${ALL_TOOLS.length} tools across ${CATEGORIES.length} categories.`);
  lines.push("");

  for (const cat of CATEGORIES) {
    const tools = ALL_TOOLS.filter((t) => t.category === cat.key);
    if (tools.length === 0) continue;
    lines.push(`## ${cat.name.en} (${tools.length})`);
    lines.push("");
    for (const t of tools) {
      lines.push(`- [${t.title.en}](${toolUrl(t.slug)}): ${t.description.en}`);
    }
    lines.push("");
  }

  return lines.join("\n");
}

function main() {
  const llmsTxt = generateLlmsTxt();
  const llmsFullTxt = generateLlmsFullTxt();

  writeFileSync(resolve(PUBLIC_DIR, "llms.txt"), llmsTxt, "utf-8");
  writeFileSync(resolve(PUBLIC_DIR, "llms-full.txt"), llmsFullTxt, "utf-8");

  console.log(`✓ Generated llms.txt (${llmsTxt.length} bytes)`);
  console.log(`✓ Generated llms-full.txt (${llmsFullTxt.length} bytes)`);
  console.log(`  Tools indexed: ${ALL_TOOLS.length}`);
  console.log(`  Categories: ${CATEGORIES.length}`);
}

main();

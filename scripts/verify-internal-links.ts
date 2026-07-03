// ═══════════════════════════════════════════════════════════
// 内链健康度校验：检测孤儿页、入链不足、出链不足
// 依据 SEO-PSEO-AUDIT §6：每页入链 ≥3、出链 5–10，无孤儿页
// 用法：npx tsx scripts/verify-internal-links.ts
// ═══════════════════════════════════════════════════════════

import { ALL_TOOLS, getRelatedTools } from "../data/tools-registry";

// 目标阈值（与审计报告 §6 对齐）
const MIN_INLINKS = 3;   // 每页最少入链
const MIN_OUTLINKS = 5;  // 每页最少出链
const MAX_OUTLINKS = 10; // 每页最多出链（超出说明链接过密）
const RELATED_LIMIT = 8; // 与 ToolDetailPageContent 中调用保持一致

interface LinkStats {
  slug: string;
  outlinks: string[];
  inlinks: string[];
}

// 基于实际渲染时的 getRelatedTools 结果构建有向图
function buildLinkGraph(): Map<string, LinkStats> {
  const stats = new Map<string, LinkStats>();
  for (const tool of ALL_TOOLS) {
    stats.set(tool.slug, { slug: tool.slug, outlinks: [], inlinks: [] });
  }

  for (const tool of ALL_TOOLS) {
    const related = getRelatedTools(tool, RELATED_LIMIT);
    const self = stats.get(tool.slug)!;
    for (const r of related) {
      self.outlinks.push(r.slug);
      stats.get(r.slug)!.inlinks.push(tool.slug);
    }
  }
  return stats;
}

function main() {
  const graph = buildLinkGraph();
  const orphans: string[] = [];   // 入链 = 0
  const thinInlinks: string[] = []; // 0 < 入链 < MIN
  const thinOutlinks: string[] = [];
  const denseOutlinks: string[] = [];

  for (const { slug, inlinks, outlinks } of graph.values()) {
    if (inlinks.length === 0) orphans.push(slug);
    else if (inlinks.length < MIN_INLINKS) thinInlinks.push(`${slug} (${inlinks.length})`);
    if (outlinks.length < MIN_OUTLINKS) thinOutlinks.push(`${slug} (${outlinks.length})`);
    if (outlinks.length > MAX_OUTLINKS) denseOutlinks.push(`${slug} (${outlinks.length})`);
  }

  // 汇总统计
  const inCounts = [...graph.values()].map((s) => s.inlinks.length);
  const avgIn = (inCounts.reduce((a, b) => a + b, 0) / inCounts.length).toFixed(1);
  const minIn = Math.min(...inCounts);
  const maxIn = Math.max(...inCounts);

  console.log("═══ 内链健康度报告 ═══");
  console.log(`工具总数: ${ALL_TOOLS.length}`);
  console.log(`入链: 平均 ${avgIn} / 最少 ${minIn} / 最多 ${maxIn}`);
  console.log("");

  let hasError = false;

  if (orphans.length) {
    hasError = true;
    console.error(`🔴 孤儿页（无入链，共 ${orphans.length}）:`);
    orphans.forEach((s) => console.error(`   - ${s}`));
  } else {
    console.log("✅ 无孤儿页");
  }

  if (thinInlinks.length) {
    console.warn(`🟡 入链不足 (<${MIN_INLINKS}，共 ${thinInlinks.length}): ${thinInlinks.join(", ")}`);
  } else {
    console.log(`✅ 所有页面入链 ≥${MIN_INLINKS}`);
  }

  if (thinOutlinks.length) {
    console.warn(`🟡 出链不足 (<${MIN_OUTLINKS}，共 ${thinOutlinks.length}): ${thinOutlinks.join(", ")}`);
  } else {
    console.log(`✅ 所有页面出链 ≥${MIN_OUTLINKS}`);
  }

  if (denseOutlinks.length) {
    console.warn(`🟡 出链过密 (>${MAX_OUTLINKS}，共 ${denseOutlinks.length}): ${denseOutlinks.join(", ")}`);
  }

  // 孤儿页视为硬错误（CI 应失败）；入/出链不足为警告
  if (hasError) {
    console.error("\n❌ 校验未通过：存在孤儿页");
    process.exit(1);
  }
  console.log("\n✅ 内链校验通过");
}

main();

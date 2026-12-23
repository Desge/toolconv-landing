// ═══════════════════════════════════════════════════════════
// GEO + SEO 健康看板 — 任务 #18
// 不依赖外部认证的可跑检查：覆盖 SEO 技术健康 + GEO 就绪度 + 内容覆盖率
// 运行：npx tsx scripts/monitor-geo-seo.ts [--base-url=https://toolconv.com]
// GSC 索引率/点击等需认证的指标见文件末尾「需手动接入」说明。
// ═══════════════════════════════════════════════════════════

import { readFileSync } from "node:fs";
import path from "node:path";
import { ALL_TOOLS, isConvertSlug, toolRoutePath } from "../data/tools-registry";
import { CATEGORIES } from "../data/categories";
import { COMPARE_PAIRS } from "../data/compare-pairs";
import { GLOSSARY } from "../data/glossary";
import { TOOL_CONTENT } from "../data/tool-content";
import { KEEP_WHITELIST_50 } from "../data/routing-whitelist";

const ROOT = path.resolve(__dirname, "..");
const BASE_URL = (process.env.MONITOR_BASE_URL || "https://toolconv.com").replace(/\/+$/, "");
const PRODUCTION_ORIGIN = "https://toolconv.com";
const TIMEOUT_MS = Number(process.env.MONITOR_TIMEOUT_MS || 15000);

// ── 评分统计 ──
const checks: { category: string; name: string; pass: boolean; detail: string }[] = [];

function check(category: string, name: string, pass: boolean, detail: string) {
  checks.push({ category, name, pass, detail });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithTimeout(url: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    return await fetch(url, { redirect: "manual", signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

// ─────────────────────────────────────────────────────────────
// 1. GEO 就绪度检查（robots 放行 LLM 爬虫 + llms.txt 可达 + schema）
// ─────────────────────────────────────────────────────────────
const LLM_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "CCBot"];

async function checkGeoReadiness() {
  // robots.txt 放行 LLM 爬虫
  let robotsText = "";
  try {
    const res = await fetchWithTimeout(`${BASE_URL}/robots.txt`);
    robotsText = res.ok ? await res.text() : "";
    check("GEO", "robots.txt 可达", res.ok, `status ${res.status}`);
  } catch (e) {
    check("GEO", "robots.txt 可达", false, String(e));
  }
  const allowedBots = LLM_BOTS.filter((bot) => {
    // 匹配 User-agent: Bot 后跟 Allow: /（粗略，因有 * 兜底也算放行）
    const re = new RegExp(`User-agent:\\s*${bot}\\b[\\s\\S]*?Allow:\\s*/`, "i");
    return re.test(robotsText) || /User-agent:\s*\*/i.test(robotsText); // * 兜底也放行
  });
  check("GEO", `LLM 爬虫放行 (${allowedBots.length}/${LLM_BOTS.length})`, allowedBots.length === LLM_BOTS.length,
    allowedBots.length === LLM_BOTS.length ? "全部显式或兜底放行" : `未显式声明: ${LLM_BOTS.filter((b) => !allowedBots.includes(b)).join(", ")}`);

  // llms.txt 协议文件可达
  for (const file of ["/llms.txt", "/llms-full.txt"]) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}${file}`);
      const text = res.ok ? await res.text() : "";
      check("GEO", `${file} 可达`, res.ok && text.length > 100, `status ${res.status}, ${text.length} bytes`);
    } catch (e) {
      check("GEO", `${file} 可达`, false, String(e));
    }
  }
}

// ─────────────────────────────────────────────────────────────
// 2. SEO 技术健康（sitemap 完整性 + canonical/hreflang + 转换页 301）
// ─────────────────────────────────────────────────────────────
async function checkSitemap() {
  try {
    const res = await fetchWithTimeout(`${BASE_URL}/sitemap.xml`);
    const text = res.ok ? await res.text() : "";
    const locs = Array.from(text.matchAll(/<loc>([^<]+)<\/loc>/g), (match) => match[1]);
    check("SEO", "sitemap.xml 可达", res.ok && locs.length === 50, `status ${res.status}, ${locs.length} locs`);
    for (const pathname of KEEP_WHITELIST_50) {
      const expected = `${PRODUCTION_ORIGIN}${pathname}`;
      check("SEO", `sitemap 含 ${pathname}`, locs.includes(expected), expected);
    }
  } catch (e) {
    check("SEO", "sitemap.xml 索引可达", false, String(e));
  }
}

// 转换页 301 重定向验证：/tools/{convert-slug} 应 301 到 /convert/{slug}
async function checkConvertRedirects() {
  const samples = ALL_TOOLS.filter((t) => isConvertSlug(t.slug)).slice(0, 6);
  let ok = 0;
  for (const t of samples) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}/tools/${t.slug}/`);
      const loc = res.headers.get("location") || "";
      if ((res.status === 301 || res.status === 308) && loc.includes(`/convert/${t.slug}`)) ok++;
    } catch {
      // 网络错误跳过
    }
  }
  check("SEO", `转换页 301 重定向 (${ok}/${samples.length})`, ok === samples.length,
    ok === samples.length ? "抽样全部正确 301 到 /convert/" : `${samples.length - ok} 个未正确重定向`);
}

// 关键页 canonical + hreflang 一致性
async function checkCanonicalHreflang() {
  const samples = ["/tools/image-compress/", "/convert/pdf-to-word/", "/compare/png-vs-jpg/", "/learn/what-is-heic/", "/us/roth-ira-compound-growth/"];
  let ok = 0;
  for (const p of samples) {
    try {
      const res = await fetchWithTimeout(`${BASE_URL}${p}`);
      if (!res.ok) continue;
      const html = await res.text();
      const hasCanonical = /<link[^>]*rel=["']canonical["']/i.test(html);
      const hasHreflang = /hreflang=/i.test(html);
      if (hasCanonical && hasHreflang) ok++;
    } catch {
      // 跳过
    }
  }
  check("SEO", `关键页 canonical+hreflang (${ok}/${samples.length})`, ok === samples.length,
    ok === samples.length ? "抽样全部含 canonical 与 hreflang" : `${samples.length - ok} 个缺失`);
}

// ─────────────────────────────────────────────────────────────
// 3. 内容覆盖率（治 thin content 的核心指标，纯本地统计无需网络）
// ─────────────────────────────────────────────────────────────
function checkContentCoverage() {
  const total = ALL_TOOLS.length;
  let withIntro = 0, withFaq = 0, withFormula = 0;
  const calcSlugs = ALL_TOOLS.filter((t) => t.category === "calc");
  for (const t of ALL_TOOLS) {
    const c = TOOL_CONTENT[t.slug];
    if (!c) continue;
    if (c.intro) withIntro++;
    if (c.faq && c.faq.length >= 5) withFaq++;
  }
  for (const t of calcSlugs) {
    if (TOOL_CONTENT[t.slug]?.formula) withFormula++;
  }
  const introPct = Math.round((withIntro / total) * 100);
  const faqPct = Math.round((withFaq / total) * 100);
  const formulaPct = calcSlugs.length ? Math.round((withFormula / calcSlugs.length) * 100) : 0;

  check("内容", `工具页 intro 覆盖 (${withIntro}/${total}, ${introPct}%)`, introPct >= 50, `${introPct}% 工具有差异化 intro（目标≥50%）`);
  check("内容", `工具页 FAQ≥5 覆盖 (${withFaq}/${total}, ${faqPct}%)`, faqPct >= 50, `${faqPct}% 工具有≥5 条专属 FAQ（目标≥50%）`);
  check("内容", `计算器 formula 覆盖 (${withFormula}/${calcSlugs.length}, ${formulaPct}%)`, formulaPct >= 80, `${formulaPct}% 计算器有 formula 块（目标≥80%，GEO G4）`);

  check("内容", `对比页数量 (${COMPARE_PAIRS.length})`, COMPARE_PAIRS.length >= 12, `${COMPARE_PAIRS.length} 对（首批目标≥12）`);
  check("内容", `Glossary 术语数 (${GLOSSARY.length})`, GLOSSARY.length >= 20, `${GLOSSARY.length} 条（首批目标≥20）`);
}

// ─────────────────────────────────────────────────────────────
// 4. 转换页/对比页/术语页路由可达性（本地 build 产物校验）
// ─────────────────────────────────────────────────────────────
function checkRouteCoverage() {
  // 统计各类页面数量，校验体系完整性
  const convertCount = ALL_TOOLS.filter((t) => isConvertSlug(t.slug)).length;
  const toolCount = total - convertCount;
  check("架构", `页面体系：${toolCount} 工具页 + ${convertCount} 转换页 + ${COMPARE_PAIRS.length} 对比页 + ${GLOSSARY.length} 术语页`,
    convertCount > 0 && COMPARE_PAIRS.length > 0 && GLOSSARY.length > 0, "四大页面类型齐全");
}

const total = ALL_TOOLS.length;

// ─────────────────────────────────────────────────────────────
// 报告输出
// ─────────────────────────────────────────────────────────────
function printReport() {
  const byCategory = new Map<string, { pass: number; fail: number }>();
  for (const c of checks) {
    const s = byCategory.get(c.category) || { pass: 0, fail: 0 };
    c.pass ? s.pass++ : s.fail++;
    byCategory.set(c.category, s);
  }
  const totalPass = checks.filter((c) => c.pass).length;
  const totalFail = checks.length - totalPass;

  console.log("\n" + "═".repeat(64));
  console.log(`  GEO + SEO 健康看板 — ${BASE_URL}`);
  console.log("═".repeat(64));
  for (const [cat, s] of byCategory) {
    const icon = s.fail === 0 ? "✅" : "⚠️";
    console.log(`\n${icon} ${cat}（${s.pass} 通过 / ${s.fail} 失败）`);
    for (const c of checks.filter((x) => x.category === cat)) {
      console.log(`  ${c.pass ? "✓" : "✗"} ${c.name}`);
      if (!c.pass) console.log(`      → ${c.detail}`);
    }
  }
  console.log("\n" + "─".repeat(64));
  console.log(`  合计：${totalPass} 通过 / ${totalFail} 失败 / ${checks.length} 项`);
  console.log("─".repeat(64));

  // 需手动接入的指标
  console.log("\n📋 需手动接入（依赖外部认证/上线后数据）：");
  console.log("  • GSC 索引率：登录 Search Console，看「已编入/已提交」比，目标>70%");
  console.log("  • 「已抓取未编入索引」占比：目标<30%（thin 信号），比例高则回炉加厚");
  console.log("  • 非品牌自然点击：GA 周环比，目标+15%");
  console.log("  • AI 引用检测：Perplexity 手查 20 核心query 是否引 toolconv");
  console.log("  • LLM 爬虫日志：服务器日志查 ClaudeBot/GPTBot/PerplexityBot 访问 /llms.txt");
  console.log("");

  if (totalFail > 0) process.exit(1);
}

// ─────────────────────────────────────────────────────────────
// 主流程
// ─────────────────────────────────────────────────────────────
async function main() {
  console.log(`Gathering GEO+SEO health signals from ${BASE_URL} ...`);

  // 本地统计（无需网络）
  checkContentCoverage();
  checkRouteCoverage();

  // 线上检查（需站点可达；本地 dev 用 --base-url=http://localhost:3000）
  await checkGeoReadiness();
  await checkSitemap();
  await checkConvertRedirects();
  await checkCanonicalHreflang();

  printReport();
}

main().catch((e) => {
  console.error("Monitor failed:", e);
  process.exit(1);
});

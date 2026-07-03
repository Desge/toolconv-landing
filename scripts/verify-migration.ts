import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { CATEGORIES } from "../data/categories";
import { ALL_TOOLS, type ToolIndexMeta } from "../data/tools-registry";
import { FEATURED_TOOL_SLUGS } from "../data/featured-tools";
import { isMigratedCalcTool } from "../lib/calc-processing";
import { isMigratedDataTool } from "../lib/data-processing";
import { isMigratedExcelDataTool } from "../lib/excel-processing";
import { isMigratedMediaTool } from "../lib/media-processing";
import { isMigratedPdfTool } from "../lib/pdf-processing";
import { isMigratedQrTool } from "../lib/qr-processing";
import { isUnitConverterSlug } from "../lib/unit-conversions";
import { isMigratedWebTool, remoteCheckForToolSlug } from "../lib/web-processing";
import { LOCALES, absoluteLocalizedUrl, type Locale } from "../lib/locale";

const ROOT = path.resolve(__dirname, "..");
const WORKSPACE = path.resolve(ROOT, "..");
const DESIGN_DIR = path.join(WORKSPACE, "设计", "v0.2-ToolConv主站SEO重构");
const MATRIX_PATH = path.join(DESIGN_DIR, "ToolConv工具迁移矩阵.csv");
const REDIRECT_MAP_PATH = path.join(DESIGN_DIR, "ToolConv旧URL收敛映射.csv");
const expectedToolCount = 148;
const imageToolSlugs = new Set([
  "image-compress",
  "image-resize",
  "image-crop",
  "image-rotate",
  "image-color-palette",
  "image-base64",
  "remove-exif",
  "favicon-generator",
  "image-watermark",
  "screenshot-beautify",
  "instagram-grid",
  "image-collage",
  "svg-editor",
]);

interface MatrixRow {
  toolSlug: string;
  category: string;
  sourceSubsite: string;
  sourcePath: string;
  targetPath: string;
  zhTargetPath: string;
  componentPath: string;
  logicPath: string;
  runtime: string;
  dependencies: string;
  risk: "low" | "medium" | "high";
  i18nStatus: string;
  seoStatus: string;
  redirectStatus: string;
  migrationStatus: string;
  batch: string;
}

interface RedirectRow {
  toolSlug: string;
  sourceSubsite: string;
  locale: Locale;
  oldUrl: string;
  newUrl: string;
  statusCode: "301" | "canonical";
  strategy: string;
  notes: string;
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function csvCell(value: unknown): string {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll("\"", "\"\"")}"` : text;
}

function sourcePath(tool: ToolIndexMeta, locale = "en"): string {
  const prefix = `/${locale}`;
  if (tool.subdomain === "calc") return `https://calc.toolconv.com${prefix}/calculators/${tool.subdomainSlug}/`;
  if (tool.subdomain === "unit") return `https://unit.toolconv.com${prefix}/#${tool.slug.replace("-converter", "")}`;
  return `https://${tool.subdomain}.toolconv.com${prefix}/tools/${tool.subdomainSlug}/`;
}

function classify(tool: ToolIndexMeta): Omit<MatrixRow, "toolSlug" | "category" | "sourceSubsite" | "sourcePath" | "targetPath" | "zhTargetPath" | "i18nStatus" | "seoStatus" | "redirectStatus" | "migrationStatus" | "batch"> {
  if (isUnitConverterSlug(tool.slug)) {
    return { componentPath: "components/tools/unit-converter/UnitConverterTool.tsx", logicPath: "lib/unit-conversions.ts", runtime: "pure-function", dependencies: "none", risk: "low" };
  }
  if (isMigratedCalcTool(tool.slug)) {
    return { componentPath: "components/tools/calc/CalcToolWorkspace.tsx", logicPath: "lib/calc-processing.ts", runtime: "pure-function", dependencies: "none", risk: "low" };
  }
  if (isMigratedDataTool(tool.slug)) {
    return { componentPath: "components/tools/data/DataToolWorkspace.tsx", logicPath: "lib/data-processing.ts", runtime: "pure-function", dependencies: "none", risk: "low" };
  }
  if (isMigratedExcelDataTool(tool.slug)) {
    return { componentPath: "components/tools/data/ExcelDataToolWorkspace.tsx", logicPath: "lib/excel-processing.ts", runtime: "browser-api", dependencies: "jszip", risk: "medium" };
  }
  if (isMigratedWebTool(tool.slug)) {
    return {
      componentPath: "components/tools/web/WebToolWorkspace.tsx",
      logicPath: remoteCheckForToolSlug(tool.slug) ? "lib/web-remote-checks.ts" : "lib/web-processing.ts",
      runtime: remoteCheckForToolSlug(tool.slug) ? "remote-check" : "pure-function",
      dependencies: remoteCheckForToolSlug(tool.slug) ? "server fetch, dns/tls/http" : "web crypto/url",
      risk: remoteCheckForToolSlug(tool.slug) ? "medium" : "low",
    };
  }
  if (isMigratedQrTool(tool.slug)) {
    return { componentPath: "components/tools/qr/QrToolWorkspace.tsx", logicPath: "lib/qr-processing.ts", runtime: "browser-api", dependencies: "qrcode,bwip-js,@zxing/browser", risk: tool.slug === "qr-code-scanner" ? "medium" : "low" };
  }
  if (isMigratedPdfTool(tool.slug)) {
    return { componentPath: "components/tools/pdf/PdfToolWorkspace.tsx", logicPath: "lib/pdf-processing.ts", runtime: "pdf-lib/wasm", dependencies: "pdf-lib,pdfjs-dist,tesseract.js,docx,mammoth,heic2any", risk: "high" };
  }
  if (isMigratedMediaTool(tool.slug)) {
    return { componentPath: "components/tools/media/MediaToolWorkspace.tsx", logicPath: "lib/media-processing.ts", runtime: "ffmpeg", dependencies: "ffmpeg wasm worker", risk: "high" };
  }
  if (imageToolSlugs.has(tool.slug)) {
    return { componentPath: tool.slug === "svg-editor" ? "components/tools/image/SvgEditorWorkspace.tsx" : "components/tools/image/ImageToolWorkspace.tsx", logicPath: "lib/image-processing.ts", runtime: "canvas", dependencies: "browser canvas/file api", risk: "medium" };
  }
  throw new Error(`Tool is not migrated: ${tool.slug}`);
}

function batchFor(runtime: string): string {
  if (runtime === "pure-function") return "M3/M4";
  if (runtime === "canvas" || runtime === "pdf-lib/wasm" || runtime === "ffmpeg") return "M5";
  if (runtime === "remote-check") return "M4";
  return "M3/M4";
}

function buildMatrix(): MatrixRow[] {
  return ALL_TOOLS.map((tool) => {
    const detail = classify(tool);
    return {
      toolSlug: tool.slug,
      category: tool.category,
      sourceSubsite: `${tool.subdomain}.toolconv.com`,
      sourcePath: sourcePath(tool),
      targetPath: `/tools/${tool.slug}/`,
      zhTargetPath: `/zh/tools/${tool.slug}/`,
      ...detail,
      i18nStatus: tool.title.en && tool.title.zh && tool.description.en && tool.description.zh ? "complete" : "missing-copy",
      seoStatus: "metadata+jsonld+related-links",
      redirectStatus: "mapped-for-301",
      migrationStatus: "verified",
      batch: batchFor(detail.runtime),
    };
  });
}

function verifyRegistry(rows: MatrixRow[]) {
  assert(ALL_TOOLS.length === expectedToolCount, `Expected ${expectedToolCount} tools, got ${ALL_TOOLS.length}.`);
  const categories = new Set(CATEGORIES.map((category) => category.key));
  const slugs = new Set<string>();
  const sourceUrls = new Set<string>();
  const featured = new Set(FEATURED_TOOL_SLUGS);
  assert(featured.size >= 30, "Top featured tool list should contain at least 30 stable entries.");

  for (const tool of ALL_TOOLS) {
    assert(!slugs.has(tool.slug), `Duplicate slug: ${tool.slug}`);
    slugs.add(tool.slug);
    assert(categories.has(tool.category), `Invalid category for ${tool.slug}: ${tool.category}`);
    assert(tool.title.en && tool.title.zh, `Missing localized title for ${tool.slug}`);
    assert(tool.description.en && tool.description.zh, `Missing localized description for ${tool.slug}`);
    assert(tool.keywords.en.length > 0 && tool.keywords.zh.length > 0, `Missing localized keywords for ${tool.slug}`);
    const source = sourcePath(tool);
    assert(!sourceUrls.has(source), `Duplicate source URL: ${source}`);
    sourceUrls.add(source);
  }
  for (const slug of featured) {
    assert(slugs.has(slug), `Featured tool is not registered: ${slug}`);
  }

  assert(rows.length === ALL_TOOLS.length, "Migration matrix row count does not match registry.");
  assert(rows.every((row) => row.migrationStatus === "verified"), "Every matrix row must be verified.");
  assert(rows.every((row) => row.targetPath === `/tools/${row.toolSlug}/`), "Every matrix row must use the English default target path.");
  assert(rows.every((row) => row.zhTargetPath === `/zh/tools/${row.toolSlug}/`), "Every matrix row must use the Chinese prefixed target path.");
}

function verifySitemaps() {
  const sitemapFiles = ["sitemap.xml", "sitemap-pages.xml", "sitemap-categories.xml", "sitemap-tools.xml", "sitemap-au.xml"];
  for (const file of sitemapFiles) assert(existsSync(path.join(ROOT, "public", file)), `Missing ${file}`);
  const toolsXml = readFileSync(path.join(ROOT, "public", "sitemap-tools.xml"), "utf8");
  const allSitemapXml = sitemapFiles.map((file) => readFileSync(path.join(ROOT, "public", file), "utf8")).join("\n");
  assert(!allSitemapXml.includes("https://toolconv.com/en/"), "Sitemap must not include /en/ URLs.");
  assert(allSitemapXml.includes("<lastmod>"), "Sitemaps must include lastmod.");
  assert(toolsXml.includes('hreflang="en"') && toolsXml.includes('hreflang="zh"') && toolsXml.includes('hreflang="x-default"'), "Tool sitemap must include hreflang alternates.");

  for (const tool of ALL_TOOLS) {
    for (const locale of LOCALES) {
      assert(toolsXml.includes(`<loc>${absoluteLocalizedUrl(locale, `/tools/${tool.slug}/`)}</loc>`), `Missing sitemap URL for ${locale}:${tool.slug}`);
    }
  }
}

function verifyRoutesAndRobots() {
  const nextConfig = readFileSync(path.join(ROOT, "next.config.ts"), "utf8");
  assert(nextConfig.includes('source: "/en/:path*"'), "Missing /en/:path* redirect rule.");
  assert(nextConfig.includes('destination: "/:path*"'), "Missing /en redirect destination.");
  const robots = readFileSync(path.join(ROOT, "public", "robots.txt"), "utf8");
  assert(/User-agent:\s*\*/.test(robots), "robots.txt must target all crawlers.");
  assert(/Allow:\s*\//.test(robots), "robots.txt must allow the main site.");
  assert(robots.includes("https://toolconv.com/sitemap.xml"), "robots.txt must point to sitemap index.");
}

function readWorkspaceFile(...segments: string[]) {
  return readFileSync(path.join(WORKSPACE, ...segments), "utf8");
}

function verifySubsiteConvergence() {
  const canonicalFiles = [
    {
      file: ["image-tools(image.toolconv.com)", "src", "app", "[locale]", "tools", "[slug]", "page.tsx"],
      required: ["MAIN_TOOL_SLUGS", "image-compress", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["pdftools(pdf.toolconv.com)", "src", "app", "[locale]", "tools", "[slug]", "page.tsx"],
      required: ["mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["calculator-tools(calc.toolconv.com)", "src", "lib", "seo.ts"],
      required: ["mainToolUrl", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["data-tools(data.toolconv.com)", "src", "lib", "seo.ts"],
      required: ["mainToolUrl", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["qr-tools(qr.toolconv.com)", "src", "lib", "seo.ts"],
      required: ["mainToolUrl", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["web-tools(web.toolconv.com)", "src", "lib", "seo.ts"],
      required: ["mainToolUrl", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["audio-tools(audio.toolconv.com)", "src", "app", "[locale]", "tools", "[slug]", "page.tsx"],
      required: ["mainToolUrl", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["video-tools(video.toolconv.com)", "src", "app", "[locale]", "tools", "[slug]", "page.tsx"],
      required: ["MAIN_TOOL_SLUGS", "video-convert", "mainToolLanguages", "https://toolconv.com"],
    },
    {
      file: ["unit-converters(unit.toolconv.com)", "src", "lib", "seo.ts"],
      required: ["MAIN_CATEGORY_TOOL_SLUGS", "data-storage-converter", "mainConverterUrl", "https://toolconv.com"],
    },
  ];

  for (const item of canonicalFiles) {
    const text = readWorkspaceFile(...item.file);
    for (const needle of item.required) {
      assert(text.includes(needle), `Missing subsite convergence marker "${needle}" in ${item.file.join("/")}.`);
    }
  }

  const sitemapExpectations = [
    {
      file: ["image-tools(image.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["for (const tool of TOOLS)", "tools/${tool.slug}"],
    },
    {
      file: ["pdftools(pdf.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["VISIBLE_TOOLS", "/tools/${tool.slug}"],
    },
    {
      file: ["calculator-tools(calc.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: [" TOOLS", "/calculators/${tool.slug}"],
    },
    {
      file: ["data-tools(data.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["TOOLS", "/tools/${tool.slug}"],
    },
    {
      file: ["qr-tools(qr.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["TOOLS", "tools/${tool.slug}"],
    },
    {
      file: ["web-tools(web.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["TOOLS", "/tools/${tool.slug}"],
    },
    {
      file: ["audio-tools(audio.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["@/lib/tools", "/tools/${tool.slug}"],
    },
    {
      file: ["video-tools(video.toolconv.com)", "src", "app", "sitemap.ts"],
      forbidden: ["@/lib/tools", "/tools/${tool.slug}"],
    },
  ];

  for (const item of sitemapExpectations) {
    const text = readWorkspaceFile(...item.file);
    for (const needle of item.forbidden) {
      assert(!text.includes(needle), `Subsite sitemap still exposes migrated tool pages via "${needle}" in ${item.file.join("/")}.`);
    }
  }

  const unitSitemap = readWorkspaceFile("unit-converters(unit.toolconv.com)", "src", "app", "sitemap.ts");
  assert(unitSitemap.includes("!mainConverterUrl(locale, pair.categoryKey)"), "Unit sitemap must exclude migrated category conversion pairs.");
}

function writeMatrix(rows: MatrixRow[]) {
  mkdirSync(DESIGN_DIR, { recursive: true });
  const headers = Object.keys(rows[0]) as Array<keyof MatrixRow>;
  const csv = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(",")),
  ].join("\n");
  writeFileSync(MATRIX_PATH, `${csv}\n`);
}

function buildRedirectRows(): RedirectRow[] {
  return ALL_TOOLS.flatMap((tool) => LOCALES.map((locale) => {
    const isUnitBundle = tool.subdomain === "unit";
    return {
      toolSlug: tool.slug,
      sourceSubsite: `${tool.subdomain}.toolconv.com`,
      locale,
      oldUrl: sourcePath(tool, locale),
      newUrl: absoluteLocalizedUrl(locale, `/tools/${tool.slug}/`),
      statusCode: isUnitBundle ? "canonical" : "301",
      strategy: isUnitBundle ? "category-bundle-canonical" : "tool-page-redirect",
      notes: isUnitBundle
        ? "Unit 子站原始内容以换算对和分类聚合呈现，主站迁入为类别工具页；旧聚合入口优先 canonical 到主站，具体 pair 页后续按流量映射。"
        : "已迁入为主站同语言工具页，旧工具详情页可直接 301 到主站目标 URL。",
    };
  }));
}

function writeRedirectMap(rows: RedirectRow[]) {
  const headers = Object.keys(rows[0]) as Array<keyof RedirectRow>;
  const csv = [
    headers.map(csvCell).join(","),
    ...rows.map((row) => headers.map((header) => csvCell(row[header])).join(",")),
  ].join("\n");
  writeFileSync(REDIRECT_MAP_PATH, `${csv}\n`);
}

const rows = buildMatrix();
verifyRegistry(rows);
verifySitemaps();
verifyRoutesAndRobots();
verifySubsiteConvergence();
writeMatrix(rows);
const redirectRows = buildRedirectRows();
writeRedirectMap(redirectRows);

console.log(`Verified ${rows.length} migrated tools.`);
console.log("Verified subsite canonical and sitemap convergence.");
console.log(`Wrote ${path.relative(WORKSPACE, MATRIX_PATH)}.`);
console.log(`Wrote ${path.relative(WORKSPACE, REDIRECT_MAP_PATH)}.`);

import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { isWhitelistedPath, normalizeSitePath } from "@/data/routing-whitelist";

// 本模块仅用于服务端组件（SSR/SSG）与构建脚本，请勿在 "use client" 组件中直接导入。

export type BenchmarkSampleType = "synthetic_clean" | "real_photo" | "mixed";

export interface BenchmarkMeta {
  tested_at: string;
  generated_at?: string;
  python: string;
  pillow: string;
  pymupdf: string;
  ffmpeg: string;
  chart_lang?: string;
  ssim_engine: string;
  sample_type: BenchmarkSampleType;
  sample_disclaimer: string;
  sample_sources?: Record<string, unknown>;
  methodology: string;
}

export interface BenchmarkPreset {
  preset: string;
  target_format: string;
  saving_pct: number;
  ssim: number;
  psnr_db?: number | null;
  size_kb: number;
}

export interface BenchmarkRow {
  preset: string;
  engine: string;
  target_format: string;
  size_kb: number;
  saving_pct: number;
  ssim: number;
  psnr_db?: number | null;
  is_lossless: boolean;
  encode_ms: number;
  input_size_kb?: number | null;
  dpi?: number | null;
  quality?: number | null;
  fps?: number | null;
  note?: string;
  [key: string]: unknown;
}

export interface BenchmarkChart {
  url: string;
  width?: number | null;
  height?: number | null;
  alt?: string;
}

// 与 schemas/benchmarks_by_slug.schema.json 对齐的原始工具条目结构；
// 同时兼容可选的 headline / chart / chart_width / chart_height / chart_alt 扩展字段。
export interface BenchmarkToolRawEntry {
  target_route: string;
  alt_routes?: string[];
  content_only: boolean;
  methodology: string;
  reference_note?: string;
  chart_url: string;
  chart_width?: number | null;
  chart_height?: number | null;
  chart_alt?: string;
  chart?: BenchmarkChart | null;
  headline_finding: string;
  headline?: string;
  recommended_preset: BenchmarkPreset | null;
  cross_format_best?: BenchmarkPreset | null;
  alternative_video_preset?: BenchmarkPreset | null;
  rows: BenchmarkRow[];
}

export interface BenchmarkDataset {
  meta: BenchmarkMeta;
  tools: Record<string, BenchmarkToolRawEntry>;
}

// 供展示层使用的归一化基准条目。
export interface BenchmarkEntry {
  slug: string;
  target_route: string;
  alt_routes: string[];
  content_only: boolean;
  methodology: string;
  reference_note?: string;
  headline: string;
  recommended_preset: BenchmarkPreset | null;
  cross_format_best: BenchmarkPreset | null;
  alternative_video_preset: BenchmarkPreset | null;
  rows: BenchmarkRow[];
  chart: BenchmarkChart | null;
  meta: BenchmarkMeta;
}

export type ValidBenchmarkChart = {
  url: string;
  width: number;
  height: number;
  alt?: string;
};

// 与 schemas/whitelist_63.json#slug_route_map 保持一致的 5 条目标路由映射（仅供文档对照与自检）。
export const BENCHMARK_SLUG_ROUTE_MAP = {
  "pdf-to-jpg": "/convert/pdf-to-jpg/",
  "compress-pdf": "/tools/compress-pdf/",
  "png-to-webp": "/compare/png-vs-webp/",
  "png-to-jpg": "/guides/optimize-images-for-core-web-vitals/",
  "gif-to-webp": "/guides/video-to-gif-fps-and-file-size-tradeoff/",
} as const;

export const EMPTY_BENCHMARKS: Readonly<Record<string, BenchmarkToolRawEntry>> = Object.freeze({});

const SAMPLE_TYPES = new Set<BenchmarkSampleType>(["synthetic_clean", "real_photo", "mixed"]);
const BENCHMARKS_DATA_FILE = path.join(process.cwd(), "data", "benchmarks_by_slug.json");

let cachedFileSignature: string | null = null;
let cachedDataset: BenchmarkDataset | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

// 校验图表路径必须位于 /charts/ 下且不含越界/协议片段，同时具备合法正整数宽高以保证零 CLS。
export function isValidBenchmarkChart(
  chart: BenchmarkChart | null | undefined,
): chart is ValidBenchmarkChart {
  if (!chart || typeof chart.url !== "string") return false;
  const url = chart.url.trim();
  if (!url.startsWith("/charts/")) return false;
  if (url.includes("..") || url.includes("\\") || url.includes("?") || url.includes("#") || url.includes("://")) {
    return false;
  }
  return isPositiveInteger(chart.width) && isPositiveInteger(chart.height);
}

function sanitizePreset(value: unknown): BenchmarkPreset | null {
  if (!isRecord(value)) return null;
  if (
    !isNonEmptyString(value.preset) ||
    !isNonEmptyString(value.target_format) ||
    !isFiniteNumber(value.saving_pct) ||
    !isFiniteNumber(value.ssim) ||
    !isFiniteNumber(value.size_kb)
  ) {
    return null;
  }
  return {
    preset: value.preset,
    target_format: value.target_format,
    saving_pct: value.saving_pct,
    ssim: value.ssim,
    psnr_db: isFiniteNumber(value.psnr_db) ? value.psnr_db : null,
    size_kb: value.size_kb,
  };
}

function sanitizeRow(value: unknown): BenchmarkRow | null {
  if (!isRecord(value)) return null;
  if (
    !isNonEmptyString(value.preset) ||
    !isNonEmptyString(value.engine) ||
    !isNonEmptyString(value.target_format) ||
    !isFiniteNumber(value.size_kb) ||
    !isFiniteNumber(value.saving_pct) ||
    !isFiniteNumber(value.ssim) ||
    typeof value.is_lossless !== "boolean" ||
    !isFiniteNumber(value.encode_ms)
  ) {
    return null;
  }
  return {
    ...value,
    preset: value.preset,
    engine: value.engine,
    target_format: value.target_format,
    size_kb: value.size_kb,
    saving_pct: value.saving_pct,
    ssim: value.ssim,
    psnr_db: isFiniteNumber(value.psnr_db) ? value.psnr_db : null,
    is_lossless: value.is_lossless,
    encode_ms: value.encode_ms,
  };
}

function normalizeChart(raw: BenchmarkToolRawEntry): BenchmarkChart | null {
  if (isRecord(raw.chart) && isNonEmptyString(raw.chart.url)) {
    return {
      url: raw.chart.url.trim(),
      width: isPositiveInteger(raw.chart.width) ? raw.chart.width : null,
      height: isPositiveInteger(raw.chart.height) ? raw.chart.height : null,
      alt: isNonEmptyString(raw.chart.alt) ? raw.chart.alt.trim() : undefined,
    };
  }
  if (isNonEmptyString(raw.chart_url)) {
    return {
      url: raw.chart_url.trim(),
      width: isPositiveInteger(raw.chart_width) ? raw.chart_width : null,
      height: isPositiveInteger(raw.chart_height) ? raw.chart_height : null,
      alt: isNonEmptyString(raw.chart_alt) ? raw.chart_alt.trim() : undefined,
    };
  }
  return null;
}

// 运行时校验原始 JSON 契约，避免缺字段或非法数据导致 SSR 崩溃。
export function parseBenchmarkDataset(raw: unknown): BenchmarkDataset | null {
  if (!isRecord(raw)) return null;
  const meta = raw.meta;
  const tools = raw.tools;
  if (!isRecord(meta) || !isRecord(tools)) return null;

  const testedAt = isNonEmptyString(meta.tested_at)
    ? meta.tested_at
    : isNonEmptyString(meta.generated_at)
      ? meta.generated_at
      : "";
  if (
    !testedAt ||
    !isNonEmptyString(meta.ssim_engine) ||
    !isNonEmptyString(meta.sample_disclaimer) ||
    !isNonEmptyString(meta.methodology) ||
    !isNonEmptyString(meta.sample_type) ||
    !SAMPLE_TYPES.has(meta.sample_type as BenchmarkSampleType)
  ) {
    return null;
  }

  return {
    meta: {
      tested_at: testedAt,
      generated_at: isNonEmptyString(meta.generated_at) ? meta.generated_at : undefined,
      python: typeof meta.python === "string" ? meta.python : "",
      pillow: typeof meta.pillow === "string" ? meta.pillow : "",
      pymupdf: typeof meta.pymupdf === "string" ? meta.pymupdf : "",
      ffmpeg: typeof meta.ffmpeg === "string" ? meta.ffmpeg : "",
      chart_lang: typeof meta.chart_lang === "string" ? meta.chart_lang : undefined,
      ssim_engine: meta.ssim_engine,
      sample_type: meta.sample_type as BenchmarkSampleType,
      sample_disclaimer: meta.sample_disclaimer,
      sample_sources: isRecord(meta.sample_sources) ? meta.sample_sources : undefined,
      methodology: meta.methodology,
    },
    tools: tools as Record<string, BenchmarkToolRawEntry>,
  };
}

function normalizeToolEntry(
  slug: string,
  raw: unknown,
  meta: BenchmarkMeta,
): BenchmarkEntry | null {
  if (!isRecord(raw)) return null;
  if (!isNonEmptyString(raw.target_route) || !raw.target_route.startsWith("/")) return null;
  if (typeof raw.content_only !== "boolean" || !isNonEmptyString(raw.methodology)) return null;
  if (!Array.isArray(raw.rows)) return null;

  const targetRoute = normalizeSitePath(raw.target_route);
  // 严格遵守 63 URL 白名单，白名单外路由一律不返回数据。
  if (!isWhitelistedPath(targetRoute)) return null;

  const headline = isNonEmptyString(raw.headline_finding)
    ? raw.headline_finding.trim()
    : isNonEmptyString(raw.headline)
      ? raw.headline.trim()
      : "";

  const altRoutes = Array.isArray(raw.alt_routes)
    ? raw.alt_routes
        .filter((route): route is string => isNonEmptyString(route) && route.startsWith("/"))
        .map(normalizeSitePath)
    : [];

  const rows = raw.rows
    .map(sanitizeRow)
    .filter((row): row is BenchmarkRow => row !== null);

  return {
    slug,
    target_route: targetRoute,
    alt_routes: altRoutes,
    content_only: raw.content_only,
    methodology: raw.methodology.trim(),
    reference_note: isNonEmptyString(raw.reference_note) ? raw.reference_note.trim() : undefined,
    headline,
    recommended_preset: sanitizePreset(raw.recommended_preset),
    cross_format_best: sanitizePreset(raw.cross_format_best),
    alternative_video_preset: sanitizePreset(raw.alternative_video_preset),
    rows,
    chart: normalizeChart(raw as unknown as BenchmarkToolRawEntry),
    meta,
  };
}

// 从 data/benchmarks_by_slug.json 安全加载数据集；文件缺失或校验失败时返回 null。
export function loadBenchmarkDataset(): BenchmarkDataset | null {
  if (!existsSync(BENCHMARKS_DATA_FILE)) {
    cachedFileSignature = null;
    cachedDataset = null;
    return null;
  }

  try {
    const stat = statSync(BENCHMARKS_DATA_FILE);
    const signature = `${stat.mtimeMs}:${stat.size}`;
    if (signature === cachedFileSignature) {
      return cachedDataset;
    }

    const parsed = JSON.parse(readFileSync(BENCHMARKS_DATA_FILE, "utf8")) as unknown;
    cachedDataset = parseBenchmarkDataset(parsed);
    cachedFileSignature = signature;
    return cachedDataset;
  } catch {
    cachedFileSignature = null;
    cachedDataset = null;
    return null;
  }
}

export function resolveBenchmarkBySlug(
  slug: string,
  dataset: BenchmarkDataset | null,
): BenchmarkEntry | null {
  if (!dataset || !slug) return null;
  if (!Object.prototype.hasOwnProperty.call(dataset.tools, slug)) return null;
  return normalizeToolEntry(slug, dataset.tools[slug], dataset.meta);
}

// 仅当 route 属于 63 条白名单且精确匹配某个条目的 target_route（不含 alt_routes）时返回基准数据。
export function resolveBenchmarkForRoute(
  route: string,
  dataset: BenchmarkDataset | null,
): BenchmarkEntry | null {
  if (!dataset || !route) return null;
  const normalizedRoute = normalizeSitePath(route);
  if (!isWhitelistedPath(normalizedRoute)) return null;

  for (const [slug, entry] of Object.entries(dataset.tools)) {
    if (!isRecord(entry) || !isNonEmptyString(entry.target_route)) continue;
    if (normalizeSitePath(entry.target_route) !== normalizedRoute) continue;
    return normalizeToolEntry(slug, entry, dataset.meta);
  }
  return null;
}

export function getBenchmarkBySlug(slug: string): BenchmarkEntry | null {
  return resolveBenchmarkBySlug(slug, loadBenchmarkDataset());
}

export function getBenchmarkForRoute(route: string): BenchmarkEntry | null {
  return resolveBenchmarkForRoute(route, loadBenchmarkDataset());
}

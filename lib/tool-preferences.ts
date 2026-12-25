// 非敏感工具偏好记忆模块（P2-5）。
// 仅保存白名单内的非敏感参数与最近使用的白名单工具 slug，严禁保存文件内容、文件名、密码、JWT 或水印/签名文本。
import { isWhitelistedPath } from "../data/routing-whitelist";
import { toolRoutePath } from "./tool-route";

export type ImageFormatPref = "image/jpeg" | "image/png" | "image/webp";
export type PdfCompressPresetPref = "light" | "standard" | "maximum";
export type PdfCompressModePref = "preset" | "target";

export interface ToolPreferences {
  imageOutputFormat?: ImageFormatPref;
  imageQuality?: number;
  pdfCompressPreset?: PdfCompressPresetPref;
  pdfCompressMode?: PdfCompressModePref;
  pdfToJpgScale?: number;
  watermarkOpacity?: number;
  recentTools?: string[];
}

export type PreferenceKey = keyof ToolPreferences;

export const PREFERENCES_STORAGE_KEY = "toolconv:prefs:v1";
export const MAX_RECENT_TOOLS = 6;

const ALLOWED_KEYS = new Set<string>([
  "imageOutputFormat",
  "imageQuality",
  "pdfCompressPreset",
  "pdfCompressMode",
  "pdfToJpgScale",
  "watermarkOpacity",
  "recentTools",
]);

const IMAGE_FORMATS = new Set<string>(["image/jpeg", "image/png", "image/webp"]);
const PDF_PRESETS = new Set<string>(["light", "standard", "maximum"]);
const PDF_MODES = new Set<string>(["preset", "target"]);
const PDF_SCALES = new Set<number>([1, 1.5, 2, 3]);

function getSafeStorage(): Storage | null {
  try {
    if (typeof window === "undefined" || !window.localStorage) return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isWhitelistedToolSlug(slug: unknown): slug is string {
  if (typeof slug !== "string" || !/^[a-z0-9-]+$/.test(slug)) return false;
  return isWhitelistedPath(toolRoutePath(slug));
}

function sanitizeNumberInRange(value: unknown, min: number, max: number): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  if (value < min || value > max) return undefined;
  return Number(value.toFixed(3));
}

export function sanitizePreferenceValue<K extends PreferenceKey>(
  key: K,
  value: unknown,
): ToolPreferences[K] | undefined {
  switch (key) {
    case "imageOutputFormat":
      return (typeof value === "string" && IMAGE_FORMATS.has(value) ? value : undefined) as ToolPreferences[K] | undefined;
    case "imageQuality":
      return sanitizeNumberInRange(value, 0.1, 1) as ToolPreferences[K] | undefined;
    case "pdfCompressPreset":
      return (typeof value === "string" && PDF_PRESETS.has(value) ? value : undefined) as ToolPreferences[K] | undefined;
    case "pdfCompressMode":
      return (typeof value === "string" && PDF_MODES.has(value) ? value : undefined) as ToolPreferences[K] | undefined;
    case "pdfToJpgScale":
      return (typeof value === "number" && PDF_SCALES.has(value) ? value : undefined) as ToolPreferences[K] | undefined;
    case "watermarkOpacity":
      return sanitizeNumberInRange(value, 0.05, 1) as ToolPreferences[K] | undefined;
    case "recentTools": {
      if (!Array.isArray(value)) return undefined;
      const deduped: string[] = [];
      for (const item of value) {
        if (!isWhitelistedToolSlug(item) || deduped.includes(item)) continue;
        deduped.push(item);
        if (deduped.length >= MAX_RECENT_TOOLS) break;
      }
      return deduped as ToolPreferences[K];
    }
    default:
      return undefined;
  }
}

export function sanitizePreferences(raw: unknown): ToolPreferences {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const source = raw as Record<string, unknown>;
  const cleaned: ToolPreferences = {};
  for (const key of Object.keys(source)) {
    if (!ALLOWED_KEYS.has(key)) continue;
    const typedKey = key as PreferenceKey;
    const sanitized = sanitizePreferenceValue(typedKey, source[key]);
    if (sanitized !== undefined) {
      (cleaned as Record<string, unknown>)[typedKey] = sanitized;
    }
  }
  return cleaned;
}

export function loadPreferences(storage: Storage | null = getSafeStorage()): ToolPreferences {
  if (!storage) return {};
  try {
    const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
    if (!raw) return {};
    return sanitizePreferences(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function getPreference<K extends PreferenceKey>(
  key: K,
  storage: Storage | null = getSafeStorage(),
): ToolPreferences[K] | undefined {
  return loadPreferences(storage)[key];
}

export function setPreference<K extends PreferenceKey>(
  key: K,
  value: ToolPreferences[K],
  storage: Storage | null = getSafeStorage(),
): boolean {
  if (!ALLOWED_KEYS.has(key) || !storage) return false;
  const sanitized = sanitizePreferenceValue(key, value);
  if (sanitized === undefined) return false;
  try {
    const current = loadPreferences(storage);
    const next: ToolPreferences = { ...current, [key]: sanitized };
    storage.setItem(PREFERENCES_STORAGE_KEY, JSON.stringify(next));
    return true;
  } catch {
    return false;
  }
}

export function recordRecentTool(
  slug: string,
  storage: Storage | null = getSafeStorage(),
): string[] {
  if (!isWhitelistedToolSlug(slug) || !storage) return [];
  const current = loadPreferences(storage).recentTools || [];
  const next = [slug, ...current.filter((item) => item !== slug)].slice(0, MAX_RECENT_TOOLS);
  return setPreference("recentTools", next, storage) ? next : current;
}

export function getRecentTools(
  excludeSlug?: string,
  storage: Storage | null = getSafeStorage(),
): string[] {
  const list = loadPreferences(storage).recentTools || [];
  if (!excludeSlug) return list;
  return list.filter((slug) => slug !== excludeSlug);
}

export function clearPreferences(storage: Storage | null = getSafeStorage()): void {
  if (!storage) return;
  try {
    storage.removeItem(PREFERENCES_STORAGE_KEY);
  } catch {
    // 隐私模式或存储受限时静默降级
  }
}

export type WebToolSlug =
  | "utm-builder"
  | "meta-tag-generator"
  | "open-graph-preview"
  | "hreflang-generator"
  | "ip-subnet-calculator"
  | "jwt-decoder"
  | "uuid-generator"
  | "hash-generator"
  | "robots-txt-tester"
  | "sitemap-validator"
  | "redirect-checker"
  | "http-header-checker"
  | "ssl-certificate-checker"
  | "dns-lookup";

export type RemoteCheckSlug = "robots" | "sitemap" | "redirects" | "headers" | "ssl" | "dns";

export type CheckStatus = "pass" | "warning" | "error";

export interface CheckResult {
  key: string;
  title: string;
  status: CheckStatus;
  summary: string;
  details?: Record<string, unknown>;
}

export interface UtmInput {
  baseUrl: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface MetaInput {
  title: string;
  description: string;
  canonical: string;
  image?: string;
  siteName?: string;
  noindex?: boolean;
}

export interface HreflangRow {
  locale: string;
  url: string;
}

export interface SubnetResult {
  ip: string;
  prefix: number;
  mask: string;
  network: string;
  broadcast: string;
  firstHost: string;
  lastHost: string;
  total: number;
  usable: number;
}

export interface JwtDecodeResult {
  header: Record<string, unknown>;
  payload: Record<string, unknown>;
  signature: string;
  expired: boolean;
}

export interface JwtClaimInfo {
  key: string;
  label: { en: string; zh: string };
  description: { en: string; zh: string };
}

export type JwtTimeStatus = "valid" | "expired" | "not-yet-valid";

export interface JwtTimeClaimSummary {
  key: "iat" | "nbf" | "exp";
  unixSeconds: number;
  iso: string;
  status: JwtTimeStatus;
  deltaMs: number;
}

export interface JwtTimestampsInspection {
  claims: JwtTimeClaimSummary[];
  overallStatus: "valid" | "expired" | "not-yet-valid" | "no-expiry";
  expiresInMs: number | null;
  notBeforeInMs: number | null;
}

export const STANDARD_JWT_CLAIMS: Record<string, JwtClaimInfo> = {
  iss: {
    key: "iss",
    label: { en: "Issuer", zh: "签发方" },
    description: { en: "Principal that issued the JWT.", zh: "签发该令牌的服务或机构。" },
  },
  sub: {
    key: "sub",
    label: { en: "Subject", zh: "主题（用户 ID）" },
    description: { en: "Subject (usually user ID) the token refers to.", zh: "令牌所代表的主体，通常为用户唯一标识。" },
  },
  aud: {
    key: "aud",
    label: { en: "Audience", zh: "受众" },
    description: { en: "Intended recipients of the token.", zh: "预期接收并使用该令牌的目标服务。" },
  },
  exp: {
    key: "exp",
    label: { en: "Expiration Time", zh: "过期时间" },
    description: { en: "Unix timestamp (seconds) after which the token expires.", zh: "令牌失效的 Unix 时间戳（秒）。" },
  },
  nbf: {
    key: "nbf",
    label: { en: "Not Before", zh: "生效时间" },
    description: { en: "Unix timestamp (seconds) before which the token is not valid.", zh: "令牌在此 Unix 时间戳（秒）之前不可用。" },
  },
  iat: {
    key: "iat",
    label: { en: "Issued At", zh: "签发时间" },
    description: { en: "Unix timestamp (seconds) when the token was issued.", zh: "令牌签发时的 Unix 时间戳（秒）。" },
  },
  jti: {
    key: "jti",
    label: { en: "JWT ID", zh: "令牌唯一 ID" },
    description: { en: "Unique identifier to help prevent token replay.", zh: "令牌唯一编号，常用于防止重放攻击。" },
  },
  azp: {
    key: "azp",
    label: { en: "Authorized Party", zh: "授权方" },
    description: { en: "Client ID to which the token was issued.", zh: "获发该令牌的客户端标识。" },
  },
  scope: {
    key: "scope",
    label: { en: "Scope", zh: "权限范围" },
    description: { en: "Space-delimited OAuth permission scopes.", zh: "以空格分隔的 OAuth 授权范围。" },
  },
  name: {
    key: "name",
    label: { en: "Full Name", zh: "姓名" },
    description: { en: "Display name of the authenticated user.", zh: "已认证用户的显示名称。" },
  },
  email: {
    key: "email",
    label: { en: "Email", zh: "邮箱" },
    description: { en: "Email address associated with the user.", zh: "用户关联的电子邮箱地址。" },
  },
  preferred_username: {
    key: "preferred_username",
    label: { en: "Username", zh: "用户名" },
    description: { en: "Shorthand name the user prefers to be referred by.", zh: "用户偏好的登录或展示用户名。" },
  },
  roles: {
    key: "roles",
    label: { en: "Roles", zh: "角色列表" },
    description: { en: "Authorization roles granted to the subject.", zh: "授予当前主体的访问控制角色。" },
  },
  nonce: {
    key: "nonce",
    label: { en: "Nonce", zh: "一次性随机串" },
    description: { en: "Value associating a client session with an ID token.", zh: "用于关联客户端会话与 ID 令牌以防重放。" },
  },
  sid: {
    key: "sid",
    label: { en: "Session ID", zh: "会话 ID" },
    description: { en: "Identifier for the user session.", zh: "当前用户会话的唯一标识。" },
  },
};

export function getJwtClaimInfo(key: string): JwtClaimInfo | null {
  return STANDARD_JWT_CLAIMS[key] ?? null;
}

/**
 * 解析 JWT payload 中的 iat/nbf/exp 时间声明并计算与当前时间的差值及生效状态。
 */
export function inspectJwtTimestamps(
  payload: Record<string, unknown>,
  nowMs: number = Date.now(),
): JwtTimestampsInspection {
  const claims: JwtTimeClaimSummary[] = [];
  let expiresInMs: number | null = null;
  let notBeforeInMs: number | null = null;

  for (const key of ["iat", "nbf", "exp"] as const) {
    const raw = payload[key];
    if (typeof raw !== "number" || !Number.isFinite(raw)) continue;
    const ms = raw * 1000;
    const date = new Date(ms);
    if (Number.isNaN(date.getTime())) continue;

    const deltaMs = ms - nowMs;
    let status: JwtTimeStatus = "valid";

    if (key === "exp") {
      expiresInMs = deltaMs;
      status = deltaMs <= 0 ? "expired" : "valid";
    } else if (key === "nbf") {
      notBeforeInMs = deltaMs;
      status = deltaMs > 0 ? "not-yet-valid" : "valid";
    } else {
      status = "valid";
    }

    claims.push({
      key,
      unixSeconds: raw,
      iso: date.toISOString(),
      status,
      deltaMs,
    });
  }

  let overallStatus: JwtTimestampsInspection["overallStatus"] = "no-expiry";
  if (expiresInMs !== null && expiresInMs <= 0) {
    overallStatus = "expired";
  } else if (notBeforeInMs !== null && notBeforeInMs > 0) {
    overallStatus = "not-yet-valid";
  } else if (expiresInMs !== null) {
    overallStatus = "valid";
  }

  return { claims, overallStatus, expiresInMs, notBeforeInMs };
}

/**
 * 将毫秒差值格式化为易读的倒计时或已过去时长（双语）。
 */
export function formatDurationCountdown(deltaMs: number, locale: "en" | "zh"): string {
  const totalSeconds = Math.floor(Math.abs(deltaMs) / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (locale === "zh") {
    const parts: string[] = [];
    if (days > 0) parts.push(`${days}天`);
    if (hours > 0 || days > 0) parts.push(`${hours}小时`);
    if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}分`);
    parts.push(`${seconds}秒`);
    return parts.join(" ");
  }

  const parts: string[] = [];
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0 || days > 0) parts.push(`${hours}h`);
  if (minutes > 0 || hours > 0 || days > 0) parts.push(`${minutes}m`);
  parts.push(`${seconds}s`);
  return parts.join(" ");
}

/**
 * 将 Unix 秒级时间戳格式化为带时区名称的本地可读时间。
 */
export function formatLocalDateTime(unixSeconds: number, locale: "en" | "zh"): string {
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return String(unixSeconds);
  try {
    return new Intl.DateTimeFormat(locale === "zh" ? "zh-CN" : "en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
      timeZoneName: "short",
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

export class WebProcessingError extends Error {
  constructor(message: string, public code = "web-processing-error") {
    super(message);
    this.name = "WebProcessingError";
  }
}

const WEB_TOOL_SLUGS = new Set<WebToolSlug>([
  "utm-builder",
  "meta-tag-generator",
  "open-graph-preview",
  "hreflang-generator",
  "ip-subnet-calculator",
  "jwt-decoder",
  "uuid-generator",
  "hash-generator",
  "robots-txt-tester",
  "sitemap-validator",
  "redirect-checker",
  "http-header-checker",
  "ssl-certificate-checker",
  "dns-lookup",
]);

const REMOTE_CHECK_BY_TOOL: Partial<Record<WebToolSlug, RemoteCheckSlug>> = {
  "robots-txt-tester": "robots",
  "sitemap-validator": "sitemap",
  "redirect-checker": "redirects",
  "http-header-checker": "headers",
  "ssl-certificate-checker": "ssl",
  "dns-lookup": "dns",
};

export function isMigratedWebTool(slug: string): slug is WebToolSlug {
  return WEB_TOOL_SLUGS.has(slug as WebToolSlug);
}

export function remoteCheckForToolSlug(slug: WebToolSlug): RemoteCheckSlug | null {
  return REMOTE_CHECK_BY_TOOL[slug] ?? null;
}

export function buildUtmUrl(input: UtmInput): string {
  let url: URL;
  try {
    url = new URL(input.baseUrl);
  } catch {
    throw new WebProcessingError("Enter a valid absolute URL.", "invalid-url");
  }

  const entries: [string, string | undefined][] = [
    ["utm_source", input.source],
    ["utm_medium", input.medium],
    ["utm_campaign", input.campaign],
    ["utm_term", input.term],
    ["utm_content", input.content],
  ];

  for (const [key, value] of entries) {
    const trimmed = value?.trim();
    if (trimmed) url.searchParams.set(key, trimmed);
  }

  return url.toString();
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("\"", "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

export function buildMetaTags(input: MetaInput): string {
  const title = input.title.trim();
  const description = input.description.trim();
  const canonical = input.canonical.trim();
  const image = input.image?.trim();
  const siteName = input.siteName?.trim();

  if (!title || !description) throw new WebProcessingError("Title and description are required.", "required-fields");
  try {
    new URL(canonical);
    if (image) new URL(image);
  } catch {
    throw new WebProcessingError("Enter valid canonical and image URLs.", "invalid-url");
  }

  const tags = [
    `<title>${escapeHtml(title)}</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<link rel="canonical" href="${escapeHtml(canonical)}">`,
    `<meta name="robots" content="${input.noindex ? "noindex, nofollow" : "index, follow"}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(canonical)}">`,
    `<meta property="og:type" content="website">`,
  ];

  if (siteName) tags.push(`<meta property="og:site_name" content="${escapeHtml(siteName)}">`);
  if (image) tags.push(`<meta property="og:image" content="${escapeHtml(image)}">`);

  return tags.join("\n");
}

export function buildHreflangTags(rows: HreflangRow[], xDefault?: string): string {
  if (rows.length < 2) {
    throw new WebProcessingError("At least two language URLs are required.", "not-enough-locales");
  }

  const seen = new Set<string>();
  const tags = rows.map((row) => {
    const code = row.locale.trim();
    if (!/^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(code)) {
      throw new WebProcessingError(`Invalid language code: ${code}`, "invalid-locale-code");
    }
    if (seen.has(code)) {
      throw new WebProcessingError(`Duplicate language code: ${code}`, "duplicate-locale-code");
    }
    seen.add(code);

    let href: string;
    try {
      href = new URL(row.url.trim()).toString();
    } catch {
      throw new WebProcessingError(`Invalid URL for ${code}.`, "invalid-url");
    }
    return `<link rel="alternate" hreflang="${code}" href="${escapeHtml(href)}">`;
  });

  const defaultUrl = xDefault?.trim();
  if (defaultUrl) {
    try {
      tags.push(`<link rel="alternate" hreflang="x-default" href="${escapeHtml(new URL(defaultUrl).toString())}">`);
    } catch {
      throw new WebProcessingError("Invalid x-default URL.", "invalid-url");
    }
  }

  return tags.join("\n");
}

// JWT 使用 Base64URL，无填充且可包含 Unicode；这里先补齐 padding，再按 UTF-8 字节解码。
function decodeBase64Url(value: string): string {
  const normalized = value.replaceAll("-", "+").replaceAll("_", "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  if (typeof atob !== "function") throw new WebProcessingError("Base64 decoding is not available.", "base64-unavailable");
  try {
    const binary = atob(normalized);
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  } catch {
    throw new WebProcessingError("Invalid Base64URL segment.", "invalid-base64url");
  }
}

export function decodeJwt(token: string): JwtDecodeResult {
  const parts = token.trim().split(".");
  if (parts.length !== 3) throw new WebProcessingError("A JWT must contain three segments.", "invalid-jwt");

  try {
    const header = JSON.parse(decodeBase64Url(parts[0])) as Record<string, unknown>;
    const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    const expired = typeof payload.exp === "number" ? payload.exp * 1000 < Date.now() : false;
    return { header, payload, signature: parts[2], expired };
  } catch (error) {
    if (error instanceof WebProcessingError) throw error;
    throw new WebProcessingError("The JWT header or payload is not valid JSON.", "invalid-jwt-json");
  }
}

function parseIpv4(ip: string): number {
  const parts = ip.split(".");
  if (parts.length !== 4 || parts.some((part) => !/^\d{1,3}$/.test(part))) {
    throw new WebProcessingError("Enter a valid IPv4 address.", "invalid-ipv4");
  }

  const numbers = parts.map(Number);
  if (numbers.some((part) => part < 0 || part > 255)) {
    throw new WebProcessingError("Enter a valid IPv4 address.", "invalid-ipv4");
  }

  return numbers.reduce((value, part) => (value * 256 + part) >>> 0, 0) >>> 0;
}

function formatIpv4(value: number): string {
  return [24, 16, 8, 0].map((shift) => (value >>> shift) & 255).join(".");
}

export function calculateSubnet(input: string): SubnetResult {
  const [ipText, prefixText] = input.trim().split("/");
  const prefix = Number(prefixText);
  if (!Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
    throw new WebProcessingError("CIDR prefix must be between 0 and 32.", "invalid-prefix");
  }

  // 通过无符号 32 位位运算计算网络段，避免广播地址落入有符号整数的负值区间。
  const ip = parseIpv4(ipText);
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const network = (ip & mask) >>> 0;
  const broadcast = (network | (~mask >>> 0)) >>> 0;
  const total = 2 ** (32 - prefix);
  const usable = prefix >= 31 ? total : Math.max(0, total - 2);

  return {
    ip: formatIpv4(ip),
    prefix,
    mask: formatIpv4(mask),
    network: formatIpv4(network),
    broadcast: formatIpv4(broadcast),
    firstHost: formatIpv4(prefix >= 31 ? network : (network + 1) >>> 0),
    lastHost: formatIpv4(prefix >= 31 ? broadcast : (broadcast - 1) >>> 0),
    total,
    usable,
  };
}

export function generateUuidV4(): string {
  const webCrypto = globalThis.crypto;
  if (typeof webCrypto?.randomUUID === "function") return webCrypto.randomUUID();
  if (typeof webCrypto?.getRandomValues !== "function") {
    throw new WebProcessingError("Secure random generation is not available.", "crypto-unavailable");
  }

  const bytes = new Uint8Array(16);
  webCrypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0"));
  return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10, 16).join("")}`;
}

export function generateUuidList(count: number): string[] {
  const normalized = Number.isFinite(count) ? count : 1;
  const safeCount = Math.max(1, Math.min(100, Math.floor(normalized)));
  return Array.from({ length: safeCount }, () => generateUuidV4());
}

export async function hashText(value: string, algorithm: "SHA-256" | "SHA-384" | "SHA-512"): Promise<string> {
  const webCrypto = globalThis.crypto;
  if (!webCrypto?.subtle) throw new WebProcessingError("Web Crypto digest is not available.", "crypto-unavailable");
  const digest = await webCrypto.subtle.digest(algorithm, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

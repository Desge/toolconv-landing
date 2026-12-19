import { lookup, resolve4, resolve6, resolveCname, resolveMx } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP } from "node:net";
import tls from "node:tls";
import type { CheckResult, RemoteCheckSlug } from "@/lib/web-processing";

const USER_AGENT = "ToolConvWebChecker/1.0 (+https://toolconv.com/)";
const REQUEST_TIMEOUT_MS = 6_000;
const MAX_REDIRECTS = 10;
const RATE_LIMIT_WINDOW_MS = 60_000;
const SINGLE_CHECK_LIMIT = 30;
// 限流桶数量上限，防止大量伪造/轮换 IP 头导致 Map 无界增长。
export const RATE_LIMIT_MAX_BUCKETS = 10_000;
const MAX_DOMAIN_CONCURRENT = 3;
const CACHE_TTL_MS_MIN = 60_000;
const CACHE_TTL_MS_MAX = 300_000;

interface RateBucket {
  count: number;
  resetAt: number;
}

interface SafeTarget {
  url: URL;
  hostname: string;
  addresses: Array<{ address: string; family: number }>;
}

interface HttpResponse {
  status: number;
  headers: Record<string, string>;
  body: string;
  durationMs: number;
  truncated: boolean;
}

interface HttpHop {
  url: string;
  status: number;
  location?: string;
  durationMs: number;
}

interface HttpInspection {
  finalUrl: string;
  hops: HttpHop[];
  response: HttpResponse;
}

const singleCheckBuckets = new Map<string, RateBucket>();
const domainConcurrency = new Map<string, number>();
const resultCache = new Map<string, { result: CheckResult; expiresAt: number }>();

function pruneExpiredBuckets(now: number): void {
  for (const [key, bucket] of singleCheckBuckets) if (now > bucket.resetAt) singleCheckBuckets.delete(key);
}

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  pruneExpiredBuckets(now);
  for (const [key, val] of resultCache) if (now > val.expiresAt) resultCache.delete(key);
}, 300_000);
cleanupTimer.unref?.();

export class PublicCheckError extends Error {
  constructor(message: string, public readonly statusCode = 400) {
    super(message);
    this.name = "PublicCheckError";
  }
}

function firstHeaderValue(value: string | null): string {
  if (!value) return "";
  return value.split(",")[0].trim().slice(0, 64);
}

// Vercel 会覆盖 X-Forwarded-For 且提供 x-vercel-forwarded-for / x-real-ip（见 Vercel Request headers 文档），
// 优先使用平台可靠头，缺失时再回退 X-Forwarded-For 首段（本地或自建部署）。
export function getClientIp(request: Pick<Request, "headers">): string {
  return firstHeaderValue(request.headers.get("x-vercel-forwarded-for"))
    || firstHeaderValue(request.headers.get("x-real-ip"))
    || firstHeaderValue(request.headers.get("x-forwarded-for"))
    || "unknown";
}

function checkRateLimit(ip: string): void {
  const now = Date.now();
  let bucket = singleCheckBuckets.get(ip);
  if (!bucket || now > bucket.resetAt) {
    if (!bucket && singleCheckBuckets.size >= RATE_LIMIT_MAX_BUCKETS) {
      pruneExpiredBuckets(now);
      while (singleCheckBuckets.size >= RATE_LIMIT_MAX_BUCKETS) {
        const oldest = singleCheckBuckets.keys().next().value;
        if (oldest === undefined) break;
        singleCheckBuckets.delete(oldest);
      }
    }
    bucket = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    singleCheckBuckets.set(ip, bucket);
  }
  bucket.count += 1;
  if (bucket.count > SINGLE_CHECK_LIMIT) {
    const retryAfter = Math.ceil((bucket.resetAt - now) / 1000);
    const error = new PublicCheckError(`Rate limit exceeded. Try again in ${retryAfter} seconds.`, 429) as PublicCheckError & { retryAfter: number };
    error.retryAfter = retryAfter;
    throw error;
  }
}

async function acquireDomainSlot(domain: string): Promise<void> {
  const current = domainConcurrency.get(domain) || 0;
  if (current >= MAX_DOMAIN_CONCURRENT) throw new PublicCheckError("Too many concurrent requests to this domain. Please try again shortly.", 429);
  domainConcurrency.set(domain, current + 1);
}

function releaseDomainSlot(domain: string): void {
  const current = domainConcurrency.get(domain) || 0;
  domainConcurrency.set(domain, Math.max(0, current - 1));
}

function getCachedResult(cacheKey: string): CheckResult | null {
  const entry = resultCache.get(cacheKey);
  if (entry && Date.now() < entry.expiresAt) return entry.result;
  if (entry) resultCache.delete(cacheKey);
  return null;
}

function setCachedResult(cacheKey: string, result: CheckResult): void {
  const ttl = result.status === "pass" ? CACHE_TTL_MS_MAX : CACHE_TTL_MS_MIN;
  resultCache.set(cacheKey, { result, expiresAt: Date.now() + ttl });
}

function normalizeInput(input: string): string {
  const trimmed = input.trim();
  if (!trimmed) throw new PublicCheckError("Enter a public website URL.");
  if (trimmed.length > 2_048) throw new PublicCheckError("The URL is too long.");
  return /^[a-z][a-z\d+.-]*:/i.test(trimmed) ? trimmed : `https://${trimmed}`;
}

function isPrivateIpv4(address: string): boolean {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4) return true;
  const [a, b] = parts;
  return a === 0
    || a === 10
    || a === 127
    || a >= 224
    || (a === 169 && b === 254)
    || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168)
    || (a === 100 && b >= 64 && b <= 127)
    || (a === 198 && (b === 18 || b === 19));
}

export function isBlockedAddress(address: string): boolean {
  const normalized = address.toLowerCase().replace(/^\[|\]$/g, "");
  const family = isIP(normalized);
  if (family === 4) return isPrivateIpv4(normalized);
  if (family === 6) {
    const mapped = normalized.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/)?.[1];
    return Boolean(mapped && isPrivateIpv4(mapped))
      || normalized === "::"
      || normalized === "::1"
      || normalized.startsWith("fc")
      || normalized.startsWith("fd")
      || normalized.startsWith("fe8")
      || normalized.startsWith("fe9")
      || normalized.startsWith("fea")
      || normalized.startsWith("feb")
      || normalized.startsWith("ff");
  }
  return true;
}

export async function resolveSafeTarget(input: string): Promise<SafeTarget> {
  let url: URL;
  try {
    url = new URL(normalizeInput(input));
  } catch {
    throw new PublicCheckError("Enter a complete HTTP or HTTPS URL.");
  }
  if (!["http:", "https:"].includes(url.protocol)) throw new PublicCheckError("Only HTTP and HTTPS URLs are supported.");
  if (url.username || url.password) throw new PublicCheckError("URLs containing credentials are not supported.");
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  if (!["80", "443"].includes(port)) throw new PublicCheckError("Only standard HTTP and HTTPS ports can be checked.");
  const hostname = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (hostname === "localhost" || hostname.endsWith(".localhost") || hostname.endsWith(".local") || hostname.endsWith(".internal")) {
    throw new PublicCheckError("Private and local network addresses cannot be checked.");
  }

  let addresses: SafeTarget["addresses"];
  if (isIP(hostname)) {
    addresses = [{ address: hostname, family: isIP(hostname) }];
  } else {
    try {
      addresses = await lookup(hostname, { all: true, verbatim: true });
    } catch {
      throw new PublicCheckError("The domain could not be resolved.", 422);
    }
  }
  if (!addresses.length) throw new PublicCheckError("The domain did not resolve to an address.", 422);
  if (addresses.some((item) => isBlockedAddress(item.address))) throw new PublicCheckError("Private and local network addresses cannot be checked.");
  url.hash = "";
  return { url, hostname, addresses };
}

function headerRecord(headers: http.IncomingHttpHeaders): Record<string, string> {
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(headers)) {
    if (Array.isArray(value)) result[key] = value.join(", ");
    else if (value !== undefined) result[key] = String(value);
  }
  return result;
}

function requestTarget(target: SafeTarget, method: "HEAD" | "GET", maxBytes = 0): Promise<HttpResponse> {
  const started = Date.now();
  const ip = target.addresses[0];
  const transport = target.url.protocol === "https:" ? https : http;
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback: () => void) => {
      if (!settled) {
        settled = true;
        callback();
      }
    };
    const req = transport.request({
      protocol: target.url.protocol,
      hostname: target.hostname,
      port: target.url.port || undefined,
      path: `${target.url.pathname}${target.url.search}`,
      method,
      headers: { "user-agent": USER_AGENT, accept: "*/*", "accept-encoding": "identity" },
      servername: target.url.protocol === "https:" && !isIP(target.hostname) ? target.hostname : undefined,
      // DNS 已经在 resolveSafeTarget 中校验，这里固定解析结果，避免重绑定绕过内网拦截。
      lookup: (_hostname: string, options: unknown, callback: (err: NodeJS.ErrnoException | null, address: string | Array<{ address: string; family: number }>, family?: number) => void) => {
        if (typeof options === "object" && options && "all" in options && (options as { all?: boolean }).all) callback(null, [ip]);
        else callback(null, ip.address, ip.family);
      },
    }, (res) => {
      const chunks: Buffer[] = [];
      let size = 0;
      let truncated = false;
      res.on("data", (chunk: Buffer) => {
        if (method === "HEAD") return;
        size += chunk.length;
        if (size <= maxBytes) chunks.push(chunk);
        else {
          truncated = true;
          res.destroy();
          finish(() => resolve({ status: res.statusCode || 0, headers: headerRecord(res.headers), body: Buffer.concat(chunks).toString("utf8"), durationMs: Date.now() - started, truncated }));
        }
      });
      res.on("end", () => finish(() => resolve({ status: res.statusCode || 0, headers: headerRecord(res.headers), body: Buffer.concat(chunks).toString("utf8"), durationMs: Date.now() - started, truncated })));
      res.on("error", (error) => finish(() => reject(error)));
    });
    req.setTimeout(REQUEST_TIMEOUT_MS, () => req.destroy(new Error("The connection timed out.")));
    req.on("error", (error) => finish(() => reject(error)));
    req.end();
  });
}

async function inspectHttp(initial: SafeTarget): Promise<HttpInspection> {
  const hops: HttpHop[] = [];
  let target = initial;
  for (let index = 0; index <= MAX_REDIRECTS; index += 1) {
    let response = await requestTarget(target, "HEAD");
    if (response.status === 405 || response.status === 501) response = await requestTarget(target, "GET", 64 * 1024);
    const location = response.headers.location;
    hops.push({ url: target.url.toString(), status: response.status, location, durationMs: response.durationMs });
    if (response.status >= 300 && response.status < 400) {
      if (!location) throw new PublicCheckError(`HTTP ${response.status} did not include a Location header.`, 422);
      if (index === MAX_REDIRECTS) throw new PublicCheckError(`More than ${MAX_REDIRECTS} redirects were detected.`, 422);
      target = await resolveSafeTarget(new URL(location, target.url).toString());
      continue;
    }
    return { finalUrl: target.url.toString(), hops, response };
  }
  throw new PublicCheckError("The redirect chain could not be completed.", 422);
}

export function robotsRuleMatches(pattern: string, path: string): boolean {
  if (!pattern) return false;
  const anchored = pattern.endsWith("$");
  const source = pattern.replace(/\$$/, "").split("*").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join(".*");
  return new RegExp(`^${source}${anchored ? "$" : ""}`).test(path);
}

async function checkRobots(target: SafeTarget, userAgent = "Googlebot"): Promise<CheckResult> {
  const robotsUrl = new URL("/robots.txt", target.url);
  const robotsTarget: SafeTarget = { ...target, url: robotsUrl };
  const response = await requestTarget(robotsTarget, "GET", 512 * 1024);
  if (response.status === 404) return { key: "robots", title: "Robots.txt", status: "warning", summary: "No robots.txt file was found; crawling is allowed by default.", details: { url: robotsUrl.toString(), httpStatus: 404 } };
  if (response.status < 200 || response.status >= 300) return { key: "robots", title: "Robots.txt", status: "warning", summary: `robots.txt returned HTTP ${response.status}.`, details: { url: robotsUrl.toString(), httpStatus: response.status } };
  if (response.truncated) return { key: "robots", title: "Robots.txt", status: "warning", summary: "The file is larger than 512 KB and was only partially checked." };

  const groups: Array<{ agents: string[]; rules: Array<{ type: "allow" | "disallow"; value: string }> }> = [];
  let group = { agents: [] as string[], rules: [] as Array<{ type: "allow" | "disallow"; value: string }> };
  for (const raw of response.body.split(/\r?\n/)) {
    const line = raw.replace(/#.*$/, "").trim();
    if (!line.includes(":")) continue;
    const [rawKey, ...rest] = line.split(":");
    const key = rawKey.trim().toLowerCase();
    const value = rest.join(":").trim();
    if (key === "user-agent") {
      if (group.rules.length) {
        groups.push(group);
        group = { agents: [], rules: [] };
      }
      group.agents.push(value.toLowerCase());
    } else if ((key === "allow" || key === "disallow") && group.agents.length) {
      group.rules.push({ type: key, value });
    }
  }
  if (group.agents.length) groups.push(group);

  const ua = userAgent.toLowerCase();
  const exact = groups.filter((item) => item.agents.some((agent) => ua.includes(agent) && agent !== "*"));
  const selected = exact.length ? exact : groups.filter((item) => item.agents.includes("*"));
  const path = `${target.url.pathname}${target.url.search}`;
  const matched = selected.flatMap((item) => item.rules)
    .filter((rule) => rule.value && robotsRuleMatches(rule.value, path))
    .sort((a, b) => b.value.length - a.value.length || Number(b.type === "allow") - Number(a.type === "allow"))[0];
  const allowed = !matched || matched.type === "allow";
  return {
    key: "robots",
    title: "Robots.txt",
    status: allowed ? "pass" : "warning",
    summary: allowed ? `${userAgent} is allowed to crawl this path.` : `${userAgent} is blocked from this path.`,
    details: { url: robotsUrl.toString(), path, userAgent, matchedRule: matched ? `${matched.type}: ${matched.value}` : "No matching rule", allowed },
  };
}

async function checkSitemap(target: SafeTarget): Promise<CheckResult> {
  const sitemapUrl = target.url.pathname.toLowerCase().endsWith(".xml") ? target.url : new URL("/sitemap.xml", target.url);
  const sitemapTarget: SafeTarget = { ...target, url: sitemapUrl };
  const response = await requestTarget(sitemapTarget, "GET", 1_200_000);
  if (response.status === 404) return { key: "sitemap", title: "Sitemap", status: "warning", summary: "No sitemap.xml file was found at the default location.", details: { url: sitemapUrl.toString(), httpStatus: 404 } };
  if (response.status < 200 || response.status >= 300) return { key: "sitemap", title: "Sitemap", status: "error", summary: `The sitemap returned HTTP ${response.status}.`, details: { url: sitemapUrl.toString(), httpStatus: response.status } };
  if (response.truncated) return { key: "sitemap", title: "Sitemap", status: "warning", summary: "The sitemap exceeds the 1.2 MB online validation limit.", details: { url: sitemapUrl.toString() } };

  const body = response.body.trim();
  const kind = /<sitemapindex[\s>]/i.test(body) ? "sitemap index" : /<urlset[\s>]/i.test(body) ? "URL set" : null;
  const locations = body.match(/<loc(?:\s[^>]*)?>[\s\S]*?<\/loc>/gi)?.length || 0;
  if (!kind) return { key: "sitemap", title: "Sitemap", status: "error", summary: "The response is not a valid sitemap URL set or sitemap index.", details: { url: sitemapUrl.toString() } };
  return { key: "sitemap", title: "Sitemap", status: locations ? "pass" : "warning", summary: locations ? `${locations.toLocaleString("en")} locations found in the ${kind}.` : `The ${kind} contains no <loc> entries.`, details: { url: sitemapUrl.toString(), kind, locations } };
}

function redirectsResult(inspection: HttpInspection): CheckResult {
  const redirects = inspection.hops.length - 1;
  const downgraded = inspection.hops.some((hop, index) => hop.url.startsWith("https:") && inspection.hops[index + 1]?.url.startsWith("http:"));
  const status: CheckResult["status"] = downgraded || redirects > 1 ? "warning" : "pass";
  return {
    key: "redirects",
    title: "Redirects",
    status,
    summary: downgraded ? "The chain downgrades from HTTPS to HTTP." : redirects === 0 ? "No redirects; the target responded directly." : redirects === 1 ? "One redirect leads to the final URL." : `${redirects} redirects were followed before the final URL.`,
    details: { finalUrl: inspection.finalUrl, hops: inspection.hops },
  };
}

function headersResult(inspection: HttpInspection): CheckResult {
  const headers = inspection.response.headers;
  const recommended = ["content-security-policy", "x-content-type-options", ...(inspection.finalUrl.startsWith("https:") ? ["strict-transport-security"] : [])];
  const missing = recommended.filter((key) => !headers[key]);
  return {
    key: "headers",
    title: "HTTP headers",
    status: inspection.response.status >= 400 ? "warning" : missing.length ? "warning" : "pass",
    summary: `HTTP ${inspection.response.status}${missing.length ? ` · ${missing.length} recommended security headers missing` : ""}.`,
    details: { finalUrl: inspection.finalUrl, status: inspection.response.status, headers, missingRecommendations: missing },
  };
}

async function checkSsl(target: SafeTarget): Promise<CheckResult> {
  if (target.url.protocol !== "https:") return { key: "ssl", title: "SSL certificate", status: "warning", summary: "The URL uses HTTP, so no TLS certificate was checked." };
  const address = target.addresses[0];
  return new Promise((resolve) => {
    const socket = tls.connect({ host: address.address, port: 443, servername: isIP(target.hostname) ? undefined : target.hostname, rejectUnauthorized: false, timeout: REQUEST_TIMEOUT_MS }, () => {
      const certificate = socket.getPeerCertificate();
      const validTo = certificate.valid_to ? new Date(certificate.valid_to) : null;
      const days = validTo ? Math.ceil((validTo.getTime() - Date.now()) / 86_400_000) : null;
      const authorized = socket.authorized;
      const status: CheckResult["status"] = authorized && days !== null && days > 14 ? "pass" : "warning";
      resolve({
        key: "ssl",
        title: "SSL certificate",
        status,
        summary: authorized ? (days === null ? "A valid TLS certificate was presented." : days >= 0 ? `Certificate is valid for ${days} more days.` : "The certificate has expired.") : `TLS authorization failed: ${socket.authorizationError || "unknown reason"}.`,
        details: { authorized, authorizationError: socket.authorizationError || null, subject: certificate.subject || null, issuer: certificate.issuer || null, validFrom: certificate.valid_from || null, validTo: certificate.valid_to || null, subjectAltName: certificate.subjectaltname || null },
      });
      socket.end();
    });
    socket.on("timeout", () => {
      socket.destroy();
      resolve({ key: "ssl", title: "SSL certificate", status: "error", summary: "The TLS handshake timed out." });
    });
    socket.on("error", (error) => resolve({ key: "ssl", title: "SSL certificate", status: "error", summary: `TLS connection failed: ${error.message}` }));
  });
}

async function checkDns(target: SafeTarget): Promise<CheckResult> {
  const [a, aaaa, cname, mx] = await Promise.allSettled([resolve4(target.hostname), resolve6(target.hostname), resolveCname(target.hostname), resolveMx(target.hostname)]);
  const value = <T,>(result: PromiseSettledResult<T>) => result.status === "fulfilled" ? result.value : [];
  const records = { A: value(a), AAAA: value(aaaa), CNAME: value(cname), MX: value(mx) };
  const count = Object.values(records).reduce((total, list) => total + list.length, 0);
  return {
    key: "dns",
    title: "DNS records",
    status: count ? "pass" : "warning",
    summary: count ? `${count} public DNS records resolved.` : "The domain resolved for the check, but no selected record types were returned.",
    details: { hostname: target.hostname, records },
  };
}

export async function runSingleCheck(slug: RemoteCheckSlug, input: string, options: { userAgent?: string; request?: Request } = {}): Promise<CheckResult> {
  if (options.request) checkRateLimit(getClientIp(options.request));
  const target = await resolveSafeTarget(input);
  const cacheKey = `${slug}:${target.url.toString()}`;
  const cached = getCachedResult(cacheKey);
  if (cached) return cached;

  await acquireDomainSlot(target.hostname);
  try {
    let result: CheckResult;
    switch (slug) {
      case "robots":
        result = await checkRobots(target, options.userAgent);
        break;
      case "sitemap":
        result = await checkSitemap(target);
        break;
      case "redirects":
        result = redirectsResult(await inspectHttp(target));
        break;
      case "headers":
        result = headersResult(await inspectHttp(target));
        break;
      case "ssl":
        result = await checkSsl(target);
        break;
      case "dns":
        result = await checkDns(target);
        break;
      default:
        throw new PublicCheckError("Unknown website check.", 404);
    }
    setCachedResult(cacheKey, result);
    return result;
  } finally {
    releaseDomainSlot(target.hostname);
  }
}

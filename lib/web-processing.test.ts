import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import {
  buildHreflangTags,
  buildMetaTags,
  buildUtmUrl,
  calculateSubnet,
  decodeJwt,
  formatDurationCountdown,
  formatLocalDateTime,
  generateUuidList,
  getJwtClaimInfo,
  hashText,
  inspectJwtTimestamps,
  isMigratedWebTool,
  remoteCheckForToolSlug,
} from "./web-processing";

test("isMigratedWebTool recognizes migrated web tools", () => {
  assert.equal(isMigratedWebTool("utm-builder"), true);
  assert.equal(isMigratedWebTool("open-graph-preview"), true);
  assert.equal(isMigratedWebTool("dns-lookup"), true);
  assert.equal(isMigratedWebTool("pdf-compress"), false);
});

test("remoteCheckForToolSlug maps server-side website checks", () => {
  assert.equal(remoteCheckForToolSlug("robots-txt-tester"), "robots");
  assert.equal(remoteCheckForToolSlug("http-header-checker"), "headers");
  assert.equal(remoteCheckForToolSlug("utm-builder"), null);
});

test("buildUtmUrl preserves existing parameters and adds campaign fields", () => {
  const value = buildUtmUrl({
    baseUrl: "https://example.com/pricing?plan=pro",
    source: " newsletter ",
    medium: "email",
    campaign: "summer",
    term: "",
    content: "hero",
  });
  const url = new URL(value);
  assert.equal(url.searchParams.get("plan"), "pro");
  assert.equal(url.searchParams.get("utm_source"), "newsletter");
  assert.equal(url.searchParams.get("utm_medium"), "email");
  assert.equal(url.searchParams.get("utm_campaign"), "summer");
  assert.equal(url.searchParams.has("utm_term"), false);
  assert.equal(url.searchParams.get("utm_content"), "hero");
});

test("buildUtmUrl rejects invalid URLs", () => {
  assert.throws(() => buildUtmUrl({ baseUrl: "example", source: "s", medium: "m", campaign: "c" }), /valid absolute URL/);
});

test("buildMetaTags escapes user values and includes optional tags", () => {
  const tags = buildMetaTags({
    title: "A & \"B\"",
    description: "<fast>",
    canonical: "https://example.com/page",
    image: "https://example.com/og.png",
    siteName: "ToolConv",
    noindex: true,
  });
  assert.match(tags, /A &amp; &quot;B&quot;/);
  assert.match(tags, /&lt;fast&gt;/);
  assert.match(tags, /og:image/);
  assert.match(tags, /noindex, nofollow/);
});

test("buildMetaTags rejects missing required fields", () => {
  assert.throws(() => buildMetaTags({ title: "", description: "D", canonical: "https://example.com" }), /required/);
});

test("buildHreflangTags validates locale codes and includes x-default", () => {
  const tags = buildHreflangTags([
    { locale: "en", url: "https://example.com/" },
    { locale: "zh-CN", url: "https://example.com/zh/" },
  ], "https://example.com/");
  assert.match(tags, /hreflang="zh-CN"/);
  assert.match(tags, /hreflang="x-default"/);
});

test("buildHreflangTags rejects duplicate and invalid locale rows", () => {
  assert.throws(() => buildHreflangTags([{ locale: "en", url: "https://a.com" }]), /two language/);
  assert.throws(() => buildHreflangTags([{ locale: "en", url: "https://a.com" }, { locale: "en", url: "https://b.com" }]), /Duplicate/);
  assert.throws(() => buildHreflangTags([{ locale: "123", url: "https://a.com" }, { locale: "en", url: "https://b.com" }]), /Invalid language/);
});

test("calculateSubnet returns network and usable range", () => {
  assert.deepEqual(calculateSubnet("192.168.1.42/24"), {
    ip: "192.168.1.42",
    prefix: 24,
    mask: "255.255.255.0",
    network: "192.168.1.0",
    broadcast: "192.168.1.255",
    firstHost: "192.168.1.1",
    lastHost: "192.168.1.254",
    total: 256,
    usable: 254,
  });
});

test("calculateSubnet handles /31, /32, and rejects invalid input", () => {
  assert.equal(calculateSubnet("10.0.0.0/31").usable, 2);
  assert.equal(calculateSubnet("10.0.0.1/32").firstHost, "10.0.0.1");
  assert.throws(() => calculateSubnet("999.0.0.1/24"), /valid IPv4/);
  assert.throws(() => calculateSubnet("10.0.0.1/33"), /between 0 and 32/);
});

test("decodeJwt decodes header and payload and detects expiration", () => {
  const encoded = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const result = decodeJwt(`${encoded({ alg: "HS256" })}.${encoded({ sub: "123", exp: 1 })}.signature`);
  assert.equal(result.header.alg, "HS256");
  assert.equal(result.payload.sub, "123");
  assert.equal(result.expired, true);
});

test("decodeJwt rejects wrong segment count", () => {
  assert.throws(() => decodeJwt("a.b"), /three segments/);
});

test("generateUuidList clamps count and returns UUID v4 values", () => {
  const values = generateUuidList(150);
  assert.equal(values.length, 100);
  assert.match(values[0], /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  assert.equal(generateUuidList(Number.NaN).length, 1);
});

test("hashText generates SHA digests", async () => {
  const value = "ToolConv Web";
  assert.equal(await hashText(value, "SHA-256"), createHash("sha256").update(value).digest("hex"));
});

test("inspectJwtTimestamps evaluates expired, valid, not-yet-valid, and no-expiry states", () => {
  const nowMs = Date.UTC(2026, 0, 1, 12, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);

  const expired = inspectJwtTimestamps({ iat: nowSec - 600, exp: nowSec - 60 }, nowMs);
  assert.equal(expired.overallStatus, "expired");
  assert.equal(expired.expiresInMs, -60_000);
  assert.equal(expired.claims.length, 2);

  const active = inspectJwtTimestamps({ iat: nowSec - 100, nbf: nowSec - 10, exp: nowSec + 3600 }, nowMs);
  assert.equal(active.overallStatus, "valid");
  assert.equal(active.expiresInMs, 3_600_000);

  const future = inspectJwtTimestamps({ nbf: nowSec + 300, exp: nowSec + 3600 }, nowMs);
  assert.equal(future.overallStatus, "not-yet-valid");
  assert.equal(future.notBeforeInMs, 300_000);

  const noExpiry = inspectJwtTimestamps({ sub: "user-1", iat: nowSec - 10, exp: "invalid" }, nowMs);
  assert.equal(noExpiry.overallStatus, "no-expiry");
  assert.equal(noExpiry.expiresInMs, null);
  assert.equal(noExpiry.claims.length, 1);
});

test("formatDurationCountdown and formatLocalDateTime format bilingual readable values", () => {
  assert.equal(formatDurationCountdown(90_000, "en"), "1m 30s");
  assert.equal(formatDurationCountdown(-90_061_000, "en"), "1d 1h 1m 1s");
  assert.equal(formatDurationCountdown(3_665_000, "zh"), "1小时 1分 5秒");
  assert.equal(formatDurationCountdown(8_000, "zh"), "8秒");

  const localEn = formatLocalDateTime(1719792000, "en");
  const localZh = formatLocalDateTime(1719792000, "zh");
  assert.ok(localEn.includes("2024"));
  assert.ok(localZh.includes("2024"));
});

test("getJwtClaimInfo exposes bilingual descriptions for standard claims", () => {
  const exp = getJwtClaimInfo("exp");
  assert.ok(exp);
  assert.equal(exp.label.en, "Expiration Time");
  assert.equal(exp.label.zh, "过期时间");
  assert.equal(getJwtClaimInfo("custom_unknown_claim"), null);
});

import assert from "node:assert/strict";
import test from "node:test";
import { PublicCheckError, RATE_LIMIT_MAX_BUCKETS, getClientIp, isBlockedAddress, resolveSafeTarget, robotsRuleMatches, runSingleCheck } from "./web-remote-checks";

test("isBlockedAddress rejects local, private, and special addresses", () => {
  assert.equal(isBlockedAddress("127.0.0.1"), true);
  assert.equal(isBlockedAddress("10.0.0.1"), true);
  assert.equal(isBlockedAddress("169.254.169.254"), true);
  assert.equal(isBlockedAddress("::1"), true);
  assert.equal(isBlockedAddress("fc00::1"), true);
  assert.equal(isBlockedAddress("8.8.8.8"), false);
});

test("resolveSafeTarget rejects unsupported or private targets before outbound checks", async () => {
  await assert.rejects(resolveSafeTarget("localhost"), /Private and local/);
  await assert.rejects(resolveSafeTarget("http://127.0.0.1"), /Private and local/);
  await assert.rejects(resolveSafeTarget("https://user:pass@example.com"), /credentials/);
  await assert.rejects(resolveSafeTarget("https://example.com:8443"), /standard/);
  await assert.rejects(resolveSafeTarget("ftp://example.com"), /HTTP and HTTPS/);
});

test("robotsRuleMatches supports wildcards and anchored rules", () => {
  assert.equal(robotsRuleMatches("/private", "/private/page"), true);
  assert.equal(robotsRuleMatches("/file-*.pdf$", "/file-report.pdf"), true);
  assert.equal(robotsRuleMatches("/file-*.pdf$", "/file-report.pdf?download=1"), false);
  assert.equal(robotsRuleMatches("/admin", "/public/admin"), false);
});

test("getClientIp prefers platform headers and falls back to the first forwarded hop", () => {
  const withAll = new Request("http://localhost/", {
    headers: {
      "x-vercel-forwarded-for": "192.0.2.10, 10.0.0.1",
      "x-real-ip": "203.0.113.20",
      "x-forwarded-for": "198.51.100.30",
    },
  });
  assert.equal(getClientIp(withAll), "192.0.2.10");

  const realIp = new Request("http://localhost/", {
    headers: { "x-real-ip": "203.0.113.20", "x-forwarded-for": "198.51.100.30" },
  });
  assert.equal(getClientIp(realIp), "203.0.113.20");

  const forwarded = new Request("http://localhost/", {
    headers: { "x-forwarded-for": " 198.51.100.30 , 10.0.0.2", "x-vercel-forwarded-for": "  " },
  });
  assert.equal(getClientIp(forwarded), "198.51.100.30");

  assert.equal(getClientIp(new Request("http://localhost/")), "unknown");
  const longValue = new Request("http://localhost/", { headers: { "x-real-ip": "x".repeat(100) } });
  assert.equal(getClientIp(longValue).length, 64);
});

async function rateLimitOutcome(request: Request) {
  try {
    await runSingleCheck("robots", "", { request });
    return 200;
  } catch (error) {
    return error instanceof PublicCheckError ? error.statusCode : 500;
  }
}

test("rate limit uses the trusted platform IP even when x-forwarded-for rotates", async () => {
  const trusted = "192.0.2.77";
  for (let i = 0; i < 30; i += 1) {
    const request = new Request("http://localhost/api/check/robots/", {
      method: "POST",
      headers: { "x-vercel-forwarded-for": trusted, "x-forwarded-for": `198.51.100.${i}` },
    });
    assert.equal(await rateLimitOutcome(request), 400);
  }
  const blocked = new Request("http://localhost/api/check/robots/", {
    method: "POST",
    headers: { "x-vercel-forwarded-for": trusted, "x-forwarded-for": "203.0.113.250" },
  });
  assert.equal(await rateLimitOutcome(blocked), 429);
  try {
    await runSingleCheck("robots", "", { request: blocked });
    assert.fail("expected rate limit error");
  } catch (error) {
    assert.ok(error instanceof PublicCheckError);
    assert.match(error.message, /Rate limit exceeded/);
    assert.ok((error as PublicCheckError & { retryAfter?: number }).retryAfter && (error as PublicCheckError & { retryAfter?: number }).retryAfter! > 0);
  }

  const otherClient = new Request("http://localhost/api/check/robots/", {
    method: "POST",
    headers: { "x-vercel-forwarded-for": "192.0.2.78", "x-forwarded-for": "203.0.113.250" },
  });
  assert.equal(await rateLimitOutcome(otherClient), 400);
});

test("rate limit bucket map evicts the oldest entry after reaching capacity", async () => {
  const probeIp = "192.0.2.200";
  const probeRequest = () => new Request("http://localhost/api/check/robots/", {
    method: "POST",
    headers: { "x-vercel-forwarded-for": probeIp },
  });
  for (let i = 0; i < 30; i += 1) assert.equal(await rateLimitOutcome(probeRequest()), 400);
  assert.equal(await rateLimitOutcome(probeRequest()), 429);

  for (let i = 0; i < RATE_LIMIT_MAX_BUCKETS; i += 1) {
    const request = new Request("http://localhost/api/check/robots/", {
      method: "POST",
      headers: { "x-vercel-forwarded-for": `198.18.${Math.floor(i / 250)}.${i % 250}` },
    });
    assert.equal(await rateLimitOutcome(request), 400);
  }
  assert.equal(await rateLimitOutcome(probeRequest()), 400);
});

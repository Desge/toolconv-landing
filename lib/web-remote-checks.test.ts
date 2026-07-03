import assert from "node:assert/strict";
import test from "node:test";
import { isBlockedAddress, resolveSafeTarget, robotsRuleMatches } from "./web-remote-checks";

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

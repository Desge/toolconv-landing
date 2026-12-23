// 指南正文：JWT Structure and Debugging Checklist
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "jwt-structure-and-debugging-checklist",
  title: "JWT Structure and Debugging Checklist: Decode Header, Payload, and Claims Safely",
  navLabel: "JWT Structure & Debugging",
  description:
    "Learn the anatomy of a JSON Web Token, why production tokens must never be pasted into server-side decoders, and a checklist for debugging exp, nbf, aud, iss, and alg problems locally.",
  cluster: "dev",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 8,
  targetTools: ["/tools/jwt-decoder/", "/tools/regex-tester/"],
  blocks: [
    {
      type: "p",
      text: "A JSON Web Token looks like three random strings separated by dots, and when authentication fails it is rarely obvious whether the problem is the signature, an expired timestamp, the wrong audience, or a clock skew of a few seconds. Reading the token structure correctly turns a vague 401 into a specific finding.",
    },
    {
      type: "p",
      text: "This guide walks through the anatomy of Header.Payload.Signature, explains why you should never paste production JWTs into server-side decoders, and gives a debugging checklist for exp, nbf, aud, iss, and alg pitfalls. Decode sample tokens locally in [JWT Decoder](/tools/jwt-decoder/) and validate claim patterns or log filters with [Regex Tester](/tools/regex-tester/).",
    },
    { type: "h2", text: "Anatomy of Header.Payload.Signature" },
    {
      type: "p",
      text: "A JWT has three Base64URL-encoded parts joined by periods. The header is a JSON object describing the token type and signing algorithm, such as HS256 or RS256. The payload is a JSON object of claims: subject, issuer, audience, expiration, and application-specific fields. The signature is computed over the first two parts using a key or private key, depending on the algorithm. Crucially, decoding Base64URL reveals readable JSON without proving anything; only signature verification establishes trust.",
    },
    {
      type: "code",
      language: "text",
      caption: "JWT structure (before Base64URL decoding)",
      code: `token = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9
        .eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkFkYSIsImV4cCI6MTg5MzQ1NjAwMH0
        .signature_bytes_encoded_with_base64url

header  -> base64url decode -> {"alg":"HS256","typ":"JWT"}
payload -> base64url decode -> {"sub":"1234567890","name":"Ada","exp":1893456000}
signature -> HMAC-SHA256(header + "." + payload, secret) or RSA/ECDSA signature

Base64URL alphabet: A-Z a-z 0-9 - _   (no = padding required)
Decoding is not verification: anyone can read the JSON payload.`,
    },
    {
      type: "p",
      text: "Base64URL is Base64 with '+' replaced by '-', '/' replaced by '_', and padding '=' usually removed. When a token fails to parse, the first check is whether the string actually has three dot-separated parts and uses only Base64URL characters. Copy-paste often adds line breaks, wraps the token in quotes, or drops a trailing character; that breaks signature verification even when the claims look fine.",
    },
    {
      type: "table",
      caption: "Registered JWT claims and what each controls",
      head: ["Claim", "Meaning", "Typical mistake", "How to check"],
      rows: [
        ["iss (issuer)", "Who issued the token", "Issuer URL differs by trailing slash or environment", "Compare exact expected issuer string, including protocol and slash"],
        ["sub (subject)", "User or client id", "Swapped with email or numeric database id", "Confirm your app maps sub to the right user record"],
        ["aud (audience)", "Intended recipient service", "API accepts a token minted for another service", "Validate aud against your API identifier"],
        ["exp (expiration)", "Epoch seconds when token expires", "Compared as milliseconds or local time", "Check 10-digit seconds value and server clock"],
        ["nbf (not before)", "Epoch seconds before which token is invalid", "Clock skew causes early rejection", "Compare nbf with current server time in seconds"],
        ["iat (issued at)", "Epoch seconds when token was issued", "Used as expiry by mistake", "Confirm exp - iat matches expected lifetime"],
        ["jti", "Unique token id", "Duplicate detection not implemented", "Use for replay prevention and revocation lists"],
        ["Custom claims (roles, scopes)", "Authorization data", "Stale roles cached after change", "Decide TTL or revocation strategy for role changes"],
      ],
    },
    { type: "h2", text: "Why never paste production JWTs into server-side decoders" },
    {
      type: "p",
      text: "Decoding is a purely local operation, so there is no need to send a token anywhere. Yet many online JWT tools proxy the token to a backend or log it for analytics. A production JWT is a bearer credential: anyone who obtains the full string can often use it directly until it expires, sometimes as an administrator or for a long-lived refresh token. Pasting it into an untrusted website, logging it in a bug report, or sharing a screenshot containing the full token leaks access.",
    },
    {
      type: "p",
      text: "Use a browser-local decoder such as [JWT Decoder](/tools/jwt-decoder/) that parses Base64URL in the page without a network request. Before sharing any token during debugging, replace the signature and any sensitive payload values with placeholders. If you need to reproduce a bug, reproduce it with a short-lived development token minted for a test account rather than a production credential. Treat access tokens, refresh tokens, and ID tokens as passwords.",
    },
    { type: "h2", text: "Debugging checklist: exp, nbf, clock skew, aud, iss, and alg" },
    {
      type: "p",
      text: "When a token is rejected, check the claims in a consistent order. The table below maps common failure messages to their likely causes and exact checks. Most 401 errors come down to time, audience, issuer, or algorithm mismatch rather than a corrupted token.",
    },
    {
      type: "table",
      caption: "Troubleshooting JWT failures: symptom -> root cause -> exact fix",
      head: ["Failure or symptom", "Likely cause", "Exact fix"],
      rows: [
        ["TokenExpiredError / exp claim rejected", "Server time is past exp, or exp was set in milliseconds", "Compare exp as epoch seconds to current UTC seconds; reissue token"],
        ["ImmatureSignatureError / nbf rejected", "Client and server clocks differ by seconds", "Allow a small leeway (e.g. 30-60 s) or fix NTP clock sync"],
        ["InvalidAudienceError", "aud does not match this API identifier", "Request a token with the correct audience; check trailing slash and environment"],
        ["InvalidIssuerError", "iss differs by protocol, host, realm, or slash", "Match exact configured issuer; inspect both tokens and config strings"],
        ["Signature verification failed", "Wrong key, algorithm mismatch, or truncated token", "Verify kid/alg, fetch correct JWKS, ensure token has 3 intact segments"],
        ["algorithms: none accepted", "Verifier allows 'none' or mismatched alg", "Reject 'none'; allowlist expected algorithms and verify with the right key"],
        ["Token works in one service, fails in another", "Different aud/iss expectations or clock", "Decode payload locally and compare aud, iss, exp against each service config"],
        ["Role or scope missing", "Claim name or structure changed", "Inspect payload keys; test claim matching patterns with [Regex Tester](/tools/regex-tester/)"],
        ["Token parses but app logs out immediately", "Refresh flow overwrites token or exp extremely short", "Check stored token source, refresh timing, and exp-iat lifetime"],
      ],
    },
    {
      type: "p",
      text: "Algorithm confusion deserves special attention. An attacker may change the header alg from RS256 to HS256 and try signing with the public RSA key as if it were an HMAC secret, or send an unsigned token with alg 'none'. A verifier must never trust the header's alg blindly. It should select an expected algorithm from server configuration, reject 'none', fetch the right key by kid, and verify the signature before reading claims for any security decision.",
    },
    {
      type: "p",
      text: "Clock skew is the most common nuisance. JWT timestamps are seconds since the Unix epoch, not milliseconds. A value like 1893456000000 is milliseconds and will be far out of range. When comparing exp and nbf, use the server's UTC clock, and allow a small leeway only when you control both sides and have a clear reason. Do not disable time checks entirely to silence a failure; fix the clock source instead.",
    },
    {
      type: "code",
      language: "js",
      caption: "Minimal local claims check (illustrative, not a signature verifier)",
      code: `// Decode segments locally and inspect claims; signature verification must happen server-side.
const [h, p] = token.split(".");
const b64urlJson = (s) => JSON.parse(Buffer.from(s, "base64url").toString("utf8"));
const header = b64urlJson(h);
const payload = b64urlJson(p);
const nowSec = Math.floor(Date.now() / 1000);

console.log({
  alg: header.alg,
  iss: payload.iss,
  aud: payload.aud,
  secondsUntilExpiry: payload.exp - nowSec,
  notBeforeIn: payload.nbf ? payload.nbf - nowSec : null,
});`,
    },
    { type: "h2", text: "Using a local decoder and regex tester in a safe debugging loop" },
    {
      type: "ol",
      items: [
        "Reproduce with a development token, never a production token. If you must inspect a real token, mask the signature and any personal claims first.",
        "Open [JWT Decoder](/tools/jwt-decoder/) in your browser and paste the token. It decodes header and payload locally without sending them to a server.",
        "Check header.alg and typ against what your server expects. Confirm there is no 'none' or unexpected algorithm.",
        "Check exp, nbf, and iat against the current UTC time in seconds. Verify exp is in the future and nbf is not in the future beyond acceptable skew.",
        "Compare aud and iss exactly with your service configuration, including protocol, trailing slash, and environment suffix.",
        "Confirm sub maps to the expected user and required roles/scopes exist. Use [Regex Tester](/tools/regex-tester/) to test claim extraction or log-redaction patterns against realistic sample strings.",
        "Check that the token has three intact segments and that no whitespace or truncation occurred during storage or header transmission.",
        "Fix on the issuer or verifier side, reissue a short-lived token, and test the full login/refresh flow end to end.",
      ],
    },
    {
      type: "callout",
      text: "A decoded JWT is readable by anyone, not secret. Never store confidential data in payload claims, and never treat successful decoding as proof that a token is valid. Only signature verification plus claim validation establishes trust.",
    },
    {
      type: "p",
      text: "Debugging JWTs becomes routine when you separate three questions: is the token structurally intact, do the claims match this service, and does the signature verify with the expected algorithm and key? Use [JWT Decoder](/tools/jwt-decoder/) to inspect structure and claims locally, and [Regex Tester](/tools/regex-tester/) to validate redaction or claim-matching patterns before logging. Keep production tokens out of screenshots and third-party websites, and most authentication mysteries resolve in a few minutes.",
    },
  ],
};

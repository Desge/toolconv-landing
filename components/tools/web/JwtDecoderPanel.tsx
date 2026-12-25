"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  STANDARD_JWT_CLAIMS,
  decodeJwt,
  formatDurationCountdown,
  formatLocalDateTime,
  getJwtClaimInfo,
  inspectJwtTimestamps,
} from "@/lib/web-processing";

const DEFAULT_JWT =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNzEwMDAwMDAwfQ.signature";

function text(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function encodeBase64UrlJson(value: Record<string, unknown>): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

function CopyableJsonBox({ title, value, locale }: { title: string; value: string; locale: Locale }) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }, [value]);

  return (
    <div className="min-w-0 rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black text-slate-950">{title}</p>
        <button
          type="button"
          onClick={() => void copy()}
          className="rounded border border-slate-300 bg-white px-3 py-1 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
        >
          {copied ? text(locale, "Copied", "已复制") : text(locale, "Copy", "复制")}
        </button>
      </div>
      <pre className="mt-3 max-h-[320px] overflow-auto rounded bg-slate-950 p-3 text-xs leading-5 text-slate-50">{value}</pre>
    </div>
  );
}

/**
 * JWT 自动解码面板：纯内存状态处理，绝不写入 localStorage/sessionStorage。
 */
export default function JwtDecoderPanel({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const [token, setToken] = useState(DEFAULT_JWT);
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [showAllClaims, setShowAllClaims] = useState(false);

  const decoded = useMemo(() => {
    const trimmed = token.trim();
    if (!trimmed) return { data: null, error: "" };
    try {
      return { data: decodeJwt(trimmed), error: "" };
    } catch (reason) {
      return {
        data: null,
        error: reason instanceof Error ? reason.message : text(locale, "JWT decoding failed.", "JWT 解码失败。"),
      };
    }
  }, [locale, token]);

  const hasTimeClaims = useMemo(() => {
    if (!decoded.data) return false;
    const { payload } = decoded.data;
    return ["iat", "nbf", "exp"].some((key) => typeof payload[key] === "number" && Number.isFinite(payload[key]));
  }, [decoded.data]);

  // 客户端挂载后再初始化时间戳并按秒刷新，避免 SSR 水合不一致。
  useEffect(() => {
    setNowMs(Date.now());
    if (!hasTimeClaims) return undefined;
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [hasTimeClaims]);

  const inspection = useMemo(() => {
    if (!decoded.data || nowMs === null) return null;
    return inspectJwtTimestamps(decoded.data.payload, nowMs);
  }, [decoded.data, nowMs]);

  const loadExpiringSample = useCallback(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    const header = encodeBase64UrlJson({ alg: "HS256", typ: "JWT" });
    const payload = encodeBase64UrlJson({
      iss: "https://auth.example.com",
      sub: "user_9821",
      aud: "toolconv-demo",
      name: "Jane Doe",
      iat: nowSec - 120,
      nbf: nowSec - 60,
      exp: nowSec + 3600,
    });
    setToken(`${header}.${payload}.demo-signature`);
  }, []);

  const presentClaims = useMemo(() => {
    if (!decoded.data) return [];
    return Object.entries(decoded.data.payload)
      .map(([key, value]) => ({ key, value, info: getJwtClaimInfo(key) }))
      .filter((item): item is { key: string; value: unknown; info: NonNullable<ReturnType<typeof getJwtClaimInfo>> } => item.info !== null);
  }, [decoded.data]);

  const claimLabelMap: Record<"iat" | "nbf" | "exp", string> = {
    iat: text(locale, "Issued At (iat)", "签发时间 (iat)"),
    nbf: text(locale, "Not Before (nbf)", "生效时间 (nbf)"),
    exp: text(locale, "Expires At (exp)", "过期时间 (exp)"),
  };

  return (
    <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div className="min-w-0 space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="text-sm font-bold text-slate-700" htmlFor="jwt-token">
            {text(locale, "Encoded JWT (auto-decodes as you type)", "编码后的 JWT（输入即自动解码）")}
          </label>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadExpiringSample}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
            >
              {text(locale, "Load 1h sample", "填入 1 小时示例")}
            </button>
            <button
              type="button"
              onClick={() => setToken("")}
              className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
            >
              {text(locale, "Clear", "清空")}
            </button>
          </div>
        </div>

        <textarea
          id="jwt-token"
          rows={9}
          className="w-full break-all rounded border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-semibold leading-6 text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="header.payload.signature"
          spellCheck={false}
          autoComplete="off"
        />

        {decoded.error ? (
          <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
            {decoded.error}
          </p>
        ) : null}

        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          {text(
            locale,
            "Security: this decoder does not verify the signature. Tokens stay strictly in memory and are never saved to localStorage.",
            "安全提示：此解码器不验证签名。JWT 仅保存在当前页面内存中，绝不会写入 localStorage。",
          )}
        </p>

        <div className="rounded border border-slate-200 bg-white p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-black uppercase tracking-wide text-slate-700">
              {text(locale, "Standard Claims Reference", "常见标准 Claim 说明")}
            </p>
            <button
              type="button"
              onClick={() => setShowAllClaims((current) => !current)}
              className="text-xs font-bold text-teal-700 hover:underline"
            >
              {showAllClaims ? text(locale, "Hide", "收起") : text(locale, "Show all", "展开全部")}
            </button>
          </div>
          {showAllClaims ? (
            <div className="mt-2 max-w-full overflow-x-auto">
              <table className="min-w-full border-collapse text-left text-xs">
                <tbody className="divide-y divide-slate-100">
                  {Object.values(STANDARD_JWT_CLAIMS).map((info) => (
                    <tr key={info.key}>
                      <td className="whitespace-nowrap py-1.5 pr-3 font-mono font-bold text-teal-800">{info.key}</td>
                      <td className="whitespace-nowrap py-1.5 pr-3 font-semibold text-slate-800">
                        {isZh ? info.label.zh : info.label.en}
                      </td>
                      <td className="py-1.5 text-slate-600">
                        {isZh ? info.description.zh : info.description.en}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        {!decoded.data ? (
          <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
            {text(locale, "Paste a JWT to decode automatically.", "粘贴 JWT 后将自动解码。")}
          </p>
        ) : (
          <>
            {inspection ? (
              <div
                className={`rounded border px-4 py-3 text-sm ${
                  inspection.overallStatus === "expired"
                    ? "border-red-200 bg-red-50 text-red-900"
                    : inspection.overallStatus === "not-yet-valid"
                      ? "border-amber-200 bg-amber-50 text-amber-900"
                      : inspection.overallStatus === "valid"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                        : "border-slate-200 bg-slate-50 text-slate-800"
                }`}
              >
                <p className="font-black">
                  {inspection.overallStatus === "expired"
                    ? text(locale, "Token Expired", "令牌已过期")
                    : inspection.overallStatus === "not-yet-valid"
                      ? text(locale, "Not Yet Valid", "令牌尚未生效")
                      : inspection.overallStatus === "valid"
                        ? text(locale, "Active (Time-Valid)", "有效期内（仅校验时间）")
                        : text(locale, "No Expiration Claim (exp)", "未包含过期时间（exp）")}
                </p>
                {inspection.expiresInMs !== null ? (
                  <p className="mt-1 font-mono text-xs font-bold">
                    {inspection.expiresInMs <= 0
                      ? text(
                        locale,
                        `Expired ${formatDurationCountdown(inspection.expiresInMs, "en")} ago`,
                        `已过期 ${formatDurationCountdown(inspection.expiresInMs, "zh")}`,
                      )
                      : text(
                        locale,
                        `Expires in ${formatDurationCountdown(inspection.expiresInMs, "en")}`,
                        `剩余有效期 ${formatDurationCountdown(inspection.expiresInMs, "zh")}`,
                      )}
                  </p>
                ) : null}
                {inspection.notBeforeInMs !== null && inspection.notBeforeInMs > 0 ? (
                  <p className="mt-1 font-mono text-xs font-bold">
                    {text(
                      locale,
                      `Valid in ${formatDurationCountdown(inspection.notBeforeInMs, "en")}`,
                      `将在 ${formatDurationCountdown(inspection.notBeforeInMs, "zh")} 后生效`,
                    )}
                  </p>
                ) : null}
              </div>
            ) : null}

            {inspection && inspection.claims.length > 0 ? (
              <div className="min-w-0 divide-y divide-slate-200 rounded border border-slate-200 bg-white">
                {inspection.claims.map((claim) => (
                  <div key={claim.key} className="space-y-1 px-4 py-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-slate-900">{claimLabelMap[claim.key]}</span>
                      <span className="font-mono text-slate-500">{claim.unixSeconds}</span>
                    </div>
                    <p className="font-mono font-semibold text-slate-800">
                      {formatLocalDateTime(claim.unixSeconds, isZh ? "zh" : "en")}
                    </p>
                    <p className="font-mono text-[11px] text-slate-500">{claim.iso}</p>
                  </div>
                ))}
              </div>
            ) : null}

            <CopyableJsonBox
              title={text(locale, "Header", "Header")}
              value={JSON.stringify(decoded.data.header, null, 2)}
              locale={locale}
            />
            <CopyableJsonBox
              title={text(locale, "Payload", "Payload")}
              value={JSON.stringify(decoded.data.payload, null, 2)}
              locale={locale}
            />

            {presentClaims.length > 0 ? (
              <div className="min-w-0 rounded border border-slate-200 bg-white p-4">
                <p className="text-sm font-black text-slate-950">
                  {text(locale, "Detected Claims", "已识别的标准 Claim")}
                </p>
                <div className="mt-2 max-w-full overflow-x-auto">
                  <table className="min-w-full border-collapse text-left text-xs">
                    <tbody className="divide-y divide-slate-100">
                      {presentClaims.map(({ key, value, info }) => (
                        <tr key={key}>
                          <td className="whitespace-nowrap py-1.5 pr-2 font-mono font-bold text-teal-800">{key}</td>
                          <td className="py-1.5 pr-2 font-semibold text-slate-700">
                            {isZh ? info.label.zh : info.label.en}
                          </td>
                          <td className="max-w-[180px] break-all py-1.5 font-mono text-slate-900">
                            {typeof value === "string" ? value : JSON.stringify(value)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null}

            <div className="min-w-0 rounded border border-slate-200 bg-white p-3 text-xs">
              <p className="font-bold text-slate-700">
                {text(locale, "Signature (unverified)", "Signature（未验证）")}
              </p>
              <p className="mt-1 break-all font-mono text-slate-500">{decoded.data.signature || "-"}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

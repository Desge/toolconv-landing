"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { formatRegexMatchesText, runRegexSafely } from "./data-view-helpers";

const MAX_MATCH_DETAIL_ITEMS = 200;

interface RegexTesterPanelProps {
  pattern: string;
  flags: string;
  text: string;
  locale: Locale;
  onDownloadText: (content: string) => void;
}

export default function RegexTesterPanel({
  pattern,
  flags,
  text,
  locale,
  onDownloadText,
}: RegexTesterPanelProps) {
  const isZh = locale === "zh";
  const [copied, setCopied] = useState(false);

  const result = useMemo(
    () => runRegexSafely(pattern, flags, text),
    [flags, pattern, text],
  );

  const plainText = useMemo(() => formatRegexMatchesText(result), [result]);

  const copyText = async () => {
    await navigator.clipboard?.writeText(plainText);
    setCopied(true);
  };

  const detailItems = result.matches.slice(0, MAX_MATCH_DETAIL_ITEMS);

  return (
    <div className="min-w-0 space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-black text-slate-950">{isZh ? "实时匹配预览" : "Live match preview"}</p>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-xs font-bold ${
              result.error
                ? "border-red-200 bg-red-50 text-red-700"
                : result.totalMatches > 0
                  ? "border-teal-200 bg-teal-50 text-teal-800"
                  : "border-slate-200 bg-white text-slate-600"
            }`}
          >
            {isZh
              ? `${result.totalMatches}${result.truncated ? "+" : ""} 处匹配`
              : `${result.totalMatches}${result.truncated ? "+" : ""} ${result.totalMatches === 1 ? "match" : "matches"}`}
          </span>
          <span className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-600">
            /{pattern || ""}/{result.flagsUsed}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={Boolean(result.error)}
            onClick={() => void copyText()}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {copied ? (isZh ? "已复制" : "Copied") : (isZh ? "复制匹配文本" : "Copy matches")}
          </button>
          <button
            type="button"
            disabled={Boolean(result.error)}
            onClick={() => onDownloadText(plainText)}
            className="rounded bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isZh ? "下载 .txt" : "Download .txt"}
          </button>
        </div>
      </div>

      {result.error ? (
        <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
          {result.error}
        </p>
      ) : null}

      {result.warning ? (
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
          {result.warning}
        </p>
      ) : null}

      <div className="max-h-[320px] min-h-[72px] overflow-auto rounded border border-slate-200 bg-white p-3 font-mono text-sm leading-6 text-slate-800">
        {result.segments.length === 0 ? (
          <span className="text-xs text-slate-400">
            {isZh ? "输入测试文本后显示高亮匹配。" : "Enter a test string to preview highlighted matches."}
          </span>
        ) : (
          <pre className="whitespace-pre-wrap break-words font-mono">
            {result.segments.map((segment, index) => {
              if (!segment.matched) {
                return <span key={index}>{segment.text}</span>;
              }
              if (segment.zeroWidth) {
                return (
                  <span
                    key={index}
                    title={isZh ? `零宽匹配 #${(segment.matchIndex ?? 0) + 1}` : `Zero-length match #${(segment.matchIndex ?? 0) + 1}`}
                    className="inline-block w-0.5 align-baseline bg-teal-600 py-0.5 text-transparent"
                  >
                    |
                  </span>
                );
              }
              const alt = (segment.matchIndex ?? 0) % 2 === 1;
              return (
                <mark
                  key={index}
                  title={`#${(segment.matchIndex ?? 0) + 1}`}
                  className={`rounded px-0.5 font-semibold text-slate-950 ${
                    alt ? "bg-amber-200 ring-1 ring-amber-400" : "bg-teal-200 ring-1 ring-teal-400"
                  }`}
                >
                  {segment.text}
                </mark>
              );
            })}
          </pre>
        )}
      </div>

      <div className="space-y-2">
        <p className="text-xs font-black uppercase tracking-wide text-slate-600">
          {isZh ? "匹配与捕获组明细" : "Match & capture group details"}
        </p>
        {detailItems.length === 0 ? (
          <p className="rounded border border-slate-200 bg-white px-3 py-3 text-xs text-slate-500">
            {result.error
              ? (isZh ? "修复正则表达式或缩短输入文本后重试。" : "Fix the pattern or shorten the input string to see matches.")
              : (isZh ? "当前无匹配结果。" : "No matches found.")}
          </p>
        ) : (
          <div className="max-h-[320px] space-y-2 overflow-y-auto pr-0.5">
            {result.matches.length > MAX_MATCH_DETAIL_ITEMS ? (
              <p className="text-xs text-slate-600">
                {isZh
                  ? `仅展示前 ${MAX_MATCH_DETAIL_ITEMS} 条匹配明细（共 ${result.matches.length} 条）。`
                  : `Showing the first ${MAX_MATCH_DETAIL_ITEMS} matches of ${result.matches.length}.`}
              </p>
            ) : null}
            {detailItems.map((item, idx) => {
              const namedEntries = Object.entries(item.namedGroups);
              return (
                <div
                  key={`${item.index}-${idx}`}
                  className="min-w-0 rounded border border-slate-200 bg-white px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono text-[11px] font-bold text-white">
                      #{idx + 1}
                    </span>
                    <span className="font-mono text-slate-500">
                      [{item.index}–{item.end}]
                    </span>
                    <code className="break-all rounded bg-teal-50 px-1.5 py-0.5 font-mono font-bold text-teal-900">
                      {item.isZeroLength ? (isZh ? '""（零宽匹配）' : '"" (zero-width)') : JSON.stringify(item.match)}
                    </code>
                  </div>
                  {(item.groups.length > 0 || namedEntries.length > 0) ? (
                    <div className="mt-2 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2">
                      {item.groups.map((groupVal, groupIdx) => (
                        <span
                          key={groupIdx}
                          className="inline-flex max-w-full items-center gap-1 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-[11px]"
                        >
                          <strong className="text-slate-600">${groupIdx + 1}:</strong>
                          <span className={`break-all ${groupVal === undefined ? "italic text-slate-400" : "text-slate-900"}`}>
                            {groupVal === undefined ? "undefined" : JSON.stringify(groupVal)}
                          </span>
                        </span>
                      ))}
                      {namedEntries.map(([name, val]) => (
                        <span
                          key={name}
                          className="inline-flex max-w-full items-center gap-1 rounded border border-teal-200 bg-teal-50/70 px-2 py-0.5 font-mono text-[11px]"
                        >
                          <strong className="text-teal-800">{name}:</strong>
                          <span className={`break-all ${val === undefined ? "italic text-slate-400" : "text-teal-950"}`}>
                            {val === undefined ? "undefined" : JSON.stringify(val)}
                          </span>
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { composeJsonDiffInput, processDataTool } from "@/lib/data-processing";
import {
  diffJsonStructured,
  formatJsonDiffValue,
  summarizeJsonDiff,
  type JsonDiffKind,
} from "./data-view-helpers";

interface JsonDiffPanelProps {
  left: string;
  right: string;
  locale: Locale;
  onDownloadText: (content: string) => void;
}

export default function JsonDiffPanel({ left, right, locale, onDownloadText }: JsonDiffPanelProps) {
  const isZh = locale === "zh";
  const [filter, setFilter] = useState<"all" | JsonDiffKind>("all");
  const [viewMode, setViewMode] = useState<"visual" | "text">("visual");
  const [copied, setCopied] = useState(false);

  const computed = useMemo(() => {
    if (!left.trim() && !right.trim()) {
      return { entries: [], summary: { added: 0, removed: 0, changed: 0, total: 0 }, text: "", error: "" };
    }
    try {
      const entries = diffJsonStructured(left, right);
      const summary = summarizeJsonDiff(entries);
      const text = processDataTool("json-diff", composeJsonDiffInput(left, right)).output;
      return { entries, summary, text, error: "" };
    } catch (error) {
      return {
        entries: [],
        summary: { added: 0, removed: 0, changed: 0, total: 0 },
        text: "",
        error: error instanceof Error ? error.message : (isZh ? "JSON 对比失败。" : "Failed to compare JSON."),
      };
    }
  }, [isZh, left, right]);

  const visibleEntries = useMemo(() => {
    if (filter === "all") return computed.entries;
    return computed.entries.filter((entry) => entry.kind === filter);
  }, [computed.entries, filter]);

  const copyText = async () => {
    if (!computed.text) return;
    await navigator.clipboard?.writeText(computed.text);
    setCopied(true);
  };

  if (!left.trim() && !right.trim()) {
    return (
      <p className="rounded border border-slate-200 bg-slate-50 px-3 py-6 text-center text-sm text-slate-600">
        {isZh ? "在左右双栏输入 JSON 即可实时查看差异高亮。" : "Enter JSON in both panels to inspect visual differences."}
      </p>
    );
  }

  if (computed.error) {
    return (
      <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
        {computed.error}
      </p>
    );
  }

  return (
    <div className="min-w-0 space-y-3 rounded border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="text-sm font-black text-slate-950">{isZh ? "差异视图" : "Diff view"}</span>
          <span className="rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-emerald-800">
            +{computed.summary.added} {isZh ? "新增" : "added"}
          </span>
          <span className="rounded border border-red-200 bg-red-50 px-2 py-0.5 text-red-800">
            -{computed.summary.removed} {isZh ? "删除" : "removed"}
          </span>
          <span className="rounded border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-800">
            ~{computed.summary.changed} {isZh ? "修改" : "changed"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void copyText()}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
          >
            {copied ? (isZh ? "已复制文本" : "Copied") : (isZh ? "复制差异文本" : "Copy text")}
          </button>
          <button
            type="button"
            onClick={() => onDownloadText(computed.text)}
            className="rounded bg-slate-950 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
          >
            {isZh ? "下载 .txt" : "Download .txt"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(["all", "added", "removed", "changed"] as const).map((kind) => {
            const active = filter === kind;
            const labels: Record<typeof kind, string> = {
              all: isZh ? `全部 (${computed.summary.total})` : `All (${computed.summary.total})`,
              added: isZh ? `新增 (${computed.summary.added})` : `Added (${computed.summary.added})`,
              removed: isZh ? `删除 (${computed.summary.removed})` : `Removed (${computed.summary.removed})`,
              changed: isZh ? `修改 (${computed.summary.changed})` : `Changed (${computed.summary.changed})`,
            };
            return (
              <button
                key={kind}
                type="button"
                disabled={viewMode === "text"}
                onClick={() => setFilter(kind)}
                className={`rounded border px-2.5 py-1 text-xs font-bold disabled:cursor-not-allowed disabled:opacity-40 ${
                  active
                    ? "border-teal-600 bg-teal-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-300"
                }`}
              >
                {labels[kind]}
              </button>
            );
          })}
        </div>
        <div className="inline-flex overflow-hidden rounded border border-slate-300 bg-white text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode("visual")}
            className={`px-3 py-1 ${viewMode === "visual" ? "bg-slate-950 text-white" : "text-slate-700 hover:bg-slate-100"}`}
          >
            {isZh ? "高亮视图" : "Visual"}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("text")}
            className={`px-3 py-1 ${viewMode === "text" ? "bg-slate-950 text-white" : "text-slate-700 hover:bg-slate-100"}`}
          >
            {isZh ? "纯文本" : "Plain text"}
          </button>
        </div>
      </div>

      {viewMode === "text" ? (
        <textarea
          readOnly
          value={computed.text}
          rows={10}
          spellCheck={false}
          className="w-full rounded border border-slate-200 bg-white p-3 font-mono text-xs leading-6 text-slate-800"
        />
      ) : computed.entries.length === 0 ? (
        <p className="rounded border border-emerald-200 bg-emerald-50 px-3 py-4 text-center text-sm font-semibold text-emerald-800">
          {isZh ? "未发现差异，两份 JSON 完全一致。" : "No differences found. Both JSON documents match."}
        </p>
      ) : visibleEntries.length === 0 ? (
        <p className="rounded border border-slate-200 bg-white px-3 py-4 text-center text-xs text-slate-500">
          {isZh ? "当前筛选条件下无差异项。" : "No entries match this filter."}
        </p>
      ) : (
        <div className="max-h-[460px] space-y-2 overflow-y-auto pr-0.5">
          {visibleEntries.map((entry, idx) => {
            if (entry.kind === "added") {
              return (
                <div
                  key={`${entry.path}-${idx}`}
                  className="min-w-0 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-emerald-700 px-1.5 py-0.5 font-mono text-[11px] font-black text-white">+</span>
                    <span className="break-all font-mono font-bold text-emerald-950">{entry.path}</span>
                    <span className="text-[11px] font-semibold text-emerald-700">{isZh ? "新增" : "added"}</span>
                  </div>
                  <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap break-all rounded bg-white/80 px-2 py-1 font-mono text-emerald-900">
                    {formatJsonDiffValue(entry.newValue)}
                  </pre>
                </div>
              );
            }

            if (entry.kind === "removed") {
              return (
                <div
                  key={`${entry.path}-${idx}`}
                  className="min-w-0 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-red-700 px-1.5 py-0.5 font-mono text-[11px] font-black text-white">-</span>
                    <span className="break-all font-mono font-bold text-red-950">{entry.path}</span>
                    <span className="text-[11px] font-semibold text-red-700">{isZh ? "删除" : "removed"}</span>
                  </div>
                  <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap break-all rounded bg-white/80 px-2 py-1 font-mono text-red-900 line-through">
                    {formatJsonDiffValue(entry.oldValue)}
                  </pre>
                </div>
              );
            }

            return (
              <div
                key={`${entry.path}-${idx}`}
                className="min-w-0 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs"
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded bg-amber-600 px-1.5 py-0.5 font-mono text-[11px] font-black text-white">~</span>
                  <span className="break-all font-mono font-bold text-amber-950">{entry.path}</span>
                  <span className="text-[11px] font-semibold text-amber-800">{isZh ? "修改" : "changed"}</span>
                </div>
                <div className="mt-1.5 flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-2">
                  <code className="min-w-0 break-all rounded bg-red-100/80 px-2 py-1 font-mono text-red-900 line-through">
                    {formatJsonDiffValue(entry.oldValue)}
                  </code>
                  <span className="shrink-0 font-bold text-amber-800" aria-hidden="true">→</span>
                  <code className="min-w-0 break-all rounded bg-emerald-100/80 px-2 py-1 font-mono text-emerald-900">
                    {formatJsonDiffValue(entry.newValue)}
                  </code>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

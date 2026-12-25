"use client";

import {
  TARGET_SIZE_PRESETS_KB,
  formatFileSize,
  type ImageOutputFormat,
  type TargetSizeAttempt,
} from "@/lib/image-processing";

export type CompressMode = "quality" | "target-size";

export default function ImageCompressControls({
  isZh,
  mode,
  setMode,
  format,
  targetKb,
  setTargetKb,
  maxWidth,
  setMaxWidth,
  targetAttempt,
  isRunning,
  onCancelTarget,
}: {
  isZh: boolean;
  mode: CompressMode;
  setMode: (next: CompressMode) => void;
  format: ImageOutputFormat;
  targetKb: number;
  setTargetKb: (next: number) => void;
  maxWidth: number;
  setMaxWidth: (next: number) => void;
  targetAttempt: TargetSizeAttempt | null;
  isRunning: boolean;
  onCancelTarget: () => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <span className="mb-2 block text-sm font-bold text-slate-700">
          {isZh ? "压缩模式" : "Compression mode"}
        </span>
        <div className="grid grid-cols-2 gap-1 rounded border border-slate-300 bg-slate-50 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode("quality")}
            className={`rounded px-2 py-1.5 ${
              mode === "quality" ? "bg-teal-700 text-white" : "text-slate-700 hover:text-teal-700"
            }`}
          >
            {isZh ? "手动质量" : "Manual quality"}
          </button>
          <button
            type="button"
            onClick={() => setMode("target-size")}
            className={`rounded px-2 py-1.5 ${
              mode === "target-size" ? "bg-teal-700 text-white" : "text-slate-700 hover:text-teal-700"
            }`}
          >
            {isZh ? "目标文件大小" : "Target file size"}
          </button>
        </div>
      </div>

      {mode === "target-size" && (
        <div className="space-y-2.5 rounded border border-teal-200 bg-teal-50/50 p-3">
          <div className="flex flex-wrap gap-1.5">
            {TARGET_SIZE_PRESETS_KB.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setTargetKb(preset)}
                className={`rounded border px-2.5 py-1 text-xs font-bold ${
                  targetKb === preset
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-400"
                }`}
              >
                {preset >= 1024 ? `${preset / 1024} MB` : `${preset} KB`}
              </button>
            ))}
          </div>

          <label className="block">
            <span className="mb-1 block text-xs font-bold text-slate-700">
              {isZh ? "自定义目标大小（KB）" : "Custom target (KB)"}
            </span>
            <input
              type="number"
              min={10}
              max={51200}
              value={targetKb}
              onChange={(event) => setTargetKb(Math.max(10, Number(event.target.value) || 200))}
              className="w-full rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </label>

          {format === "image/png" && (
            <p className="rounded border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[11px] leading-4 text-amber-900">
              {isZh
                ? "提示：PNG 为无损格式，浏览器会忽略质量参数。建议切换为 WebP 或 JPG 以精确逼近目标体积。"
                : "Note: PNG is lossless and ignores quality settings. Switch to WebP or JPG for accurate target size matching."}
            </p>
          )}

          {isRunning && targetAttempt && (
            <div className="space-y-2 rounded border border-teal-200 bg-white px-2.5 py-2 text-xs">
              <div className="flex items-center justify-between gap-2 font-bold text-teal-900">
                <span>
                  {isZh
                    ? `第 ${targetAttempt.round}/${targetAttempt.maxRounds} 轮`
                    : `Round ${targetAttempt.round}/${targetAttempt.maxRounds}`}
                </span>
                <span className="font-mono">
                  q={Math.round(targetAttempt.quality * 100)}% · {formatFileSize(targetAttempt.size)}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded bg-teal-100">
                <div
                  className="h-full bg-teal-600 transition-all"
                  style={{ width: `${Math.round((targetAttempt.round / targetAttempt.maxRounds) * 100)}%` }}
                />
              </div>
              <button
                type="button"
                onClick={onCancelTarget}
                className="w-full rounded border border-red-300 bg-white px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50"
              >
                {isZh ? "取消迭代" : "Cancel"}
              </button>
            </div>
          )}
        </div>
      )}

      <label className="block">
        <span className="mb-2 block text-sm font-bold text-slate-700">
          {isZh ? "最大宽度" : "Max width"}
        </span>
        <input
          type="number"
          min="0"
          value={maxWidth || ""}
          placeholder={isZh ? "原始宽度" : "Original"}
          onChange={(event) => setMaxWidth(Number(event.target.value) || 0)}
          className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
        />
      </label>
    </div>
  );
}

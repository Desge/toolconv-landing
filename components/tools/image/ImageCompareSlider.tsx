"use client";

import { useCallback, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { computeSizeDelta, formatFileSize } from "@/lib/image-processing";

type CompareMode = "slider" | "side-by-side";

export default function ImageCompareSlider({
  originalUrl,
  originalSize,
  resultUrl,
  resultSize,
  isZh,
}: {
  originalUrl: string;
  originalSize: number;
  resultUrl: string;
  resultSize: number;
  isZh: boolean;
}) {
  const [mode, setMode] = useState<CompareMode>("slider");
  const [splitPercent, setSplitPercent] = useState(50);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  const delta = computeSizeDelta(originalSize, resultSize);

  const updateFromClientX = useCallback((clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(0, Math.min(100, Math.round(ratio * 10) / 10)));
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromClientX(event.clientX);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(event.clientX);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    draggingRef.current = false;
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // 忽略已释放指针
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded bg-slate-200 px-2 py-1 text-slate-800">
            {isZh ? "原图" : "Original"}: {formatFileSize(originalSize)}
          </span>
          <span className="text-slate-400">→</span>
          <span className="rounded bg-teal-100 px-2 py-1 text-teal-900">
            {isZh ? "结果" : "Result"}: {formatFileSize(resultSize)}
          </span>
          {delta.isLarger ? (
            <span
              role="alert"
              className="rounded border border-amber-300 bg-amber-100 px-2 py-1 text-amber-900"
            >
              {isZh
                ? `体积增大 ${delta.percent}%，建议降低质量、缩小尺寸或保留原图`
                : `Size increased by ${delta.percent}% — lower quality, resize, or keep original`}
            </span>
          ) : delta.isSame ? (
            <span className="rounded border border-slate-300 bg-slate-100 px-2 py-1 text-slate-700">
              {isZh ? "体积无变化" : "Same size"}
            </span>
          ) : (
            <span className="rounded border border-emerald-200 bg-emerald-100 px-2 py-1 text-emerald-900">
              {isZh ? `体积减小 ${delta.percent}%` : `${delta.percent}% smaller`}
            </span>
          )}
        </div>

        <div className="inline-flex rounded border border-slate-300 bg-white p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode("slider")}
            className={`rounded px-2.5 py-1 ${
              mode === "slider" ? "bg-teal-700 text-white" : "text-slate-600 hover:text-teal-700"
            }`}
          >
            {isZh ? "拉杆对比" : "Slider"}
          </button>
          <button
            type="button"
            onClick={() => setMode("side-by-side")}
            className={`rounded px-2.5 py-1 ${
              mode === "side-by-side" ? "bg-teal-700 text-white" : "text-slate-600 hover:text-teal-700"
            }`}
          >
            {isZh ? "左右并排" : "Side by side"}
          </button>
        </div>
      </div>

      {mode === "slider" ? (
        <div className="space-y-2">
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{ touchAction: "none" }}
            className="relative mx-auto flex max-h-[460px] w-full cursor-ew-resize select-none items-center justify-center overflow-hidden rounded border border-slate-200 bg-slate-900/5"
          >
            {/* 底层显示压缩结果 */}
            <img
              src={resultUrl}
              alt={isZh ? "压缩结果" : "Compressed result"}
              draggable={false}
              className="block max-h-[460px] w-full object-contain"
            />

            {/* 顶层裁剪显示原图 */}
            <div
              className="pointer-events-none absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
            >
              <img
                src={originalUrl}
                alt={isZh ? "原图" : "Original image"}
                draggable={false}
                className="block h-full max-h-[460px] w-full object-contain"
              />
            </div>

            {/* 分割线与手柄 */}
            <div
              className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_6px_rgba(15,23,42,0.75)]"
              style={{ left: `${splitPercent}%` }}
            >
              <div className="absolute left-1/2 top-1/2 flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-teal-700 bg-white text-xs font-black text-teal-800 shadow">
                ⇄
              </div>
            </div>

            <span className="pointer-events-none absolute left-2 top-2 rounded bg-slate-950/75 px-2 py-0.5 text-[11px] font-bold text-white">
              {isZh ? "原图" : "Original"} · {formatFileSize(originalSize)}
            </span>
            <span className="pointer-events-none absolute right-2 top-2 rounded bg-teal-800/85 px-2 py-0.5 text-[11px] font-bold text-white">
              {isZh ? "结果" : "Result"} · {formatFileSize(resultSize)}
            </span>
          </div>

          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={splitPercent}
            aria-label={isZh ? "原图与结果对比滑块" : "Original vs result comparison slider"}
            onChange={(event) => setSplitPercent(Number(event.target.value))}
            className="w-full accent-teal-600"
          />
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <figure className="m-0 overflow-hidden rounded border border-slate-200 bg-white">
            <figcaption className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700">
              <span>{isZh ? "原图" : "Original"}</span>
              <span className="font-mono">{formatFileSize(originalSize)}</span>
            </figcaption>
            <div className="flex min-h-[180px] items-center justify-center bg-slate-900/5 p-2">
              <img src={originalUrl} alt={isZh ? "原图" : "Original image"} className="max-h-[380px] w-full rounded object-contain" />
            </div>
          </figure>
          <figure className="m-0 overflow-hidden rounded border border-teal-200 bg-white">
            <figcaption className="flex items-center justify-between border-b border-teal-100 bg-teal-50/70 px-3 py-2 text-xs font-bold text-teal-900">
              <span>{isZh ? "结果" : "Result"}</span>
              <span className="font-mono">{formatFileSize(resultSize)}</span>
            </figcaption>
            <div className="flex min-h-[180px] items-center justify-center bg-slate-900/5 p-2">
              <img src={resultUrl} alt={isZh ? "压缩结果" : "Compressed result"} className="max-h-[380px] w-full rounded object-contain" />
            </div>
          </figure>
        </div>
      )}
    </div>
  );
}

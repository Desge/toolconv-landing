"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  computeSizeDelta,
  downloadBlob,
  formatFileSize,
  loadImageFromFile,
  type ImageOutputFormat,
  type ImageProcessResult,
  type LoadedImage,
} from "@/lib/image-processing";
import { outputFilename } from "./shared";

export type BatchItemStatus = "pending" | "processing" | "done" | "error" | "cancelled";

export interface BatchQueueItem {
  id: string;
  file: File;
  status: BatchItemStatus;
  result?: ImageProcessResult;
  error?: string;
}

function makeItemId(file: File, index: number): string {
  return `${file.name}-${file.size}-${file.lastModified}-${index}-${Math.random().toString(36).slice(2, 7)}`;
}

function uniqueFilename(base: string, used: Set<string>): string {
  if (!used.has(base)) {
    used.add(base);
    return base;
  }
  const dotIndex = base.lastIndexOf(".");
  const stem = dotIndex === -1 ? base : base.slice(0, dotIndex);
  const ext = dotIndex === -1 ? "" : base.slice(dotIndex);
  let seq = 2;
  while (used.has(`${stem}-${seq}${ext}`)) seq += 1;
  const candidate = `${stem}-${seq}${ext}`;
  used.add(candidate);
  return candidate;
}

export default function ImageBatchPanel({
  files,
  isZh,
  toolSlug,
  format,
  downloadPrefix,
  actionLabel,
  processOne,
  onAddFiles,
  onRemoveFile,
  onClear,
}: {
  files: File[];
  isZh: boolean;
  toolSlug: string;
  format: ImageOutputFormat;
  downloadPrefix: string;
  actionLabel: string;
  processOne: (source: LoadedImage, file: File) => Promise<ImageProcessResult>;
  onAddFiles: (newFiles: File[]) => void;
  onRemoveFile: (index: number) => void;
  onClear: () => void;
}) {
  const [items, setItems] = useState<BatchQueueItem[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [statusMessage, setStatusMessage] = useState("");
  const cancelRef = useRef(false);
  const itemsRef = useRef<BatchQueueItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  // 同步外部文件列表，同时回收被移除项的结果 ObjectURL。
  useEffect(() => {
    setItems((previous) => {
      const prevByFile = new Map(previous.map((item) => [item.file, item]));
      const nextFiles = new Set(files);
      previous.forEach((item) => {
        if (!nextFiles.has(item.file) && item.result) {
          URL.revokeObjectURL(item.result.url);
        }
      });
      return files.map((file, index) => {
        const existing = prevByFile.get(file);
        if (existing) return existing;
        return { id: makeItemId(file, index), file, status: "pending" };
      });
    });
  }, [files]);

  // 卸载时统一释放全部结果 URL。
  useEffect(() => {
    return () => {
      itemsRef.current.forEach((item) => {
        if (item.result) URL.revokeObjectURL(item.result.url);
      });
    };
  }, []);

  const runBatch = useCallback(async () => {
    if (!files.length || isRunning) return;
    cancelRef.current = false;
    setIsRunning(true);
    setStatusMessage("");
    setProgress({ done: 0, total: files.length });

    // 清理上一轮结果 URL 并重置状态。
    setItems((previous) => {
      previous.forEach((item) => {
        if (item.result) URL.revokeObjectURL(item.result.url);
      });
      return files.map((file, index) => ({
        id: makeItemId(file, index),
        file,
        status: "pending",
      }));
    });

    let doneCount = 0;
    let errorCount = 0;

    // 严格串行处理，每张完成后立即回收原图 ObjectURL，防止多张大图爆内存。
    for (let index = 0; index < files.length; index += 1) {
      if (cancelRef.current) {
        setItems((previous) =>
          previous.map((item, idx) =>
            idx >= index && item.status === "pending" ? { ...item, status: "cancelled" } : item,
          ),
        );
        setStatusMessage(
          isZh
            ? `已取消批量处理（已完成 ${doneCount}/${files.length} 张）。`
            : `Batch cancelled (${doneCount}/${files.length} completed).`,
        );
        break;
      }

      const file = files[index];
      setItems((previous) =>
        previous.map((item, idx) => (idx === index ? { ...item, status: "processing", error: undefined } : item)),
      );

      let loaded: LoadedImage | null = null;
      try {
        loaded = await loadImageFromFile(file);
        const result = await processOne(loaded, file);
        URL.revokeObjectURL(loaded.url);
        loaded = null;

        if (cancelRef.current) {
          URL.revokeObjectURL(result.url);
          setItems((previous) =>
            previous.map((item, idx) => (idx === index ? { ...item, status: "cancelled" } : item)),
          );
          setStatusMessage(
            isZh
              ? `已取消批量处理（已完成 ${doneCount}/${files.length} 张）。`
              : `Batch cancelled (${doneCount}/${files.length} completed).`,
          );
          break;
        }

        doneCount += 1;
        setItems((previous) =>
          previous.map((item, idx) => (idx === index ? { ...item, status: "done", result } : item)),
        );
      } catch {
        if (loaded) URL.revokeObjectURL(loaded.url);
        errorCount += 1;
        setItems((previous) =>
          previous.map((item, idx) =>
            idx === index
              ? {
                  ...item,
                  status: "error",
                  error: isZh ? "处理失败" : "Processing failed",
                }
              : item,
          ),
        );
      }

      setProgress({ done: index + 1, total: files.length });
      // 让出主线程以保证取消按钮和进度条及时响应。
      await new Promise<void>((resolve) => window.setTimeout(resolve, 0));
    }

    if (!cancelRef.current) {
      setStatusMessage(
        errorCount > 0
          ? isZh
            ? `批量完成：成功 ${doneCount} 张，失败 ${errorCount} 张。`
            : `Batch finished: ${doneCount} succeeded, ${errorCount} failed.`
          : isZh
            ? `全部 ${doneCount} 张图片已处理完成，可单张下载或一键打包 ZIP。`
            : `All ${doneCount} images processed. Download individually or as a ZIP.`,
      );
    }
    setIsRunning(false);
  }, [files, isRunning, isZh, processOne]);

  const completedItems = items.filter((item): item is BatchQueueItem & { result: ImageProcessResult } =>
    Boolean(item.status === "done" && item.result),
  );

  const downloadZip = useCallback(async () => {
    if (!completedItems.length || isZipping) return;
    setIsZipping(true);
    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const usedNames = new Set<string>();
      for (const item of completedItems) {
        const name = uniqueFilename(outputFilename(item.file, downloadPrefix, format), usedNames);
        zip.file(name, item.result.blob);
      }
      const zipBlob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
      });
      downloadBlob(zipBlob, `${downloadPrefix}-batch-${completedItems.length}.zip`);
    } finally {
      setIsZipping(false);
    }
  }, [completedItems, downloadPrefix, format, isZipping]);

  const percent = progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  return (
    <div className="space-y-4 rounded border border-teal-200 bg-teal-50/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-black text-slate-950">
            {isZh ? `批量处理队列（${files.length} 张）` : `Batch queue (${files.length} images)`}
          </p>
          <p className="mt-0.5 text-xs text-slate-600">
            {isZh
              ? "按张串行处理并即时释放内存，避免多张大图造成页面卡顿或崩溃。"
              : "Processes sequentially with immediate memory cleanup to avoid browser crashes."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-700">
            {isZh ? "+ 添加图片" : "+ Add images"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              disabled={isRunning}
              className="hidden"
              onChange={(event) => {
                const selected = Array.from(event.target.files || []);
                if (selected.length) onAddFiles(selected);
                event.currentTarget.value = "";
              }}
            />
          </label>
          <button
            type="button"
            disabled={isRunning}
            onClick={onClear}
            className="rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-red-300 hover:text-red-700 disabled:opacity-50"
          >
            {isZh ? "清空队列" : "Clear queue"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void runBatch()}
          disabled={isRunning || !files.length}
          className="rounded bg-teal-700 px-4 py-2 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isRunning
            ? isZh
              ? `处理中 (${progress.done}/${progress.total})...`
              : `Processing (${progress.done}/${progress.total})...`
            : isZh
              ? `批量${actionLabel}`
              : `${actionLabel} (${files.length})`}
        </button>

        {isRunning && (
          <button
            type="button"
            onClick={() => {
              cancelRef.current = true;
            }}
            className="rounded border border-red-300 bg-white px-4 py-2 text-sm font-bold text-red-700 hover:bg-red-50"
          >
            {isZh ? "取消" : "Cancel"}
          </button>
        )}

        {completedItems.length > 0 && (
          <button
            type="button"
            disabled={isZipping || isRunning}
            onClick={() => void downloadZip()}
            className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {isZipping
              ? isZh
                ? "正在打包 ZIP..."
                : "Zipping..."
              : isZh
                ? `打包下载 ZIP (${completedItems.length})`
                : `Download ZIP (${completedItems.length})`}
          </button>
        )}
      </div>

      {isRunning && (
        <div className="space-y-1">
          <div className="h-2.5 w-full overflow-hidden rounded bg-teal-100">
            <div
              className="h-full bg-teal-600 transition-all duration-150"
              style={{ width: `${Math.max(4, percent)}%` }}
            />
          </div>
          <p className="text-right font-mono text-xs font-bold text-teal-900">
            {progress.done}/{progress.total} ({percent}%)
          </p>
        </div>
      )}

      {statusMessage && (
        <p className="rounded border border-teal-200 bg-white px-3 py-2 text-xs font-semibold text-teal-900">
          {statusMessage}
        </p>
      )}

      <ul className="divide-y divide-slate-200 overflow-hidden rounded border border-slate-200 bg-white">
        {items.map((item, index) => {
          const delta = item.result ? computeSizeDelta(item.file.size, item.result.blob.size) : null;
          return (
            <li
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-xs"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">
                  {index + 1}. {item.file.name}
                </p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-slate-500">
                  <span>{formatFileSize(item.file.size)}</span>
                  {item.result && (
                    <>
                      <span>→</span>
                      <span className="font-semibold text-slate-800">
                        {formatFileSize(item.result.blob.size)} ({item.result.width}×{item.result.height})
                      </span>
                      {toolSlug === "image-compress" && delta && (
                        delta.isLarger ? (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 font-bold text-amber-900">
                            {isZh ? `增大 ${delta.percent}%` : `+${delta.percent}%`}
                          </span>
                        ) : delta.isSame ? (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-bold text-slate-600">
                            {isZh ? "无变化" : "0%"}
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-100 px-1.5 py-0.5 font-bold text-emerald-800">
                            {isZh ? `减小 ${delta.percent}%` : `-${delta.percent}%`}
                          </span>
                        )
                      )}
                    </>
                  )}
                  {item.error && <span className="font-semibold text-red-600">{item.error}</span>}
                </div>
              </div>

              <div className="flex items-center gap-2">
                {item.status === "pending" && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-bold text-slate-600">
                    {isZh ? "待处理" : "Pending"}
                  </span>
                )}
                {item.status === "processing" && (
                  <span className="rounded bg-teal-100 px-2 py-0.5 font-bold text-teal-800">
                    {isZh ? "处理中" : "Working"}
                  </span>
                )}
                {item.status === "cancelled" && (
                  <span className="rounded bg-amber-100 px-2 py-0.5 font-bold text-amber-800">
                    {isZh ? "已取消" : "Cancelled"}
                  </span>
                )}
                {item.status === "error" && (
                  <span className="rounded bg-red-100 px-2 py-0.5 font-bold text-red-700">
                    {isZh ? "失败" : "Error"}
                  </span>
                )}
                {item.status === "done" && item.result && (
                  <button
                    type="button"
                    onClick={() => downloadBlob(item.result!.blob, outputFilename(item.file, downloadPrefix, format))}
                    className="rounded bg-teal-700 px-2.5 py-1 font-bold text-white hover:bg-teal-800"
                  >
                    {isZh ? "下载" : "Download"}
                  </button>
                )}
                {!isRunning && (
                  <button
                    type="button"
                    onClick={() => onRemoveFile(index)}
                    className="rounded border border-slate-200 px-2 py-1 font-bold text-slate-500 hover:border-red-300 hover:text-red-700"
                  >
                    {isZh ? "移除" : "Remove"}
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

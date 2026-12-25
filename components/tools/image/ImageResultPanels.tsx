"use client";

import { useState } from "react";
import { HandoffButtons } from "@/components/tools/HandoffButtons";
import { buildFaviconZipBytes, buildGridZipBytes } from "@/lib/favicon-pack";
import {
  computeSizeDelta,
  downloadBlob,
  formatFileSize,
  type FaviconResult,
  type ImageOutputFormat,
  type ImagePaletteColor,
  type ImageProcessResult,
  type ImageTileResult,
} from "@/lib/image-processing";
import ImageCompareSlider from "./ImageCompareSlider";
import { INSTAGRAM_GRID_LAYOUTS, outputFilename } from "./shared";

export interface TargetSizeFeedback {
  reached: boolean;
  targetBytes: number;
  rounds: number;
  quality: number;
  reason?: "reached" | "min-quality-exceeded" | "cancelled";
  suggestedWidth?: number;
}

export function ImageResultPanels({
  isZh,
  toolSlug,
  file,
  sourceUrl,
  result,
  format,
  downloadPrefix,
  targetFeedback,
  paletteColors,
  downloadPalettePng,
  base64Text,
  base64Overhead,
  htmlSnippet,
  cssSnippet,
  favicons,
  faviconHtmlSnippet,
  gridTiles,
  gridLayoutIndex,
  copiedValue,
  copyText,
}: {
  isZh: boolean;
  toolSlug: string;
  file: File;
  sourceUrl?: string;
  result: ImageProcessResult | null;
  format: ImageOutputFormat;
  downloadPrefix: string;
  targetFeedback?: TargetSizeFeedback | null;
  paletteColors: ImagePaletteColor[];
  downloadPalettePng: () => void;
  base64Text: string;
  base64Overhead: number;
  htmlSnippet: string;
  cssSnippet: string;
  favicons: FaviconResult[];
  faviconHtmlSnippet: string;
  gridTiles: ImageTileResult[];
  gridLayoutIndex: number;
  copiedValue: string;
  copyText: (value: string, label: string) => Promise<void>;
}) {
  const [isZippingFavicons, setIsZippingFavicons] = useState(false);
  const [isZippingGrid, setIsZippingGrid] = useState(false);

  const downloadFaviconPack = async () => {
    if (!favicons.length || isZippingFavicons) return;
    setIsZippingFavicons(true);
    try {
      const entries = await Promise.all(
        favicons.map(async (icon) => ({
          size: icon.size,
          filename: icon.filename,
          bytes: new Uint8Array(await icon.blob.arrayBuffer()),
        })),
      );
      const zipBytes = await buildFaviconZipBytes(entries, file.name.replace(/\.[^.]+$/, "") || "My Website");
      downloadBlob(new Blob([zipBytes as unknown as BlobPart], { type: "application/zip" }), "favicon-pack.zip");
    } finally {
      setIsZippingFavicons(false);
    }
  };

  const downloadGridPack = async () => {
    if (!gridTiles.length || isZippingGrid) return;
    setIsZippingGrid(true);
    try {
      const entries = await Promise.all(
        gridTiles.map(async (tile) => ({
          filename: tile.filename,
          bytes: new Uint8Array(await tile.blob.arrayBuffer()),
        })),
      );
      const zipBytes = await buildGridZipBytes(entries);
      downloadBlob(new Blob([zipBytes as unknown as BlobPart], { type: "application/zip" }), "instagram-grid.zip");
    } finally {
      setIsZippingGrid(false);
    }
  };

  return (
    <>
      {paletteColors.length > 0 && (
        <div className="rounded border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black text-slate-950">{isZh ? "提取的颜色" : "Extracted colors"}</p>
              <p className="mt-1 text-sm text-slate-600">
                {paletteColors.length} {isZh ? "个主色，可点击复制色值。" : "dominant colors. Click a swatch to copy."}
              </p>
            </div>
            <button
              type="button"
              onClick={downloadPalettePng}
              className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
            >
              {isZh ? "下载调色板" : "Download palette"}
            </button>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {paletteColors.map((color) => (
              <button
                key={color.hex}
                type="button"
                onClick={() => copyText(color.hex, color.hex)}
                className="flex items-center gap-3 rounded border border-slate-200 bg-white p-2 text-left hover:border-teal-300"
              >
                <span className="h-10 w-12 rounded border border-slate-200" style={{ backgroundColor: color.hex }} />
                <span>
                  <span className="block font-mono text-sm font-bold text-slate-900">{color.hex}</span>
                  <span className="text-xs text-slate-500">rgb({color.rgb.join(", ")})</span>
                </span>
              </button>
            ))}
          </div>
          {copiedValue && (
            <p className="mt-3 text-xs font-semibold text-teal-700">
              {isZh ? `已复制 ${copiedValue}` : `Copied ${copiedValue}`}
            </p>
          )}
        </div>
      )}

      {base64Text && (
        <div className="rounded border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black text-slate-950">Base64 Data URI</p>
              <p className="mt-1 text-sm text-slate-600">
                {formatFileSize(file.size)} · +{base64Overhead}% {isZh ? "编码体积" : "encoded size"}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => copyText(base64Text, "Data URI")}
                className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
              >
                {isZh ? "复制 Data URI" : "Copy Data URI"}
              </button>
              <button
                type="button"
                onClick={() => downloadBlob(new Blob([base64Text], { type: "text/plain" }), "image-base64.txt")}
                className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
              >
                {isZh ? "下载文本" : "Download text"}
              </button>
            </div>
          </div>
          {copiedValue && (
            <p className="mt-3 text-xs font-semibold text-teal-700">
              {isZh ? `已复制 ${copiedValue}` : `Copied ${copiedValue}`}
            </p>
          )}
          <textarea
            value={base64Text}
            readOnly
            rows={5}
            className="mt-4 w-full rounded border border-slate-200 bg-white p-3 font-mono text-xs leading-5 text-slate-700"
          />
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {[
              { label: "HTML", value: htmlSnippet },
              { label: "CSS", value: cssSnippet },
            ].map((snippet) => (
              <div key={snippet.label} className="rounded border border-slate-200 bg-white p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-xs font-black uppercase text-slate-500">{snippet.label}</p>
                  <button
                    type="button"
                    onClick={() => copyText(snippet.value, snippet.label)}
                    className="text-xs font-bold text-teal-700 hover:text-teal-900"
                  >
                    {isZh ? "复制" : "Copy"}
                  </button>
                </div>
                <pre className="max-h-28 overflow-auto whitespace-pre-wrap break-all text-xs text-slate-600">{snippet.value}</pre>
              </div>
            ))}
          </div>
        </div>
      )}

      {favicons.length > 0 && (
        <div className="rounded border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black text-slate-950">{isZh ? "生成的图标" : "Generated icons"}</p>
              <p className="mt-1 text-sm text-slate-600">
                {favicons.length} {isZh ? "个 PNG 尺寸 + favicon.ico + site.webmanifest。" : "PNG sizes + favicon.ico + site.webmanifest."}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={isZippingFavicons}
                onClick={() => void downloadFaviconPack()}
                className="rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
              >
                {isZippingFavicons ? (isZh ? "打包中..." : "Zipping...") : (isZh ? "打包下载 ZIP" : "Download ZIP")}
              </button>
              <button
                type="button"
                onClick={() => copyText(faviconHtmlSnippet, "HTML")}
                className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
              >
                {isZh ? "复制 head 代码" : "Copy head code"}
              </button>
            </div>
          </div>
          {copiedValue && (
            <p className="mt-3 text-xs font-semibold text-teal-700">
              {isZh ? `已复制 ${copiedValue}` : `Copied ${copiedValue}`}
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {favicons.map((icon) => (
              <button
                key={icon.size}
                type="button"
                onClick={() => downloadBlob(icon.blob, icon.filename)}
                className="flex flex-col items-center gap-2 rounded border border-slate-200 bg-white p-3 hover:border-teal-300 hover:text-teal-700"
              >
                <img src={icon.url} alt={`${icon.size} x ${icon.size}`} className="h-10 w-10 object-contain" />
                <span className="text-xs font-bold text-slate-700">{icon.size} x {icon.size}</span>
              </button>
            ))}
          </div>
          <div className="mt-4 rounded border border-slate-200 bg-white p-3">
            <p className="mb-2 text-xs font-black uppercase text-slate-500">{isZh ? "HTML 片段" : "HTML snippet"}</p>
            <pre className="max-h-36 overflow-auto whitespace-pre-wrap break-all text-xs text-slate-600">{faviconHtmlSnippet}</pre>
          </div>
        </div>
      )}

      {gridTiles.length > 0 && (
        <div className="rounded border border-slate-200 bg-slate-50 p-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-sm font-black text-slate-950">{isZh ? "切片结果" : "Grid tiles"}</p>
              <p className="mt-1 text-sm text-slate-600">
                {gridTiles.length} {isZh ? "张切片，建议按编号顺序发布。" : "tiles. Post in numeric order."}
              </p>
            </div>
            <button
              type="button"
              disabled={isZippingGrid}
              onClick={() => void downloadGridPack()}
              className="rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800 disabled:opacity-60"
            >
              {isZippingGrid ? (isZh ? "打包中..." : "Zipping...") : (isZh ? "打包下载 ZIP" : "Download ZIP")}
            </button>
          </div>
          <div
            className="mt-4 grid max-w-xl gap-2"
            style={{ gridTemplateColumns: `repeat(${INSTAGRAM_GRID_LAYOUTS[gridLayoutIndex].cols}, minmax(0, 1fr))` }}
          >
            {gridTiles.map((tile) => (
              <button
                key={tile.index}
                type="button"
                onClick={() => downloadBlob(tile.blob, tile.filename)}
                className="group relative rounded border border-slate-200 bg-white p-1 hover:border-teal-300"
              >
                <img src={tile.url} alt={`Tile ${tile.index}`} className="aspect-square w-full rounded object-cover" />
                <span className="absolute bottom-2 right-2 rounded bg-slate-950/80 px-2 py-0.5 text-xs font-black text-white">
                  {tile.index}
                </span>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {gridTiles.map((tile) => (
              <button
                key={tile.filename}
                type="button"
                onClick={() => downloadBlob(tile.blob, tile.filename)}
                className="rounded border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
              >
                {isZh ? "下载" : "Download"} {tile.index}
              </button>
            ))}
          </div>
        </div>
      )}

      {result && (() => {
        const delta = computeSizeDelta(file.size, result.blob.size);
        return (
          <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-black text-slate-950">{isZh ? "处理结果" : "Result"}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {result.width} x {result.height}px · {formatFileSize(result.blob.size)}
                  {toolSlug === "image-compress" && !delta.isSame
                    ? delta.isLarger
                      ? ` · ${isZh ? `体积增大 ${delta.percent}%` : `${delta.percent}% larger`}`
                      : ` · ${isZh ? `体积减小 ${delta.percent}%` : `${delta.percent}% smaller`}`
                    : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => downloadBlob(result.blob, outputFilename(file, downloadPrefix, format))}
                className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
              >
                {isZh ? "下载图片" : "Download image"}
              </button>
            </div>

            {toolSlug === "image-compress" && targetFeedback && (
              <div
                className={`rounded border px-3 py-2 text-xs font-semibold leading-5 ${
                  targetFeedback.reached
                    ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                    : "border-amber-300 bg-amber-50 text-amber-950"
                }`}
              >
                {targetFeedback.reached
                  ? isZh
                    ? `已达到目标 ${formatFileSize(targetFeedback.targetBytes)}：共迭代 ${targetFeedback.rounds} 轮，最终质量 ${Math.round(targetFeedback.quality * 100)}%。`
                    : `Target ${formatFileSize(targetFeedback.targetBytes)} met in ${targetFeedback.rounds} round${targetFeedback.rounds === 1 ? "" : "s"} at ${Math.round(targetFeedback.quality * 100)}% quality.`
                  : targetFeedback.reason === "cancelled"
                    ? isZh
                      ? `已取消迭代，保留当前最小候选（第 ${targetFeedback.rounds} 轮，质量 ${Math.round(targetFeedback.quality * 100)}%）。`
                      : `Search cancelled; showing smallest candidate so far (${targetFeedback.rounds} round${targetFeedback.rounds === 1 ? "" : "s"}, ${Math.round(targetFeedback.quality * 100)}% quality).`
                    : isZh
                      ? `已达最低质量仍超过目标 ${formatFileSize(targetFeedback.targetBytes)}（可能因原图尺寸过大或选择了无损 PNG）。${targetFeedback.suggestedWidth ? `建议将最大宽度降至约 ${targetFeedback.suggestedWidth}px 或切换为 WebP/JPG 后重试。` : "建议缩小最大宽度或切换为 WebP/JPG 后重试。"}`
                      : `Minimum quality still exceeded ${formatFileSize(targetFeedback.targetBytes)} (image dimensions may be too large or format is lossless PNG). ${targetFeedback.suggestedWidth ? `Try reducing max width to ~${targetFeedback.suggestedWidth}px or switching to WebP/JPG.` : "Try reducing max width or switching to WebP/JPG."}`}
              </div>
            )}

            {toolSlug === "image-compress" && sourceUrl ? (
              <ImageCompareSlider
                originalUrl={sourceUrl}
                originalSize={file.size}
                resultUrl={result.url}
                resultSize={result.blob.size}
                isZh={isZh}
              />
            ) : (
              <img src={result.url} alt={isZh ? "处理后的图片" : "Processed result"} className="max-h-[420px] w-full rounded object-contain" />
            )}

            <HandoffButtons
              locale={isZh ? "zh" : "en"}
              sourceSlug={toolSlug}
              getPayload={() => ({
                blob: result.blob,
                filename: outputFilename(file, downloadPrefix, format),
                mimeType: result.blob.type || format,
              })}
            />
          </div>
        );
      })()}
    </>
  );
}

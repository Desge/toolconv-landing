"use client";

// 图片拼贴工具：独立维护多图选择、布局参数与拼贴结果状态。
import { useCallback, useState } from "react";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import {
  IMAGE_FORMATS,
  createImageCollage,
  downloadBlob,
  formatFileSize,
  getImageExtension,
  loadImageFromFile,
  type ImageOutputFormat,
  type ImageProcessResult,
  type LoadedImage,
} from "@/lib/image-processing";
import { COLLAGE_COLORS, COLLAGE_LAYOUTS, revokeResult, revokeSources } from "./image-helpers";

function ImageCollageTool({ locale }: { locale: Locale }) {
  const isZh = locale === "zh";
  const title = isZh ? "图片拼贴" : "Image Collage Maker";
  const actionLabel = isZh ? "生成拼贴" : "Create collage";
  const helperText = isZh ? "把多张图片组合成等宽网格拼贴，支持背景色、间距和导出格式。" : "Combine multiple images into an even collage with background, spacing, and export format controls.";
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [quality, setQuality] = useState(0.82);
  const [collageFiles, setCollageFiles] = useState<File[]>([]);
  const [collageSources, setCollageSources] = useState<LoadedImage[]>([]);
  const [collageResult, setCollageResult] = useState<ImageProcessResult | null>(null);
  const [collageLayoutIndex, setCollageLayoutIndex] = useState(2);
  const [collageSpacing, setCollageSpacing] = useState(8);
  const [collageBg, setCollageBg] = useState("#ffffff");
  const [collageFormat, setCollageFormat] = useState<ImageOutputFormat>("image/png");
  const clearCollage = useCallback(() => {
    revokeSources(collageSources);
    setCollageSources([]);
    setCollageFiles([]);
    setCollageResult((previous) => {
      revokeResult(previous);
      return null;
    });
  }, [collageSources]);

  const handleCollageFiles = useCallback(async (selectedFiles: FileList | File[]) => {
    const nextFiles = Array.from(selectedFiles).filter((item) => item.type.startsWith("image/"));
    if (nextFiles.length === 0) {
      setError(isZh ? "请选择 JPG、PNG 或 WebP 图片。" : "Choose JPG, PNG, or WebP images.");
      return;
    }
    setError("");
    clearCollage();

    try {
      const loaded = await Promise.all(nextFiles.map(loadImageFromFile));
      setCollageFiles(nextFiles);
      setCollageSources(loaded);
    } catch {
      setError(isZh ? "有图片读取失败，请换一组图片重试。" : "One or more images could not be read. Try another set.");
    }
  }, [clearCollage, isZh]);

  const selectedCollageLayout = COLLAGE_LAYOUTS[collageLayoutIndex];
  const collageCapacity = selectedCollageLayout.cols * selectedCollageLayout.rows;

  const generateCollage = useCallback(async () => {
    if (collageSources.length === 0) return;
    setError("");
    setIsProcessing(true);
    setCollageResult((previous) => {
      revokeResult(previous);
      return null;
    });

    try {
      const nextResult = await createImageCollage(collageSources, {
        cols: selectedCollageLayout.cols,
        rows: selectedCollageLayout.rows,
        spacing: collageSpacing,
        background: collageBg,
        format: collageFormat,
        quality,
      });
      setCollageResult(nextResult);
    } catch {
      setError(isZh ? "拼贴生成失败，请检查图片文件。" : "Collage generation failed. Check the image files.");
    } finally {
      setIsProcessing(false);
    }
  }, [collageBg, collageFormat, collageSources, collageSpacing, isZh, quality, selectedCollageLayout.cols, selectedCollageLayout.rows]);
    return (
      <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{helperText}</p>
          </div>
          <label className="inline-flex cursor-pointer items-center justify-center rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800 focus-within:ring-2 focus-within:ring-teal-500 focus-within:ring-offset-2">
            {collageFiles.length > 0 ? (isZh ? "更换图片" : "Change images") : (isZh ? "选择图片" : "Choose images")}
            <input
              type="file"
              accept="image/*"
              multiple
              className="sr-only"
              onChange={(event) => event.target.files && handleCollageFiles(event.target.files)}
            />
          </label>
        </div>

        {collageFiles.length === 0 && (
          <div className="mt-5">
            <FileDropzone
              accept="image/*"
              multiple
              labelText={isZh ? "拖放或选择多张图片" : "Drop or choose multiple images"}
              helperText={isZh ? "图片会在浏览器本地拼接，不上传服务器。" : "Images are combined locally in this browser."}
              onFiles={(files) => void handleCollageFiles(files)}
            />
          </div>
        )}

        {collageFiles.length > 0 && (
          <div className="mt-5 space-y-5">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="rounded border border-slate-200 bg-slate-50 p-3">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <p className="text-sm font-black text-slate-950">
                    {collageFiles.length} {isZh ? "张图片" : collageFiles.length === 1 ? "image" : "images"}
                  </p>
                  <button type="button" onClick={clearCollage} className="text-sm font-bold text-teal-700 hover:text-teal-900">
                    {isZh ? "清空" : "Clear"}
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 md:grid-cols-4">
                  {collageSources.map((item, index) => (
                    <div key={item.url} className={`rounded border bg-white p-1 ${index >= collageCapacity ? "opacity-45" : "border-slate-200"}`}>
                      <img src={item.url} alt={collageFiles[index]?.name || `image-${index + 1}`} className="aspect-square w-full rounded object-cover" />
                      <p className="mt-1 truncate text-[11px] font-semibold text-slate-500">{index + 1}. {collageFiles[index]?.name}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-xs leading-5 text-slate-600">
                  {collageFiles.length > collageCapacity
                    ? (isZh ? `当前布局只使用前 ${collageCapacity} 张图片。` : `This layout uses the first ${collageCapacity} images.`)
                    : (isZh ? `当前布局最多容纳 ${collageCapacity} 张图片。` : `This layout fits up to ${collageCapacity} images.`)}
                </p>
              </div>

              <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "布局" : "Layout"}</span>
                  <select
                    value={collageLayoutIndex}
                    onChange={(event) => setCollageLayoutIndex(Number(event.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    {COLLAGE_LAYOUTS.map((layout, index) => (
                      <option key={layout.labelEn} value={index}>{isZh ? layout.labelZh : layout.labelEn}</option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "输出格式" : "Output format"}</span>
                  <select
                    value={collageFormat}
                    onChange={(event) => setCollageFormat(event.target.value as ImageOutputFormat)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                  >
                    {IMAGE_FORMATS.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </label>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {isZh ? "间距" : "Spacing"} · {collageSpacing}px
                  </label>
                  <input
                    type="range"
                    min="0"
                    max="48"
                    value={collageSpacing}
                    onChange={(event) => setCollageSpacing(Number(event.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {isZh ? "质量" : "Quality"} · {Math.round(quality * 100)}%
                  </label>
                  <input
                    type="range"
                    min="0.1"
                    max="1"
                    step="0.01"
                    value={quality}
                    onChange={(event) => setQuality(Number(event.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "背景色" : "Background"}</label>
                  <div className="flex flex-wrap gap-2">
                    {COLLAGE_COLORS.map((color) => (
                      <button
                        key={color}
                        type="button"
                        aria-label={color}
                        onClick={() => setCollageBg(color)}
                        className={`h-9 w-9 rounded border ${collageBg === color ? "border-teal-600 ring-2 ring-teal-100" : "border-slate-300"}`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={generateCollage}
                  disabled={isProcessing}
                  className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isProcessing ? (isZh ? "处理中..." : "Processing...") : actionLabel}
                </button>
              </div>
            </div>

            {collageResult && (
              <div className="rounded border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm font-black text-slate-950">{isZh ? "拼贴结果" : "Collage result"}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {collageResult.width} x {collageResult.height}px · {formatFileSize(collageResult.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(collageResult.blob, `collage${getImageExtension(collageFormat)}`)}
                    className="rounded bg-slate-950 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
                  >
                    {isZh ? "下载拼贴" : "Download collage"}
                  </button>
                </div>
                <img src={collageResult.url} alt={isZh ? "拼贴结果" : "Collage result"} className="mt-4 max-h-[560px] w-full rounded object-contain" />
              </div>
            )}
          </div>
        )}

        {error && <p role="alert" className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
      </section>
    );
}

export { ImageCollageTool };

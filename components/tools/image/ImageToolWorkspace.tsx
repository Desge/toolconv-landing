"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import {
  IMAGE_FORMATS,
  beautifyScreenshotFile,
  compressImageFile,
  cropImageFile,
  downloadBlob,
  extractImagePalette,
  flipImageFile,
  formatFileSize,
  generateFavicons,
  loadImageFromFile,
  resizeImageFile,
  rotateImageFile,
  splitImageIntoGrid,
  stripImageMetadataFile,
  watermarkImageFile,
  type FaviconResult,
  type ImageOutputFormat,
  type ImagePaletteColor,
  type ImageProcessResult,
  type ImageTileResult,
  type LoadedImage,
} from "@/lib/image-processing";
import ImageCollageTool from "./ImageCollageTool";
import { ImageResultPanels } from "./ImageResultPanels";
import {
  INSTAGRAM_GRID_LAYOUTS,
  SCREENSHOT_BACKGROUNDS,
  WATERMARK_COLORS,
  formatFromFile,
  readFileAsDataUrl,
  revokeResult,
  revokeTiles,
  type RotateMode,
  type WatermarkPosition,
} from "./shared";

export default function ImageToolWorkspace({
  locale,
  toolSlug,
}: {
  locale: Locale;
  toolSlug: string;
}) {
  const isZh = locale === "zh";
  const [file, setFile] = useState<File | null>(null);
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [result, setResult] = useState<ImageProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [quality, setQuality] = useState(0.82);
  const [format, setFormat] = useState<ImageOutputFormat>("image/jpeg");
  const [maxWidth, setMaxWidth] = useState(0);
  const [resizeWidth, setResizeWidth] = useState(1200);
  const [resizeHeight, setResizeHeight] = useState(800);
  const [keepAspect, setKeepAspect] = useState(true);
  const [crop, setCrop] = useState({ x: 0, y: 0, width: 800, height: 800 });
  const [rotateMode, setRotateMode] = useState<RotateMode>("rotate-90");
  const [paletteCount, setPaletteCount] = useState(8);
  const [paletteColors, setPaletteColors] = useState<ImagePaletteColor[]>([]);
  const [base64Text, setBase64Text] = useState("");
  const [copiedValue, setCopiedValue] = useState("");
  const [favicons, setFavicons] = useState<FaviconResult[]>([]);
  const [watermarkText, setWatermarkText] = useState("© ToolConv");
  const [watermarkFontSize, setWatermarkFontSize] = useState(48);
  const [watermarkOpacity, setWatermarkOpacity] = useState(42);
  const [watermarkColor, setWatermarkColor] = useState("#ffffff");
  const [watermarkRotation, setWatermarkRotation] = useState(-18);
  const [watermarkTile, setWatermarkTile] = useState(false);
  const [watermarkPosition, setWatermarkPosition] = useState<WatermarkPosition>("bottom-right");
  const [screenshotPadding, setScreenshotPadding] = useState(64);
  const [screenshotRadius, setScreenshotRadius] = useState(18);
  const [screenshotShadow, setScreenshotShadow] = useState(28);
  const [screenshotBgIndex, setScreenshotBgIndex] = useState(0);
  const [gridLayoutIndex, setGridLayoutIndex] = useState(0);
  const [gridTiles, setGridTiles] = useState<ImageTileResult[]>([]);

  const title = useMemo(() => {
    if (toolSlug === "image-resize") return isZh ? "图片尺寸调整" : "Image Resizer";
    if (toolSlug === "image-crop") return isZh ? "图片裁剪" : "Image Cropper";
    if (toolSlug === "image-rotate") return isZh ? "图片旋转和翻转" : "Rotate and Flip Image";
    if (toolSlug === "image-color-palette") return isZh ? "图片调色板提取" : "Color Palette Extractor";
    if (toolSlug === "image-base64") return isZh ? "图片转 Base64" : "Image to Base64";
    if (toolSlug === "remove-exif") return isZh ? "移除 EXIF 数据" : "Remove EXIF Data";
    if (toolSlug === "favicon-generator") return isZh ? "Favicon 生成器" : "Favicon Generator";
    if (toolSlug === "image-watermark") return isZh ? "图片水印" : "Image Watermark";
    if (toolSlug === "screenshot-beautify") return isZh ? "截图美化" : "Screenshot Beautifier";
    if (toolSlug === "instagram-grid") return isZh ? "Instagram 九宫格" : "Instagram Grid Maker";
    if (toolSlug === "image-collage") return isZh ? "图片拼贴" : "Image Collage Maker";
    return isZh ? "图片压缩" : "Image Compressor";
  }, [isZh, toolSlug]);

  const actionLabel = useMemo(() => {
    if (toolSlug === "image-resize") return isZh ? "生成新尺寸" : "Resize image";
    if (toolSlug === "image-crop") return isZh ? "裁剪图片" : "Crop image";
    if (toolSlug === "image-rotate") return isZh ? "应用旋转/翻转" : "Apply transform";
    if (toolSlug === "image-color-palette") return isZh ? "提取颜色" : "Extract colors";
    if (toolSlug === "image-base64") return isZh ? "生成 Base64" : "Generate Base64";
    if (toolSlug === "remove-exif") return isZh ? "移除 EXIF" : "Remove EXIF";
    if (toolSlug === "favicon-generator") return isZh ? "生成图标" : "Generate icons";
    if (toolSlug === "image-watermark") return isZh ? "添加水印" : "Add watermark";
    if (toolSlug === "screenshot-beautify") return isZh ? "美化截图" : "Beautify screenshot";
    if (toolSlug === "instagram-grid") return isZh ? "拆分图片" : "Split image";
    if (toolSlug === "image-collage") return isZh ? "生成拼贴" : "Create collage";
    return isZh ? "压缩图片" : "Compress image";
  }, [isZh, toolSlug]);

  const helperText = useMemo(() => {
    if (toolSlug === "image-base64") {
      return isZh ? "将图片转换为 Data URI，可直接用于 HTML 或 CSS。" : "Convert an image into a Data URI for HTML or CSS.";
    }
    if (toolSlug === "image-color-palette") {
      return isZh ? "从图片中提取主色并复制色值。" : "Extract dominant colors and copy palette values.";
    }
    if (toolSlug === "remove-exif") {
      return isZh ? "通过 Canvas 重新编码图片，移除 EXIF/GPS 等元数据。" : "Re-encode the image through Canvas to strip EXIF/GPS metadata.";
    }
    if (toolSlug === "favicon-generator") {
      return isZh ? "从图片生成常用网站图标尺寸，并提供 head 标签片段。" : "Generate common site icon sizes and a copy-ready head snippet.";
    }
    if (toolSlug === "image-watermark") {
      return isZh ? "为图片添加文字水印，可调整位置、透明度、颜色和铺满模式。" : "Add a text watermark with position, opacity, color, and tiled mode.";
    }
    if (toolSlug === "screenshot-beautify") {
      return isZh ? "为截图添加渐变背景、留白、圆角和阴影。" : "Add a gradient background, padding, rounded corners, and shadow to screenshots.";
    }
    if (toolSlug === "instagram-grid") {
      return isZh ? "把一张大图拆成 Instagram 网格切片，按顺序下载发布。" : "Split one image into Instagram grid tiles ready to post in order.";
    }
    if (toolSlug === "image-collage") {
      return isZh ? "把多张图片组合成等宽网格拼贴，支持背景色、间距和导出格式。" : "Combine multiple images into an even collage with background, spacing, and export format controls.";
    }
    return isZh ? "图片在浏览器本地处理，不需要上传到服务器。" : "Images are processed locally in your browser without server upload.";
  }, [isZh, toolSlug]);

  const fileAccept = ["image-base64", "favicon-generator"].includes(toolSlug) ? "image/*" : "image/png,image/jpeg,image/webp";
  const hasRasterOutputSettings = !["image-base64", "image-color-palette", "favicon-generator", "screenshot-beautify", "instagram-grid"].includes(toolSlug);

  const clearResult = useCallback(() => {
    setResult((previous) => {
      revokeResult(previous);
      return null;
    });
  }, []);

  const clearOutputs = useCallback(() => {
    clearResult();
    setPaletteColors([]);
    setBase64Text("");
    setCopiedValue("");
    setFavicons((previous) => {
      previous.forEach((item) => URL.revokeObjectURL(item.url));
      return [];
    });
    setGridTiles((previous) => {
      revokeTiles(previous);
      return [];
    });
  }, [clearResult]);

  const handleFile = useCallback(async (selectedFile: File | undefined) => {
    if (!selectedFile) return;
    setError("");
    clearOutputs();
    if (source) URL.revokeObjectURL(source.url);

    try {
      const loaded = await loadImageFromFile(selectedFile);
      setFile(selectedFile);
      setSource(loaded);
      setResizeWidth(loaded.width);
      setResizeHeight(loaded.height);
      setCrop({
        x: 0,
        y: 0,
        width: loaded.width,
        height: loaded.height,
      });
      if (["image-rotate", "remove-exif", "image-watermark"].includes(toolSlug)) setFormat(formatFromFile(selectedFile));
      if (toolSlug === "image-compress") setMaxWidth(loaded.width > 1920 ? 1920 : 0);
    } catch {
      setError(isZh ? "图片读取失败，请换一张图片重试。" : "Could not read this image. Try another file.");
    }
  }, [clearOutputs, isZh, source, toolSlug]);

  const processImage = useCallback(async () => {
    if (!source || !file) return;
    setError("");
    setIsProcessing(true);
    clearOutputs();

    try {
      if (toolSlug === "image-base64") {
        const dataUrl = await readFileAsDataUrl(file);
        setBase64Text(dataUrl);
        return;
      }

      if (toolSlug === "image-color-palette") {
        setPaletteColors(extractImagePalette(source, paletteCount));
        return;
      }

      if (toolSlug === "favicon-generator") {
        setFavicons(await generateFavicons(source));
        return;
      }

      if (toolSlug === "instagram-grid") {
        const layout = INSTAGRAM_GRID_LAYOUTS[gridLayoutIndex];
        setGridTiles(await splitImageIntoGrid(source, {
          cols: layout.cols,
          rows: layout.rows,
          quality,
        }));
        return;
      }

      let nextResult: ImageProcessResult;
      if (toolSlug === "image-resize") {
        nextResult = await resizeImageFile(source, {
          width: resizeWidth,
          height: resizeHeight,
          keepAspect,
          quality,
          format,
        });
      } else if (toolSlug === "image-crop") {
        nextResult = await cropImageFile(source, {
          ...crop,
          quality,
          format,
        });
      } else if (toolSlug === "image-rotate") {
        if (rotateMode.startsWith("rotate")) {
          nextResult = await rotateImageFile(source, {
            angle: Number(rotateMode.replace("rotate-", "")) as 90 | 180 | 270,
            quality,
            format,
          });
        } else {
          nextResult = await flipImageFile(source, {
            direction: rotateMode === "flip-horizontal" ? "horizontal" : "vertical",
            quality,
            format,
          });
        }
      } else if (toolSlug === "remove-exif") {
        nextResult = await stripImageMetadataFile(source, {
          quality,
          format,
        });
      } else if (toolSlug === "image-watermark") {
        nextResult = await watermarkImageFile(source, {
          text: watermarkText.trim() || "ToolConv",
          fontSize: watermarkFontSize,
          opacity: watermarkOpacity,
          color: watermarkColor,
          rotation: watermarkRotation,
          tile: watermarkTile,
          position: watermarkPosition,
          quality,
          format,
        });
      } else if (toolSlug === "screenshot-beautify") {
        nextResult = await beautifyScreenshotFile(source, {
          padding: screenshotPadding,
          radius: screenshotRadius,
          shadow: screenshotShadow,
          background: SCREENSHOT_BACKGROUNDS[screenshotBgIndex],
        });
      } else {
        nextResult = await compressImageFile(source, {
          quality,
          format,
          maxWidth,
        });
      }
      setResult(nextResult);
    } catch {
      setError(isZh ? "处理失败，请检查图片格式或参数。" : "Processing failed. Check the image format or settings.");
    } finally {
      setIsProcessing(false);
    }
  }, [clearOutputs, crop, file, format, gridLayoutIndex, isZh, keepAspect, maxWidth, paletteCount, quality, resizeHeight, resizeWidth, rotateMode, screenshotBgIndex, screenshotPadding, screenshotRadius, screenshotShadow, source, toolSlug, watermarkColor, watermarkFontSize, watermarkOpacity, watermarkPosition, watermarkRotation, watermarkText, watermarkTile]);

  const savings = file && result ? Math.round((1 - result.blob.size / file.size) * 100) : 0;
  const base64Overhead = file && base64Text ? Math.max(0, Math.round((base64Text.length / file.size - 1) * 100)) : 0;
  const htmlSnippet = file && base64Text ? `<img src="${base64Text}" alt="${file.name}" />` : "";
  const cssSnippet = base64Text ? `background-image: url("${base64Text}");` : "";
  const faviconHtmlSnippet = favicons.length > 0
    ? [
      '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
      '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
      '<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">',
      '<link rel="manifest" href="/site.webmanifest">',
    ].join("\n")
    : "";

  const copyText = useCallback(async (value: string, label: string) => {
    await navigator.clipboard?.writeText(value);
    setCopiedValue(label);
  }, []);

  const downloadPalettePng = useCallback(() => {
    if (paletteColors.length === 0) return;
    const swatchWidth = 96;
    const canvas = document.createElement("canvas");
    canvas.width = swatchWidth * paletteColors.length;
    canvas.height = 96;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    paletteColors.forEach((color, index) => {
      ctx.fillStyle = color.hex;
      ctx.fillRect(index * swatchWidth, 0, swatchWidth, canvas.height);
    });
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, "image-palette.png");
    }, "image/png");
  }, [paletteColors]);

  const downloadPrefix = toolSlug === "remove-exif"
    ? "clean"
    : toolSlug === "image-rotate"
      ? "transformed"
      : toolSlug === "image-watermark"
        ? "watermarked"
        : toolSlug === "screenshot-beautify"
          ? "beautified"
          : toolSlug.replace("image-", "");

  if (toolSlug === "image-collage") {
    return (
      <ImageCollageTool
        locale={locale}
        title={title}
        helperText={helperText}
        actionLabel={actionLabel}
      />
    );
  }

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
            {isZh ? "浏览器本地运行" : "Runs in your browser"}
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {helperText}
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
          {file ? (isZh ? "更换图片" : "Change image") : (isZh ? "选择图片" : "Choose image")}
          <input
            type="file"
            accept={fileAccept}
            className="hidden"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
        </label>
      </div>

      {!file && (
        <div className="mt-5">
          <FileDropzone
            accept={fileAccept}
            multiple={false}
            maxSizeMB={toolSlug === "favicon-generator" ? 20 : toolSlug === "screenshot-beautify" ? 30 : 50}
            locale={locale}
            labelText={["image-base64", "favicon-generator"].includes(toolSlug)
              ? (isZh ? "拖放或选择图片文件" : "Drop or choose an image file")
              : (isZh ? "拖放或选择 JPG、PNG、WebP 图片" : "Drop or choose a JPG, PNG, or WebP image")}
            helperText={isZh
              ? "所有处理都在当前浏览器完成。"
              : "All processing happens in this browser."}
            onFiles={(files) => handleFile(files[0])}
          />
        </div>
      )}

      {file && source && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="rounded border border-slate-200 bg-slate-50 p-3">
              <img src={source.url} alt={file.name} className="max-h-[420px] w-full rounded object-contain" />
              <div className="mt-3 flex flex-wrap gap-3 text-sm text-slate-600">
                <span className="font-semibold text-slate-800">{file.name}</span>
                <span>{source.width} x {source.height}px</span>
                <span>{formatFileSize(file.size)}</span>
              </div>
            </div>

            <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
              {hasRasterOutputSettings && (
                <>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "输出格式" : "Output format"}</label>
                    <select
                      value={format}
                      onChange={(event) => setFormat(event.target.value as ImageOutputFormat)}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                    >
                      {IMAGE_FORMATS.map((item) => (
                        <option key={item.value} value={item.value}>{item.label}</option>
                      ))}
                    </select>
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
                </>
              )}

              {toolSlug === "image-compress" && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "最大宽度" : "Max width"}</span>
                  <input
                    type="number"
                    min="0"
                    value={maxWidth || ""}
                    placeholder={isZh ? "原始宽度" : "Original"}
                    onChange={(event) => setMaxWidth(Number(event.target.value) || 0)}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  />
                </label>
              )}

              {toolSlug === "image-resize" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "宽度" : "Width"}</span>
                      <input
                        type="number"
                        min="1"
                        value={resizeWidth}
                        onChange={(event) => {
                          const width = Number(event.target.value) || 1;
                          setResizeWidth(width);
                          if (keepAspect) setResizeHeight(Math.max(1, Math.round(width * source.height / source.width)));
                        }}
                        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "高度" : "Height"}</span>
                      <input
                        type="number"
                        min="1"
                        value={resizeHeight}
                        onChange={(event) => {
                          const height = Number(event.target.value) || 1;
                          setResizeHeight(height);
                          if (keepAspect) setResizeWidth(Math.max(1, Math.round(height * source.width / source.height)));
                        }}
                        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                      />
                    </label>
                  </div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={keepAspect} onChange={() => setKeepAspect((value) => !value)} className="h-4 w-4 accent-teal-600" />
                    {isZh ? "保持原始比例" : "Keep aspect ratio"}
                  </label>
                </div>
              )}

              {toolSlug === "image-crop" && (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      ["x", isZh ? "起点 X" : "X"],
                      ["y", isZh ? "起点 Y" : "Y"],
                      ["width", isZh ? "宽度" : "Width"],
                      ["height", isZh ? "高度" : "Height"],
                    ].map(([key, label]) => (
                      <label key={key} className="block">
                        <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
                        <input
                          type="number"
                          min={key === "width" || key === "height" ? 1 : 0}
                          value={crop[key as keyof typeof crop]}
                          onChange={(event) => setCrop((current) => ({
                            ...current,
                            [key]: Number(event.target.value) || 0,
                          }))}
                          className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "1:1", width: 1, height: 1 },
                      { label: "4:3", width: 4, height: 3 },
                      { label: "16:9", width: 16, height: 9 },
                      { label: "9:16", width: 9, height: 16 },
                    ].map((ratio) => (
                      <button
                        key={ratio.label}
                        type="button"
                        onClick={() => {
                          const maxWidth = source.width;
                          const maxHeight = Math.round(maxWidth * ratio.height / ratio.width);
                          setCrop({
                            x: 0,
                            y: 0,
                            width: maxWidth,
                            height: Math.min(source.height, maxHeight),
                          });
                        }}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
                      >
                        {ratio.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {toolSlug === "image-rotate" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "操作" : "Transform"}</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { value: "rotate-90", label: isZh ? "旋转 90 度" : "Rotate 90" },
                      { value: "rotate-180", label: isZh ? "旋转 180 度" : "Rotate 180" },
                      { value: "rotate-270", label: isZh ? "旋转 270 度" : "Rotate 270" },
                      { value: "flip-horizontal", label: isZh ? "水平翻转" : "Flip H" },
                      { value: "flip-vertical", label: isZh ? "垂直翻转" : "Flip V" },
                    ].map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => setRotateMode(item.value as RotateMode)}
                        className={`rounded border px-3 py-2 text-sm font-bold ${
                          rotateMode === item.value
                            ? "border-teal-600 bg-teal-50 text-teal-700"
                            : "border-slate-300 text-slate-700 hover:border-teal-300 hover:text-teal-700"
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {toolSlug === "image-color-palette" && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">
                    {isZh ? "颜色数量" : "Color count"} · {paletteCount}
                  </label>
                  <input
                    type="range"
                    min="4"
                    max="12"
                    step="1"
                    value={paletteCount}
                    onChange={(event) => setPaletteCount(Number(event.target.value))}
                    className="w-full accent-teal-600"
                  />
                </div>
              )}

              {toolSlug === "instagram-grid" && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "网格布局" : "Grid layout"}</span>
                  <select
                    value={gridLayoutIndex}
                    onChange={(event) => setGridLayoutIndex(Number(event.target.value))}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    {INSTAGRAM_GRID_LAYOUTS.map((layout, index) => (
                      <option key={layout.labelEn} value={index}>{isZh ? layout.labelZh : layout.labelEn}</option>
                    ))}
                  </select>
                </label>
              )}

              {toolSlug === "favicon-generator" && (
                <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                  {isZh
                    ? "图片会居中裁成正方形，并导出 16 到 512 像素的常用图标尺寸。"
                    : "The image is center-cropped to square icons from 16px through 512px."}
                </p>
              )}

              {toolSlug === "image-watermark" && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "水印文字" : "Watermark text"}</span>
                    <input
                      type="text"
                      value={watermarkText}
                      onChange={(event) => setWatermarkText(event.target.value)}
                      className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                    />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "字号" : "Size"}</span>
                      <input
                        type="number"
                        min="8"
                        max="220"
                        value={watermarkFontSize}
                        onChange={(event) => setWatermarkFontSize(Number(event.target.value) || 8)}
                        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                      />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "旋转" : "Rotation"}</span>
                      <input
                        type="number"
                        min="-90"
                        max="90"
                        value={watermarkRotation}
                        onChange={(event) => setWatermarkRotation(Number(event.target.value) || 0)}
                        className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                      />
                    </label>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">
                      {isZh ? "透明度" : "Opacity"} · {watermarkOpacity}%
                    </label>
                    <input
                      type="range"
                      min="5"
                      max="100"
                      value={watermarkOpacity}
                      onChange={(event) => setWatermarkOpacity(Number(event.target.value))}
                      className="w-full accent-teal-600"
                    />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "颜色" : "Color"}</label>
                    <div className="flex flex-wrap gap-2">
                      {WATERMARK_COLORS.map((color) => (
                        <button
                          key={color}
                          type="button"
                          aria-label={color}
                          onClick={() => setWatermarkColor(color)}
                          className={`h-9 w-9 rounded border ${watermarkColor === color ? "border-teal-600 ring-2 ring-teal-100" : "border-slate-300"}`}
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "位置" : "Position"}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        ["top-left", isZh ? "左上" : "Top left"],
                        ["top-right", isZh ? "右上" : "Top right"],
                        ["center", isZh ? "居中" : "Center"],
                        ["bottom-left", isZh ? "左下" : "Bottom left"],
                        ["bottom-right", isZh ? "右下" : "Bottom right"],
                      ].map(([value, label]) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setWatermarkPosition(value as WatermarkPosition)}
                          className={`rounded border px-3 py-2 text-xs font-bold ${
                            watermarkPosition === value
                              ? "border-teal-600 bg-teal-50 text-teal-700"
                              : "border-slate-300 text-slate-700 hover:border-teal-300 hover:text-teal-700"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                    <input type="checkbox" checked={watermarkTile} onChange={() => setWatermarkTile((value) => !value)} className="h-4 w-4 accent-teal-600" />
                    {isZh ? "铺满整张图片" : "Tile across image"}
                  </label>
                </div>
              )}

              {toolSlug === "screenshot-beautify" && (
                <div className="space-y-3">
                  {[
                    { label: isZh ? "留白" : "Padding", value: screenshotPadding, min: 12, max: 180, setValue: setScreenshotPadding },
                    { label: isZh ? "圆角" : "Radius", value: screenshotRadius, min: 0, max: 64, setValue: setScreenshotRadius },
                    { label: isZh ? "阴影" : "Shadow", value: screenshotShadow, min: 0, max: 72, setValue: setScreenshotShadow },
                  ].map((control) => (
                    <div key={control.label}>
                      <label className="mb-2 block text-sm font-bold text-slate-700">
                        {control.label} · {control.value}px
                      </label>
                      <input
                        type="range"
                        min={control.min}
                        max={control.max}
                        value={control.value}
                        onChange={(event) => control.setValue(Number(event.target.value))}
                        className="w-full accent-teal-600"
                      />
                    </div>
                  ))}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "背景" : "Background"}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {SCREENSHOT_BACKGROUNDS.map((background, index) => (
                        <button
                          key={`${background.from}-${background.to}`}
                          type="button"
                          aria-label={`${background.from} ${background.to}`}
                          onClick={() => setScreenshotBgIndex(index)}
                          className={`h-10 rounded border ${screenshotBgIndex === index ? "border-teal-600 ring-2 ring-teal-100" : "border-slate-300"}`}
                          style={{ background: `linear-gradient(135deg, ${background.from}, ${background.to})` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {toolSlug === "remove-exif" && (
                <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                  {isZh
                    ? "重新导出的图片会移除相机型号、拍摄时间、GPS 等元数据。"
                    : "The exported image strips metadata such as camera model, timestamp, and GPS."}
                </p>
              )}

              <button
                type="button"
                onClick={processImage}
                disabled={isProcessing}
                className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isProcessing ? (isZh ? "处理中..." : "Processing...") : actionLabel}
              </button>
            </div>
          </div>

          {error && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          <ImageResultPanels
            isZh={isZh}
            toolSlug={toolSlug}
            file={file}
            result={result}
            format={format}
            savings={savings}
            downloadPrefix={downloadPrefix}
            paletteColors={paletteColors}
            downloadPalettePng={downloadPalettePng}
            base64Text={base64Text}
            base64Overhead={base64Overhead}
            htmlSnippet={htmlSnippet}
            cssSnippet={cssSnippet}
            favicons={favicons}
            faviconHtmlSnippet={faviconHtmlSnippet}
            gridTiles={gridTiles}
            gridLayoutIndex={gridLayoutIndex}
            copiedValue={copiedValue}
            copyText={copyText}
          />
        </div>
      )}
    </section>
  );
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildFaviconHtmlSnippet } from "@/lib/favicon-pack";
import type { Locale } from "@/lib/locale";
import FileDropzone from "@/components/tools/FileDropzone";
import { HandoffBanner } from "@/components/tools/HandoffBanner";
import { consumeHandoff, handoffToFile } from "@/lib/tool-handoff";
import { getPreference, setPreference } from "@/lib/tool-preferences";
import { useImagePaste } from "./useImagePaste";
import {
  IMAGE_FORMATS,
  beautifyScreenshotFile,
  clampCropRect,
  compressImageFile,
  compressImageToTargetSize,
  computeCenteredAspectCrop,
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
  type CropRect,
  type FaviconResult,
  type ImageOutputFormat,
  type ImagePaletteColor,
  type ImageProcessResult,
  type ImageTileResult,
  type LoadedImage,
  type TargetSizeAttempt,
} from "@/lib/image-processing";
import ExifSummaryCard from "./ExifSummaryCard";
import ImageBatchPanel from "./ImageBatchPanel";
import ImageCollageTool from "./ImageCollageTool";
import ImageCompressControls, { type CompressMode } from "./ImageCompressControls";
import ImageCropCanvas from "./ImageCropCanvas";
import { ImageResultPanels, type TargetSizeFeedback } from "./ImageResultPanels";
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

const BATCH_CAPABLE_SLUGS = new Set([
  "image-compress",
  "image-resize",
  "image-rotate",
  "remove-exif",
  "image-watermark",
]);

const CROP_PRESETS = [
  { id: "free", labelEn: "Free", labelZh: "自由", w: 0, h: 0 },
  { id: "1:1", labelEn: "1:1", labelZh: "1:1", w: 1, h: 1 },
  { id: "4:3", labelEn: "4:3", labelZh: "4:3", w: 4, h: 3 },
  { id: "3:2", labelEn: "3:2", labelZh: "3:2", w: 3, h: 2 },
  { id: "16:9", labelEn: "16:9", labelZh: "16:9", w: 16, h: 9 },
  { id: "9:16", labelEn: "9:16", labelZh: "9:16", w: 9, h: 16 },
  { id: "3:4", labelEn: "3:4", labelZh: "3:4", w: 3, h: 4 },
] as const;

export default function ImageToolWorkspace({
  locale,
  toolSlug,
}: {
  locale: Locale;
  toolSlug: string;
}) {
  const isZh = locale === "zh";
  const supportsBatch = BATCH_CAPABLE_SLUGS.has(toolSlug);
  const supportsLivePreview = toolSlug === "image-watermark" || toolSlug === "screenshot-beautify";

  const [files, setFiles] = useState<File[]>([]);
  const [source, setSource] = useState<LoadedImage | null>(null);
  const [result, setResult] = useState<ImageProcessResult | null>(null);
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [handoffNotice, setHandoffNotice] = useState<{ sourceSlug: string; filename: string } | null>(null);
  const [pasteNotice, setPasteNotice] = useState(false);

  const [quality, setQuality] = useState(0.82);
  const [format, setFormat] = useState<ImageOutputFormat>("image/jpeg");
  const [maxWidth, setMaxWidth] = useState(0);
  const [compressMode, setCompressMode] = useState<CompressMode>("quality");
  const [targetKb, setTargetKb] = useState(200);
  const [targetAttempt, setTargetAttempt] = useState<TargetSizeAttempt | null>(null);
  const [targetFeedback, setTargetFeedback] = useState<TargetSizeFeedback | null>(null);
  const targetCancelRef = useRef(false);

  const [resizeWidth, setResizeWidth] = useState(1200);
  const [resizeHeight, setResizeHeight] = useState(800);
  const [keepAspect, setKeepAspect] = useState(true);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, width: 800, height: 800 });
  const [cropPresetId, setCropPresetId] = useState<string>("free");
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
  const previewReqRef = useRef(0);

  const file = files[0] ?? null;
  const isBatchMode = supportsBatch && files.length > 1;

  const activeAspectRatio = useMemo(() => {
    const preset = CROP_PRESETS.find((item) => item.id === cropPresetId);
    return preset && preset.w > 0 && preset.h > 0 ? preset.w / preset.h : 0;
  }, [cropPresetId]);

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
    if (toolSlug === "image-base64") return isZh ? "将图片转换为 Data URI，可直接用于 HTML 或 CSS。" : "Convert an image into a Data URI for HTML or CSS.";
    if (toolSlug === "image-color-palette") return isZh ? "从图片中提取主色并复制色值。" : "Extract dominant colors and copy palette values.";
    if (toolSlug === "remove-exif") return isZh ? "检测 JPEG 敏感元数据，支持单张或批量通过 Canvas 重编码清除。" : "Inspect JPEG metadata and strip EXIF/GPS locally via Canvas (single or batch).";
    if (toolSlug === "favicon-generator") return isZh ? "从图片生成常用网站图标尺寸，并提供 head 标签片段。" : "Generate common site icon sizes and a copy-ready head snippet.";
    if (toolSlug === "image-watermark") return isZh ? "实时预览文字水印效果，支持多图批量添加并打包 ZIP 下载。" : "Live text watermark preview with batch ZIP support.";
    if (toolSlug === "screenshot-beautify") return isZh ? "实时预览渐变背景、留白、圆角和阴影效果。" : "Live preview for gradient backgrounds, padding, rounded corners, and shadows.";
    if (toolSlug === "instagram-grid") return isZh ? "把一张大图拆成 Instagram 网格切片，按顺序下载发布。" : "Split one image into Instagram grid tiles ready to post in order.";
    if (toolSlug === "image-collage") return isZh ? "把多张图片组合成等宽网格拼贴，支持背景色、间距和导出格式。" : "Combine multiple images into an even collage with background, spacing, and export format controls.";
    return supportsBatch
      ? isZh
        ? "支持单张精细处理或拖入多张图片批量处理，全部在浏览器本地完成。"
        : "Single-image precision or multi-image batch processing, all locally in your browser."
      : isZh
        ? "图片在浏览器本地处理，不需要上传到服务器。"
        : "Images are processed locally in your browser without server upload.";
  }, [isZh, supportsBatch, toolSlug]);

  const fileAccept = ["image-base64", "favicon-generator"].includes(toolSlug) ? "image/*" : "image/png,image/jpeg,image/webp";
  const hasRasterOutputSettings = !["image-base64", "image-color-palette", "favicon-generator", "screenshot-beautify", "instagram-grid"].includes(toolSlug);
  const showQualitySlider = hasRasterOutputSettings && !(toolSlug === "image-compress" && compressMode === "target-size" && !isBatchMode);

  const clearResult = useCallback(() => {
    setResult((previous) => {
      revokeResult(previous);
      return null;
    });
    setTargetFeedback(null);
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

  // 卸载时释放当前预览图片与结果 ObjectURL。
  const sourceRef = useRef<LoadedImage | null>(null);
  const resultRef = useRef<ImageProcessResult | null>(null);
  const faviconsRef = useRef<FaviconResult[]>([]);
  const gridTilesRef = useRef<ImageTileResult[]>([]);
  useEffect(() => { sourceRef.current = source; }, [source]);
  useEffect(() => { resultRef.current = result; }, [result]);
  useEffect(() => { faviconsRef.current = favicons; }, [favicons]);
  useEffect(() => { gridTilesRef.current = gridTiles; }, [gridTiles]);
  useEffect(() => () => {
    if (sourceRef.current) URL.revokeObjectURL(sourceRef.current.url);
    revokeResult(resultRef.current);
    faviconsRef.current.forEach((item) => URL.revokeObjectURL(item.url));
    revokeTiles(gridTilesRef.current);
  }, []);

  const loadSingleSource = useCallback(async (selectedFile: File) => {
    setSource((previous) => {
      if (previous) URL.revokeObjectURL(previous.url);
      return null;
    });
    const loaded = await loadImageFromFile(selectedFile);
    setSource(loaded);
    setResizeWidth(loaded.width);
    setResizeHeight(loaded.height);
    setCrop({ x: 0, y: 0, width: loaded.width, height: loaded.height });
    setCropPresetId("free");
    if (["image-rotate", "remove-exif", "image-watermark"].includes(toolSlug)) setFormat(formatFromFile(selectedFile));
    if (toolSlug === "image-compress") setMaxWidth(loaded.width > 1920 ? 1920 : 0);
  }, [toolSlug]);

  const handleFiles = useCallback(async (selectedFiles: File[]) => {
    if (!selectedFiles.length) return;
    setError("");
    clearOutputs();

    const accepted = supportsBatch ? selectedFiles : [selectedFiles[0]];
    setFiles(accepted);

    if (accepted.length === 1) {
      try {
        await loadSingleSource(accepted[0]);
      } catch {
        setError(isZh ? "图片读取失败，请换一张图片重试。" : "Could not read this image. Try another file.");
      }
    } else {
      setSource((previous) => {
        if (previous) URL.revokeObjectURL(previous.url);
        return null;
      });
    }
  }, [clearOutputs, isZh, loadSingleSource, supportsBatch]);

  useEffect(() => {
    const payload = consumeHandoff(toolSlug);
    if (!payload) return;
    setHandoffNotice({ sourceSlug: payload.sourceSlug, filename: payload.filename });
    void handleFiles([handoffToFile(payload)]);
    // 仅在工具挂载时消费一次纯内存交接数据。
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [toolSlug]);

  useEffect(() => {
    if (toolSlug !== "image-compress") return;
    const savedFormat = getPreference("imageOutputFormat");
    const savedQuality = getPreference("imageQuality");
    if (savedFormat) setFormat(savedFormat);
    if (savedQuality !== undefined) setQuality(savedQuality);
  }, [toolSlug]);

  const handlePastedImages = useCallback((pasted: File[]) => {
    setPasteNotice(true);
    void handleFiles(pasted);
  }, [handleFiles]);

  useImagePaste(handlePastedImages, toolSlug !== "image-collage");

  const handleAddFiles = useCallback((moreFiles: File[]) => {
    if (!moreFiles.length) return;
    setError("");
    clearOutputs();
    setFiles((prev) => [...prev, ...moreFiles]);
    setSource((previous) => {
      if (previous) URL.revokeObjectURL(previous.url);
      return null;
    });
  }, [clearOutputs]);

  const handleRemoveFileAt = useCallback(async (index: number) => {
    const next = files.filter((_, idx) => idx !== index);
    setFiles(next);
    clearOutputs();
    if (next.length === 1) {
      try {
        await loadSingleSource(next[0]);
      } catch {
        setError(isZh ? "图片读取失败，请换一张图片重试。" : "Could not read this image. Try another file.");
      }
    }
  }, [clearOutputs, files, isZh, loadSingleSource]);

  const handleClearFiles = useCallback(() => {
    setFiles([]);
    clearOutputs();
    setSource((previous) => {
      if (previous) URL.revokeObjectURL(previous.url);
      return null;
    });
  }, [clearOutputs]);

  const processRasterOne = useCallback(async (loaded: LoadedImage): Promise<ImageProcessResult> => {
    if (toolSlug === "image-resize") {
      return resizeImageFile(loaded, { width: resizeWidth, height: resizeHeight, keepAspect, quality, format });
    }
    if (toolSlug === "image-crop") {
      return cropImageFile(loaded, { ...crop, quality, format });
    }
    if (toolSlug === "image-rotate") {
      if (rotateMode.startsWith("rotate")) {
        return rotateImageFile(loaded, { angle: Number(rotateMode.replace("rotate-", "")) as 90 | 180 | 270, quality, format });
      }
      return flipImageFile(loaded, { direction: rotateMode === "flip-horizontal" ? "horizontal" : "vertical", quality, format });
    }
    if (toolSlug === "remove-exif") {
      return stripImageMetadataFile(loaded, { quality, format });
    }
    if (toolSlug === "image-watermark") {
      return watermarkImageFile(loaded, {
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
    }
    if (toolSlug === "screenshot-beautify") {
      return beautifyScreenshotFile(loaded, {
        padding: screenshotPadding,
        radius: screenshotRadius,
        shadow: screenshotShadow,
        background: SCREENSHOT_BACKGROUNDS[screenshotBgIndex],
      });
    }
    return compressImageFile(loaded, { quality, format, maxWidth });
  }, [crop, format, keepAspect, maxWidth, quality, resizeHeight, resizeWidth, rotateMode, screenshotBgIndex, screenshotPadding, screenshotRadius, screenshotShadow, toolSlug, watermarkColor, watermarkFontSize, watermarkOpacity, watermarkPosition, watermarkRotation, watermarkText, watermarkTile]);

  // 水印与截图美化：参数变化时防抖 180ms 自动刷新预览结果，无需每次手动点击按钮。
  useEffect(() => {
    if (!supportsLivePreview || !source || isBatchMode) return;
    const reqId = (previewReqRef.current += 1);
    const timer = window.setTimeout(() => {
      void processRasterOne(source)
        .then((next) => {
          if (previewReqRef.current !== reqId) {
            URL.revokeObjectURL(next.url);
            return;
          }
          setResult((previous) => {
            revokeResult(previous);
            return next;
          });
        })
        .catch(() => {
          // 实时预览失败时保持静默，用户可调整参数或手动触发看具体报错。
        });
    }, 180);
    return () => window.clearTimeout(timer);
  }, [isBatchMode, processRasterOne, source, supportsLivePreview]);

  const processImage = useCallback(async () => {
    if (!source || !file) return;
    setError("");
    setIsProcessing(true);
    clearOutputs();
    targetCancelRef.current = false;
    setTargetAttempt(null);

    try {
      if (toolSlug === "image-base64") {
        setBase64Text(await readFileAsDataUrl(file));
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
        setGridTiles(await splitImageIntoGrid(source, { cols: layout.cols, rows: layout.rows, quality }));
        return;
      }

      if (toolSlug === "image-compress" && compressMode === "target-size") {
        const targetBytes = Math.max(10, targetKb) * 1024;
        const search = await compressImageToTargetSize(source, {
          targetBytes,
          format,
          maxWidth,
          maxRounds: 6,
          shouldCancel: () => targetCancelRef.current,
          onProgress: (attempt) => setTargetAttempt(attempt),
        });
        setResult(search.result);
        setTargetFeedback({
          reached: search.reached,
          targetBytes,
          rounds: search.rounds,
          quality: search.quality,
          reason: search.reason,
          suggestedWidth: search.suggestedWidth,
        });
        return;
      }

      setResult(await processRasterOne(source));
    } catch {
      setError(isZh ? "处理失败，请检查图片格式或参数。" : "Processing failed. Check the image format or settings.");
    } finally {
      setIsProcessing(false);
      setTargetAttempt(null);
    }
  }, [clearOutputs, compressMode, file, format, gridLayoutIndex, isZh, maxWidth, paletteCount, processRasterOne, quality, source, targetKb, toolSlug]);

  const base64Overhead = file && base64Text ? Math.max(0, Math.round((base64Text.length / file.size - 1) * 100)) : 0;
  const htmlSnippet = file && base64Text ? `<img src="${base64Text}" alt="${file.name}" />` : "";
  const cssSnippet = base64Text ? `background-image: url("${base64Text}");` : "";
  const faviconHtmlSnippet = favicons.length > 0 ? buildFaviconHtmlSnippet() : "";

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
    return <ImageCollageTool locale={locale} title={title} helperText={helperText} actionLabel={actionLabel} />;
  }

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">{isZh ? "浏览器本地运行" : "Runs in your browser"}</p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{helperText}</p>
        </div>
        <label className="inline-flex cursor-pointer items-center justify-center rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800">
          {files.length > 0 ? (isZh ? "更换图片" : "Change image") : (supportsBatch ? (isZh ? "选择图片（可多选）" : "Choose images") : (isZh ? "选择图片" : "Choose image"))}
          <input
            type="file"
            accept={fileAccept}
            multiple={supportsBatch}
            className="hidden"
            onChange={(event) => {
              void handleFiles(Array.from(event.target.files || []));
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>

      {handoffNotice && (
        <div className="mt-4">
          <HandoffBanner
            locale={locale}
            sourceSlug={handoffNotice.sourceSlug}
            filename={handoffNotice.filename}
            onDismiss={() => setHandoffNotice(null)}
          />
        </div>
      )}

      {pasteNotice && !handoffNotice && (
        <div role="status" className="mt-4 flex items-center justify-between gap-2 rounded border border-teal-200 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-900">
          <span>{isZh ? "已从剪贴板粘贴图片" : "Image pasted from clipboard"}</span>
          <button type="button" onClick={() => setPasteNotice(false)} className="rounded border border-teal-300 bg-white px-2 py-0.5 text-xs font-bold text-teal-800 hover:bg-teal-100">
            {isZh ? "关闭" : "Dismiss"}
          </button>
        </div>
      )}

      {files.length === 0 && (
        <div className="mt-5">
          <FileDropzone
            accept={fileAccept}
            multiple={supportsBatch}
            maxSizeMB={toolSlug === "favicon-generator" ? 20 : toolSlug === "screenshot-beautify" ? 30 : 50}
            locale={locale}
            labelText={["image-base64", "favicon-generator"].includes(toolSlug)
              ? (isZh ? "拖放或选择图片文件" : "Drop or choose an image file")
              : supportsBatch
                ? (isZh ? "拖放或选择一张或多张 JPG、PNG、WebP 图片" : "Drop or choose one or more JPG, PNG, or WebP images")
                : (isZh ? "拖放或选择 JPG、PNG、WebP 图片" : "Drop or choose a JPG, PNG, or WebP image")}
            helperText={isZh ? "所有处理都在当前浏览器完成。" : "All processing happens in this browser."}
            onFiles={(selected) => void handleFiles(selected)}
          />
        </div>
      )}

      {files.length > 0 && (isBatchMode || source) && (
        <div className="mt-5 space-y-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-3">
              {isBatchMode ? (
                <ImageBatchPanel
                  files={files}
                  isZh={isZh}
                  toolSlug={toolSlug}
                  format={format}
                  downloadPrefix={downloadPrefix}
                  actionLabel={actionLabel}
                  processOne={(loaded) => processRasterOne(loaded)}
                  onAddFiles={handleAddFiles}
                  onRemoveFile={(idx) => void handleRemoveFileAt(idx)}
                  onClear={handleClearFiles}
                />
              ) : source && file ? (
                <div className="rounded border border-slate-200 bg-slate-50 p-3">
                  {toolSlug === "image-crop" ? (
                    <ImageCropCanvas
                      source={source}
                      crop={crop}
                      aspectRatio={activeAspectRatio}
                      isZh={isZh}
                      onChange={setCrop}
                    />
                  ) : (
                    <img
                      src={supportsLivePreview && result ? result.url : source.url}
                      alt={file.name}
                      className="max-h-[420px] w-full rounded object-contain"
                    />
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-slate-600">
                    <div className="flex flex-wrap gap-3">
                      <span className="font-semibold text-slate-800">{file.name}</span>
                      <span>{source.width} x {source.height}px</span>
                      <span>{formatFileSize(file.size)}</span>
                    </div>
                    {supportsBatch && (
                      <label className="cursor-pointer rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-700">
                        {isZh ? "+ 添加更多批量处理" : "+ Add more for batch"}
                        <input
                          type="file"
                          accept={fileAccept}
                          multiple
                          className="hidden"
                          onChange={(event) => {
                            const extra = Array.from(event.target.files || []);
                            if (extra.length) handleAddFiles(extra);
                            event.currentTarget.value = "";
                          }}
                        />
                      </label>
                    )}
                  </div>
                </div>
              ) : null}

              {!isBatchMode && toolSlug === "remove-exif" && file && (
                <ExifSummaryCard file={file} isZh={isZh} />
              )}
            </div>

            <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
              {hasRasterOutputSettings && (
                <div>
                  <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "输出格式" : "Output format"}</label>
                  <select
                    value={format}
                    onChange={(event) => {
                      const next = event.target.value as ImageOutputFormat;
                      setFormat(next);
                      if (toolSlug === "image-compress") setPreference("imageOutputFormat", next);
                    }}
                    className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    {IMAGE_FORMATS.map((item) => (
                      <option key={item.value} value={item.value}>{item.label}</option>
                    ))}
                  </select>
                </div>
              )}

              {showQualitySlider && (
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
                    onChange={(event) => {
                      const next = Number(event.target.value);
                      setQuality(next);
                      if (toolSlug === "image-compress") setPreference("imageQuality", next);
                    }}
                    className="w-full accent-teal-600"
                  />
                </div>
              )}

              {toolSlug === "image-compress" && !isBatchMode && (
                <ImageCompressControls
                  isZh={isZh}
                  mode={compressMode}
                  setMode={setCompressMode}
                  format={format}
                  targetKb={targetKb}
                  setTargetKb={setTargetKb}
                  maxWidth={maxWidth}
                  setMaxWidth={setMaxWidth}
                  targetAttempt={targetAttempt}
                  isRunning={isProcessing}
                  onCancelTarget={() => { targetCancelRef.current = true; }}
                />
              )}

              {toolSlug === "image-compress" && isBatchMode && (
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
                          if (keepAspect && source) setResizeHeight(Math.max(1, Math.round(width * source.height / source.width)));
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
                          if (keepAspect && source) setResizeWidth(Math.max(1, Math.round(height * source.width / source.height)));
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

              {toolSlug === "image-crop" && source && (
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
                          max={key === "x" || key === "width" ? source.width : source.height}
                          value={crop[key as keyof CropRect]}
                          onChange={(event) => {
                            const val = Number(event.target.value) || 0;
                            setCrop((current) => clampCropRect({ ...current, [key]: val }, source.width, source.height));
                          }}
                          className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800"
                        />
                      </label>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {CROP_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setCropPresetId(preset.id);
                          setCrop(
                            preset.w > 0 && preset.h > 0
                              ? computeCenteredAspectCrop(source.width, source.height, preset.w, preset.h)
                              : { x: 0, y: 0, width: source.width, height: source.height },
                          );
                        }}
                        className={`rounded border px-2.5 py-1 text-xs font-bold ${
                          cropPresetId === preset.id
                            ? "border-teal-700 bg-teal-50 text-teal-800"
                            : "border-slate-300 text-slate-700 hover:border-teal-300 hover:text-teal-700"
                        }`}
                      >
                        {isZh ? preset.labelZh : preset.labelEn}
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
                          rotateMode === item.value ? "border-teal-600 bg-teal-50 text-teal-700" : "border-slate-300 text-slate-700 hover:border-teal-300 hover:text-teal-700"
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
                  <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "颜色数量" : "Color count"} · {paletteCount}</label>
                  <input type="range" min="4" max="12" step="1" value={paletteCount} onChange={(event) => setPaletteCount(Number(event.target.value))} className="w-full accent-teal-600" />
                </div>
              )}

              {toolSlug === "instagram-grid" && (
                <label className="block">
                  <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "网格布局" : "Grid layout"}</span>
                  <select value={gridLayoutIndex} onChange={(event) => setGridLayoutIndex(Number(event.target.value))} className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100">
                    {INSTAGRAM_GRID_LAYOUTS.map((layout, index) => (
                      <option key={layout.labelEn} value={index}>{isZh ? layout.labelZh : layout.labelEn}</option>
                    ))}
                  </select>
                </label>
              )}

              {toolSlug === "favicon-generator" && (
                <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                  {isZh ? "图片会居中裁成正方形，并导出 16 到 512 像素的常用图标尺寸。" : "The image is center-cropped to square icons from 16px through 512px."}
                </p>
              )}

              {toolSlug === "image-watermark" && (
                <div className="space-y-3">
                  <label className="block">
                    <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "水印文字" : "Watermark text"}</span>
                    <input type="text" value={watermarkText} onChange={(event) => setWatermarkText(event.target.value)} className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800" />
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "字号" : "Size"}</span>
                      <input type="number" min="8" max="220" value={watermarkFontSize} onChange={(event) => setWatermarkFontSize(Number(event.target.value) || 8)} className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800" />
                    </label>
                    <label className="block">
                      <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "旋转" : "Rotation"}</span>
                      <input type="number" min="-90" max="90" value={watermarkRotation} onChange={(event) => setWatermarkRotation(Number(event.target.value) || 0)} className="w-full rounded border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-800" />
                    </label>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "透明度" : "Opacity"} · {watermarkOpacity}%</label>
                    <input type="range" min="5" max="100" value={watermarkOpacity} onChange={(event) => setWatermarkOpacity(Number(event.target.value))} className="w-full accent-teal-600" />
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "颜色" : "Color"}</label>
                    <div className="flex flex-wrap gap-2">
                      {WATERMARK_COLORS.map((color) => (
                        <button key={color} type="button" aria-label={color} onClick={() => setWatermarkColor(color)} className={`h-9 w-9 rounded border ${watermarkColor === color ? "border-teal-600 ring-2 ring-teal-100" : "border-slate-300"}`} style={{ backgroundColor: color }} />
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "位置" : "Position"}</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[["top-left", isZh ? "左上" : "Top left"], ["top-right", isZh ? "右上" : "Top right"], ["center", isZh ? "居中" : "Center"], ["bottom-left", isZh ? "左下" : "Bottom left"], ["bottom-right", isZh ? "右下" : "Bottom right"]].map(([value, label]) => (
                        <button key={value} type="button" onClick={() => setWatermarkPosition(value as WatermarkPosition)} className={`rounded border px-3 py-2 text-xs font-bold ${watermarkPosition === value ? "border-teal-600 bg-teal-50 text-teal-700" : "border-slate-300 text-slate-700 hover:border-teal-300 hover:text-teal-700"}`}>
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
                      <label className="mb-2 block text-sm font-bold text-slate-700">{control.label} · {control.value}px</label>
                      <input type="range" min={control.min} max={control.max} value={control.value} onChange={(event) => control.setValue(Number(event.target.value))} className="w-full accent-teal-600" />
                    </div>
                  ))}
                  <div>
                    <label className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "背景" : "Background"}</label>
                    <div className="grid grid-cols-3 gap-2">
                      {SCREENSHOT_BACKGROUNDS.map((background, index) => (
                        <button key={`${background.from}-${background.to}`} type="button" aria-label={`${background.from} ${background.to}`} onClick={() => setScreenshotBgIndex(index)} className={`h-10 rounded border ${screenshotBgIndex === index ? "border-teal-600 ring-2 ring-teal-100" : "border-slate-300"}`} style={{ background: `linear-gradient(135deg, ${background.from}, ${background.to})` }} />
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {toolSlug === "remove-exif" && (
                <p className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                  {isZh ? "重新导出的图片会移除相机型号、拍摄时间、GPS 等元数据。" : "The exported image strips metadata such as camera model, timestamp, and GPS."}
                </p>
              )}

              {!isBatchMode && (
                <button
                  type="button"
                  onClick={processImage}
                  disabled={isProcessing}
                  className="w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isProcessing ? (isZh ? "处理中..." : "Processing...") : supportsLivePreview ? (isZh ? `立即刷新 · ${actionLabel}` : `Refresh · ${actionLabel}`) : actionLabel}
                </button>
              )}
              {!isBatchMode && supportsLivePreview && (
                <p className="text-center text-[11px] text-slate-500">
                  {isZh ? "参数调整时会自动防抖刷新上方预览" : "Preview updates automatically as you adjust settings"}
                </p>
              )}
            </div>
          </div>

          {error && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          {!isBatchMode && file && (
            <ImageResultPanels
              isZh={isZh}
              toolSlug={toolSlug}
              file={file}
              sourceUrl={source?.url}
              result={result}
              format={format}
              downloadPrefix={downloadPrefix}
              targetFeedback={targetFeedback}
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
          )}
        </div>
      )}
    </section>
  );
}

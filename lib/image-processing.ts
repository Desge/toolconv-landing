export type ImageOutputFormat = "image/jpeg" | "image/png" | "image/webp";

export interface LoadedImage {
  image: HTMLImageElement;
  url: string;
  width: number;
  height: number;
}

export interface ImageProcessResult {
  blob: Blob;
  url: string;
  width: number;
  height: number;
}

export interface ImageTileResult extends ImageProcessResult {
  index: number;
  filename: string;
}

export interface ImagePaletteColor {
  hex: string;
  rgb: [number, number, number];
  population: number;
}

export interface FaviconResult {
  size: number;
  blob: Blob;
  url: string;
  filename: string;
}

export interface WatermarkOptions {
  text: string;
  fontSize: number;
  opacity: number;
  color: string;
  rotation: number;
  tile: boolean;
  position: "top-left" | "top-right" | "center" | "bottom-left" | "bottom-right";
  quality: number;
  format: ImageOutputFormat;
}

export interface ScreenshotBeautifyOptions {
  padding: number;
  radius: number;
  shadow: number;
  background: { from: string; to: string };
}

export interface CollageOptions {
  cols: number;
  rows: number;
  spacing: number;
  background: string;
  format: ImageOutputFormat;
  quality: number;
}

export interface CropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type CropHandle = "move" | "nw" | "n" | "ne" | "e" | "se" | "s" | "sw" | "w";

export interface SizeDeltaInfo {
  deltaBytes: number;
  /** 正数表示减小百分比；isLarger 为 true 时表示增大百分比（绝不截断为 0% 更小）。 */
  percent: number;
  isLarger: boolean;
  isSame: boolean;
}

export const TARGET_SIZE_PRESETS_KB = [100, 200, 500, 1024] as const;

export interface TargetSizeAttempt {
  round: number;
  maxRounds: number;
  quality: number;
  scale: number;
  size: number;
}

export interface TargetSizePlanOptions {
  minQuality?: number;
  maxQuality?: number;
  maxRounds?: number;
  allowDownscale?: boolean;
  minScale?: number;
  shouldCancel?: () => boolean;
  onProgress?: (attempt: TargetSizeAttempt) => void;
}

export interface TargetSizeResult<T extends { size: number }> {
  item: T;
  reached: boolean;
  targetBytes: number;
  rounds: number;
  quality: number;
  scale: number;
  attempts: TargetSizeAttempt[];
  cancelled: boolean;
  reason?: "reached" | "min-quality-exceeded" | "cancelled";
  suggestedScale?: number;
}

/**
 * 将裁剪矩形约束在原图边界内，保证整数像素且宽高至少为 1。
 */
export function clampCropRect(rect: CropRect, sourceWidth: number, sourceHeight: number): CropRect {
  const maxW = Math.max(1, Math.round(sourceWidth));
  const maxH = Math.max(1, Math.round(sourceHeight));
  const width = Math.max(1, Math.min(maxW, Math.round(rect.width)));
  const height = Math.max(1, Math.min(maxH, Math.round(rect.height)));
  const x = Math.max(0, Math.min(maxW - width, Math.round(rect.x)));
  const y = Math.max(0, Math.min(maxH - height, Math.round(rect.y)));
  return { x, y, width, height };
}

/**
 * 计算指定宽高比在原图内的居中最大内接矩形，避免竖图或超宽图裁剪越界与畸变。
 */
export function computeCenteredAspectCrop(
  sourceWidth: number,
  sourceHeight: number,
  aspectWidth: number,
  aspectHeight: number,
): CropRect {
  const imgW = Math.max(1, Math.round(sourceWidth));
  const imgH = Math.max(1, Math.round(sourceHeight));
  if (aspectWidth <= 0 || aspectHeight <= 0) {
    return { x: 0, y: 0, width: imgW, height: imgH };
  }

  const targetRatio = aspectWidth / aspectHeight;
  const imageRatio = imgW / imgH;

  let width: number;
  let height: number;
  if (imageRatio > targetRatio) {
    height = imgH;
    width = Math.max(1, Math.min(imgW, Math.round(height * targetRatio)));
  } else {
    width = imgW;
    height = Math.max(1, Math.min(imgH, Math.round(width / targetRatio)));
  }

  const x = Math.floor((imgW - width) / 2);
  const y = Math.floor((imgH - height) / 2);
  return clampCropRect({ x, y, width, height }, imgW, imgH);
}

/**
 * 计算 8 向手柄或框体平移拖拽后的裁剪矩形，支持可选宽高比锁定且严格不越界。
 */
export function applyCropDrag(
  initial: CropRect,
  handle: CropHandle,
  dx: number,
  dy: number,
  sourceWidth: number,
  sourceHeight: number,
  aspectRatio = 0,
): CropRect {
  const imgW = Math.max(1, Math.round(sourceWidth));
  const imgH = Math.max(1, Math.round(sourceHeight));
  const minSize = Math.min(16, imgW, imgH);

  if (handle === "move") {
    return clampCropRect(
      { x: initial.x + dx, y: initial.y + dy, width: initial.width, height: initial.height },
      imgW,
      imgH,
    );
  }

  let left = initial.x;
  let top = initial.y;
  let right = initial.x + initial.width;
  let bottom = initial.y + initial.height;

  if (handle.includes("w")) left += dx;
  if (handle.includes("e")) right += dx;
  if (handle.includes("n")) top += dy;
  if (handle.includes("s")) bottom += dy;

  left = Math.max(0, Math.min(right - minSize, left));
  right = Math.min(imgW, Math.max(left + minSize, right));
  top = Math.max(0, Math.min(bottom - minSize, top));
  bottom = Math.min(imgH, Math.max(top + minSize, bottom));

  if (aspectRatio > 0) {
    let width = right - left;
    let height = bottom - top;
    const isHorizontalEdge = handle === "e" || handle === "w";
    const isVerticalEdge = handle === "n" || handle === "s";

    if (isVerticalEdge) {
      width = height * aspectRatio;
    } else if (isHorizontalEdge) {
      height = width / aspectRatio;
    } else if (width / Math.max(1, height) > aspectRatio) {
      width = height * aspectRatio;
    } else {
      height = width / aspectRatio;
    }

    // 根据锚点边计算候选位置；若超出画布边界则等比缩小，确保不畸变且不越界。
    const anchorRight = handle.includes("w");
    const anchorBottom = handle.includes("n");
    const centerX = (left + right) / 2;
    const centerY = (top + bottom) / 2;

    const maxAllowedW = isVerticalEdge ? Math.min(imgW, Math.min(centerX, imgW - centerX) * 2) : anchorRight ? right : imgW - left;
    const maxAllowedH = isHorizontalEdge ? Math.min(imgH, Math.min(centerY, imgH - centerY) * 2) : anchorBottom ? bottom : imgH - top;

    if (width > maxAllowedW) {
      width = Math.max(minSize, maxAllowedW);
      height = width / aspectRatio;
    }
    if (height > maxAllowedH) {
      height = Math.max(minSize, maxAllowedH);
      width = height * aspectRatio;
    }

    if (isVerticalEdge) {
      left = centerX - width / 2;
      right = centerX + width / 2;
    } else if (anchorRight) {
      left = right - width;
    } else {
      right = left + width;
    }

    if (isHorizontalEdge) {
      top = centerY - height / 2;
      bottom = centerY + height / 2;
    } else if (anchorBottom) {
      top = bottom - height;
    } else {
      bottom = top + height;
    }
  }

  return clampCropRect(
    { x: left, y: top, width: right - left, height: bottom - top },
    imgW,
    imgH,
  );
}

/**
 * 准确计算处理前后体积变化，变大时返回 isLarger=true 与增长百分比。
 */
export function computeSizeDelta(originalBytes: number, resultBytes: number): SizeDeltaInfo {
  if (originalBytes <= 0) {
    return { deltaBytes: 0, percent: 0, isLarger: false, isSame: true };
  }
  const deltaBytes = resultBytes - originalBytes;
  if (deltaBytes === 0) {
    return { deltaBytes: 0, percent: 0, isLarger: false, isSame: true };
  }
  const isLarger = deltaBytes > 0;
  const rawPercent = isLarger
    ? (deltaBytes / originalBytes) * 100
    : ((originalBytes - resultBytes) / originalBytes) * 100;
  return {
    deltaBytes,
    percent: Math.max(1, Math.round(rawPercent)),
    isLarger,
    isSame: false,
  };
}

/**
 * 通过质量二分迭代（上限默认 6 轮）逼近目标文件大小；可注入编码器以便单测验证。
 */
export async function compressToTargetSize<T extends { size: number }>(
  encode: (quality: number, scale: number) => Promise<T>,
  targetBytes: number,
  options: TargetSizePlanOptions = {},
): Promise<TargetSizeResult<T>> {
  const safeTarget = Math.max(1024, Math.round(targetBytes));
  const minQuality = Math.max(0.05, Math.min(0.95, options.minQuality ?? 0.15));
  const maxQuality = Math.max(minQuality, Math.min(1, options.maxQuality ?? 0.95));
  const maxRounds = Math.max(1, Math.min(8, Math.round(options.maxRounds ?? 6)));
  const attempts: TargetSizeAttempt[] = [];

  type Candidate = { item: T; quality: number; scale: number };
  let low = minQuality;
  let high = maxQuality;
  let testedMin = false;
  let bestUnder: Candidate | null = null;
  let smallest: Candidate | null = null;
  let lastResult: Candidate | null = null;

  for (let round = 1; round <= maxRounds; round += 1) {
    if (options.shouldCancel?.()) {
      const winner = bestUnder ?? smallest ?? lastResult;
      if (!winner) throw new Error("Target compression cancelled before first attempt.");
      return {
        item: winner.item,
        reached: winner.item.size <= safeTarget,
        targetBytes: safeTarget,
        rounds: attempts.length,
        quality: winner.quality,
        scale: winner.scale,
        attempts,
        cancelled: true,
        reason: "cancelled",
      };
    }

    let rawQuality: number;
    if (round === 1) {
      rawQuality = Math.min(high, Math.max(low, 0.8));
    } else if (!bestUnder && round === maxRounds && !testedMin) {
      // 最后一轮仍无达标候选时直接探测最低质量下限，避免误报不可达。
      rawQuality = minQuality;
    } else {
      rawQuality = (low + high) / 2;
    }

    const quality = Number(rawQuality.toFixed(2));
    const item = await encode(quality, 1);
    const attempt: TargetSizeAttempt = { round, maxRounds, quality, scale: 1, size: item.size };
    attempts.push(attempt);
    options.onProgress?.(attempt);
    if (quality <= minQuality + 0.005) testedMin = true;
    lastResult = { item, quality, scale: 1 };
    if (!smallest || item.size < smallest.item.size) {
      smallest = { item, quality, scale: 1 };
    }
    if (item.size <= safeTarget && (!bestUnder || quality > bestUnder.quality)) {
      bestUnder = { item, quality, scale: 1 };
    }

    if (item.size <= safeTarget) {
      low = quality;
      if (item.size >= safeTarget * 0.85 || high - low < 0.05) break;
    } else {
      high = quality;
      if (high - low < 0.04 && testedMin) break;
    }
  }

  if (bestUnder) {
    return {
      item: bestUnder.item,
      reached: true,
      targetBytes: safeTarget,
      rounds: attempts.length,
      quality: bestUnder.quality,
      scale: bestUnder.scale,
      attempts,
      cancelled: false,
      reason: "reached",
    };
  }

  const finalPick = smallest ?? lastResult;
  if (!finalPick) throw new Error("Target compression produced no candidates.");
  const suggestedScale = Math.max(0.2, Math.min(0.9, Number((Math.sqrt(safeTarget / Math.max(1, finalPick.item.size)) * 0.92).toFixed(2))));

  return {
    item: finalPick.item,
    reached: finalPick.item.size <= safeTarget,
    targetBytes: safeTarget,
    rounds: attempts.length,
    quality: finalPick.quality,
    scale: finalPick.scale,
    attempts,
    cancelled: false,
    reason: "min-quality-exceeded",
    suggestedScale,
  };
}

/**
 * 在浏览器端通过 Canvas 编码二分迭代压缩图片以逼近目标体积，仅保留获胜结果的 ObjectURL。
 */
export async function compressImageToTargetSize(
  source: LoadedImage,
  options: {
    targetBytes: number;
    format: ImageOutputFormat;
    maxWidth: number;
    maxRounds?: number;
    shouldCancel?: () => boolean;
    onProgress?: (attempt: TargetSizeAttempt) => void;
  },
): Promise<{
  result: ImageProcessResult;
  reached: boolean;
  rounds: number;
  quality: number;
  reason?: TargetSizeResult<{ blob: Blob; size: number; width: number; height: number }>["reason"];
  suggestedWidth?: number;
}> {
  const baseRatio = options.maxWidth > 0 && source.width > options.maxWidth ? options.maxWidth / source.width : 1;
  const baseWidth = Math.max(1, Math.round(source.width * baseRatio));
  const baseHeight = Math.max(1, Math.round(source.height * baseRatio));
  const { canvas, ctx } = createCanvas(baseWidth, baseHeight, options.format);
  ctx.drawImage(source.image, 0, 0, baseWidth, baseHeight);

  const search = await compressToTargetSize(
    async (quality) => {
      const blob = await canvasToBlob(canvas, options.format, quality);
      return { blob, size: blob.size, width: baseWidth, height: baseHeight };
    },
    options.targetBytes,
    {
      maxRounds: options.maxRounds ?? 6,
      shouldCancel: options.shouldCancel,
      onProgress: options.onProgress,
    },
  );

  return {
    result: {
      blob: search.item.blob,
      url: URL.createObjectURL(search.item.blob),
      width: search.item.width,
      height: search.item.height,
    },
    reached: search.reached,
    rounds: search.rounds,
    quality: search.quality,
    reason: search.reason,
    suggestedWidth: search.suggestedScale ? Math.max(64, Math.round(baseWidth * search.suggestedScale)) : undefined,
  };
}

export const IMAGE_FORMATS: Array<{ value: ImageOutputFormat; label: string; extension: string }> = [
  { value: "image/jpeg", label: "JPG", extension: ".jpg" },
  { value: "image/png", label: "PNG", extension: ".png" },
  { value: "image/webp", label: "WebP", extension: ".webp" },
];

export const FAVICON_SIZES = [16, 24, 32, 48, 64, 128, 180, 192, 256, 512] as const;

export function getImageExtension(format: ImageOutputFormat): string {
  return IMAGE_FORMATS.find((item) => item.value === format)?.extension || ".png";
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const unitIndex = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, unitIndex);
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function loadImageFromFile(file: File): Promise<LoadedImage> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      resolve({
        image,
        url,
        width: image.naturalWidth,
        height: image.naturalHeight,
      });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image load failed"));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, format: ImageOutputFormat, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Canvas export failed"));
    }, format, quality);
  });
}

function createCanvas(width: number, height: number, format: ImageOutputFormat): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  // JPEG 不支持透明通道，先铺白底避免透明 PNG 导出后变黑。
  if (format === "image/jpeg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  return { canvas, ctx };
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number
) {
  const imageRatio = image.naturalWidth / image.naturalHeight;
  const targetRatio = width / height;
  let sourceX = 0;
  let sourceY = 0;
  let sourceWidth = image.naturalWidth;
  let sourceHeight = image.naturalHeight;

  if (imageRatio > targetRatio) {
    sourceWidth = image.naturalHeight * targetRatio;
    sourceX = (image.naturalWidth - sourceWidth) / 2;
  } else {
    sourceHeight = image.naturalWidth / targetRatio;
    sourceY = (image.naturalHeight - sourceHeight) / 2;
  }

  ctx.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, x, y, width, height);
}

export async function compressImageFile(
  source: LoadedImage,
  options: {
    quality: number;
    format: ImageOutputFormat;
    maxWidth: number;
  }
): Promise<ImageProcessResult> {
  const ratio = options.maxWidth > 0 && source.width > options.maxWidth ? options.maxWidth / source.width : 1;
  const width = Math.round(source.width * ratio);
  const height = Math.round(source.height * ratio);
  const { canvas, ctx } = createCanvas(width, height, options.format);
  ctx.drawImage(source.image, 0, 0, width, height);
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export async function resizeImageFile(
  source: LoadedImage,
  options: {
    width: number;
    height: number;
    keepAspect: boolean;
    quality: number;
    format: ImageOutputFormat;
  }
): Promise<ImageProcessResult> {
  let width = Math.max(1, options.width);
  let height = Math.max(1, options.height);

  if (options.keepAspect) {
    const aspect = source.width / source.height;
    height = Math.max(1, Math.round(width / aspect));
  }

  const { canvas, ctx } = createCanvas(width, height, options.format);
  ctx.drawImage(source.image, 0, 0, width, height);
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export async function cropImageFile(
  source: LoadedImage,
  options: {
    x: number;
    y: number;
    width: number;
    height: number;
    quality: number;
    format: ImageOutputFormat;
  }
): Promise<ImageProcessResult> {
  const sourceX = Math.max(0, Math.min(source.width - 1, options.x));
  const sourceY = Math.max(0, Math.min(source.height - 1, options.y));
  const width = Math.max(1, Math.min(source.width - sourceX, options.width));
  const height = Math.max(1, Math.min(source.height - sourceY, options.height));
  const { canvas, ctx } = createCanvas(width, height, options.format);
  ctx.drawImage(source.image, sourceX, sourceY, width, height, 0, 0, width, height);
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export async function rotateImageFile(
  source: LoadedImage,
  options: {
    angle: 90 | 180 | 270;
    quality: number;
    format: ImageOutputFormat;
  }
): Promise<ImageProcessResult> {
  const shouldSwapSize = options.angle === 90 || options.angle === 270;
  const width = shouldSwapSize ? source.height : source.width;
  const height = shouldSwapSize ? source.width : source.height;
  const { canvas, ctx } = createCanvas(width, height, options.format);

  // 围绕画布中心旋转，保持 90 度倍数旋转后的完整画面不被裁切。
  ctx.translate(width / 2, height / 2);
  ctx.rotate((options.angle * Math.PI) / 180);
  ctx.drawImage(source.image, -source.width / 2, -source.height / 2);

  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export async function flipImageFile(
  source: LoadedImage,
  options: {
    direction: "horizontal" | "vertical";
    quality: number;
    format: ImageOutputFormat;
  }
): Promise<ImageProcessResult> {
  const { canvas, ctx } = createCanvas(source.width, source.height, options.format);

  if (options.direction === "horizontal") {
    ctx.translate(source.width, 0);
    ctx.scale(-1, 1);
  } else {
    ctx.translate(0, source.height);
    ctx.scale(1, -1);
  }

  ctx.drawImage(source.image, 0, 0, source.width, source.height);
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width: source.width, height: source.height };
}

export async function stripImageMetadataFile(
  source: LoadedImage,
  options: {
    quality: number;
    format: ImageOutputFormat;
  }
): Promise<ImageProcessResult> {
  const { canvas, ctx } = createCanvas(source.width, source.height, options.format);
  ctx.drawImage(source.image, 0, 0, source.width, source.height);

  // 浏览器 Canvas 重新编码只保留像素数据，导出的 Blob 不会携带 EXIF/GPS 元数据。
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width: source.width, height: source.height };
}

function rgbToHex([r, g, b]: [number, number, number]): string {
  return `#${[r, g, b].map((value) => value.toString(16).padStart(2, "0")).join("")}`;
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(255, value));
}

export function extractImagePalette(source: LoadedImage, colorCount = 8): ImagePaletteColor[] {
  const maxSampleSize = 140;
  const scale = Math.min(1, maxSampleSize / Math.max(source.width, source.height));
  const width = Math.max(1, Math.round(source.width * scale));
  const height = Math.max(1, Math.round(source.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas is not supported");

  ctx.drawImage(source.image, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height).data;
  const buckets = new Map<string, { rgb: [number, number, number]; population: number }>();
  const bucketSize = 24;

  for (let index = 0; index < pixels.length; index += 4) {
    const alpha = pixels[index + 3];
    if (alpha < 128) continue;

    const rgb: [number, number, number] = [
      clampChannel(Math.round(pixels[index] / bucketSize) * bucketSize),
      clampChannel(Math.round(pixels[index + 1] / bucketSize) * bucketSize),
      clampChannel(Math.round(pixels[index + 2] / bucketSize) * bucketSize),
    ];
    const key = rgb.join(",");
    const bucket = buckets.get(key);
    if (bucket) {
      bucket.population += 1;
    } else {
      buckets.set(key, { rgb, population: 1 });
    }
  }

  return Array.from(buckets.values())
    .sort((first, second) => second.population - first.population)
    .slice(0, colorCount)
    .map((bucket) => ({
      hex: rgbToHex(bucket.rgb),
      rgb: bucket.rgb,
      population: bucket.population,
    }));
}

export async function generateFavicons(source: LoadedImage): Promise<FaviconResult[]> {
  const results: FaviconResult[] = [];

  for (const size of FAVICON_SIZES) {
    const { canvas, ctx } = createCanvas(size, size, "image/png");
    const squareSize = Math.min(source.width, source.height);
    const sourceX = Math.round((source.width - squareSize) / 2);
    const sourceY = Math.round((source.height - squareSize) / 2);
    ctx.drawImage(source.image, sourceX, sourceY, squareSize, squareSize, 0, 0, size, size);
    const blob = await canvasToBlob(canvas, "image/png", 1);
    results.push({
      size,
      blob,
      url: URL.createObjectURL(blob),
      filename: size === 32 ? "favicon-32x32.png" : `favicon-${size}x${size}.png`,
    });
  }

  return results;
}

function roundedRect(ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius: number) {
  const safeRadius = Math.max(0, Math.min(radius, width / 2, height / 2));
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
  ctx.closePath();
}

function watermarkCoordinates(width: number, height: number, textWidth: number, fontSize: number, position: WatermarkOptions["position"]) {
  const padding = Math.max(16, Math.round(Math.min(width, height) * 0.04));
  const halfWidth = textWidth / 2;
  const halfHeight = fontSize / 2;

  if (position === "top-left") return { x: padding + halfWidth, y: padding + halfHeight };
  if (position === "top-right") return { x: width - padding - halfWidth, y: padding + halfHeight };
  if (position === "bottom-left") return { x: padding + halfWidth, y: height - padding - halfHeight };
  if (position === "bottom-right") return { x: width - padding - halfWidth, y: height - padding - halfHeight };
  return { x: width / 2, y: height / 2 };
}

export async function watermarkImageFile(source: LoadedImage, options: WatermarkOptions): Promise<ImageProcessResult> {
  const { canvas, ctx } = createCanvas(source.width, source.height, options.format);
  ctx.drawImage(source.image, 0, 0, source.width, source.height);
  ctx.save();
  ctx.globalAlpha = options.opacity / 100;
  ctx.font = `700 ${options.fontSize}px sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = options.color;
  ctx.strokeStyle = "rgba(15, 23, 42, 0.55)";
  ctx.lineWidth = Math.max(2, Math.round(options.fontSize / 14));

  const textWidth = ctx.measureText(options.text).width;
  const drawText = (x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((options.rotation * Math.PI) / 180);
    if (options.color.toLowerCase() === "#ffffff") ctx.strokeText(options.text, 0, 0);
    ctx.fillText(options.text, 0, 0);
    ctx.restore();
  };

  if (options.tile) {
    // 平铺水印从画布外侧开始绘制，旋转后仍能覆盖边角区域。
    const stepX = Math.max(textWidth + options.fontSize * 2, options.fontSize * 8);
    const stepY = Math.max(options.fontSize * 3, 72);
    for (let y = -source.height; y <= source.height * 2; y += stepY) {
      for (let x = -source.width; x <= source.width * 2; x += stepX) {
        drawText(x, y);
      }
    }
  } else {
    const point = watermarkCoordinates(source.width, source.height, textWidth, options.fontSize, options.position);
    drawText(point.x, point.y);
  }

  ctx.restore();
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width: source.width, height: source.height };
}

export async function beautifyScreenshotFile(source: LoadedImage, options: ScreenshotBeautifyOptions): Promise<ImageProcessResult> {
  const padding = Math.max(8, options.padding);
  const width = source.width + padding * 2;
  const height = source.height + padding * 2;
  const { canvas, ctx } = createCanvas(width, height, "image/png");
  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, options.background.from);
  gradient.addColorStop(1, options.background.to);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  ctx.save();
  ctx.shadowColor = "rgba(15, 23, 42, 0.28)";
  ctx.shadowBlur = options.shadow;
  ctx.shadowOffsetY = Math.round(options.shadow / 3);
  roundedRect(ctx, padding, padding, source.width, source.height, options.radius);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.clip();

  // 截图本体裁进圆角路径内，避免边角露出背景色。
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.drawImage(source.image, padding, padding, source.width, source.height);
  ctx.restore();

  const blob = await canvasToBlob(canvas, "image/png", 1);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

export async function splitImageIntoGrid(
  source: LoadedImage,
  options: {
    cols: number;
    rows: number;
    quality: number;
  }
): Promise<ImageTileResult[]> {
  const tileWidth = Math.max(1, Math.floor(source.width / options.cols));
  const tileHeight = Math.max(1, Math.floor(source.height / options.rows));
  const results: ImageTileResult[] = [];

  for (let row = 0; row < options.rows; row += 1) {
    for (let col = 0; col < options.cols; col += 1) {
      const index = row * options.cols + col + 1;
      const { canvas, ctx } = createCanvas(tileWidth, tileHeight, "image/jpeg");
      ctx.drawImage(
        source.image,
        col * tileWidth,
        row * tileHeight,
        tileWidth,
        tileHeight,
        0,
        0,
        tileWidth,
        tileHeight
      );
      const blob = await canvasToBlob(canvas, "image/jpeg", options.quality);
      results.push({
        index,
        blob,
        url: URL.createObjectURL(blob),
        width: tileWidth,
        height: tileHeight,
        filename: `instagram-tile-${String(index).padStart(2, "0")}.jpg`,
      });
    }
  }

  return results;
}

export async function createImageCollage(sources: LoadedImage[], options: CollageOptions): Promise<ImageProcessResult> {
  const capacity = Math.max(1, options.cols * options.rows);
  const activeSources = sources.slice(0, capacity);
  const maxWidth = 1600;
  const safeSpacing = Math.max(0, options.spacing);
  const cellSize = Math.max(80, Math.floor((maxWidth - safeSpacing * (options.cols - 1)) / options.cols));
  const width = cellSize * options.cols + safeSpacing * (options.cols - 1);
  const height = cellSize * options.rows + safeSpacing * (options.rows - 1);
  const { canvas, ctx } = createCanvas(width, height, options.format);
  ctx.fillStyle = options.background;
  ctx.fillRect(0, 0, width, height);

  activeSources.forEach((source, index) => {
    const row = Math.floor(index / options.cols);
    const col = index % options.cols;
    drawCoverImage(
      ctx,
      source.image,
      col * (cellSize + safeSpacing),
      row * (cellSize + safeSpacing),
      cellSize,
      cellSize
    );
  });

  // 未填满的格子保留背景色，让用户能清楚看到当前布局容量。
  const blob = await canvasToBlob(canvas, options.format, options.quality);
  return { blob, url: URL.createObjectURL(blob), width, height };
}

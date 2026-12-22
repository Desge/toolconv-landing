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

export const IMAGE_FORMATS: Array<{ value: ImageOutputFormat; label: string; extension: string }> = [
  { value: "image/jpeg", label: "JPG", extension: ".jpg" },
  { value: "image/png", label: "PNG", extension: ".png" },
  { value: "image/webp", label: "WebP", extension: ".webp" },
];

export const FAVICON_SIZES = [16, 24, 32, 48, 64, 128, 180, 192, 256, 512] as const;

// Favicon 工具生成的 head 片段：只包含实际生成且名为 favicon-*.png 的三个常用尺寸，不引用未提供的 site.webmanifest。
export const FAVICON_HEAD_SNIPPET = [
  '<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png">',
  '<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png">',
  '<link rel="apple-touch-icon" sizes="180x180" href="/favicon-180x180.png">',
].join("\n");

export function getImageExtension(format: ImageOutputFormat): string {
  return IMAGE_FORMATS.find((item) => item.value === format)?.extension || ".png";
}

// 按目标比例在源图内居中生成能容纳的最大整数像素裁剪框，避免宽高被图片边界截断后破坏比例。
export function ratioCropBox(
  source: { width: number; height: number },
  ratioWidth: number,
  ratioHeight: number,
): { x: number; y: number; width: number; height: number } {
  const safeRatioWidth = Math.max(1, ratioWidth);
  const safeRatioHeight = Math.max(1, ratioHeight);
  let width = Math.max(1, Math.floor(source.width));
  let height = Math.max(1, Math.round((width * safeRatioHeight) / safeRatioWidth));
  if (height > source.height) {
    height = Math.max(1, Math.floor(source.height));
    width = Math.max(1, Math.min(source.width, Math.round((height * safeRatioWidth) / safeRatioHeight)));
  }
  return {
    x: Math.max(0, Math.round((source.width - width) / 2)),
    y: Math.max(0, Math.round((source.height - height) / 2)),
    width,
    height,
  };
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

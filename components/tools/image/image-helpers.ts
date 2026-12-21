// 图片工具工作区共享类型、常量与纯辅助函数。
import { getImageExtension, type ImageOutputFormat, type ImageProcessResult, type ImageTileResult, type LoadedImage, type ScreenshotBeautifyOptions, type WatermarkOptions } from "@/lib/image-processing";

type RotateMode = "rotate-90" | "rotate-180" | "rotate-270" | "flip-horizontal" | "flip-vertical";
type WatermarkPosition = WatermarkOptions["position"];

const SCREENSHOT_BACKGROUNDS: ScreenshotBeautifyOptions["background"][] = [
  { from: "#0f766e", to: "#14b8a6" },
  { from: "#2563eb", to: "#7c3aed" },
  { from: "#f97316", to: "#db2777" },
  { from: "#111827", to: "#475569" },
  { from: "#059669", to: "#84cc16" },
  { from: "#f8fafc", to: "#cbd5e1" },
];

const WATERMARK_COLORS = ["#ffffff", "#0f172a", "#14b8a6", "#2563eb", "#dc2626", "#f59e0b"];

const INSTAGRAM_GRID_LAYOUTS = [
  { labelEn: "3 x 3 Grid (9 posts)", labelZh: "3 x 3 九宫格", cols: 3, rows: 3 },
  { labelEn: "3 x 2 Grid (6 posts)", labelZh: "3 x 2 网格", cols: 3, rows: 2 },
  { labelEn: "3 x 1 Row (3 posts)", labelZh: "3 x 1 横排", cols: 3, rows: 1 },
  { labelEn: "2 x 2 Grid (4 posts)", labelZh: "2 x 2 网格", cols: 2, rows: 2 },
  { labelEn: "2 x 1 Row (2 posts)", labelZh: "2 x 1 横排", cols: 2, rows: 1 },
];

const COLLAGE_LAYOUTS = [
  { labelEn: "2 Photos", labelZh: "2 张图片", cols: 2, rows: 1 },
  { labelEn: "3 Photos", labelZh: "3 张图片", cols: 3, rows: 1 },
  { labelEn: "4 Grid", labelZh: "4 宫格", cols: 2, rows: 2 },
  { labelEn: "6 Grid", labelZh: "6 宫格", cols: 3, rows: 2 },
  { labelEn: "9 Grid", labelZh: "9 宫格", cols: 3, rows: 3 },
];

const COLLAGE_COLORS = ["#ffffff", "#f8fafc", "#e2e8f0", "#0f172a", "#14b8a6", "#f97316", "#fce7f3", "#dbeafe"];

function revokeResult(result: ImageProcessResult | null) {
  if (result) URL.revokeObjectURL(result.url);
}

function revokeTiles(tiles: ImageTileResult[]) {
  tiles.forEach((tile) => URL.revokeObjectURL(tile.url));
}

function revokeSources(sources: LoadedImage[]) {
  sources.forEach((item) => URL.revokeObjectURL(item.url));
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(new Error("File read failed"));
    reader.readAsDataURL(file);
  });
}

function outputFilename(file: File, prefix: string, format: ImageOutputFormat) {
  return `${prefix}-${file.name.replace(/\.[^.]+$/, "")}${getImageExtension(format)}`;
}

function formatFromFile(file: File): ImageOutputFormat {
  if (file.type === "image/png") return "image/png";
  if (file.type === "image/webp") return "image/webp";
  return "image/jpeg";
}

export {
  SCREENSHOT_BACKGROUNDS,
  WATERMARK_COLORS,
  INSTAGRAM_GRID_LAYOUTS,
  COLLAGE_LAYOUTS,
  COLLAGE_COLORS,
  revokeResult,
  revokeTiles,
  revokeSources,
  readFileAsDataUrl,
  outputFilename,
  formatFromFile,
};
export type { RotateMode, WatermarkPosition };

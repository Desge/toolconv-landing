import type { PdfOverlayImageInput, PdfSignatureFontStyle, PdfWatermarkFont } from "./types";

export const SIGNATURE_FONT_STACKS: Record<PdfSignatureFontStyle, string> = {
  cursive: "'Brush Script MT', 'Snell Roundhand', 'Apple Chancery', 'Segoe Script', cursive",
  handwriting: "'Bradley Hand', 'Segoe Print', 'Chalkboard SE', 'Comic Sans MS', cursive",
  elegant: "'Georgia', 'Palatino Linotype', 'Songti SC', 'Times New Roman', serif",
  simple: "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', system-ui, -apple-system, sans-serif",
};

const CJK_FALLBACK_STACK = "'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei', sans-serif";

function watermarkCssFont(fontFamily: PdfWatermarkFont): string {
  if (fontFamily === "times") return `'Georgia', 'Times New Roman', ${CJK_FALLBACK_STACK}`;
  if (fontFamily === "courier") return `'Menlo', 'Courier New', monospace, ${CJK_FALLBACK_STACK}`;
  return CJK_FALLBACK_STACK;
}

function dataUrlToArrayBuffer(dataUrl: string): ArrayBuffer {
  const encoded = dataUrl.split(",")[1] || "";
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * 纯浏览器端 Canvas 将任意 Unicode/CJK/Emoji 文字渲染为高清透明 PNG 贴图（零网络字体依赖）。
 */
export function renderTextOverlayPng(options: {
  text: string;
  fontSize: number;
  color: string;
  fontCss?: string;
  opacity?: number;
  rotationDeg?: number;
  subText?: string;
  scale?: number;
  fontWeight?: string;
  fontStyle?: string;
}): PdfOverlayImageInput | null {
  if (typeof document === "undefined") return null;
  const text = options.text.trim();
  if (!text) return null;

  const scale = Math.max(2, Math.min(4, options.scale ?? 2.5));
  const fontSize = Math.max(6, options.fontSize);
  const fontCss = options.fontCss || CJK_FALLBACK_STACK;
  const fontWeight = options.fontWeight || "600";
  const fontStyle = options.fontStyle || "normal";
  const mainFont = `${fontStyle} ${fontWeight} ${fontSize * scale}px ${fontCss}`;
  const subFontSize = Math.max(8, fontSize * 0.45);
  const subFont = `normal 400 ${subFontSize * scale}px ${CJK_FALLBACK_STACK}`;
  const subText = options.subText?.trim() || "";

  const measureCanvas = document.createElement("canvas");
  const measureCtx = measureCanvas.getContext("2d");
  if (!measureCtx) return null;

  measureCtx.font = mainFont;
  const mainWidth = measureCtx.measureText(text).width;
  let subWidth = 0;
  if (subText) {
    measureCtx.font = subFont;
    subWidth = measureCtx.measureText(subText).width;
  }

  const padding = Math.ceil(fontSize * 0.35 * scale);
  const lineGap = subText ? Math.ceil(fontSize * 0.25 * scale) : 0;
  const boxW = Math.ceil(Math.max(mainWidth, subWidth) + padding * 2);
  const boxH = Math.ceil(fontSize * 1.25 * scale + (subText ? subFontSize * 1.25 * scale + lineGap : 0) + padding * 2);

  const angleRad = ((options.rotationDeg ?? 0) * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angleRad));
  const sin = Math.abs(Math.sin(angleRad));
  const canvasW = Math.max(4, Math.ceil(boxW * cos + boxH * sin));
  const canvasH = Math.max(4, Math.ceil(boxW * sin + boxH * cos));

  const canvas = document.createElement("canvas");
  canvas.width = canvasW;
  canvas.height = canvasH;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.clearRect(0, 0, canvasW, canvasH);
  ctx.save();
  ctx.translate(canvasW / 2, canvasH / 2);
  // pdf-lib degrees() 为逆时针正角，Canvas rotate() 为顺时针正角，这里取负以保持一致。
  ctx.rotate(-angleRad);
  ctx.globalAlpha = Math.max(0.02, Math.min(1, options.opacity ?? 1));
  ctx.fillStyle = options.color || "#000000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (subText) {
    ctx.font = mainFont;
    const mainOffsetY = -(subFontSize * 1.25 * scale + lineGap) / 2;
    ctx.fillText(text, 0, mainOffsetY);
    ctx.font = subFont;
    ctx.fillText(subText, 0, mainOffsetY + (fontSize * 0.85 * scale) + lineGap);
  } else {
    ctx.font = mainFont;
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();

  return {
    bytes: dataUrlToArrayBuffer(canvas.toDataURL("image/png")),
    widthPts: canvasW / scale,
    heightPts: canvasH / scale,
    mime: "image/png",
  };
}

export function renderWatermarkOverlayPng(options: {
  text: string;
  fontSize: number;
  fontFamily: PdfWatermarkFont;
  color: string;
  opacity: number;
  rotation: number;
}): PdfOverlayImageInput | null {
  return renderTextOverlayPng({
    text: options.text,
    fontSize: options.fontSize,
    color: options.color,
    fontCss: watermarkCssFont(options.fontFamily),
    opacity: options.opacity,
    rotationDeg: options.rotation,
    scale: 2.2,
    fontWeight: "700",
  });
}

export function renderSignatureOverlayPng(options: {
  text: string;
  fontStyle: PdfSignatureFontStyle;
  color: string;
  fontSize: number;
  subText?: string;
}): PdfOverlayImageInput | null {
  return renderTextOverlayPng({
    text: options.text,
    fontSize: options.fontSize,
    color: options.color,
    fontCss: SIGNATURE_FONT_STACKS[options.fontStyle],
    opacity: 1,
    rotationDeg: 0,
    subText: options.subText,
    scale: 3,
    fontWeight: options.fontStyle === "simple" ? "600" : "400",
    fontStyle: options.fontStyle === "elegant" ? "italic" : "normal",
  });
}

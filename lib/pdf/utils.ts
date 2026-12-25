import { rgb } from "pdf-lib";
import { PdfProcessingError, type PdfSignaturePosition } from "./types";

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function parseHexColor(value: string): ReturnType<typeof rgb> {
  const normalized = value.trim().replace(/^#/, "");
  const hex = /^[0-9a-fA-F]{6}$/.test(normalized) ? normalized : "000000";
  const red = Number.parseInt(hex.slice(0, 2), 16) / 255;
  const green = Number.parseInt(hex.slice(2, 4), 16) / 255;
  const blue = Number.parseInt(hex.slice(4, 6), 16) / 255;
  return rgb(red, green, blue);
}

export function decodeHtmlEntities(value: string): string {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: "\"",
    apos: "'",
    nbsp: " ",
  };
  return value.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, entity: string) => {
    const key = entity.toLowerCase();
    if (key.startsWith("#x")) return String.fromCharCode(Number.parseInt(key.slice(2), 16));
    if (key.startsWith("#")) return String.fromCharCode(Number.parseInt(key.slice(1), 10));
    return named[key] ?? match;
  });
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function targetPageIndexes(totalPages: number, pageNumber?: number): number[] {
  if (!pageNumber) return Array.from({ length: totalPages }, (_, index) => index);
  const normalized = Math.trunc(pageNumber);
  if (normalized < 1 || normalized > totalPages) {
    throw new PdfProcessingError(`Page ${pageNumber} is outside the PDF page range.`, "page-out-of-range");
  }
  return [normalized - 1];
}

export function presetBoxPoint(position: PdfSignaturePosition, pageWidth: number, pageHeight: number, boxWidth: number, boxHeight: number) {
  const margin = 36;
  if (position === "top-left") return { x: margin, y: pageHeight - boxHeight - margin };
  if (position === "top-right") return { x: pageWidth - boxWidth - margin, y: pageHeight - boxHeight - margin };
  if (position === "bottom-left") return { x: margin, y: margin };
  if (position === "bottom-right") return { x: pageWidth - boxWidth - margin, y: margin };
  return { x: pageWidth / 2 - boxWidth / 2, y: pageHeight / 2 - boxHeight / 2 };
}

import { rgb } from "pdf-lib";
import { PdfProcessingError, type PdfSignaturePosition } from "./types";

const WIN_ANSI_EXTRA_CODEPOINTS = new Set([
  0x20ac, // €
  0x201a, // ‚
  0x0192, // ƒ
  0x201e, // „
  0x2026, // …
  0x2020, // †
  0x2021, // ‡
  0x02c6, // ˆ
  0x2030, // ‰
  0x0160, // Š
  0x2039, // ‹
  0x0152, // Œ
  0x017d, // Ž
  0x2018, // ‘
  0x2019, // ’
  0x201c, // “
  0x201d, // ”
  0x2022, // •
  0x2013, // –
  0x2014, // —
  0x02dc, // ˜
  0x2122, // ™
  0x0161, // š
  0x203a, // ›
  0x0153, // œ
  0x017e, // ž
  0x0178, // Ÿ
]);

export function isWinAnsiChar(char: string): boolean {
  const code = char.codePointAt(0);
  if (code === undefined) return true;
  if (code === 0x09 || code === 0x0a || code === 0x0d) return true;
  if (code >= 0x20 && code <= 0x7e) return true;
  if (code >= 0xa0 && code <= 0xff) return true;
  return WIN_ANSI_EXTRA_CODEPOINTS.has(code);
}

/**
 * 找出文本中内置标准 PDF 字体（WinAnsi）无法编码的字符（如中文、日文、韩文或 Emoji）。
 */
export function findNonWinAnsiChars(text: string): string[] {
  const unsupported: string[] = [];
  const seen = new Set<string>();
  for (const char of text) {
    if (!isWinAnsiChar(char) && !seen.has(char)) {
      seen.add(char);
      unsupported.push(char);
    }
  }
  return unsupported;
}

export function assertWinAnsiText(text: string, fieldLabel = "text"): void {
  const unsupported = findNonWinAnsiChars(text);
  if (!unsupported.length) return;
  const sample = unsupported.slice(0, 6).join(" ");
  throw new PdfProcessingError(
    `Built-in PDF fonts do not support these characters in ${fieldLabel}: ${sample}. Use English/Latin characters or switch to an image watermark/signature.`,
    "unsupported-winansi-chars",
  );
}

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

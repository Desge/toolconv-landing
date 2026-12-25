import type { Locale } from "./locale";

export const PDF_MAGIC_BYTES = [0x25, 0x50, 0x44, 0x46, 0x2d] as const; // "%PDF-"

export function acceptsPdf(accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return tokens.some((token) => token === ".pdf" || token === "application/pdf");
}

function isPdfOnlyAccept(accept: string): boolean {
  const tokens = accept
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
  return tokens.length > 0 && tokens.every((token) => token === ".pdf" || token === "application/pdf");
}

function isPdfCandidate(file: File): boolean {
  return file.type.toLowerCase() === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
}

export function hasPdfMagicBytes(bytes: ArrayLike<number>): boolean {
  if (bytes.length < PDF_MAGIC_BYTES.length) return false;
  return PDF_MAGIC_BYTES.every((expected, index) => bytes[index] === expected);
}

export interface DropzoneValidationOptions {
  accept: string;
  maxSizeMB?: number;
  locale?: Locale;
}

export interface DropzoneValidationResult {
  valid: File[];
  error: string | null;
}

/**
 * 在进入业务处理前对拖入或选择的文件做大小限制与 PDF 文件头魔数校验。
 * 仅当 accept 含 .pdf / application/pdf 时才读取前 5 字节，避免阻塞非 PDF 场景。
 */
export async function validateDropzoneFiles(
  files: File[],
  options: DropzoneValidationOptions,
): Promise<DropzoneValidationResult> {
  if (!files.length) return { valid: [], error: null };

  const isZh = options.locale === "zh";
  const maxSizeMB = options.maxSizeMB;

  if (typeof maxSizeMB === "number" && maxSizeMB > 0) {
    const maxBytes = maxSizeMB * 1024 * 1024;
    const oversized = files.filter((file) => file.size > maxBytes);
    if (oversized.length > 0) {
      const names = oversized.map((file) => file.name).join(", ");
      return {
        valid: [],
        error: isZh
          ? `文件超过 ${maxSizeMB} MB 上限：${names}`
          : `File exceeds the ${maxSizeMB} MB limit: ${names}`,
      };
    }
  }

  if (acceptsPdf(options.accept)) {
    const pdfOnly = isPdfOnlyAccept(options.accept);
    for (const file of files) {
      if (!pdfOnly && !isPdfCandidate(file)) continue;
      try {
        const buffer = await file.slice(0, PDF_MAGIC_BYTES.length).arrayBuffer();
        if (!hasPdfMagicBytes(new Uint8Array(buffer))) {
          return {
            valid: [],
            error: isZh
              ? `文件「${file.name}」不是有效的 PDF（缺少 %PDF- 文件头）。`
              : `"${file.name}" is not a valid PDF file (missing %PDF- header).`,
          };
        }
      } catch {
        return {
          valid: [],
          error: isZh
            ? `无法读取文件「${file.name}」以验证格式。`
            : `Could not read "${file.name}" to verify its file header.`,
        };
      }
    }
  }

  return { valid: files, error: null };
}

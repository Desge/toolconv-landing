import {
  PdfProcessingError,
  type PdfProcessResult,
  type PdfProtectOptions,
  type PdfUnlockOptions,
} from "./types";

export async function protectPdfFile(input: ArrayBuffer, options: PdfProtectOptions): Promise<PdfProcessResult> {
  const password = options.password.trim();
  if (!password) throw new PdfProcessingError("Enter a password to protect the PDF.", "empty-password");
  if (password.length < 4) throw new PdfProcessingError("Use at least 4 characters for the PDF password.", "weak-password");

  const { encryptPDF } = await import("@pdfsmaller/pdf-encrypt");
  const encrypted = await encryptPDF(new Uint8Array(input), password, {
    ownerPassword: options.ownerPassword?.trim() || `${password}_owner`,
    algorithm: options.algorithm,
    allowPrinting: options.allowPrinting,
    allowCopying: options.allowCopying,
    allowModifying: options.allowModifying,
  });
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: `Protected the PDF with ${options.algorithm} encryption.`,
    files: [{ name: `${baseName}_protected.pdf`, data: encrypted, mime: "application/pdf" }],
  };
}

export async function unlockPdfFile(input: ArrayBuffer, options: PdfUnlockOptions): Promise<PdfProcessResult> {
  // 保留密码首尾空格，避免误伤包含空格的合法 PDF 密码。
  const password = options.password;
  if (!password) throw new PdfProcessingError("Enter the PDF password to unlock it.", "empty-password");

  const { decryptPDF } = await import("@pdfsmaller/pdf-decrypt");
  const decrypted = await decryptPDF(new Uint8Array(input), password);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: "Unlocked the PDF and removed password protection.",
    files: [{ name: `${baseName}_unlocked.pdf`, data: decrypted, mime: "application/pdf" }],
  };
}

// PDF 加密保护与密码解锁。
import { PdfProcessingError } from "./pdf-types";
import type { PdfProcessResult, PdfProtectOptions, PdfUnlockOptions } from "./pdf-types";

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
  const password = options.password.trim();
  if (!password) throw new PdfProcessingError("Enter the PDF password to unlock it.", "empty-password");

  const { decryptPDF } = await import("@pdfsmaller/pdf-decrypt");
  const decrypted = await decryptPDF(new Uint8Array(input), password);
  const baseName = options.baseName?.replace(/\.pdf$/i, "") || "document";

  return {
    message: "Unlocked the PDF and removed password protection.",
    files: [{ name: `${baseName}_unlocked.pdf`, data: decrypted, mime: "application/pdf" }],
  };
}

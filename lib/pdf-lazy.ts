// PDF 处理能力按需加载：pdf-lib 及其业务封装只在用户选择文件后才下载，
// 避免所有 PDF 工具页在首屏就加载 ~380KB 的 pdf-lib 客户端代码。
import type * as PdfProcessing from "./pdf-processing";
import type * as PdfRendering from "./pdf-rendering";

type PdfLibs = typeof PdfProcessing & typeof PdfRendering;
type SameFn<T extends (...args: any[]) => unknown> = (...args: Parameters<T>) => ReturnType<T>;

let pdfLibsPromise: Promise<PdfLibs> | null = null;

export function loadPdfLibs(): Promise<PdfLibs> {
  if (!pdfLibsPromise) {
    pdfLibsPromise = Promise.all([import("./pdf-processing"), import("./pdf-rendering")]).then(([processing, rendering]) => ({
      ...processing,
      ...rendering,
    }));
  }
  return pdfLibsPromise;
}

// 来自 lib/pdf-processing.ts
export const getPdfPageCount: SameFn<typeof PdfProcessing.getPdfPageCount> = async (...args) => (await loadPdfLibs()).getPdfPageCount(...args);
export const mergePdfFiles: SameFn<typeof PdfProcessing.mergePdfFiles> = async (...args) => (await loadPdfLibs()).mergePdfFiles(...args);
export const rotatePdfFile: SameFn<typeof PdfProcessing.rotatePdfFile> = async (...args) => (await loadPdfLibs()).rotatePdfFile(...args);
export const splitPdfFile: SameFn<typeof PdfProcessing.splitPdfFile> = async (...args) => (await loadPdfLibs()).splitPdfFile(...args);
export const organizePdfFile: SameFn<typeof PdfProcessing.organizePdfFile> = async (...args) => (await loadPdfLibs()).organizePdfFile(...args);
export const cropPdfFile: SameFn<typeof PdfProcessing.cropPdfFile> = async (...args) => (await loadPdfLibs()).cropPdfFile(...args);
export const textDocumentToPdf: SameFn<typeof PdfProcessing.textDocumentToPdf> = async (...args) => (await loadPdfLibs()).textDocumentToPdf(...args);
export const wordDocumentToPdf: SameFn<typeof PdfProcessing.wordDocumentToPdf> = async (...args) => (await loadPdfLibs()).wordDocumentToPdf(...args);
export const excelWorkbookToPdf: SameFn<typeof PdfProcessing.excelWorkbookToPdf> = async (...args) => (await loadPdfLibs()).excelWorkbookToPdf(...args);
export const imagesToPdf: SameFn<typeof PdfProcessing.imagesToPdf> = async (...args) => (await loadPdfLibs()).imagesToPdf(...args);
export const addWatermarkToPdf: SameFn<typeof PdfProcessing.addWatermarkToPdf> = async (...args) => (await loadPdfLibs()).addWatermarkToPdf(...args);
export const addPageNumbersToPdf: SameFn<typeof PdfProcessing.addPageNumbersToPdf> = async (...args) => (await loadPdfLibs()).addPageNumbersToPdf(...args);
export const addTextAnnotationToPdf: SameFn<typeof PdfProcessing.addTextAnnotationToPdf> = async (...args) => (await loadPdfLibs()).addTextAnnotationToPdf(...args);
export const addSignatureToPdf: SameFn<typeof PdfProcessing.addSignatureToPdf> = async (...args) => (await loadPdfLibs()).addSignatureToPdf(...args);
export const protectPdfFile: SameFn<typeof PdfProcessing.protectPdfFile> = async (...args) => (await loadPdfLibs()).protectPdfFile(...args);
export const unlockPdfFile: SameFn<typeof PdfProcessing.unlockPdfFile> = async (...args) => (await loadPdfLibs()).unlockPdfFile(...args);

// 来自 lib/pdf-rendering.ts
export const compressPdfByRasterizing: SameFn<typeof PdfRendering.compressPdfByRasterizing> = async (...args) => (await loadPdfLibs()).compressPdfByRasterizing(...args);
export const compressPdfToTargetSize: SameFn<typeof PdfRendering.compressPdfToTargetSize> = async (...args) => (await loadPdfLibs()).compressPdfToTargetSize(...args);
export const convertHeicFilesToPdf: SameFn<typeof PdfRendering.convertHeicFilesToPdf> = async (...args) => (await loadPdfLibs()).convertHeicFilesToPdf(...args);
export const convertPdfToExcel: SameFn<typeof PdfRendering.convertPdfToExcel> = async (...args) => (await loadPdfLibs()).convertPdfToExcel(...args);
export const convertPdfToPowerPoint: SameFn<typeof PdfRendering.convertPdfToPowerPoint> = async (...args) => (await loadPdfLibs()).convertPdfToPowerPoint(...args);
export const convertPdfToWord: SameFn<typeof PdfRendering.convertPdfToWord> = async (...args) => (await loadPdfLibs()).convertPdfToWord(...args);
export const extractTextFromPdf: SameFn<typeof PdfRendering.extractTextFromPdf> = async (...args) => (await loadPdfLibs()).extractTextFromPdf(...args);
export const loadPdfPreviewDocument: SameFn<typeof PdfRendering.loadPdfPreviewDocument> = async (...args) => (await loadPdfLibs()).loadPdfPreviewDocument(...args);
export const ocrImageToText: SameFn<typeof PdfRendering.ocrImageToText> = async (...args) => (await loadPdfLibs()).ocrImageToText(...args);
export const ocrPdfToText: SameFn<typeof PdfRendering.ocrPdfToText> = async (...args) => (await loadPdfLibs()).ocrPdfToText(...args);
export const renderPdfPagesToImages: SameFn<typeof PdfRendering.renderPdfPagesToImages> = async (...args) => (await loadPdfLibs()).renderPdfPagesToImages(...args);

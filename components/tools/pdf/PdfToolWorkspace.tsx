"use client";

import type { Locale } from "@/lib/locale";
import type { PdfToolSlug } from "@/lib/pdf-processing";
import { PdfWorkspaceFrame } from "./pdf-shared";
import {
  CompressPdfTool,
  CropPdfTool,
  JpgToPdfTool,
  MergePdfTool,
  OrganizePdfTool,
  PageNumbersPdfTool,
  RotatePdfTool,
  SplitPdfTool,
  WatermarkPdfTool,
} from "./pdf-organize-tools";
import {
  PdfToExcelTool,
  PdfToImageTool,
  PdfToPowerPointTool,
  PdfToTextTool,
  PdfToWordTool,
} from "./pdf-convert-tools";
import {
  EditPdfTool,
  HeicToPdfTool,
  OcrPdfTool,
  ProtectPdfTool,
  SignPdfTool,
  UnlockPdfTool,
} from "./pdf-edit-tools";
import { OfficeToPdfTool, TextDocumentPdfTool } from "./pdf-document-tools";

export default function PdfToolWorkspace({ toolSlug, locale }: { toolSlug: PdfToolSlug; locale: Locale }) {
  let content: React.ReactNode;
  if (toolSlug === "split-pdf") content = <SplitPdfTool locale={locale} />;
  else if (toolSlug === "jpg-to-pdf") content = <JpgToPdfTool locale={locale} />;
  else if (toolSlug === "rotate-pdf") content = <RotatePdfTool locale={locale} />;
  else if (toolSlug === "watermark-pdf") content = <WatermarkPdfTool locale={locale} />;
  else if (toolSlug === "page-numbers") content = <PageNumbersPdfTool locale={locale} />;
  else if (toolSlug === "organize-pdf") content = <OrganizePdfTool locale={locale} />;
  else if (toolSlug === "crop-pdf") content = <CropPdfTool locale={locale} />;
  else if (toolSlug === "compress-pdf") content = <CompressPdfTool locale={locale} />;
  else if (toolSlug === "pdf-to-jpg") content = <PdfToImageTool locale={locale} fixedFormat="jpg" />;
  else if (toolSlug === "pdf-to-png") content = <PdfToImageTool locale={locale} fixedFormat="png" />;
  else if (toolSlug === "pdf-to-image") content = <PdfToImageTool locale={locale} />;
  else if (toolSlug === "pdf-to-text") content = <PdfToTextTool locale={locale} />;
  else if (toolSlug === "pdf-to-excel") content = <PdfToExcelTool locale={locale} />;
  else if (toolSlug === "pdf-to-ppt") content = <PdfToPowerPointTool locale={locale} />;
  else if (toolSlug === "pdf-to-word") content = <PdfToWordTool locale={locale} />;
  else if (toolSlug === "html-to-pdf") content = <TextDocumentPdfTool locale={locale} source="html" />;
  else if (toolSlug === "markdown-to-pdf") content = <TextDocumentPdfTool locale={locale} source="markdown" />;
  else if (toolSlug === "word-to-pdf") content = <OfficeToPdfTool locale={locale} source="word" />;
  else if (toolSlug === "excel-to-pdf") content = <OfficeToPdfTool locale={locale} source="excel" />;
  else if (toolSlug === "edit-pdf") content = <EditPdfTool locale={locale} />;
  else if (toolSlug === "sign-pdf") content = <SignPdfTool locale={locale} />;
  else if (toolSlug === "protect-pdf") content = <ProtectPdfTool locale={locale} />;
  else if (toolSlug === "unlock-pdf") content = <UnlockPdfTool locale={locale} />;
  else if (toolSlug === "heic-to-pdf") content = <HeicToPdfTool locale={locale} />;
  else if (toolSlug === "ocr-pdf") content = <OcrPdfTool locale={locale} />;
  else content = <MergePdfTool locale={locale} />;

  return <PdfWorkspaceFrame toolSlug={toolSlug} locale={locale}>{content}</PdfWorkspaceFrame>;
}

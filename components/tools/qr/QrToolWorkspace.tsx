"use client";

import type { Locale } from "@/lib/locale";
import { isBarcodeToolSlug, isQrBrowserToolSlug, isQrGeneratorSlug, type QrToolSlug } from "@/lib/qr-processing";
import { BarcodeTool, PrintableLabelsTool } from "./BarcodeTool";
import { BulkQrTool } from "./BulkQrTool";
import { Gs1Tool } from "./Gs1Tool";
import { QrGeneratorTool } from "./QrGeneratorTool";
import { ScannerTool } from "./ScannerTool";

export default function QrToolWorkspace({ toolSlug, locale }: { toolSlug: QrToolSlug; locale: Locale }) {
  if (isQrGeneratorSlug(toolSlug)) return <QrGeneratorTool toolSlug={toolSlug} locale={locale} />;
  if (isQrBrowserToolSlug(toolSlug)) {
    if (toolSlug === "bulk-qr-code-generator") return <BulkQrTool locale={locale} />;
    return <ScannerTool locale={locale} />;
  }
  if (isBarcodeToolSlug(toolSlug)) {
    if (toolSlug === "barcode-generator") return <BarcodeTool locale={locale} />;
    return <PrintableLabelsTool locale={locale} />;
  }
  return <Gs1Tool locale={locale} />;
}

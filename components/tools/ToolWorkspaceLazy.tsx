"use client";

import dynamic from "next/dynamic";
import type { Locale } from "@/lib/locale";
import type { CalcToolSlug } from "@/lib/calc-processing";
import type { DataToolSlug } from "@/lib/data-processing";
import type { ExcelDataToolSlug } from "@/lib/excel-processing";
import type { MediaToolSlug } from "@/lib/media-processing";
import type { PdfToolSlug } from "@/lib/pdf-processing";
import type { QrToolSlug } from "@/lib/qr-processing";
import type { WebToolSlug } from "@/lib/web-processing";

// 每个工具族独立 import()，路由首屏只下载当前工具族的客户端代码。
const CalcToolWorkspace = dynamic(() => import("./calc/CalcToolWorkspace"));
const DataToolWorkspace = dynamic(() => import("./data/DataToolWorkspace"));
const ExcelDataToolWorkspace = dynamic(() => import("./data/ExcelDataToolWorkspace"));
const ImageToolWorkspace = dynamic(() => import("./image/ImageToolWorkspace"));
const MediaToolWorkspace = dynamic(() => import("./media/MediaToolWorkspace"));
const PdfToolWorkspace = dynamic(() => import("./pdf/PdfToolWorkspace"));
const QrToolWorkspace = dynamic(() => import("./qr/QrToolWorkspace"));
const SvgEditorWorkspace = dynamic(() => import("./image/SvgEditorWorkspace"));
const UnitConverterTool = dynamic(() => import("./unit-converter/UnitConverterTool"));
const WebToolWorkspace = dynamic(() => import("./web/WebToolWorkspace"));

export type WorkspaceKind =
  | "unit"
  | "calc"
  | "data"
  | "excel"
  | "web"
  | "qr"
  | "pdf"
  | "media"
  | "image"
  | "svg";

export default function ToolWorkspaceLazy({
  kind,
  toolSlug,
  locale,
}: {
  kind: WorkspaceKind;
  toolSlug: string;
  locale: Locale;
}) {
  switch (kind) {
    case "unit":
      return <UnitConverterTool toolSlug={toolSlug} locale={locale} />;
    case "calc":
      return <CalcToolWorkspace toolSlug={toolSlug as CalcToolSlug} locale={locale} />;
    case "data":
      return <DataToolWorkspace toolSlug={toolSlug as DataToolSlug} locale={locale} />;
    case "excel":
      return <ExcelDataToolWorkspace toolSlug={toolSlug as ExcelDataToolSlug} locale={locale} />;
    case "web":
      return <WebToolWorkspace toolSlug={toolSlug as WebToolSlug} locale={locale} />;
    case "qr":
      return <QrToolWorkspace toolSlug={toolSlug as QrToolSlug} locale={locale} />;
    case "pdf":
      return <PdfToolWorkspace toolSlug={toolSlug as PdfToolSlug} locale={locale} />;
    case "media":
      return <MediaToolWorkspace toolSlug={toolSlug as MediaToolSlug} locale={locale} />;
    case "image":
      return <ImageToolWorkspace toolSlug={toolSlug} locale={locale} />;
    case "svg":
      return <SvgEditorWorkspace locale={locale} />;
  }
}

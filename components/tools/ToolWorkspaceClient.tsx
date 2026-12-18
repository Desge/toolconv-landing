"use client";

import dynamic from "next/dynamic";
import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import type { CalcToolSlug } from "@/lib/calc-processing";
import type { DataToolSlug } from "@/lib/data-processing";
import type { ExcelDataToolSlug } from "@/lib/excel-processing";
import type { MediaToolSlug } from "@/lib/media-processing";
import type { PdfToolSlug } from "@/lib/pdf-processing";
import type { QrToolSlug } from "@/lib/qr-processing";
import type { WebToolSlug } from "@/lib/web-processing";

// 按工作区类型拆分客户端 chunk，避免每个工具页加载全部工具实现。
const CalcToolWorkspace = dynamic(() => import("./calc/CalcToolWorkspace"), { ssr: true });
const DataToolWorkspace = dynamic(() => import("./data/DataToolWorkspace"), { ssr: true });
const ExcelDataToolWorkspace = dynamic(() => import("./data/ExcelDataToolWorkspace"), { ssr: true });
const ImageToolWorkspace = dynamic(() => import("./image/ImageToolWorkspace"), { ssr: true });
const SvgEditorWorkspace = dynamic(() => import("./image/SvgEditorWorkspace"), { ssr: true });
const MediaToolWorkspace = dynamic(() => import("./media/MediaToolWorkspace"), { ssr: true });
const PdfToolWorkspace = dynamic(() => import("./pdf/PdfToolWorkspace"), { ssr: true });
const QrToolWorkspace = dynamic(() => import("./qr/QrToolWorkspace"), { ssr: true });
const UnitConverterTool = dynamic(() => import("./unit-converter/UnitConverterTool"), { ssr: true });
const WebToolWorkspace = dynamic(() => import("./web/WebToolWorkspace"), { ssr: true });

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

export default function ToolWorkspaceClient({
  kind,
  toolSlug,
  category,
  legacyUrl,
  legacyHost,
  locale,
}: {
  kind: WorkspaceKind | null;
  toolSlug: string;
  category: string;
  legacyUrl: string;
  legacyHost: string;
  locale: Locale;
}) {
  const isZh = locale === "zh";

  if (kind === "unit") return <UnitConverterTool toolSlug={toolSlug} locale={locale} />;
  if (kind === "calc") return <CalcToolWorkspace toolSlug={toolSlug as CalcToolSlug} locale={locale} />;
  if (kind === "data") return <DataToolWorkspace toolSlug={toolSlug as DataToolSlug} locale={locale} />;
  if (kind === "excel") return <ExcelDataToolWorkspace toolSlug={toolSlug as ExcelDataToolSlug} locale={locale} />;
  if (kind === "web") return <WebToolWorkspace toolSlug={toolSlug as WebToolSlug} locale={locale} />;
  if (kind === "qr") return <QrToolWorkspace toolSlug={toolSlug as QrToolSlug} locale={locale} />;
  if (kind === "pdf") return <PdfToolWorkspace toolSlug={toolSlug as PdfToolSlug} locale={locale} />;
  if (kind === "media") return <MediaToolWorkspace toolSlug={toolSlug as MediaToolSlug} locale={locale} />;
  if (kind === "image") return <ImageToolWorkspace toolSlug={toolSlug} locale={locale} />;
  if (kind === "svg") return <SvgEditorWorkspace locale={locale} />;

  return (
    <div id="tool-workspace" className="mt-5 rounded border border-dashed border-teal-300 bg-teal-50/60 p-5 md:p-6">
      <div className="flex flex-wrap gap-3">
        <a
          href={legacyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
        >
          {isZh ? `前往 ${legacyHost} 使用` : `Open tool on ${legacyHost}`}
        </a>
        <Link
          href={localizedPath(locale, `/categories/${category}/`)}
          className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
        >
          {isZh ? "查看同类工具" : "View related category"}
        </Link>
      </div>
    </div>
  );
}

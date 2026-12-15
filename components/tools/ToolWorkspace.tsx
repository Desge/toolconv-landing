import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { getLegacyToolUrl } from "@/data/tools-registry";
import { isMigratedCalcTool } from "@/lib/calc-processing";
import { isMigratedDataTool } from "@/lib/data-processing";
import { isMigratedExcelDataTool } from "@/lib/excel-processing";
import { isMigratedQrTool } from "@/lib/qr-processing";
import { isUnitConverterSlug } from "@/lib/unit-conversions";
import { isMigratedWebTool } from "@/lib/web-processing";
import { isMigratedPdfTool } from "@/lib/pdf-processing";
import { isMigratedMediaTool } from "@/lib/media-processing";
import CalcToolWorkspace from "./calc/CalcToolWorkspace";
import DataToolWorkspace from "./data/DataToolWorkspace";
import ExcelDataToolWorkspace from "./data/ExcelDataToolWorkspace";
import ImageToolWorkspace from "./image/ImageToolWorkspace";
import MediaToolWorkspace from "./media/MediaToolWorkspace";
import PdfToolWorkspace from "./pdf/PdfToolWorkspace";
import QrToolWorkspace from "./qr/QrToolWorkspace";
import SvgEditorWorkspace from "./image/SvgEditorWorkspace";
import UnitConverterTool from "./unit-converter/UnitConverterTool";
import WebToolWorkspace from "./web/WebToolWorkspace";

const MIGRATED_IMAGE_TOOL_SLUGS = new Set([
  "image-compress",
  "image-resize",
  "image-crop",
  "image-rotate",
  "image-color-palette",
  "image-base64",
  "remove-exif",
  "favicon-generator",
  "image-watermark",
  "screenshot-beautify",
  "instagram-grid",
  "image-collage",
]);

export default function ToolWorkspace({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const isZh = locale === "zh";

  if (isUnitConverterSlug(tool.slug)) {
    return <UnitConverterTool toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedCalcTool(tool.slug)) {
    return <CalcToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedDataTool(tool.slug)) {
    return <DataToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedExcelDataTool(tool.slug)) {
    return <ExcelDataToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedWebTool(tool.slug)) {
    return <WebToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedQrTool(tool.slug)) {
    return <QrToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedPdfTool(tool.slug)) {
    return <PdfToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (isMigratedMediaTool(tool.slug)) {
    return <MediaToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (MIGRATED_IMAGE_TOOL_SLUGS.has(tool.slug)) {
    return <ImageToolWorkspace toolSlug={tool.slug} locale={locale} />;
  }

  if (tool.slug === "svg-editor") {
    return <SvgEditorWorkspace locale={locale} />;
  }

  return (
    <div id="tool-workspace" className="mt-5 rounded border border-dashed border-teal-300 bg-teal-50/60 p-5 md:p-6">
      <div className="flex flex-wrap gap-3">
        <a
          href={getLegacyToolUrl(tool, locale)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
        >
          {isZh ? `前往 ${tool.subdomain}.toolconv.com 使用` : `Open tool on ${tool.subdomain}.toolconv.com`}
        </a>
        <Link
          href={localizedPath(locale, `/categories/${tool.category}/`)}
          className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
        >
          {isZh ? "查看同类工具" : "View related category"}
        </Link>
      </div>
    </div>
  );
}

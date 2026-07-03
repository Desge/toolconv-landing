import Link from "next/link";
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
      <h2 className="text-xl font-black text-slate-950">
        {isZh ? "主站工具工作区" : "Main-site tool workspace"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        {isZh
          ? "这个位置将承载从子站迁入的实际工具组件。当前重构已把工具页 URL、导航入口和 SEO 结构切到主站路径，后续迭代会按分类逐个接入真实功能。"
          : "This area is reserved for the real tool component migrated from the former subdomain. The URL, navigation entry, and SEO structure now live on the main site; upcoming iterations will wire the actual tools in category batches."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <a
          href={getLegacyToolUrl(tool, locale)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
        >
          {isZh ? "打开旧版工具" : "Open legacy tool"}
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

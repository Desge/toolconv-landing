import Link from "next/link";
import type { Locale } from "@/lib/locale";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { isMigratedCalcTool } from "@/lib/calc-processing";
import { isMigratedDataTool } from "@/lib/data-processing";
import { isMigratedExcelDataTool } from "@/lib/excel-processing";
import { isMigratedQrTool } from "@/lib/qr-processing";
import { isUnitConverterSlug } from "@/lib/unit-conversions";
import { isMigratedWebTool } from "@/lib/web-processing";
import { isMigratedPdfTool } from "@/lib/pdf-processing";
import { isMigratedMediaTool } from "@/lib/media-processing";
import ToolWorkspaceLazy, { type WorkspaceKind } from "./ToolWorkspaceLazy";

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

function resolveWorkspaceKind(slug: string): WorkspaceKind | null {
  if (isUnitConverterSlug(slug)) return "unit";
  if (isMigratedCalcTool(slug)) return "calc";
  if (isMigratedDataTool(slug)) return "data";
  if (isMigratedExcelDataTool(slug)) return "excel";
  if (isMigratedWebTool(slug)) return "web";
  if (isMigratedQrTool(slug)) return "qr";
  if (isMigratedPdfTool(slug)) return "pdf";
  if (isMigratedMediaTool(slug)) return "media";
  if (MIGRATED_IMAGE_TOOL_SLUGS.has(slug)) return "image";
  if (slug === "svg-editor") return "svg";
  return null;
}

export default function ToolWorkspace({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const isZh = locale === "zh";
  const kind = resolveWorkspaceKind(tool.slug);

  if (kind) {
    return <ToolWorkspaceLazy kind={kind} toolSlug={tool.slug} locale={locale} />;
  }

  return (
    <div id="tool-workspace" className="mt-5 rounded border border-dashed border-teal-300 bg-teal-50/60 p-5 md:p-6">
      <h2 className="text-xl font-black text-slate-950">
        {isZh ? "工具升级中" : "Tool upgrade in progress"}
      </h2>
      <p className="mt-2 text-sm leading-6 text-slate-700">
        {isZh
          ? "该工具暂未开放。你可以返回首页或使用下方相关工具完成同类任务。"
          : "This tool is not available on the main site yet. Return home or use one of the related tools for a similar task."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <Link
          prefetch={false}
          href="/"
          className="inline-flex min-h-11 items-center rounded bg-teal-700 px-4 py-2 text-sm font-bold text-white hover:bg-teal-800"
        >
          {isZh ? "返回首页" : "Back to home"}
        </Link>
      </div>
    </div>
  );
}

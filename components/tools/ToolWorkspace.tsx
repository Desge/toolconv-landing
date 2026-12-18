import type { Locale } from "@/lib/locale";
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
import ToolWorkspaceClient, { type WorkspaceKind } from "./ToolWorkspaceClient";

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

function workspaceKind(tool: ToolIndexMeta): WorkspaceKind | null {
  if (isUnitConverterSlug(tool.slug)) return "unit";
  if (isMigratedCalcTool(tool.slug)) return "calc";
  if (isMigratedDataTool(tool.slug)) return "data";
  if (isMigratedExcelDataTool(tool.slug)) return "excel";
  if (isMigratedWebTool(tool.slug)) return "web";
  if (isMigratedQrTool(tool.slug)) return "qr";
  if (isMigratedPdfTool(tool.slug)) return "pdf";
  if (isMigratedMediaTool(tool.slug)) return "media";
  if (MIGRATED_IMAGE_TOOL_SLUGS.has(tool.slug)) return "image";
  if (tool.slug === "svg-editor") return "svg";
  return null;
}

export default function ToolWorkspace({ tool, locale }: { tool: ToolIndexMeta; locale: Locale }) {
  const kind = workspaceKind(tool);
  // 只向客户端分发最小字段，避免完整工具注册表与多语言正文进入 RSC 载荷。
  return (
    <ToolWorkspaceClient
      kind={kind}
      toolSlug={tool.slug}
      category={tool.category}
      legacyUrl={kind ? "" : getLegacyToolUrl(tool, locale)}
      legacyHost={kind ? "" : `${tool.subdomain}.toolconv.com`}
      locale={locale}
    />
  );
}

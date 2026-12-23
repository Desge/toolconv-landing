// T2.3 /guides/ 专栏的聚合入口：15 篇指南正文拆分在 data/guides-content/ 下，单文件保持可维护规模。
// 所有正文内链由 GuidePageContent 在渲染时校验：必须属于该指南 targetTools 且位于 63 条白名单内。
import type { Guide, GuideBlock } from "./guides-types";
import { guide as howToReducePdfSizeForEmail } from "./guides-content/how-to-reduce-pdf-size-for-email";
import { guide as howToCompressPdf } from "./guides-content/how-to-compress-pdf";
import { guide as organizePdfBeforeSendingContract } from "./guides-content/organize-pdf-before-sending-contract";
import { guide as whyPdfToWordBreaksFormatting } from "./guides-content/why-pdf-to-word-breaks-formatting";
import { guide as scannedPdfVsSearchablePdfOcr } from "./guides-content/scanned-pdf-vs-searchable-pdf-ocr";
import { guide as browserPdfToolsVsCloudUploadPrivacy } from "./guides-content/browser-pdf-tools-vs-cloud-upload-privacy";
import { guide as howToRemovePdfRestrictionsSafely } from "./guides-content/how-to-remove-pdf-restrictions-safely";
import { guide as heicVsJpgVsWebpCompleteGuide } from "./guides-content/heic-vs-jpg-vs-webp-complete-guide";
import { guide as whatExifDataRevealsBeforeSharingPhotos } from "./guides-content/what-exif-data-reveals-before-sharing-photos";
import { guide as faviconSizesAndManifestChecklist2026 } from "./guides-content/favicon-sizes-and-manifest-checklist-2026";
import { guide as optimizeImagesForCoreWebVitals } from "./guides-content/optimize-images-for-core-web-vitals";
import { guide as videoToGifFpsAndFileSizeTradeoff } from "./guides-content/video-to-gif-fps-and-file-size-tradeoff";
import { guide as fixCommonJsonSyntaxErrors } from "./guides-content/fix-common-json-syntax-errors";
import { guide as cleanAndMergeLargeCsvWithoutExcelCrash } from "./guides-content/clean-and-merge-large-csv-without-excel-crash";
import { guide as jwtStructureAndDebuggingChecklist } from "./guides-content/jwt-structure-and-debugging-checklist";

export type { Guide, GuideBlock, GuideCluster } from "./guides-types";
export { CLUSTER_LABELS } from "./guides-types";

export const GUIDES: Guide[] = [
  howToReducePdfSizeForEmail,
  howToCompressPdf,
  organizePdfBeforeSendingContract,
  whyPdfToWordBreaksFormatting,
  scannedPdfVsSearchablePdfOcr,
  browserPdfToolsVsCloudUploadPrivacy,
  howToRemovePdfRestrictionsSafely,
  heicVsJpgVsWebpCompleteGuide,
  whatExifDataRevealsBeforeSharingPhotos,
  faviconSizesAndManifestChecklist2026,
  optimizeImagesForCoreWebVitals,
  videoToGifFpsAndFileSizeTradeoff,
  fixCommonJsonSyntaxErrors,
  cleanAndMergeLargeCsvWithoutExcelCrash,
  jwtStructureAndDebuggingChecklist,
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

// 供构建检查与内容统计使用：提取正文的全部纯文本（链接保留可见文字）。
export function guidePlainText(guide: Guide): string {
  const chunks: string[] = [guide.title, guide.description];
  for (const block of guide.blocks) {
    if (block.type === "p" || block.type === "h2" || block.type === "h3" || block.type === "callout") {
      chunks.push(block.text);
    } else if (block.type === "ul" || block.type === "ol") {
      chunks.push(...block.items);
    } else if (block.type === "table") {
      chunks.push(...block.head, ...block.rows.flat());
    } else if (block.type === "code") {
      if (block.caption) chunks.push(block.caption);
      chunks.push(block.code);
    }
  }
  return chunks.join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function guideWordCount(guide: Guide): number {
  return guidePlainText(guide)
    .split(/\s+/)
    .filter((word) => /[a-zA-Z0-9]/.test(word)).length;
}

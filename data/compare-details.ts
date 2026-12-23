import type { ContentBlock } from "./content-blocks";
import { HEIC_VS_JPG_DETAILS } from "./compare-details/heic-vs-jpg";
import { JSON_VS_YAML_DETAILS } from "./compare-details/json-vs-yaml";
import { PDF_VS_WORD_DETAILS } from "./compare-details/pdf-vs-word";
import { PNG_VS_WEBP_DETAILS } from "./compare-details/png-vs-webp";

// 仅 4 个白名单对比页拥有深度正文；其余历史对比页仍走 ComparePair 的基础简介与表格。
export const COMPARE_DETAILS: Record<string, ContentBlock[]> = {
  "heic-vs-jpg": HEIC_VS_JPG_DETAILS,
  "json-vs-yaml": JSON_VS_YAML_DETAILS,
  "pdf-vs-word": PDF_VS_WORD_DETAILS,
  "png-vs-webp": PNG_VS_WEBP_DETAILS,
};

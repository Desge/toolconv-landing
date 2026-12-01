// ═══════════════════════════════════════════════════════════
// 工具差异化正文内容（批量预生成 + 人工抽检）
// 与 tools-registry.ts 分离存储，运行时合并进 ALL_TOOLS。
// 目的：治 thin content 根因 —— 每个工具的正文实质不同，而非模板拼接。
// 填充节奏：先做首批高价值工具（SEO-PSEO-AUDIT §8 第一/二梯队），做扎实再放量。
// ═══════════════════════════════════════════════════════════

// 可合并进 ToolIndexMeta 的内容字段子集
export interface ToolContent {
  description?: { en: string; zh: string };
  inputFormats?: string[];
  outputFormats?: string[];
  maxFileSize?: string;
  intro?: { en: string; zh: string };
  howToSteps?: { en: string; zh: string }[];
  useCases?: { en: string; zh: string }[];
  faq?: { q: { en: string; zh: string }; a: { en: string; zh: string } }[];
  features?: { en: string; zh: string }[];
  privacyMode?: "local" | "server";
  relatedSlugs?: string[];
  // 计算器专属：公式与推导（GEO 动作 G4 —— LLM 引用 "how is X calculated" 的关键事实块）
  formula?: {
    expression: { en: string; zh: string };   // 公式表达式，如 "BMI = weight(kg) / height(m)²"
    explanation: { en: string; zh: string };  // 2-3 句文字推导
  };
}

// 分批内容文件（每批一个子站类别），便于批量预生成与人工抽检
import { IMAGE_CONTENT } from "./tool-content.image";
import { PDF_CONTENT } from "./tool-content.pdf";
import { DATA_VIDEO_CONTENT } from "./tool-content.data-video";
import { CONVERT_CONTENT } from "./tool-content.convert";
import { ARITHMETIC_CONTENT } from "./tool-content.arithmetic";
import { CALC_CONTENT } from "./tool-content.calc";
import { AUDIO_CONTENT } from "./tool-content.audio";
import { QR_CONTENT } from "./tool-content.qr";
import { WEB_CONTENT } from "./tool-content.web";
import { UNIT_CONTENT } from "./tool-content.unit";
import { VIDEO_CONTENT } from "./tool-content.video";

export const TOOL_CONTENT: Record<string, ToolContent> = {
  ...IMAGE_CONTENT,
  ...PDF_CONTENT,
  ...DATA_VIDEO_CONTENT,
  ...CONVERT_CONTENT,
  ...ARITHMETIC_CONTENT,
  ...CALC_CONTENT,
  ...AUDIO_CONTENT,
  ...QR_CONTENT,
  ...WEB_CONTENT,
  ...UNIT_CONTENT,
  ...VIDEO_CONTENT,
};

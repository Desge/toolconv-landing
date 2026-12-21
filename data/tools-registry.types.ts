// ═══════════════════════════════════════════════════════════
// ToolConv \u5de5\u5177\u6ce8\u518c\u8868 — \u4ece 9 \u4e2a\u5b50\u7ad9\u63d0\u53d6\u7684\u5b8c\u6574\u5de5\u5177\u5143\u6570\u636e
// \u751f\u6210\u65f6\u95f4: auto-generated
// \u7ef4\u62a4: \u624b\u52a8\u66f4\u65b0\u6216\u901a\u8fc7 scripts/extract-tools.ts \u91cd\u65b0\u63d0\u53d6
// ═══════════════════════════════════════════════════════════

// 工具注册表条目类型定义（独立成文件供各分类条目模块引用）。
export interface ToolIndexMeta {
  slug: string;
  subdomainSlug: string;
  category: string;
  subdomain: string;
  icon: string;
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  keywords: { en: string[]; zh: string[] };

  // —— \u8f6c\u6362\u7c7b\u4e13\u5c5e\u5b57\u6bb5\uff08\u652f\u6491\u683c\u5f0f\u8f6c\u6362\u77e9\u9635\u9875 & \u4fa7\u680f\u683c\u5f0f\u652f\u6301\u5c55\u793a\uff09——
  inputFormats?: string[];   // \u5982 ["jpg","png","webp"]
  outputFormats?: string[];  // \u5982 ["pdf"]
  maxFileSize?: string;      // \u5982 "50MB"

  // —— \u5dee\u5f02\u5316\u6b63\u6587\u6765\u6e90\uff08\u6cbb thin content \u6839\u56e0\uff0c\u6bcf\u5de5\u5177\u552f\u4e00\uff09——
  intro?: { en: string; zh: string };            // 2-3 \u6bb5"\u662f\u4ec0\u4e48/\u89e3\u51b3\u4ec0\u4e48"
  howToSteps?: { en: string; zh: string }[];     // 3-5 \u6b65\u5de5\u5177\u4e13\u5c5e\u64cd\u4f5c
  useCases?: { en: string; zh: string }[];       // 3-5 \u4e2a\u771f\u5b9e\u4f7f\u7528\u573a\u666f
  faq?: { q: { en: string; zh: string }; a: { en: string; zh: string } }[]; // ≥5 \u6761\u5de5\u5177\u4e13\u5c5e QA
  features?: { en: string; zh: string }[];       // \u529f\u80fd\u70b9 bullet

  // \u2014\u2014 \u8ba1\u7b97\u5668\u4e13\u5c5e\uff1a\u516c\u5f0f\u4e0e\u63a8\u5bfc\uff08GEO G4\uff09\u2014\u2014
  formula?: {
    expression: { en: string; zh: string };   // \u516c\u5f0f\u8868\u8fbe\u5f0f
    explanation: { en: string; zh: string };  // 2-3 \u53e5\u6587\u5b57\u63a8\u5bfc
  };

  // —— \u4fe1\u4efb / E-E-A-T \u4fe1\u53f7 ——
  privacyMode?: "local" | "server";              // \u672c\u5730\u5904\u7406 vs \u4e0a\u4f20\uff0c\u76f4\u63a5\u5199\u8fdb\u6b63\u6587/FAQ
  ratingValue?: number;                          // \u771f\u5b9e\u8bc4\u5206\uff0c\u5582 SoftwareApplication.aggregateRating
  ratingCount?: number;                          // \u771f\u5b9e\u8bc4\u5206\u6570\u91cf\uff08\u65e0\u771f\u5b9e\u6570\u636e\u5219\u4e0d\u586b\uff09

  // —— \u5185\u94fe\u6cbb\u7406\uff08\u652f\u6491\u5185\u94fe\u4f53\u7cfb\uff0c\u66ff\u4ee3\u65e0\u8111 slice\uff09——
  relatedSlugs?: string[];                       // \u624b\u5de5/\u534a\u81ea\u52a8\u6307\u5b9a\u7684\u9ad8\u76f8\u5173\u5de5\u5177
  convertPairs?: string[];                       // \u5173\u8054\u7684\u8f6c\u6362\u77e9\u9635\u9875
  comparePairs?: string[];                       // \u5173\u8054\u7684\u5bf9\u6bd4\u9875
}

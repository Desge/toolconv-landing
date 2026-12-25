// 对比页与信任页共用的 SSR 正文块类型。
// 文本字段支持 [锚文本](/白名单路径/) 形式内链，渲染时会校验目标必须在 63 条白名单内。
export type ContentBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "callout"; text: string }
  | {
      type: "decision";
      title: string;
      steps: {
        question: string;
        branches: { when: string; then: string }[];
      }[];
    };

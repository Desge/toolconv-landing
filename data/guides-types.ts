// 指南数据类型与展示元信息：供 /guides/ 下的 15 篇深度文章共享。
export type GuideCluster = "pdf" | "image" | "media" | "dev" | "data";

export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "callout"; text: string }
  | { type: "code"; language?: string; caption?: string; code: string };

export interface Guide {
  slug: string;
  title: string;
  navLabel: string;
  description: string;
  cluster: GuideCluster;
  author: string;
  published: string;
  updated: string;
  readingMinutes: number;
  targetTools: string[];
  blocks: GuideBlock[];
}


export const CLUSTER_LABELS: Record<GuideCluster, string> = {
  pdf: "PDF Guide",
  image: "Image Guide",
  media: "Media Guide",
  dev: "Developer Guide",
  data: "Data Guide",
};

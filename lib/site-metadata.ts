import type { Metadata } from "next";
import type { Locale } from "./locale";

const OG_IMAGE_ALT: Record<Locale, string> = {
  en: "toolconv — free online tools and calculators",
  zh: "toolconv — 免费在线工具和计算器",
};

// 根布局共享的社交卡片基线；不写死标题与描述，由 Next.js 按当页 metadata 继承。
export function siteOpenGraph(locale: Locale): NonNullable<Metadata["openGraph"]> {
  return {
    type: "website",
    siteName: "toolconv",
    locale: locale === "zh" ? "zh_CN" : "en_US",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: OG_IMAGE_ALT[locale],
      },
    ],
  };
}

export function siteTwitter(): NonNullable<Metadata["twitter"]> {
  return { card: "summary_large_image" };
}

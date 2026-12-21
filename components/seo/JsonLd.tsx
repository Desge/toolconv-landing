import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import type { Locale } from "@/lib/locale";

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

export function websiteSchema(locale: Locale) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "toolconv",
    url: absoluteLocalizedUrl(locale),
    description: locale === "zh" ? "免费在线工具和计算器" : "Free Online Tools & Calculators",
    potentialAction: {
      "@type": "SearchAction",
      target: `https://toolconv.com${localizedPath(locale, "/tools/")}?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function organizationSchema(locale: Locale = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "toolconv",
    url: absoluteLocalizedUrl(locale),
    logo: "https://toolconv.com/og-image.png",
  };
}

export function aboutPageSchema(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name,
    description,
    url,
  };
}

export function contactPageSchema(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name,
    description,
    url,
  };
}

export function webPageSchema(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url,
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function itemListSchema(name: string, items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name,
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function collectionPageSchema(name: string, description: string, url: string) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name,
    description,
    url,
  };
}

export function howToSchema(
  name: string,
  description: string,
  url: string,
  steps: { name: string; text: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name,
    description,
    tool: [{ "@type": "HowToTool", name: "ToolConv" }],
    step: steps.map((step, index) => ({
      "@type": "HowToStep",
      name: step.name,
      text: step.text,
      ...(index === 0 && { url }),
    })),
  };
}

export function softwareAppSchema(
  name: string,
  description: string,
  // 可选 canonical URL：Google 更倾向于收录带 url 的 SoftwareApplication
  url?: string,
  // 可选真实评分数据：仅当有真实 ratingValue/ratingCount 时才输出
  // aggregateRating，禁止编造评分（违反 Google 结构化数据政策）
  rating?: { value: number; count: number },
) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name,
    description,
    // 补全 url 字段（有传入时才输出）
    ...(url && { url }),
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web",
    // 主市场为 US 的全球英文站点，价格货币应为 USD（原硬编码 AUD 属语义错误）
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    // 仅在传入真实评分数据时输出 aggregateRating
    ...(rating && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: rating.value,
        ratingCount: rating.count,
      },
    }),
  };
}

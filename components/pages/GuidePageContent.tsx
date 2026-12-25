import Link from "next/link";
import type { ReactNode } from "react";
import { JsonLd, breadcrumbSchema } from "@/components/seo/JsonLd";
import ToolCard from "@/components/tools/ToolCard";
import { getGuideTargetTools } from "@/data/guide-tools";
import { CLUSTER_LABELS, type Guide, type GuideBlock } from "@/data/guides";
import { isWhitelistedPath } from "@/data/routing-whitelist";
import { getBenchmarkForRoute } from "@/data/benchmarks";
import BenchmarkSection from "@/components/benchmarks/BenchmarkSection";
import { DEFAULT_LOCALE, SITE_URL } from "@/lib/locale";

// 正文只支持 [label](/path/) 形式的内链，并在渲染时强制校验目标在白名单且属于 targetTools。
function renderInline(text: string, allowedLinks: Set<string>, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let index = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }
    const label = match[1];
    const href = match[2];
    if (href.startsWith("/")) {
      if (!allowedLinks.has(href) || !isWhitelistedPath(href)) {
        throw new Error(`Guide internal link "${href}" must be a whitelisted target tool.`);
      }
      nodes.push(
        <Link prefetch={false}
          key={`${keyPrefix}-link-${index}`}
          href={href}
          className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-800"
        >
          {label}
        </Link>,
      );
    } else if (href.startsWith("https://")) {
      nodes.push(
        <a
          key={`${keyPrefix}-link-${index}`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-800"
        >
          {label}
        </a>,
      );
    } else {
      nodes.push(label);
    }
    lastIndex = match.index + match[0].length;
    index += 1;
  }

  if (lastIndex < text.length) nodes.push(text.slice(lastIndex));
  return nodes;
}

function GuideBlockView({ block, allowedLinks, index }: { block: GuideBlock; allowedLinks: Set<string>; index: number }) {
  switch (block.type) {
    case "h2":
      return <h2 className="mt-10 text-2xl font-black tracking-tight text-slate-950">{block.text}</h2>;
    case "h3":
      return <h3 className="mt-6 text-lg font-black text-slate-950">{block.text}</h3>;
    case "p":
      return <p className="mt-4 text-base leading-7 text-slate-700">{renderInline(block.text, allowedLinks, `p-${index}`)}</p>;
    case "ul":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 text-base leading-7 text-slate-700">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, allowedLinks, `ul-${index}-${itemIndex}`)}</li>
          ))}
        </ul>
      );
    case "ol":
      return (
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-base leading-7 text-slate-700">
          {block.items.map((item, itemIndex) => (
            <li key={itemIndex}>{renderInline(item, allowedLinks, `ol-${index}-${itemIndex}`)}</li>
          ))}
        </ol>
      );
    case "table":
      return (
        <figure className="mt-5 overflow-x-auto rounded border border-slate-200 bg-white">
          <table className="w-full border-collapse text-left text-sm">
            {block.caption ? (
              <caption className="border-b border-slate-200 px-4 py-3 text-left text-xs font-semibold text-slate-500">
                {block.caption}
              </caption>
            ) : null}
            <thead>
              <tr className="bg-slate-50">
                {block.head.map((cell, cellIndex) => (
                  <th key={cellIndex} scope="col" className="px-4 py-3 font-bold text-slate-700">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={rowIndex % 2 === 1 ? "bg-slate-50/50" : ""}>
                  {row.map((cell, cellIndex) => (
                    <td key={cellIndex} className="align-top px-4 py-3 leading-6 text-slate-700">
                      {renderInline(cell, allowedLinks, `table-${index}-${rowIndex}-${cellIndex}`)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </figure>
      );
    case "callout":
      return (
        <aside className="mt-6 rounded border-l-4 border-teal-600 bg-teal-50 p-4 text-sm leading-6 text-slate-700">
          {renderInline(block.text, allowedLinks, `callout-${index}`)}
        </aside>
      );
    case "code":
      return (
        <figure className="mt-5 overflow-hidden rounded border border-slate-200 bg-slate-950">
          {block.caption ? (
            <figcaption className="border-b border-slate-800 px-4 py-2 text-left text-xs font-semibold text-slate-300">
              {block.caption}
            </figcaption>
          ) : null}
          <pre className="overflow-x-auto p-4 text-xs leading-6 text-slate-100 md:text-sm">
            <code className={block.language ? `language-${block.language}` : undefined}>{block.code}</code>
          </pre>
        </figure>
      );
  }
}

export default function GuidePageContent({ guide }: { guide: Guide }) {
  const path = `/guides/${guide.slug}/`;
  const canonicalUrl = `${SITE_URL}${path}`;
  const allowedLinks = new Set(guide.targetTools);
  const targetTools = getGuideTargetTools(guide);
  const benchmark = getBenchmarkForRoute(path);
  const clusterLabel = CLUSTER_LABELS[guide.cluster];

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.description,
    url: canonicalUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": canonicalUrl },
    articleSection: clusterLabel,
    datePublished: guide.published,
    dateModified: guide.updated,
    inLanguage: "en",
    author: { "@type": "Organization", name: guide.author, url: SITE_URL },
    publisher: {
      "@type": "Organization",
      name: "toolconv",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/og-image.png` },
    },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 md:py-8">
      <JsonLd data={articleSchema} />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: `${SITE_URL}/` },
          { name: "Guides", url: `${SITE_URL}/guides/` },
          { name: guide.title, url: canonicalUrl },
        ])}
      />

      <nav className="mb-5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link prefetch={false} href="/" className="hover:text-teal-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link prefetch={false} href="/guides/" className="hover:text-teal-700">
          Guides
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{guide.navLabel}</span>
      </nav>

      <article>
        <header className="border-b border-slate-200 pb-6">
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">{clusterLabel}</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">{guide.title}</h1>
          <p className="mt-3 text-base leading-7 text-slate-600">{guide.description}</p>
          <p className="mt-4 text-sm text-slate-500">
            By {guide.author} · Published {guide.published} · Updated {guide.updated} · {guide.readingMinutes} min read
          </p>
          <p className="mt-1 text-xs text-slate-500">All tools mentioned run locally in your browser.</p>
        </header>

        <div className="pb-4">
          {guide.blocks.map((block, index) => (
            <GuideBlockView key={index} block={block} allowedLinks={allowedLinks} index={index} />
          ))}
        </div>

        {/* 实测基准挂载点（无数据时返回 null，零多余 DOM） */}
        <BenchmarkSection benchmark={benchmark} locale={DEFAULT_LOCALE} />

        {targetTools.length > 0 && (
          <section className="mt-10 border-t border-slate-200 pt-6">
            <h2 className="text-xl font-black text-slate-950">Tools used in this guide</h2>
            <p className="mt-1 text-sm text-slate-600">Open these browser-local tools to follow the steps above.</p>
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {targetTools.map((tool) => (
                <ToolCard key={tool.slug} tool={tool} locale={DEFAULT_LOCALE} />
              ))}
            </div>
          </section>
        )}

        <section className="mt-8 rounded border border-slate-200 bg-white p-5">
          <h2 className="text-lg font-black text-slate-950">Keep exploring</h2>
          <p className="mt-1 text-sm leading-6 text-slate-600">
            Browse the full library of step-by-step walkthroughs for PDF, image, media, and developer tasks.
          </p>
          <Link prefetch={false}
            href="/guides/"
            className="mt-3 inline-flex min-h-11 items-center rounded bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            All toolconv guides
          </Link>
        </section>
      </article>
    </div>
  );
}

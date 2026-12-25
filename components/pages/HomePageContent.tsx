import Link from "next/link";
import { JsonLd, organizationSchema, websiteSchema } from "@/components/seo/JsonLd";
import ToolCard from "@/components/tools/ToolCard";
import ToolSearch from "@/components/tools/ToolSearch";
import { COMPARE_PAIRS } from "@/data/compare-pairs";
import { CLUSTER_LABELS, GUIDES } from "@/data/guides";
import { isWhitelistedPath } from "@/data/routing-whitelist";
import { getCategoryByKey } from "@/data/categories";
import { toolRoutePath } from "@/data/tools-registry";
import { WHITELISTED_TOOLS, getWhitelistedToolsByCategory } from "@/data/whitelist-tools";
import { DEFAULT_LOCALE } from "@/lib/locale";
import { toSearchTools } from "@/lib/tool-search";

const QUICK_TOOL_SLUGS = [
  "compress-pdf",
  "merge-pdf",
  "split-pdf",
  "image-compress",
  "pdf-to-word",
  "jpg-to-pdf",
  "json-formatter-validator",
  "jwt-decoder",
];

const CATEGORY_ORDER = ["pdf", "image", "data", "unit", "qr", "web", "video"];

export default function HomePageContent() {
  const quickTools = QUICK_TOOL_SLUGS.map((slug) => WHITELISTED_TOOLS.find((tool) => tool.slug === slug)).filter(
    (tool): tool is NonNullable<typeof tool> => Boolean(tool),
  );
  const searchTools = toSearchTools(WHITELISTED_TOOLS, DEFAULT_LOCALE);
  const compares = COMPARE_PAIRS.filter((pair) => isWhitelistedPath(`/compare/${pair.slug}/`));
  const toolGroups = CATEGORY_ORDER.map((key) => ({
    category: getCategoryByKey(key),
    tools: getWhitelistedToolsByCategory(key),
  })).filter((group) => group.category && group.tools.length > 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={websiteSchema(DEFAULT_LOCALE)} />
      <JsonLd data={organizationSchema()} />

      <section className="border-b border-slate-200 pb-8">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
              Free browser-based tools · No sign-up
            </p>
            <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
              Work with PDFs, images, and data without uploading your files
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
              toolconv focuses on practical utilities for everyday document and data tasks. Compress and organize PDFs,
              resize images, clean CSV and JSON, generate QR codes, and decode tokens — all in a clear interface that
              runs in your browser so sensitive files stay on your device wherever possible.
            </p>
          </div>
          <div className="lg:pb-1">
            <ToolSearch tools={searchTools} locale={DEFAULT_LOCALE} />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          {quickTools.map((tool) => (
            <Link prefetch={false}
              key={tool.slug}
              href={toolRoutePath(tool.slug)}
              className="inline-flex min-h-11 items-center rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              {tool.title.en}
            </Link>
          ))}
          <Link prefetch={false}
            href="/guides/how-to-compress-pdf/"
            className="inline-flex min-h-11 items-center rounded border border-teal-700 bg-teal-700 px-3 py-2 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Read the PDF compression guide
          </Link>
        </div>

        <div className="mt-6 grid gap-3 md:grid-cols-3">
          <div className="rounded border border-slate-200 bg-white p-4">
            <p className="text-sm font-black text-slate-950">Private by default</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              PDF, image, data, and QR tools process files locally in your browser. No account and no upload queue for
              routine edits.
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-white p-4">
            <p className="text-sm font-black text-slate-950">Start with the task</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Pick the job you need to finish — shrink an email attachment, reorder contract pages, clean a CSV export —
              and the tool page explains the steps before you run it.
            </p>
          </div>
          <div className="rounded border border-slate-200 bg-white p-4">
            <p className="text-sm font-black text-slate-950">Readable output</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              Guides include practical settings, file-size expectations, and a final quality checklist so you can verify
              the result before sending it.
            </p>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 py-8">
        <div className="mb-4">
          <h2 className="text-2xl font-black tracking-tight text-slate-950">Step-by-step guides</h2>
          <p className="mt-1 text-sm text-slate-600">
            Practical walkthroughs for PDF, image, media, and developer tasks, with benchmark tables and local tool workflows.
          </p>
        </div>
        <div className="mb-4">
          <Link prefetch={false}
            href="/guides/"
            className="text-sm font-bold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-800"
          >
            Browse all {GUIDES.length} guides →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {GUIDES.map((guide) => (
            <Link prefetch={false}
              key={guide.slug}
              href={`/guides/${guide.slug}/`}
              className="group rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/40"
            >
              <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{CLUSTER_LABELS[guide.cluster]}</p>
              <h3 className="mt-2 text-lg font-black leading-6 text-slate-950 group-hover:text-teal-700">
                {guide.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{guide.description}</p>
              <p className="mt-3 text-sm font-bold text-teal-700">Read guide →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="py-8">
        <div className="mb-4">
          <h2 className="text-2xl font-black tracking-tight text-slate-950">Browse tools by category</h2>
          <p className="mt-1 text-sm text-slate-600">
            Every tool below is available now and runs in your browser. Open a card for instructions, FAQs, and related
            tools.
          </p>
        </div>

        <div className="space-y-8">
          {toolGroups.map(({ category, tools }) =>
            category ? (
              <div key={category.key}>
                <div className="mb-3 flex items-end justify-between gap-4">
                  <div>
                    <h3 className="text-xl font-black text-slate-950">{category.name.en}</h3>
                    <p className="mt-1 text-sm text-slate-600">{category.description.en}</p>
                  </div>
                  <span className="text-sm text-slate-500">{tools.length} tools</span>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {tools.map((tool) => (
                    <ToolCard key={tool.slug} tool={tool} locale={DEFAULT_LOCALE} />
                  ))}
                </div>
              </div>
            ) : null,
          )}
        </div>
      </section>

      <section className="border-t border-slate-200 py-8">
        <div className="mb-4">
          <h2 className="text-2xl font-black tracking-tight text-slate-950">Format comparisons</h2>
          <p className="mt-1 text-sm text-slate-600">
            Side-by-side tables for common file-format decisions, with a clear recommendation for each use case.
          </p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {compares.map((pair) => (
            <Link prefetch={false}
              key={pair.slug}
              href={`/compare/${pair.slug}/`}
              className="rounded border border-slate-200 bg-white p-4 hover:border-teal-300 hover:bg-teal-50/40"
            >
              <p className="font-black text-slate-950">
                {pair.a.name.en} vs {pair.b.name.en}
              </p>
              <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600">{pair.intro.en}</p>
              <p className="mt-3 text-sm font-bold text-teal-700">Compare formats →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="border-t border-slate-200 py-8">
        <div className="grid gap-4 rounded border border-slate-200 bg-white p-5 md:grid-cols-[1fr_2fr] md:p-6">
          <div>
            <h2 className="text-xl font-black text-slate-950">About toolconv</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Learn how the browser-local workflow works and what the privacy policy covers.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link prefetch={false}
              href="/about/"
              className="inline-flex min-h-11 items-center rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              About
            </Link>
            <Link prefetch={false}
              href="/privacy/"
              className="inline-flex min-h-11 items-center rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              Privacy Policy
            </Link>
            <Link prefetch={false}
              href="/contact/"
              className="inline-flex min-h-11 items-center rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              Contact
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

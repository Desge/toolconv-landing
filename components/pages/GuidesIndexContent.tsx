import Link from "next/link";
import { JsonLd, breadcrumbSchema, collectionPageSchema, itemListSchema } from "@/components/seo/JsonLd";
import { CLUSTER_LABELS, GUIDES, type GuideCluster } from "@/data/guides";
import { DEFAULT_LOCALE, SITE_URL, absoluteLocalizedUrl } from "@/lib/locale";

const CLUSTER_ORDER: GuideCluster[] = ["pdf", "image", "media", "dev", "data"];

// /guides/ 列表聚合页：只链接 15 篇已解锁指南（均在 63 条白名单内）。
export default function GuidesIndexContent() {
  const pageUrl = absoluteLocalizedUrl(DEFAULT_LOCALE, "/guides/");
  const guides = GUIDES;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-8">
      <JsonLd
        data={collectionPageSchema(
          "toolconv Guides",
          "Fifteen practical, browser-local walkthroughs for PDF, image, media, and developer tasks.",
          pageUrl,
        )}
      />
      <JsonLd
        data={itemListSchema(
          "toolconv Guides",
          guides.map((guide) => ({
            name: guide.title,
            url: `${SITE_URL}/guides/${guide.slug}/`,
          })),
        )}
      />
      <JsonLd
        data={breadcrumbSchema([
          { name: "Home", url: `${SITE_URL}/` },
          { name: "Guides", url: pageUrl },
        ])}
      />

      <nav className="mb-5 text-sm text-slate-500" aria-label="Breadcrumb">
        <Link prefetch={false} href="/" className="hover:text-teal-700">
          Home
        </Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">Guides</span>
      </nav>

      <header className="border-b border-slate-200 pb-6">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-700">toolconv Guides</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl">
          Practical walkthroughs for files, images, and developer data
        </h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
          Fifteen in-depth guides cover the tasks people bring to browser tools most often: shrinking and organizing PDFs,
          fixing PDF-to-Word layout shifts, understanding OCR, removing photo metadata, preparing favicons, optimizing
          Core Web Vitals, sizing GIFs, repairing JSON, cleaning large CSV exports, and debugging JWTs. Every guide
          includes benchmark or troubleshooting tables, explicit steps, and links to the browser-local tools that do the
          work without uploading your files.
        </p>
      </header>

      <div className="mt-6 space-y-10">
        {CLUSTER_ORDER.map((cluster) => {
          const clusterGuides = guides.filter((guide) => guide.cluster === cluster);
          if (clusterGuides.length === 0) return null;
          return (
            <section key={cluster} aria-labelledby={`guides-${cluster}`}>
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <h2 id={`guides-${cluster}`} className="text-2xl font-black tracking-tight text-slate-950">
                    {CLUSTER_LABELS[cluster]}s
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    {clusterGuides.length} {clusterGuides.length === 1 ? "guide" : "guides"} in this topic cluster.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {clusterGuides.map((guide) => (
                  <Link prefetch={false}
                    key={guide.slug}
                    href={`/guides/${guide.slug}/`}
                    className="group flex flex-col rounded border border-slate-200 bg-white p-5 hover:border-teal-300 hover:bg-teal-50/40"
                  >
                    <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{CLUSTER_LABELS[guide.cluster]}</p>
                    <h3 className="mt-2 text-lg font-black leading-6 text-slate-950 group-hover:text-teal-700">
                      {guide.title}
                    </h3>
                    <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{guide.description}</p>
                    <p className="mt-3 text-xs text-slate-500">
                      By {guide.author} · Updated {guide.updated} · {guide.readingMinutes} min read
                    </p>
                    <p className="mt-2 text-sm font-bold text-teal-700">Read guide →</p>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

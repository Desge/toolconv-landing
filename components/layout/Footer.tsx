import Link from "next/link";
import { toolRoutePath } from "@/data/tools-registry";
import { WHITELISTED_TOOLS } from "@/data/whitelist-tools";
import { COMPARE_PAIRS } from "@/data/compare-pairs";
import { GUIDES } from "@/data/guides";
import { isWhitelistedPath } from "@/data/routing-whitelist";

const TOOL_LINKS_BY_PATH = new Map(WHITELISTED_TOOLS.map((tool) => [toolRoutePath(tool.slug), tool]));

function ToolLink({ pathname }: { pathname: string }) {
  const tool = TOOL_LINKS_BY_PATH.get(pathname);
  if (!tool || !isWhitelistedPath(pathname)) return null;
  return (
    <Link href={pathname} prefetch={false} className="flex min-h-10 items-center text-sm text-slate-600 hover:text-teal-700">
      {tool.title.en}
    </Link>
  );
}

const FOOTER_PDF_TOOLS = [
  "/tools/compress-pdf/",
  "/tools/merge-pdf/",
  "/tools/split-pdf/",
  "/tools/organize-pdf/",
  "/tools/page-numbers/",
  "/tools/sign-pdf/",
  "/tools/ocr-pdf/",
  "/tools/unlock-pdf/",
];

const FOOTER_IMAGE_AND_DATA_TOOLS = [
  "/tools/image-compress/",
  "/tools/image-resize/",
  "/tools/image-crop/",
  "/tools/remove-exif/",
  "/tools/csv-viewer/",
  "/tools/csv-merge/",
  "/tools/json-formatter-validator/",
  "/tools/json-diff/",
];

const FOOTER_UNIT_TOOLS = [
  "/tools/length-converter/",
  "/tools/weight-converter/",
  "/tools/temperature-converter/",
  "/tools/volume-converter/",
  "/tools/data-storage-converter/",
];

const COMPANY_LINKS = [
  { href: "/about/", label: "About" },
  { href: "/contact/", label: "Contact" },
  { href: "/privacy/", label: "Privacy" },
  { href: "/terms/", label: "Terms" },
];

export default function Footer() {
  const compares = COMPARE_PAIRS.filter((pair) => isWhitelistedPath(`/compare/${pair.slug}/`));

  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2 md:col-span-1">
            <p className="text-lg font-extrabold tracking-tight text-slate-950">toolconv</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Free browser-based tools for PDF, image, data, QR, and developer tasks. Files are processed locally wherever possible.
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">PDF tools</p>
            {FOOTER_PDF_TOOLS.map((pathname) => (
              <ToolLink key={pathname} pathname={pathname} />
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Image &amp; data</p>
            {FOOTER_IMAGE_AND_DATA_TOOLS.map((pathname) => (
              <ToolLink key={pathname} pathname={pathname} />
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Guides</p>
            <Link
              href="/guides/"
              prefetch={false}
              className="flex min-h-10 items-center text-sm font-bold text-teal-700 hover:text-teal-800"
            >
              All guides ({GUIDES.length})
            </Link>
            {GUIDES.map((guide) => (
              <Link
                key={guide.slug}
                href={`/guides/${guide.slug}/`}
                prefetch={false}
                className="flex min-h-10 items-center text-sm text-slate-600 hover:text-teal-700"
              >
                {guide.navLabel}
              </Link>
            ))}
            <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Compare</p>
            {compares.map((pair) => (
              <Link
                key={pair.slug}
                href={`/compare/${pair.slug}/`}
                prefetch={false}
                className="flex min-h-10 items-center text-sm text-slate-600 hover:text-teal-700"
              >
                {pair.a.name.en} vs {pair.b.name.en}
              </Link>
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">Unit converters</p>
            {FOOTER_UNIT_TOOLS.map((pathname) => (
              <ToolLink key={pathname} pathname={pathname} />
            ))}
            <p className="mb-2 mt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Company</p>
            {COMPANY_LINKS.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} className="flex min-h-10 items-center text-sm text-slate-600 hover:text-teal-700">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} toolconv. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

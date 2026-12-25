// 指南正文：Favicon Sizes and Web App Manifest Checklist (2026)
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "favicon-sizes-and-manifest-checklist-2026",
  title: "Favicon Sizes and Manifest Checklist for 2026",
  navLabel: "Favicon Sizes & Manifest Checklist",
  description:
    "Build a minimal modern favicon set for browsers, iOS, Android PWAs, and Google Search, copy ready HTML head and webmanifest snippets, and debug stale or missing icons.",
  cluster: "image",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 8,
  targetTools: ["/tools/favicon-generator/", "/tools/svg-editor/"],
  blocks: [
    {
      type: "p",
      text: "A favicon is the smallest brand asset on your site and one of the most frequently cached. Get it right and your site is easy to spot in tabs, bookmarks, mobile home screens, and Google search results. Get it wrong and you see a generic globe, a blurry square, or an old icon that refuses to update for weeks because a CDN or browser has cached it.",
    },
    {
      type: "p",
      text: "This checklist covers the minimal modern favicon set in 2026, the exact HTML head and web manifest snippets to copy, and a troubleshooting guide for cached icons and Google Search's requirements. You can prepare the source icon in [SVG Editor](/tools/svg-editor/) and generate the required sizes locally with [Favicon Generator](/tools/favicon-generator/), so your logo does not need to be uploaded to a third-party service.",
    },
    { type: "h2", text: "The minimal modern favicon set" },
    {
      type: "p",
      text: "Older favicon generators output twenty near-duplicate files and a dozen unnecessary meta tags. Modern browsers, iOS, Android, and Google Search only need a focused set. Start from a simple vector or a large square master (512 x 512 or larger) with safe padding. Favicons are often displayed at 16 x 16 pixels, so test legibility first: bold shapes and high contrast survive; thin lines and tiny text disappear.",
    },
    {
      type: "table",
      caption: "Recommended favicon and app icon files for 2026",
      head: ["File", "Size", "Format", "Purpose", "Required?"],
      rows: [
        ["favicon.ico", "16x16, 32x32, 48x48 multi-size", "ICO", "Legacy browser requests to /favicon.ico; fallback", "Recommended, small"],
        ["favicon.svg", "Vector, square viewBox", "SVG", "Sharp modern browsers, dark-mode support, small file", "Recommended"],
        ["favicon-32x32.png", "32 x 32", "PNG", "Tab icon fallback, older browsers", "Recommended"],
        ["favicon-16x16.png", "16 x 16", "PNG", "Pixel-aligned small tab icon, bookmarks", "Optional"],
        ["apple-touch-icon.png", "180 x 180", "PNG", "iOS home screen and Safari touch icon", "Recommended"],
        ["icon-192.png", "192 x 192", "PNG", "Android home screen and PWA install icon", "Required for PWA manifest"],
        ["icon-512.png", "512 x 512", "PNG", "PWA splash screen and install prompt icon", "Required for PWA manifest"],
        ["icon-maskable-512.png", "512 x 512 with 20% safe padding", "PNG", "Android adaptive/maskable icon", "Recommended for PWA"],
        ["site.webmanifest", "JSON file", "Manifest", "Declares PWA icons, theme color, display mode", "Recommended"],
      ],
    },
    {
      type: "p",
      text: "With this set, you can reasonably skip the obsolete 57, 60, 72, 76, 114, 120, 144, and 152 pixel iOS icons, Windows tile XML, and browserconfig.xml. If your organization still supports very old enterprise browsers or kiosk browsers, add what your analytics justify. For new sites, the table above is a clean baseline.",
    },
    { type: "h2", text: "Copy-paste HTML head and manifest snippets" },
    {
      type: "p",
      text: "Place the icon files in your public/ or site root directory at the exact paths referenced below. In Next.js, files in public/ are served from the root. Keep the relative or root-relative paths consistent; root-relative '/favicon.svg' works across nested pages, while 'favicon.ico' is still requested by browsers as a default fallback from the root.",
    },
    {
      type: "code",
      language: "html",
      caption: "Minimal <head> tags for favicons (place inside <head>)",
      code: `<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon-32x32.png" type="image/png" sizes="32x32">
<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="/site.webmanifest">`,
    },
    {
      type: "code",
      language: "json",
      caption: "site.webmanifest: modern PWA icon declaration",
      code: `{
  "name": "Your Site Name",
  "short_name": "Site",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0f766e",
  "icons": [
    {
      "src": "/icon-192.png",
      "sizes": "192x192",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icon-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "any"
    },
    {
      "src": "/icon-maskable-512.png",
      "sizes": "512x512",
      "type": "image/png",
      "purpose": "maskable"
    }
  ]
}`,
    },
    {
      type: "p",
      text: "For dark mode, either supply a favicon.svg with CSS prefers-color-scheme styling inside the SVG or provide a dark background in the icon so it remains legible on dark browser themes. Do not include a media query in the HTML link for dark mode unless you test it on Safari and Firefox. An SVG that reads well on both light and dark backgrounds is the simplest reliable choice.",
    },
    {
      type: "p",
      text: "Source artwork matters more than file count. Make the icon a square with generous margins; do not use a wide logo with tiny letters squeezed into a tab. For maskable Android icons, keep the important logo inside the central 80% safe zone so circular and rounded masks do not crop it. If you only have a raster logo, clean it and export a square master in [SVG Editor](/tools/svg-editor/) or a local image editor, then run [Favicon Generator](/tools/favicon-generator/) in the browser to produce the required sizes consistently.",
    },
    { type: "h2", text: "Debugging cached favicons and Google Search requirements" },
    {
      type: "p",
      text: "Favicons are sticky. Browsers cache them aggressively, search engines may keep an old icon for weeks, and CDNs may serve a stale copy even after you deploy. When you change an icon, validate the file at its root path first, then purge your CDN, then check in a fresh browser profile. To force a visible refresh quickly, you can add a version query string such as /favicon.svg?v=2 in the HTML link, while still keeping the file path stable for default requests.",
    },
    {
      type: "table",
      caption: "Troubleshooting: favicon symptoms, causes, and exact fixes",
      head: ["Symptom", "Most likely cause", "Exact fix"],
      rows: [
        ["Tab shows generic globe or blank", "Missing file, wrong path, or wrong MIME type", "Fetch /favicon.ico and /favicon.svg directly; check status 200 and Content-Type"],
        ["Old icon persists after deploy", "Browser or CDN cache", "Hard reload, test in private window, purge CDN, add ?v=2 to the link href"],
        ["Icon looks blurry in tab", "Scaled from a non-square or low-resolution raster", "Export a crisp 32x32 PNG or SVG from a square master"],
        ["iOS home screen icon is blank", "apple-touch-icon missing or wrong size/transparent background", "Provide 180x180 PNG with solid background at /apple-touch-icon.png"],
        ["PWA install prompt missing icons", "Manifest lacks 192 and 512 icons or manifest error", "Validate JSON and ensure both icon paths return 200 with image/png"],
        ["Android icon is cropped in a circle", "Non-maskable icon used without safe padding", "Add maskable icon with logo inside the central 80% safe zone"],
        ["Google search result shows wrong icon", "Google hasn't recrawled or icon fails guidelines", "Serve a square, crawlable icon at a stable URL, allow Googlebot, request recrawl of homepage"],
        ["SVG icon does not render in one browser", "SVG uses unsupported filters or external references", "Keep SVG simple, inline shapes, avoid external fonts; keep PNG fallback"],
      ],
    },
    {
      type: "p",
      text: "Google Search shows a favicon in mobile and desktop results when it can crawl a valid icon from your site. Google's documented guidance prefers a square icon, at least 8 x 8 pixels, served at a stable URL, with the homepage allowed for crawling. Google may also use a site's icon from a manifest or link tags. It does not guarantee a particular icon or refresh timing; a stale SERP icon often resolves after recrawl. Do not block favicon paths in robots.txt, and do not rely on a data: URL that search crawlers cannot fetch reliably.",
    },
    { type: "h2", text: "Step-by-step favicon workflow" },
    {
      type: "ol",
      items: [
        "Create a square master with generous padding and test it at 16 x 16 in your head: remove tiny text and thin strokes that will vanish.",
        "If you are cleaning an existing logo, simplify paths in [SVG Editor](/tools/svg-editor/) and export a clean square SVG.",
        "Open [Favicon Generator](/tools/favicon-generator/) in your browser, load the master, and generate the ICO, SVG, PNG sizes, apple-touch-icon, and manifest icons locally.",
        "Place the files at the root public path and add the head snippet above. Keep filenames stable across deployments.",
        "Write site.webmanifest with 192, 512, and a maskable 512 icon, then verify the JSON parses.",
        "Deploy, fetch every icon URL directly to confirm 200 responses and image/* content types, and test in a fresh private window.",
        "Purge your CDN cache and check Google Search Console after the next crawl if the SERP icon still shows the old mark.",
      ],
    },
    {
      type: "callout",
      text: "Do not set long immutable cache headers on unversioned favicon files during a redesign. If you use immutable caching for assets, version the icon path or keep a short cache window for favicon.ico and site.webmanifest so updates propagate.",
    },
    {
      type: "p",
      text: "A clean favicon setup is a small set of well-named files, two short snippets, and a cache plan. Build the source in [SVG Editor](/tools/svg-editor/) if you need to fix a messy logo, generate the sizes locally with [Favicon Generator](/tools/favicon-generator/), and verify the root URLs after every deploy. That keeps tabs, mobile home screens, install prompts, and search results consistent with your current brand.",
    },
  ],
};

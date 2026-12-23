// 指南正文：Optimize Images for Core Web Vitals (LCP, CLS, Byte Budgets)
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "optimize-images-for-core-web-vitals",
  title: "Optimize Images for Core Web Vitals: LCP, CLS, and Byte Budgets",
  navLabel: "Optimize Images for Core Web Vitals",
  description:
    "Learn how oversized hero images hurt LCP and cause CLS, pick byte budgets and quality settings for JPG and WebP, and run a pre-deploy resize, crop, and compress checklist locally.",
  cluster: "image",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 9,
  targetTools: ["/tools/image-compress/", "/tools/image-resize/", "/tools/image-crop/"],
  blocks: [
    {
      type: "p",
      text: "Images are usually the heaviest assets on a page and the most common reason a fast site still fails Core Web Vitals. A 2.4 MB hero photo can push Largest Contentful Paint (LCP) past four seconds on a mid-range phone, while an image without dimensions can shift the layout and fail Cumulative Layout Shift (CLS). The fix is rarely one setting; it is matching pixels to display size, choosing a modern format, and reserving layout space before the image loads.",
    },
    {
      type: "p",
      text: "This guide explains how oversized hero images hurt LCP and CLS, gives practical byte budgets with quality slider sweet spots around 75-85 for JPG and WebP, and provides a pre-deploy checklist you can run locally with [Image Resize](/tools/image-resize/), [Image Crop](/tools/image-crop/), and [Image Compress](/tools/image-compress/).",
    },
    { type: "h2", text: "How oversized images tank LCP and CLS" },
    {
      type: "p",
      text: "LCP measures when the largest visible element, often a hero image, finishes rendering. Three image properties dominate it: transfer size, decode cost, and discovery timing. Sending a 4000-pixel-wide camera image to a 390-pixel phone download wastes bytes and forces the browser to decode far more pixels than it displays. Even a small file can delay LCP if it is lazy-loaded or inserted late by JavaScript. Meanwhile, CLS measures unexpected layout movement: if an image without explicit width and height loads and pushes text downward, every shift adds to the score.",
    },
    {
      type: "p",
      text: "There are two separate goals. For LCP, reduce the number of bytes and pixels needed for the first screen image, and help the browser discover and decode it early. For CLS, reserve exact space via width, height, and aspect-ratio styling or a responsive srcset with sizes. Compressing an oversized file helps both, but resizing and dimensions fix more than compression alone.",
    },
    {
      type: "table",
      caption: "Representative LCP impact of header/hero images on a mid-range mobile profile (varies with network and page code)",
      head: ["Hero image setup", "Downloaded bytes", "Decode pixels", "Typical LCP effect", "CLS risk"],
      rows: [
        ["3840 x 2160 JPG, no resize, quality 90", "1.5-3.0 MB", "~8.3 MP", "Adds 2-4 s on 4G", "High without dimensions"],
        ["1920 x 1080 JPG, quality 80", "300-600 KB", "~2.1 MP", "Moderate; good desktop asset", "High without dimensions"],
        ["1200 x 675 WebP, quality 80", "80-180 KB", "~0.8 MP", "Fast on phones; sharp on retina laptops", "Low when width/height set"],
        ["800 x 450 WebP, quality 78, mobile srcset", "45-100 KB", "~0.36 MP", "Fast; slight softness on 2x screens", "Low when sized container"],
        ["Same 3840 image via CSS background", "1.5-3.0 MB", "~8.3 MP", "Often later discovery, worse LCP", "Medium; layout depends on CSS"],
      ],
    },
    {
      type: "p",
      text: "Notice that the LCP-friendly setup is not the smallest file. An 800-pixel WebP is small, but a 1200-pixel version in srcset lets a 2x screen pick a sharper candidate while phones stay under 200 KB. The combination of size-appropriate candidates, a modern format, and explicit dimensions gives strong LCP and CLS without making the page look soft.",
    },
    { type: "h2", text: "Byte budgets and quality slider sweet spots" },
    {
      type: "p",
      text: "Set explicit budgets before choosing a slider. For a blog or marketing page, a good target is under 100-200 KB for a mobile hero, under 150 KB for standard in-content photos, and under 50 KB for thumbnails. For a product grid, keep each card image under 150 KB. For dense galleries or e-commerce search pages, aggressive budgets matter even more because dozens of images compete on the same connection.",
    },
    {
      type: "table",
      caption: "Recommended byte budgets and compression settings by image role",
      head: ["Image role", "Typical display width", "Recommended format", "Quality slider", "Target bytes"],
      rows: [
        ["Homepage hero (mobile)", "360-480 px CSS, use 800-960 px source for 2x", "WebP (JPG fallback only if legacy)", "78-82", "60-120 KB"],
        ["Homepage hero (desktop)", "1200-1600 px CSS", "WebP or AVIF if available, else JPG", "75-82", "150-300 KB"],
        ["In-content article photo", "640-800 px CSS", "WebP", "75-82", "60-150 KB"],
        ["Thumbnail / card tile", "200-400 px CSS", "WebP", "70-80", "15-50 KB"],
        ["Full-screen background photo", "up to 1920 px", "WebP with responsive srcset", "70-80", "150-350 KB"],
        ["Screenshot with text", "actual CSS width", "PNG or lossless WebP if text must stay crisp; lossy WebP quality 85+ otherwise", "80-90", "80-250 KB"],
      ],
    },
    {
      type: "p",
      text: "The 75-85 sweet spot is a starting point, not a universal rule. At quality below 70, JPG skies and smooth gradients begin to band, and text edges in screenshots become mushy. Above 90, file size grows quickly for little visible gain. Inspect the result at 100% around faces, product labels, and fine lines, then step quality down by 5 until you see the first artifact, and step back up one notch. In WebP, quality 80 often looks comparable to JPG quality 85 at 25-35% smaller size.",
    },
    {
      type: "code",
      language: "html",
      caption: "CLS-safe responsive hero image markup",
      code: `<img
  src="/images/hero-1200.webp"
  srcset="/images/hero-800.webp 800w,
          /images/hero-1200.webp 1200w,
          /images/hero-1600.webp 1600w"
  sizes="(max-width: 640px) 100vw, 1200px"
  width="1200"
  height="675"
  loading="eager"
  fetchpriority="high"
  decoding="async"
  alt="Natural language description of the hero image">`,
    },
    {
      type: "p",
      text: "In the snippet, width and height define the intrinsic aspect ratio, so the browser reserves space before the bytes arrive and CLS stays near zero. loading='eager' and fetchpriority='high' tell the browser the hero is the LCP candidate; never lazy-load the first-screen hero. Everything below the fold should use loading='lazy'. The srcset and sizes give the browser real choices instead of downloading the largest file for every screen.",
    },
    { type: "h2", text: "Pre-deploy batch resize, crop, and compress checklist" },
    {
      type: "ol",
      items: [
        "Inventory every image in the page template. Identify the hero, in-content photos, cards, and decorative assets; note their actual CSS display size on mobile and desktop.",
        "Crop images to the intended aspect ratio with [Image Crop](/tools/image-crop/) before resizing. Cropping away empty margins lets the remaining subject stay sharp at a smaller byte budget.",
        "Resize with [Image Resize](/tools/image-resize/) to roughly 1.5-2x the CSS display width for the largest candidate you need. Never ship a 4000-pixel image when the CSS slot is 800 pixels wide.",
        "Compress with [Image Compress](/tools/image-compress/) using the quality slider sweet spot for each role: around 78-82 for photos, higher for text-heavy screenshots. Compare the preview at 100% before accepting.",
        "Export WebP for general web photos and keep a JPG fallback only if your analytics justify legacy support. Keep PNG for transparent UI graphics and crisp diagrams.",
        "Add explicit width and height attributes or aspect-ratio CSS, set fetchpriority='high' on the LCP image, and lazy-load only below-the-fold images.",
        "Test the built page on a mobile throttle profile. Check LCP in Lighthouse or Chrome Performance, confirm total image weight drops, and watch for layout shifts as the page scrolls.",
        "Store masters outside the deployed asset folder. When content editors add a new photo, run the same crop, resize, compress, and dimension steps instead of uploading the camera original.",
      ],
    },
    {
      type: "callout",
      text: "Compressing an already compressed JPG a second time degrades quality. Always start from the original master, export one optimized final, and keep the master for future crops or formats.",
    },
    {
      type: "table",
      caption: "Common Core Web Vitals image issues and fixes",
      head: ["Symptom in field or Lighthouse data", "Root cause", "Exact fix"],
      rows: [
        ["LCP element is a large JPG or PNG", "Oversized hero not resized or converted", "Generate 800/1200/1600 WebP candidates with [Image Resize](/tools/image-resize/) and [Image Compress](/tools/image-compress/)"],
        ["High CLS when images load", "Missing width/height or aspect-ratio", "Set intrinsic dimensions on every img and reserve container aspect ratio"],
        ["Hero loads late", "Lazy loading on LCP image or late JS insertion", "Use loading=eager and fetchpriority=high; render the hero in initial HTML"],
        ["Mobile still downloads desktop image", "No srcset/sizes or wrong breakpoints", "Provide 3 width candidates and accurate sizes; verify with Network panel"],
        ["Text in screenshots looks blurry", "Lossy compression too aggressive on sharp text", "Raise quality to 85-90 or keep lossless format for text-heavy images"],
        ["Thumbnails slow the product grid", "Full-size images reused in cards", "Crop to card ratio with [Image Crop](/tools/image-crop/), resize small, compress to 15-50 KB"],
      ],
    },
    { type: "h2", text: "A quick local workflow" },
    {
      type: "ol",
      items: [
        "Start with one high-impact template, usually the homepage or top landing page. Fixing the hero and above-the-fold images usually produces the largest LCP improvement.",
        "Crop, resize, and compress locally with [Image Crop](/tools/image-crop/), [Image Resize](/tools/image-resize/), and [Image Compress](/tools/image-compress/). Local processing keeps marketing photos, unreleased product shots, and client images off upload servers.",
        "Replace assets, add dimensions and srcset, rebuild, and run Lighthouse mobile on the production build.",
        "Compare before and after bytes and LCP, then repeat for the next template and add the checks to your content checklist.",
      ],
    },
    {
      type: "p",
      text: "Better Core Web Vitals images come from three habits: size to the slot before compressing, choose quality around 75-85 after inspecting at 100%, and always reserve layout space. Use [Image Crop](/tools/image-crop/) to fix ratios, [Image Resize](/tools/image-resize/) to set meaningful widths, and [Image Compress](/tools/image-compress/) to hit the byte budget locally. A smaller hero that loads early with no layout shift beats a pristine 4000-pixel original every time.",
    },
  ],
};

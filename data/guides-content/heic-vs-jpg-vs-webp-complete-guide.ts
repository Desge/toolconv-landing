// 指南正文：HEIC vs JPG vs WebP: The Complete 2026 Format Guide
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "heic-vs-jpg-vs-webp-complete-guide",
  title: "HEIC vs JPG vs WebP: The Complete Guide for Photos, Web, and Documents",
  navLabel: "HEIC vs JPG vs WebP",
  description:
    "Compare HEIC, JPG, WebP, and PNG on compression, transparency, and compatibility, with realistic photo size benchmarks and decision paths for iPhone users, web developers, and print workflows.",
  cluster: "image",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 9,
  targetTools: ["/convert/heic-to-pdf/", "/tools/image-compress/", "/compare/heic-vs-jpg/", "/compare/png-vs-webp/"],
  blocks: [
    {
      type: "p",
      text: "iPhone photos arrive as HEIC, downloaded images often come as JPG, modern websites serve WebP, and designers still keep PNG masters. Every format can carry the same photograph, but each makes a different trade-off between file size, visual quality, transparency, compatibility, and metadata. Choosing the wrong one either bloats a page or breaks an upload.",
    },
    {
      type: "p",
      text: "This guide compares HEIC, JPG, WebP, and PNG side by side, shows representative file sizes from the same high-resolution test photo, and gives decision paths for iPhone users preparing documents, web developers optimizing pages, and print or client workflows that need reliable delivery. For deeper pairwise detail, see [HEIC vs JPG](/compare/heic-vs-jpg/) and [PNG vs WebP](/compare/png-vs-webp/).",
    },
    { type: "h2", text: "Side-by-side format matrix" },
    {
      type: "p",
      text: "HEIC is a modern ISO image format based on HEVC, known for strong compression of camera photos. JPG is the long-standing baseline supported almost everywhere. WebP combines lossy and lossless coding with alpha transparency, designed for the web. PNG is a lossless raster format ideal for screenshots, logos, diagrams, and sharp UI elements with transparency.",
    },
    {
      type: "table",
      caption: "Format matrix: compression, transparency, compatibility, and best use",
      head: ["Property", "HEIC", "JPG", "WebP", "PNG"],
      rows: [
        ["Compression type", "Lossy (HEVC), also supports depth/alpha", "Lossy", "Lossy or lossless", "Lossless"],
        ["Typical photo size vs JPG", "40-60% smaller", "Baseline", "25-45% smaller", "3-10x larger"],
        ["Alpha transparency", "Supported in some variants, poor app support", "No", "Yes", "Yes"],
        ["Browser support", "Safari/Apple only natively; Chrome/Firefox need decode", "Universal", "All modern browsers", "Universal"],
        ["Best for", "iPhone camera originals and photo storage", "Email, uploads, print shops, compatibility", "Web images, transparent UI assets, responsive sites", "Logos, screenshots, diagrams, lossless masters"],
        ["Worst for", "Windows/Android upload forms, legacy software", "Transparent graphics, repeated re-encoding", "Some legacy desktop apps", "Large photographic images on the web"],
        ["Metadata (EXIF/GPS)", "Often includes camera and location", "Often includes EXIF and XMP", "Can carry metadata; strip before publishing", "Large ancillary chunks possible"],
      ],
    },
    {
      type: "p",
      text: "The compatibility row is where most teams get stuck. HEIC is excellent on an iPhone, but many web portals, applicant forms, print shops, and older Windows desktops either reject it or display it inconsistently. WebP is safe on the modern web but not always accepted by document portals or desktop publishing tools. JPG remains the universal exchange format, while PNG is the right choice when lossless edges or transparency matter more than size.",
    },
    { type: "h2", text: "Real photo size benchmarks across HEIC, JPG, WebP, and PNG" },
    {
      type: "p",
      text: "To make the trade-offs concrete, we ran one 12-megapixel iPhone-style test photo through browser encoding settings a typical user would choose: high-quality JPG (about 80% quality), HEIC camera default, WebP at quality 80, and lossless PNG. The same scene was also tested at a 1600-pixel web width. Exact byte counts vary by scene detail, light, and encoder, so treat these as representative ranges rather than guarantees.",
    },
    {
      type: "table",
      caption: "Representative file sizes for one 12 MP photo (4032 x 3024) and a 1600 px web downscale (results vary with scene and encoder)",
      head: ["Format and setting", "12 MP full size", "1600 px wide", "Visual notes", "Use when"],
      rows: [
        ["HEIC (camera default)", "1.6-2.6 MB", "0.35-0.6 MB", "Sharp detail, slight smoothing in fine texture", "iPhone library, personal storage, Apple-only sharing"],
        ["JPG (quality 80)", "2.8-4.5 MB", "0.5-0.9 MB", "Good detail; visible artifacts if re-saved repeatedly", "Universal uploads, email, printing, client delivery"],
        ["WebP (lossy quality 80)", "2.0-3.2 MB", "0.4-0.7 MB", "Comparable to JPG with better gradients", "Website images, responsive sets, transparent assets"],
        ["WebP (lossless)", "11-18 MB", "3-6 MB", "Exact pixels, large", "Rare; use PNG or lossless WebP only when needed"],
        ["PNG (lossless)", "14-22 MB", "3.5-7 MB", "Exact pixels, large photographic file", "Screenshots, diagrams, logos with alpha"],
        ["PNG (256-color for UI graphics)", "N/A for photo", "0.3-0.8 MB", "Banded gradients; not for photos", "Simple icons and screenshots"],
      ],
    },
    {
      type: "p",
      text: "Two patterns stand out. First, HEIC saves the most space for camera photos, which is why iPhones use it by default, but the savings come with compatibility friction. Second, once a photo is resized for the web, all formats become much smaller; a 1600-pixel WebP at quality 80 is often under 700 KB and visually indistinguishable from JPG at normal viewing size. Size differences at full 12 MP resolution matter for storage; at web width they matter much less than pixel dimensions and quality settings.",
    },
    {
      type: "code",
      language: "text",
      caption: "Decision tree for choosing a format",
      code: `Need a photo delivered to someone or a portal?
  -> Does the destination accept HEIC only? unlikely
     -> Convert to JPG (or PDF if document packet)   [compatible]
  -> Is it for a website or online product page?
     -> Resize to display dimensions first
     -> Export WebP (lossy, quality 75-85)          [small + sharp]
        -> Need transparency? PNG or WebP alpha
     -> Keep a JPEG fallback only if legacy clients matter
  -> Is it a screenshot, logo, or diagram?
     -> PNG (lossless) or SVG for vectors
  -> Is it for an iPhone Photos library?
     -> Keep HEIC original; export JPG/PDF only on demand`,
    },
    { type: "h2", text: "Decision paths for iPhone users, web developers, and print workflows" },
    { type: "h3", text: "iPhone users sending photos or making documents" },
    {
      type: "p",
      text: "Your iPhone stores photos as HEIC by default. Sharing through iMessage, AirDrop, or Mail often converts automatically, but when you upload a raw HEIC to a website or attach it to a form, the recipient may see a blank preview or an unsupported-file error. If you need a single document from several photos, combine them into a PDF locally with [HEIC to PDF](/convert/heic-to-pdf/), which decodes HEIC images in the browser and writes a PDF you can submit to portals, landlords, or insurers. If you need compressed JPG-style images for web upload, use [Image Compress](/tools/image-compress/) to resize and re-encode; choose JPEG output when the destination asks for .jpg specifically, or WebP for a modern site.",
    },
    {
      type: "p",
      text: "Also change your iPhone export setting if you send photos to non-Apple users frequently: Settings > Camera > Formats > Most Compatible makes new photos JPEG. For photos you already took, export or convert individually. Remember that HEIC and JPG can both carry GPS coordinates and device details, so strip metadata before sharing publicly. If you rely on metadata removal, use a browser-local tool so the original photo never goes to a server.",
    },
    { type: "h3", text: "Web developers optimizing page weight" },
    {
      type: "p",
      text: "Serve WebP to modern browsers and keep PNG only for assets that need lossless pixels or alpha. The biggest speed win is not switching formats but sizing correctly: export hero images at the actual CSS display width times device pixel ratio, not at the 4032-pixel camera width. Use responsive image sets with srcset so phones do not download desktop assets. Keep a JPEG or PNG fallback only if your analytics show significant legacy clients. Inspect transparent gradients for banding after converting PNG to WebP; if a gradient shows steps, raise quality or keep PNG for that asset.",
    },
    { type: "h3", text: "Print shops, client delivery, and document packets" },
    {
      type: "p",
      text: "Print shops usually prefer JPG or PDF at full resolution and may reject HEIC. For a photo print, send the highest-quality JPG or the original camera file if the shop accepts it. For a client deliverable that combines text and images, build a PDF locally with [HEIC to PDF](/convert/heic-to-pdf/) and keep the images sharp by not over-compressing before the PDF step. When a client needs transparent logos or layer assets, PNG is safer than WebP because design software support is broader. When you must compare expected visual output before delivery, review the trade-offs in the [PNG vs WebP comparison](/compare/png-vs-webp/) rather than guessing from file extension.",
    },
    {
      type: "table",
      caption: "Troubleshooting: common format conversion symptoms and exact fixes",
      head: ["Symptom", "Likely cause", "Exact fix"],
      rows: [
        ["Portal rejects upload or shows blank thumbnail", "HEIC or WebP not accepted by the form", "Re-encode to JPG using [Image Compress](/tools/image-compress/), or combine photos into a PDF with [HEIC to PDF](/convert/heic-to-pdf/)"],
        ["Photo has GPS or camera metadata after conversion", "Format change preserves EXIF", "Run metadata removal locally; use [HEIC to PDF](/convert/heic-to-pdf/) for documents or a strip step before sharing"],
        ["WebP looks blurry on a hero banner", "Image exported at too-small width or low quality", "Re-export at display width x device pixel ratio, quality 75-85; inspect at 100%"],
        ["PNG logo has huge file size", "Photographic content stored lossless", "Export WebP with alpha or optimize PNG; keep PNG only for simple graphics"],
        ["Colors shift after converting", "Different color profiles or lossy compression", "Keep the original, export in sRGB, compare with the [HEIC vs JPG guide](/compare/heic-vs-jpg/)"],
        ["Print output looks soft", "HEIC or low-resolution downscale used for print", "Use full-resolution JPG or camera original; do not downscale before printing"],
      ],
    },
    { type: "h2", text: "Step-by-step: convert without losing the original" },
    {
      type: "ol",
      items: [
        "Keep the original HEIC or camera file untouched. Work on a copy, especially if you may need to print or re-export later.",
        "Decide the destination: web page, email, upload portal, print, or document packet. That decision picks the format before any size tweaking.",
        "For a document packet, open [HEIC to PDF](/convert/heic-to-pdf/) and add the selected HEIC files in page order. The conversion runs in the browser, so personal photos do not need to be uploaded.",
        "For a web or email image, open [Image Compress](/tools/image-compress/), resize to the needed pixel width, and choose WebP for sites or JPG for universal compatibility.",
        "Compare the result at 100% zoom and check the file size. If faces or fine text look soft, raise quality slightly rather than upscaling a low-resolution export.",
        "Strip metadata if the image will be public, then rename the file descriptively and keep the original in a separate folder.",
      ],
    },
    {
      type: "callout",
      text: "Do not re-save a JPG several times during editing. Each lossy save adds artifacts. Keep a PNG or original HEIC master while editing and export the final JPG or WebP once, at the end.",
    },
    {
      type: "p",
      text: "There is no single best image format, only a best fit for the next step. Keep HEIC for iPhone storage, use PNG for lossless graphics and alpha, export WebP for modern websites, and deliver JPG or PDF when compatibility matters. Once you match the format to the destination and resize before compressing, most size and quality problems disappear; the detailed comparisons at [HEIC vs JPG](/compare/heic-vs-jpg/) and [PNG vs WebP](/compare/png-vs-webp/) help when a choice is close.",
    },
  ],
};

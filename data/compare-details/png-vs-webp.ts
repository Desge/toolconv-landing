import type { ContentBlock } from "../content-blocks";

// /compare/png-vs-webp/ 深度正文：无损压缩机制、透明度与动画、体积数据、兼容性与选型树。
export const PNG_VS_WEBP_DETAILS: ContentBlock[] = [
  {
    type: "h2",
    text: "What the two image formats really are",
  },
  {
    type: "p",
    text: "PNG (ISO/IEC 15948, maintained by the W3C) is a lossless raster format built on DEFLATE. Before compression, each scanline uses one of five filters (None, Sub, Up, Average, Paeth) to make flat regions and patterns compress better. PNG supports 1-16 bits per channel, grayscale, RGB, palette, and alpha, with chunks for ICC, gamma, text metadata, and Exif. WebP is a RIFF container holding VP8 lossy keyframes, VP8L lossless bitstreams, or VP8X extended files with alpha, animation, ICC, Exif, and XMP. It is a web delivery format meant to replace PNG, JPEG, and GIF.",
  },
  {
    type: "table",
    caption: "Technical parameter matrix: PNG versus WebP",
    head: ["Parameter", "PNG", "WebP"],
    rows: [
      ["Compression", "Lossless DEFLATE with per-scanline filters", "Lossy VP8 or lossless VP8L"],
      ["Color depth", "1, 2, 4, 8 or 16 bits per channel", "8 bits per channel (24-bit RGB plus 8-bit alpha)"],
      ["Alpha channel", "Yes; straight alpha stored per pixel", "Yes; alpha preserved in both lossless and lossy modes"],
      ["Animation", "Requires the APNG extension", "Native animation with frame timing and disposal"],
            ["Maximum dimensions", "Large; 2^31-1 pixels per side in theory", "16383 x 16383 pixels"],
            ["Metadata chunks", "iCCP, sRGB, gAMA, tEXt, iTXt, eXIf", "ICCP, EXIF, XMP chunks"],
            ["Color models", "Grayscale, palette, RGB, RGBA", "RGB/RGBA; lossy converts to YUV 4:2:0"],
            ["Typical role", "Master, print, universal compatibility", "Web delivery, content negotiation"],
    ],
  },
  {
    type: "h2",
    text: "Where the size savings come from",
  },
  {
    type: "p",
    text: "For lossless images, WebP's VP8L encoder predicts pixels from neighbors and entropy-codes the residuals, usually beating PNG's DEFLATE by 25-35% on screenshots, UI mockups, and flat illustrations. On photographs the gap widens with lossy VP8: it quantizes transformed blocks and drops subtle detail, producing files a fraction of PNG's size. Transparency survives in both modes, so a logo with a cut-out background ships as a compact WebP without a white box.",
  },
  {
    type: "table",
    caption: "Representative sizes; results depend on content, encoder, and quality",
    head: ["Image type", "PNG", "WebP lossless", "WebP lossy (quality ~80)", "Best fit"],
    rows: [
            ["UI screenshot with text, 1440 x 900", "420-650 KB", "280-430 KB", "90-160 KB", "Lossless WebP for text; lossy for previews"],
            ["Logo with transparent edges, 800 x 800", "60-110 KB", "45-80 KB", "12-25 KB", "Lossy keeps alpha; inspect thin strokes"],
            ["Product photo, 2000 x 1500", "3.8-5.5 MB", "2.8-4.0 MB", "180-320 KB", "Lossy WebP for galleries; PNG as master"],
            ["Flat vector-style illustration, 1200 x 1200", "120-220 KB", "85-150 KB", "25-50 KB", "Lossless WebP for surgical edges"],
            ["Three-second animated loop, 600 x 400 at 15 fps", "APNG extension, roughly 1.5-2.5 MB", "Not a single still", "300-650 KB animated WebP", "Animated WebP unless APNG is required"],
    ],
  },
  {
    type: "p",
    text: "These ranges are planning guides, not guarantees. ToolConv's [Image Compress](/tools/image-compress/) page draws the decoded image to a canvas and asks the browser for a WebP, JPEG, or PNG blob locally. Canvas encoders use each browser's own WebP implementation, so bytes and quality vary slightly across Chrome, Firefox, and Safari. Inspect previews at 100% around text, gradients, and transparent edges.",
  },
  {
    type: "h2",
    text: "Compatibility: modern browsers are fine, the long tail is not",
  },
  {
    type: "p",
    text: "Every major current browser decodes WebP, and sites typically serve it by content negotiation or a picture element with a PNG or JPEG fallback. PNG stays safer for offline documents and legacy software. Before converting a library, ask where each file goes: email attachments, old CMS editors, print portals, or embedded device UIs.",
  },
  {
    type: "table",
    caption: "Compatibility matrix by destination",
    head: ["Destination", "PNG support", "WebP support", "Practical guidance"],
    rows: [
            ["Current Chrome, Firefox, Edge and Safari", "Native", "Native", "Serve WebP; keep a PNG fallback for old clients"],
            ["Legacy browsers (Safari 13 and older, IE 11)", "Native", "None", "Keep PNG or JPEG fallbacks"],
            ["Recent Photoshop, GIMP and Affinity releases", "Native", "Supported in recent versions", "Older editors may fail; convert a PNG copy"],
            ["Windows and macOS previews", "Built in", "Modern versions decode it; older builds need codecs", "Test previews before sending archives"],
            ["Email clients and office documents", "Reliable inline", "Uneven inline preview", "Attach PNG when inline preview matters"],
            ["CMS, e-commerce and social uploads", "Universal", "Widely accepted; some re-encode", "Check that alpha survives re-encoding"],
            ["Print shops and laser-cut workflows", "Common requirement", "Often rejected", "Deliver PNG or TIFF, never lossy WebP"],
    ],
  },
  {
    type: "h2",
    text: "The workflow that keeps quality under control",
  },
  {
    type: "p",
    text: "Keep one lossless PNG master, then make WebP derivatives for each display size instead of repeatedly resizing lossy files. [Image Resize](/tools/image-resize/) exports exact dimensions with aspect lock in PNG, JPEG, or WebP locally; [Image Compress](/tools/image-compress/) runs one quality-versus-size pass for thumbnails, hero images, and listings. [Image Crop](/tools/image-crop/) and [Image Rotate](/tools/image-rotate/) trim or rotate locally, and [Remove EXIF](/tools/remove-exif/) strips camera and location metadata before publishing. Edit vectors in [SVG Editor](/tools/svg-editor/), export a clean PNG at target size, then convert to WebP for the site. [Favicon Generator](/tools/favicon-generator/) writes the PNG icon sizes browsers expect; finish screenshots with [Screenshot Beautify](/tools/screenshot-beautify/) or [Instagram Grid](/tools/instagram-grid/) as PNG and optimize to WebP only for web delivery.",
  },
  {
    type: "ol",
    items: [
      "Archive the untouched PNG master; never overwrite it with a lossy derivative.",
      "Choose output sizes with [Image Resize](/tools/image-resize/), then encode WebP with [Image Compress](/tools/image-compress/).",
      "Compare WebP and PNG at 100% on text, logos, and transparent edges.",
      "Strip metadata with [Remove EXIF](/tools/remove-exif/) before publishing.",
      "Keep PNG for email, print, old software, or forms that reject WebP.",
      "Generate icon sizes with [Favicon Generator](/tools/favicon-generator/), not by scaling one file.",
    ],
  },
  {
    type: "h2",
    text: "Decision tree: PNG, lossless WebP, or lossy WebP?",
  },
  {
    type: "decision",
    title: "Choose the image format for its destination",
    steps: [
      {
        question: "Is this the editable master for archive or print?",
        branches: [
          { when: "Yes", then: "Keep PNG; lossless storage preserves every pixel." },
          { when: "No", then: "It is a delivery copy; continue." },
        ],
      },
      {
        question: "Will it be viewed on a web page, app, or template you control?",
        branches: [
          { when: "Yes", then: "WebP is safe for modern browsers and cuts payload." },
          { when: "No", then: "Deliver PNG; email previews, old CMS editors, and print portals are safer." },
        ],
      },
      {
        question: "Does it contain crisp text, line art, or flat colors that must stay exact?",
        branches: [
          { when: "Yes", then: "Use lossless WebP via [Image Compress](/tools/image-compress/) and inspect at 100%; it saves roughly 25-35% versus PNG." },
          { when: "No", then: "Use lossy WebP at moderate quality and compare with [Image Resize](/tools/image-resize/) targets." },
        ],
      },
      {
        question: "Does it need transparency or animation?",
        branches: [
          { when: "Transparent still", then: "Both support alpha; lossy WebP keeps it separately, so check edges." },
          { when: "Animated loop", then: "Use animated WebP; keep APNG only for older platforms." },
        ],
      },
    ],
  },
  {
    type: "callout",
    text: "Short rule: PNG stores the master, WebP serves the page. Keep lossless PNG, deliver sized WebP, strip metadata, and keep a PNG fallback for email and legacy tools.",
  },
];

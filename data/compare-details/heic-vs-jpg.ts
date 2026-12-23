import type { ContentBlock } from "../content-blocks";

// /compare/heic-vs-jpg/ 深度正文：HEVC 容器与 JPEG 的技术差异、体积对照、兼容性与选型树。
export const HEIC_VS_JPG_DETAILS: ContentBlock[] = [
  {
    type: "h2",
    text: "What HEIC and JPEG actually store",
  },
  {
    type: "p",
    text: "HEIC is not a codec by itself. The file is an ISO Base Media File Format container conforming to ISO/IEC 23008-12 (HEIF), holding a picture encoded with HEVC/H.265 intra-frame coding. That container is why an iPhone photo can include more than one image: a primary frame plus a thumbnail, depth map, HDR gain map, or Live Photo frames. JPEG (ITU-T T.81, usually wrapped in JFIF or Exif) stores one 8-bit image compressed with an 8x8 discrete cosine transform, quantization tables, and Huffman coding.",
  },
  {
    type: "table",
    caption: "Technical parameter matrix: HEIC/HEIF versus JPEG",
    head: ["Parameter", "HEIC (HEIF container)", "JPEG (JPG)"],
    rows: [
            ["Container and codec", "ISO/IEC 23008-12 container + HEVC/H.265", "JFIF/Exif + ITU-T T.81"],
      ["Color depth", "8-bit or 10-bit per channel in common phone files", "8-bit per channel"],
            ["Chroma sampling", "Usually 4:2:0; higher sampling possible", "Usually 4:2:0; 4:4:4 supported but less common"],
      ["Alpha transparency", "Supported as an auxiliary image or alpha plane", "Not supported"],
            ["Multiple images per file", "Yes: thumbnails, depth, bursts, gain maps", "One image (legacy MPF aside)"],
            ["HDR metadata", "PQ/HLG plus Apple HDR gain maps", "No standard HDR signaling"],
      ["Metadata", "Exif, XMP, ICC profiles", "Exif, XMP, ICC profiles"],
            ["Typical trade-off", "Smaller files, new decoder required", "Universal support, older efficiency"],
    ],
  },
  {
    type: "h2",
    text: "Why an HEIC photo is often half the size of its JPEG twin",
  },
  {
    type: "p",
        text: "HEVC adds spatial prediction, larger transform blocks, and context-adaptive entropy coding. On phone photos those tools spend fewer bits on smooth skies and walls while keeping detail in hair, foliage, and text. JPEG's fixed 8x8 transform has no predictive step, so edges and gradients need more coefficients for similar quality. The reward is a file typically 40-60% smaller than a quality-80 JPEG of the same scene.",
  },
  {
    type: "table",
        caption: "Representative sizes for a 12 MP (4032 x 3024) photo; values vary with detail, noise, and encoder settings",
    head: ["Scene", "HEIC range", "JPEG around quality 80", "Savings and caveats"],
    rows: [
      ["Daylight portrait with soft background", "1.5-2.3 MB", "3.1-4.4 MB", "About 50% smaller; skin detail holds"],
      ["Fine-texture landscape (grass, leaves, brick)", "2.1-3.0 MB", "4.5-6.2 MB", "Roughly half size; inspect painted foliage at 100%"],
      ["Low-light high-ISO indoor shot", "2.4-3.4 MB", "4.0-5.5 MB", "Smaller gain; noise is costly to encode"],
      ["Text screenshot or flat graphic", "0.4-0.8 MB", "0.8-1.3 MB", "Still useful, though PNG may beat both for crisp UI"],
      ["Ten-photo burst exported as separate files", "About 10 x single-file size", "About 10 x single-file size", "HEIC saves total storage; JPEG is simpler to batch edit"],
    ],
  },
  {
    type: "p",
        text: "Avoid stacking lossy conversions: each pass discards details no later step can recover. Convert once from the original HEIC to the delivery format you need, and keep the original until you verify the result.",
  },
  {
    type: "h2",
    text: "Compatibility: where HEIC quietly breaks",
  },
  {
    type: "p",
        text: "The size advantage vanishes if the recipient cannot open the file. HEIC is native across Apple's ecosystem, while Windows often needs codec extensions, desktop browsers decode it inconsistently across operating systems, and many upload forms reject the extension outright. JPEG enjoys decades of nearly unconditional support.",
  },
  {
    type: "table",
    caption: "Compatibility matrix by destination",
    head: ["Destination", "HEIC support", "JPEG support", "Practical guidance"],
    rows: [
      ["iPhone, iPad, macOS Photos and Safari", "Native", "Native", "Keep HEIC here if storage is the concern"],
      ["Windows Photos / File Explorer", "Requires HEIF Image Extensions and HEVC Video Extensions", "Built in", "Missing or paid codec extensions make files appear broken"],
      ["Desktop Chrome, Firefox and Edge", "Inconsistent; depends on OS codecs", "Reliable", "Use JPEG or convert before a browser-based upload"],
      ["Web forms, CMS, portals and print labs", "Frequently rejected or silently converted", "Nearly always accepted", "Check the upload spec; default to JPEG when uncertain"],
      ["Email to non-Apple recipients", "Opens only in a compatible viewer", "Opens everywhere", "Attach JPEG for low-friction delivery"],
      ["Archive and editing masters", "Fine for storage, awkward to edit", "Broad editor support", "Keep originals; export JPEG copies for interchange"],
    ],
  },
  {
    type: "h2",
    text: "Hidden metadata, depth maps, and the privacy angle",
  },
  {
    type: "p",
        text: "One HEIC from a modern phone can carry GPS coordinates, device model, orientation, lens details, embedded thumbnails, and a depth or gain map. JPEG carries Exif and XMP too, so switching formats does not automatically strip location. Before publishing a photo, strip metadata. [Remove EXIF](/tools/remove-exif/) rewrites images in your browser without Exif fields, so the file never reaches a server.",
  },
  {
    type: "h2",
    text: "Converting on toolconv without uploading your photos",
  },
  {
    type: "p",
        text: "ToolConv has no one-click HEIC-to-JPEG page, but two browser-local routes cover common needs. For a document deliverable, open [HEIC to PDF](/convert/heic-to-pdf/) and add one or more HEIC files; the page decodes them in memory and builds a PDF locally. If you specifically need JPEG pages, pass that PDF through [PDF to JPG](/convert/pdf-to-jpg/). For photos already in JPEG, [JPG to PDF](/convert/jpg-to-pdf/) bundles them into one file; [Image Compress](/tools/image-compress/) resizes and re-encodes PNG, JPEG, or WebP, while [Image Resize](/tools/image-resize/) sets exact dimensions and aspect lock.",
  },
  {
    type: "ol",
    items: [
        "Decide the deliverable first: a single PDF packet, individual JPEG files, or smaller web images.",
        "For a submission packet, use [HEIC to PDF](/convert/heic-to-pdf/) and archive the original HEIC files.",
        "For JPEG delivery, convert the PDF with [PDF to JPG](/convert/pdf-to-jpg/) and strip metadata with [Remove EXIF](/tools/remove-exif/).",
        "For web use, optimize the JPEG in [Image Compress](/tools/image-compress/) and compare the preview.",
        "Open the output on a second device or viewer before emailing it.",
    ],
  },
  {
    type: "h2",
    text: "Decision tree: keep HEIC, convert to JPEG, or build a PDF",
  },
  {
    type: "decision",
          title: "Four questions for choosing an output",
    steps: [
      {
                question: "Will the photo stay only in Apple Photos or on the same iPhone?",
        branches: [
                      { when: "Yes", then: "Keep HEIC for the smallest footprint and native decoding." },
                      { when: "No", then: "Continue: the file will leave the Apple ecosystem." },
        ],
      },
      {
                question: "Does the recipient, website, or printer accept HEIC?",
        branches: [
                      { when: "Yes", then: "HEIC is fine; confirm before a deadline." },
                      { when: "No or unsure", then: "Deliver a JPEG copy instead of gambling on codec installs." },
        ],
      },
      {
                question: "Is the output a multi-page bundle for a form or claim?",
        branches: [
                      { when: "Yes", then: "Combine photos with [HEIC to PDF](/convert/heic-to-pdf/)." },
                      { when: "No", then: "Use [PDF to JPG](/convert/pdf-to-jpg/) after the HEIC step, or export JPEG from Photos." },
        ],
      },
      {
                question: "Will the image be published outside your team?",
        branches: [
                      { when: "Yes", then: "Strip location data with [Remove EXIF](/tools/remove-exif/) and compress with [Image Compress](/tools/image-compress/)." },
                      { when: "No", then: "Keep the original HEIC as master and store the JPEG beside it." },
        ],
      },
    ],
  },
  {
    type: "callout",
        text: "Short rule: store HEIC on Apple devices, send JPEG to everyone else, and use PDF for a paginated submission. Convert once, strip metadata, and keep the original.",
  },
];

import type { ContentBlock } from "../content-blocks";

// /compare/pdf-vs-word/ 深度正文：固定版式与可编辑文档的结构差异、实测式体积对照、兼容性、转换边界与决策树。
export const PDF_VS_WORD_DETAILS: ContentBlock[] = [
  {
    type: "h2",
    text: "How a PDF and a DOCX are built under the hood",
  },
  {
    type: "p",
    text: "A PDF (ISO 32000) is a page-oriented object graph: pages hold content streams of drawing operators, embedded or subset fonts, image XObjects, and annotations, so they render identically without the original typeface. A DOCX is an Office Open XML package (ECMA-376 / ISO/IEC 29500), a ZIP of XML parts such as document.xml, styles.xml, and numbering.xml. WordprocessingML stores paragraphs, runs, styles, tables, tracked changes, and comments; pagination is computed by the app on each open.",
  },
  {
    type: "table",
    caption: "Technical parameter matrix: PDF versus DOCX",
    head: ["Dimension", "PDF", "Word (DOCX)"],
    rows: [
            ["Standard", "ISO 32000-2 (PDF 2.0); PDF/A for archival", "ECMA-376 / ISO/IEC 29500"],
            ["Internal structure", "Page tree, content streams, embedded objects", "ZIP of XML parts plus media"],
      ["Layout model", "Fixed page geometry with absolute coordinates", "Flowing paragraphs; application paginates on open"],
            ["Fonts", "Usually embedded or subset", "References installed or substituted fonts"],
      ["Editing", "Object or text edits; reflow is limited", "Full authoring, styles, and revision tracking"],
      ["Tracked changes and comments", "Annotation comments, not native diff markup", "Native revisions and threaded comments"],
      ["Forms and signatures", "AcroForm fields; PAdES/PKCS#7 signatures", "Content controls; signing tied to office ecosystems"],
            ["Accessibility", "Tagged PDF and PDF/UA", "Heading styles and alt text in XML"],
            ["Scanned pages", "Image-only pages may lack a text layer", "Not a scan container"],
    ],
  },
  {
    type: "h2",
    text: "File size: why the same content weighs different amounts",
  },
  {
    type: "p",
    text: "PDF is not always lighter because it is the distribution format, and DOCX is not always smaller just because it is zipped. Text-only DOCX compresses XML well, while PDF export adds font subsets and page objects. Add photos and the picture flips: Word may keep full-resolution originals, while PDF exporters downsample or recompress images based on preset.",
  },
  {
    type: "table",
    caption: "Representative ranges by document type; exporter settings change results",
    head: ["Document scenario", "Typical DOCX", "Typical PDF", "What drives the difference"],
    rows: [
      ["12-page text report, two fonts, simple tables", "70-130 KB", "180-380 KB", "Font subsets and page structure"],
      ["20-page proposal with ten color photos", "3-5 MB", "4-7 MB", "Resolution versus PDF downsampling"],
      ["40-page vector-heavy brochure", "1.2-2.2 MB", "1.5-3 MB", "Vector paths, transparency, graphics"],
      ["5-page form with headers and footers", "55-110 KB", "140-260 KB", "Repeated resources and fonts"],
      ["30-page scanned contract", "Not a natural fit", "8-20 MB", "Full-page raster scans"],
    ],
  },
  {
    type: "p",
    text: "If a PDF must shrink for email or a portal, [Compress PDF](/tools/compress-pdf/) rebuilds it in your browser by rendering pages as compressed images. That suits scans and image-heavy decks but rasterizes text, so keep the original if you need search or editing. See the [PDF compression guide](/guides/how-to-compress-pdf/) and the [email size guide](/guides/how-to-reduce-pdf-size-for-email/) for DPI targets.",
  },
  {
    type: "h2",
    text: "Compatibility: readers, editors, and signing portals",
  },
  {
    type: "table",
    caption: "Compatibility matrix across common viewers and workflows",
    head: ["Environment", "PDF", "DOCX", "Notes"],
    rows: [
            ["Chrome, Edge, Firefox", "Built-in viewer", "No native view or edit", "Usually downloads or opens externally"],
            ["Microsoft Word", "Opens with conversion; limited fidelity", "Full fidelity authoring", "PDF edits need a PDF editor or conversion"],
            ["LibreOffice", "Draw opens PDFs", "Writer reads and writes DOCX well", "Complex layouts may shift"],
            ["Google Docs", "View and import", "Good import and export", "Fonts and breaks can shift"],
            ["macOS Preview / Quick Look", "Full viewing and annotation", "Quick Look preview", "Editing needs Pages or Word"],
            ["iOS and Android", "Built-in viewer", "Requires an office app", "PDF is safer on phones"],
            ["Legal, government, and e-sign portals", "Standard accepted format", "Often rejected or converted", "Rules often specify PDF or PDF/A"],
            ["Screen readers", "Reliable only when tagged", "Good structure when authored", "Untagged PDFs are painful"],
    ],
  },
  {
    type: "h2",
    text: "What actually survives a PDF to Word round trip",
  },
  {
    type: "p",
    text: "A PDF stores glyphs and positions, not semantic paragraphs. Converting it requires inferring lines, words, columns, headings, and tables from coordinates and font metrics. Single-column text usually survives; multi-column layouts, nested tables, floating boxes, footnotes, and scans degrade quickly. Text extraction also relies on ToUnicode maps inside fonts, so older subsetted PDFs sometimes yield garbled characters even when the page looks fine.",
  },
  {
    type: "p",
    text: "The [PDF to Word](/convert/pdf-to-word/) page reads the PDF with pdf.js, extracts text page by page, and writes a .docx with the docx library in your browser. It preserves page order and page breaks but does not reconstruct layout, images, columns, or tables. Treat the result as starting text to format in Word, not a facsimile; keep the PDF for unedited filing.",
  },
  {
    type: "p",
    text: "Scanned pages have no text layer, so a converter finds nothing. [OCR PDF](/tools/ocr-pdf/) renders each page to a canvas and runs Tesseract.js in the browser, returning a plain-text file you can paste into Word. Accuracy depends on scan resolution, skew, and language; proofread names, numbers, and totals. Rendering and recognition happen locally, which matters for medical, legal, or financial scans.",
  },
  {
    type: "h2",
    text: "Metadata, revisions, and hidden content",
  },
  {
    type: "p",
    text: "Word files can retain deleted text, reviewer names, comments, and author fields; PDFs carry title, author, producer, and XMP metadata plus annotations and attachments. Review both before sending, and strip image metadata locally with [Remove EXIF](/tools/remove-exif/).",
  },
  {
    type: "h2",
    text: "A practical finishing workflow before sending a document",
  },
  {
    type: "ol",
    items: [
      "Draft and collect changes in DOCX.",
      "Export the final PDF from your word processor and verify fonts, breaks, and headers on a second viewer.",
      "Reorder, extract, or combine pages locally with [Organize PDF](/tools/organize-pdf/), [Split PDF](/tools/split-pdf/), and [Merge PDF](/tools/merge-pdf/); the [contract packet guide](/guides/organize-pdf-before-sending-contract/) covers numbering and order.",
      "Add [Page Numbers](/tools/page-numbers/), [Watermark PDF](/tools/watermark-pdf/), or a visible typed or image signature with [Sign PDF](/tools/sign-pdf/). That signature is not certificate-verified; confirm whether certified signing is required.",
      "For small corrections, [Edit PDF](/tools/edit-pdf/) adds text annotations; [Unlock PDF](/tools/unlock-pdf/) removes passwords only on documents you may modify.",
      "Shrink large attachments with [Compress PDF](/tools/compress-pdf/); keep the original when readers need selectable text.",
    ],
  },
  {
    type: "h2",
    text: "Decision tree: author in Word or deliver as PDF?",
  },
  {
    type: "decision",
    title: "Pick the format for the document's stage",
    steps: [
      {
        question: "Will others still edit, comment, or track changes?",
        branches: [
          { when: "Yes", then: "Collaborate in DOCX; do not pass PDFs back and forth for editing." },
          { when: "No", then: "Content is settled; aim for a fixed-layout deliverable." },
        ],
      },
      {
        question: "Must every recipient see identical pagination and fonts?",
        branches: [
          { when: "Yes", then: "Export to PDF, embed fonts, check a second viewer." },
          { when: "No", then: "DOCX suits readers who must copy or adapt content." },
        ],
      },
      {
        question: "You received a PDF but need text or edits?",
        branches: [
          { when: "Yes", then: "Use [PDF to Word](/convert/pdf-to-word/); for scans, extract text first with [OCR PDF](/tools/ocr-pdf/)." },
          { when: "No", then: "Keep the PDF as the archive copy." },
        ],
      },
      {
        question: "Is this a contract, invoice, or legal exhibit to sign?",
        branches: [
          { when: "Yes", then: "Deliver PDF; arrange pages with [Organize PDF](/tools/organize-pdf/) and [Page Numbers](/tools/page-numbers/), then [Sign PDF](/tools/sign-pdf/) for a visible signature." },
          { when: "No", then: "Compress or split for the destination with [Compress PDF](/tools/compress-pdf/) or [Split PDF](/tools/split-pdf/)." },
        ],
      },
    ],
  },
  {
    type: "callout",
    text: "One-line rule: DOCX is where a document is written; PDF is what it becomes when finished. Convert when necessary and keep the editable master until the final PDF is checked.",
  },
];

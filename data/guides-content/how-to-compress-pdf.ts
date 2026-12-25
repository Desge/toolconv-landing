// 指南正文：How to Compress PDF Files: Lossless vs Lossy, Settings by Use Case
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  "slug": "how-to-compress-pdf",
  "title": "How to Compress PDF Files: Lossless vs Lossy, Settings by Use Case",
  "navLabel": "Compress PDF Files",
  "description": "Understand what actually makes a PDF large, compare lossless and lossy compression, and choose safe settings for resumes, contracts, slide decks, and portfolios.",
  "cluster": "pdf",
  "author": "toolconv Editorial Team",
  "published": "2026-12-23",
  "updated": "2026-12-23",
  "readingMinutes": 7,
  "targetTools": [
    "/tools/compress-pdf/",
    "/tools/merge-pdf/"
  ],
  "blocks": [
    {
      "type": "p",
      "text": "PDF compression is not a single button with one correct answer. A PDF is a container for page content, fonts, vector drawing instructions, embedded images, form fields, and metadata, and each of those parts responds differently to compression. Understanding which part is taking up space helps you choose a setting that saves megabytes without turning important pages into mush."
    },
    {
      "type": "p",
      "text": "This guide explains the difference between lossless and lossy PDF compression, recommends settings for common documents, and gives you a quality inspection checklist to run before you send or upload a compressed file."
    },
    {
      "type": "h2",
      "text": "Lossless vs lossy PDF compression explained"
    },
    {
      "type": "p",
      "text": "Lossless compression reduces file size by removing redundancy without changing the visual output. A PDF writer can deduplicate repeated objects, subset fonts so only glyphs that actually appear are embedded, strip unused resources, and recompress internal streams. Text remains selectable, vectors stay sharp, and fonts stay crisp. The catch is that a modern PDF is already fairly efficient: lossless optimization often saves only a modest percentage on text-heavy documents, and can save almost nothing on files that are mostly large photographs."
    },
    {
      "type": "p",
      "text": "Lossy compression accepts a small, usually invisible change in the images in exchange for a much larger reduction. It typically resamples embedded page images to a lower resolution and re-encodes them as JPEG at a chosen quality. Scanned pages, brochures, and screenshot-heavy reports shrink dramatically because their bulk is raster image data. The risk is that fine print softens, thin lines disappear, or text stops being selectable if the whole page is rasterized."
    },
    {
      "type": "table",
      "caption": "What each compression approach affects",
      "head": [
        "Approach",
        "What changes",
        "Typical savings",
        "Selectable text",
        "Best suited for"
      ],
      "rows": [
        [
          "Lossless / structural",
          "Fonts subset, duplicate objects removed, streams recompressed",
          "Often 5–20 percent; less on image-heavy files",
          "Preserved",
          "Tagged or accessible documents, text that must stay searchable"
        ],
        [
          "Lossy image resampling",
          "Embedded images downsampled and re-encoded as JPEG",
          "30–80 percent on scanned or image-heavy PDFs",
          "Usually preserved when only images are changed",
          "Email copies, web downloads, scanned records"
        ],
        [
          "Page rasterization",
          "Every page is rendered as an image and rebuilt into a PDF",
          "Large reduction; depends on scale and quality",
          "Not preserved",
          "Read-only visual copies, scanned packets, portal uploads"
        ]
      ]
    },
    {
      "type": "code",
      "language": "text",
      "caption": "Choosing a compression route before touching the file",
      "code": "Does recipient need selectable text or accessible tags?\n  -> Yes: keep vector/text PDF; trim pages or lossless optimize only\n  -> No: is appearance more important than copyable text?\n     -> Yes: page rasterization (Compress PDF) at Light/Standard/Maximum\n     -> No: try lossless structural cleanup first, then rasterize if still too big\n\nCheck page count, signature pages, and size after every pass."
    },
    {
      "type": "p",
      "text": "ToolConv's [Compress PDF](/tools/compress-pdf/) uses the page-rasterization approach because it works consistently across mobile browsers and mixed PDFs without depending on hidden image encoders. Each page is rendered in the browser, embedded as a JPEG, and assembled into a new PDF. That makes it a good fit for scans, receipts, and printed documents where appearance matters more than copyable text. The level names correspond to different render scales and JPEG quality: Light keeps detail for clean reading, Standard balances size and clarity, and Maximum reduces both dimensions and quality for the tightest limits."
    },
    {
      "type": "p",
      "text": "The practical consequence is worth stating plainly: after rasterization, a paragraph that used to be live text becomes pixels. A recipient cannot highlight a clause, search for an account number, or paste an address into a form. If your workflow needs any of those actions, keep the original PDF and find another way to reduce size, such as trimming pages or exporting a lighter version from the application that created the document. A rasterized copy is excellent as an attachment for reading, printing, or archiving a visual record, but it should be treated as a separate deliverable rather than the only copy you keep."
    },
    {
      "type": "p",
      "text": "Before choosing a level, ask what the recipient will do with the file. If they need to highlight text, search for a clause, copy data into a spreadsheet, or run OCR, a rasterized PDF is the wrong output. In that case the better strategy is to keep the original vector text and reduce size through page selection, font discipline in the source app, or a lossless optimiser. If they simply need to read, sign, print, or archive the visual document, rasterization is usually the fastest reliable route."
    },
    {
      "type": "p",
      "text": "You can also reduce total size before compression by removing pages that do not belong in the final document, then merging related files into one clean deliverable. [Merge PDF](/tools/merge-pdf/) lets you combine several source files in a chosen order; it does not compress them, but it prevents the common mistake of sending six separate attachments and then trying to compress each one in isolation."
    },
    {
      "type": "h2",
      "text": "Recommended settings by use case"
    },
    {
      "type": "p",
      "text": "There is no universal quality setting, but most PDFs fall into a handful of recurring situations. Use these starting points and adjust based on the actual file size you see after compression."
    },
    {
      "type": "h3",
      "text": "Resumes and one-page profiles"
    },
    {
      "type": "p",
      "text": "Recruiters read resumes on screens and often on phones. A single-page resume should be small enough to open instantly, usually under 500 KB if possible, while keeping headings and small dates sharp. Start with Light if the resume contains a headshot or design elements, and use Standard for plain text resumes. Never use Maximum on a resume with fine typography: the loss of edge clarity is noticeable at normal zoom, and a slightly larger file is better than an unreadable one. Keep the resume as a single clean PDF rather than merging unrelated certificates into the same attachment."
    },
    {
      "type": "h3",
      "text": "Contracts and signed agreements"
    },
    {
      "type": "p",
      "text": "Contracts are read closely, stored for years, and often checked for signatures, dates, and initials. Use Standard or Light, and inspect signature pages at 200 percent zoom. If the original agreement uses digital signatures that depend on the PDF's internal structure, do not rasterize it at all: compressing by page rendering would flatten the signature and break its verifiability. For ordinary scanned contracts, Standard usually brings a 10 MB scan down to a comfortable email size. If the packet contains exhibits, merge the main agreement and exhibits first with [Merge PDF](/tools/merge-pdf/) so the page order is explicit, then compress the combined file."
    },
    {
      "type": "h3",
      "text": "Slide decks exported as PDF"
    },
    {
      "type": "p",
      "text": "Slide decks are usually a mix of large background images, charts, and text that is meant to be projected. Standard is a sensible default; Maximum can blur thin chart labels and make screen captures look muddy. If the deck is being emailed for review rather than printed, compress it and check that every chart axis and footnote is still readable on a laptop screen. For presenters who need a crisp backup copy, keep the original high-resolution export and create a separate \"email\" version."
    },
    {
      "type": "h3",
      "text": "Portfolios and photo-heavy documents"
    },
    {
      "type": "p",
      "text": "Portfolios are deliberately visual, so aggressive compression can damage the thing you are trying to show. Use Light or Standard, keep images large enough to judge detail, and reduce the number of pages instead of crushing image quality. If the portfolio is for a web upload with a hard cap, split it into two or three smaller PDFs by project or section. When a single page must stay large and sharp, keep that page in a separate file rather than forcing the whole portfolio through Maximum."
    },
    {
      "type": "h3",
      "text": "Scanned records, receipts, and forms"
    },
    {
      "type": "p",
      "text": "Scans are where page rasterization shines. A 600 DPI scan of a few typed pages may be 15 MB; rendered at a sensible screen resolution it can drop to 1–3 MB while remaining easy to read. Use Standard for reading copies and Maximum for tight portal limits. Check stamps, handwritten entries, and table lines after compression. If a scanned page contains tiny footnotes that matter, step up to Light or split the document so the critical pages can stay sharper."
    },
    {
      "type": "h2",
      "text": "Quality inspection checklist before submission"
    },
    {
      "type": "p",
      "text": "A compressed PDF is only useful if it still does its job. Run through this checklist every time, especially for contracts, applications, and client deliverables:"
    },
    {
      "type": "ol",
      "items": [
        "Confirm the page count matches the original and that no page is missing, duplicated, or out of order. If you merged sources first, verify the join points.",
        "Open the file in a second PDF viewer or browser tab. A file that renders in the editor's preview can still behave differently elsewhere.",
        "Zoom to 200 percent on a typical paragraph, a table, and any signature or stamp. Look for fuzzy edges, broken lines, or vanished punctuation.",
        "Check that the first page and every signature page are oriented correctly and not cropped. Rotation problems often show up only after rasterization.",
        "Decide whether the recipient needs selectable text. If yes, test with a text selection or search; if the words no longer highlight, use a lossless workflow or an OCR-first process instead.",
        "Verify the reported file size against the recipient's actual limit, leaving at least 10–20 percent headroom for email encoding.",
        "Look at the filename and document title. Replace generic names such as \"document_compressed.pdf\" with something the recipient can identify later.",
        "If the file is still too large or looks too soft, do not keep recompressing the already compressed output. Start again from the original with a different level, or split out only the pages that need to be sent."
      ]
    },
    {
      "type": "p",
      "text": "One situation deserves a different strategy: documents that must remain accessible, searchable, or legally verifiable. Tagged PDFs used by screen readers, PDFs with live form fields, and contracts signed with certificate-based digital signatures all depend on internal structure that page rasterization destroys. For those files, keep the lossless original and reduce size through page selection, tighter image handling in the source application, or the signing platform's own export options. If a portal rejects the original because it is too large, ask whether the portal accepts a separate reading copy alongside the original, rather than flattening the only compliant version you have."
    },
    {
      "type": "p",
      "text": "One final habit prevents most surprises: keep the original source file untouched and treat the compressed PDF as a separate export. If a recipient asks for a clearer copy, or if an accessibility requirement appears later, you can regenerate from the original instead of trying to recover detail from a lossy copy. Compression is a delivery decision, not a permanent change to your master document."
    }
  ]
};

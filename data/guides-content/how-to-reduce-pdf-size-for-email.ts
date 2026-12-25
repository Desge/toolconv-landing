// 指南正文：How to Reduce PDF Size for Email (Without Losing Readability)
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  "slug": "how-to-reduce-pdf-size-for-email",
  "title": "How to Reduce PDF Size for Email (Without Losing Readability)",
  "navLabel": "Reduce PDF Size for Email",
  "description": "Practical ways to shrink oversized PDF attachments for Gmail, Outlook, and government portals, with DPI benchmarks and a browser-local compression workflow.",
  "cluster": "pdf",
  "author": "toolconv Editorial Team",
  "published": "2026-12-23",
  "updated": "2026-12-23",
  "readingMinutes": 8,
  "targetTools": [
    "/tools/compress-pdf/",
    "/tools/split-pdf/"
  ],
  "blocks": [
    {
      "type": "p",
      "text": "A PDF that looked small on your laptop can still bounce back from an email server as an attachment that is too large. Scanned contracts, illustrated reports, and multi-page proposals often carry several megabytes of page images that nobody needs at full print resolution just to read a message. The fix is rarely one dramatic step: it is choosing an appropriate resolution, dropping pages the recipient does not need, and checking the result before you hit send."
    },
    {
      "type": "p",
      "text": "This guide walks through the practical limits used by common email services and portals, the real tradeoff between 72, 150, and 300 DPI, and a repeatable browser-local workflow that keeps sensitive documents on your device. It also explains why some scanned PDFs barely shrink and what to do about them."
    },
    {
      "type": "h2",
      "text": "Email attachment size limits at a glance"
    },
    {
      "type": "p",
      "text": "Every provider measures attachment size slightly differently, and the limit usually applies to the whole message after encoding. Base64 encoding makes binary attachments roughly one third larger while in transit, so a file that looks comfortably under a \"25 MB\" limit can still be rejected by a strict gateway. Use the table below as a planning guide, then leave headroom."
    },
    {
      "type": "table",
      "caption": "Typical attachment limits and safer working targets",
      "head": [
        "Service or channel",
        "Stated limit",
        "Practical PDF target",
        "What to watch"
      ],
      "rows": [
        [
          "Gmail (personal and Workspace default)",
          "25 MB per message",
          "18 MB or less",
          "Large attachments may be converted to Drive links; enterprise admins can restrict external sharing."
        ],
        [
          "Outlook.com and Microsoft 365",
          "20 MB default",
          "15 MB or less",
          "Organisations can lower the cap; some tenants block large attachments entirely."
        ],
        [
          "Apple Mail / iCloud Mail",
          "20 MB",
          "15 MB or less",
          "Recipients with smaller mailbox quotas may still see a bounce."
        ],
        [
          "Government, visa, and procurement portals",
          "2–5 MB per upload, sometimes per packet",
          "2 MB or split by section",
          "Many portals validate the file size before upload and reject the whole batch."
        ],
        [
          "University and job application portals",
          "2–10 MB",
          "Below the portal's stated cap",
          "Some systems cap total attachments across all documents, not each file."
        ],
        [
          "Standard corporate mail gateway",
          "10–20 MB often enforced",
          "10 MB or less",
          "Security scanners may strip or quarantine certain file types regardless of size."
        ]
      ]
    },
    {
      "type": "p",
      "text": "If you are sending a packet to a portal with a 2 MB cap, do not try to squeeze a 40-page appendix into one file. Separate the pages that must travel together and send only what the form asks for. Splitting is often more reliable than aggressive compression, because a readable 1.5 MB file is more useful than an unreadable 1 MB file."
    },
    {
      "type": "p",
      "text": "To plan headroom, estimate the encoded attachment size before composing the message. A 12 MB PDF can expand to roughly 16 MB in transit. If you are attaching several files, add their sizes and compare the total with the provider's cap, which may also convert oversized attachments into expiring cloud links."
    },
    {
      "type": "h2",
      "text": "DPI downsampling tradeoffs: 72 vs 150 vs 300 DPI"
    },
    {
      "type": "p",
      "text": "DPI (dots per inch) describes how many pixels represent one inch of a scanned page. A4 at 300 DPI is about 2480 by 3508 pixels; at 150 DPI it is about 1240 by 1754 pixels. Because image data grows roughly with the square of the pixel dimensions, dropping from 300 to 150 DPI can remove about three quarters of the raw image data before compression even starts."
    },
    {
      "type": "p",
      "text": "The right value depends on what the recipient must do with the document. Screen reading needs far less resolution than professional printing or optical character recognition. Signatures, seals, and fine print are the places where over-compression becomes obvious, so check those areas before sending."
    },
    {
      "type": "table",
      "caption": "Typical output for a 12-page text-and-chart report originally scanned at 300 DPI (results vary with page content and settings)",
      "head": [
        "Resolution",
        "A4 pixel size",
        "Typical PDF size",
        "Best for",
        "Readability notes"
      ],
      "rows": [
        [
          "300 DPI",
          "2480 x 3508 px",
          "8–12 MB",
          "Printing, OCR, archival copies",
          "Sharp small print and fine lines; usually overkill for email."
        ],
        [
          "200 DPI",
          "1654 x 2339 px",
          "4–6 MB",
          "Detailed forms, signatures, stamped pages",
          "Very readable on screen and acceptable for most home printing."
        ],
        [
          "150 DPI",
          "1240 x 1754 px",
          "2–3 MB",
          "Email review, contracts, routine attachments",
          "Comfortable on screen; very small footnotes may soften slightly."
        ],
        [
          "120 DPI",
          "992 x 1404 px",
          "1.2–1.8 MB",
          "Quick previews and short documents",
          "Body text is legible, but small tables can blur."
        ],
        [
          "72 DPI",
          "595 x 842 px",
          "0.5–0.9 MB",
          "Thumbnails or slide inserts only",
          "Not suitable for reading a multi-page text document."
        ]
      ]
    },
    {
      "type": "code",
      "language": "text",
      "caption": "DPI pixel math for A4 pages (image area grows with the square of DPI)",
      "code": "A4 = 8.27 x 11.69 inches\n300 DPI -> 2481 x 3508 px  ~ 8.7 MP per page\n150 DPI -> 1241 x 1754 px  ~ 2.2 MP per page (about 1/4 pixels)\n120 DPI ->  992 x 1404 px  ~ 1.4 MP per page\n 72 DPI ->  595 x  842 px  ~ 0.5 MP per page\n\nRule of thumb: halving DPI cuts pixel count to roughly 25%."
    },
    {
      "type": "p",
      "text": "Treat these ranges as planning numbers, not guarantees. Start at 150 DPI for ordinary reading copies, move to 200 DPI for signatures or dense tables, and keep 300 DPI for printing or OCR. Never upsample a low-resolution scan; it increases size without adding detail."
    },
    {
      "type": "h2",
      "text": "Step-by-step: compress a PDF in your browser without uploading sensitive attachments"
    },
    {
      "type": "p",
      "text": "Contracts, medical letters, and tax forms should not be emailed to an anonymous online compressor as a first move. Browser-local tools process the file with JavaScript and WebAssembly on your own machine, so the document does not have to be uploaded to a server. ToolConv's [Compress PDF](/tools/compress-pdf/) page follows this model: it loads the selected file locally, renders each page, and rebuilds a smaller PDF in the browser."
    },
    {
      "type": "p",
      "text": "The compressor rasterizes pages, which means each page becomes an image inside the new PDF. That is very effective for scanned pages and image-heavy reports, but the text in the output will no longer be selectable or searchable. Keep the original file if you need selectable text later. The three compression levels map to different tradeoffs: Light keeps more image quality, Standard is the usual email choice, and Maximum pushes the resolution and JPEG quality lower for tight portal limits."
    },
    {
      "type": "ol",
      "items": [
        "Open [Compress PDF](/tools/compress-pdf/) in a modern desktop browser and keep the tab open while it works.",
        "Drop in one PDF or use the file picker. The tool reads the page count locally so you can confirm you selected the right document.",
        "Choose a level: Light for clean on-screen reading or occasional printing, Standard for routine email attachments, and Maximum when a portal rejects anything above a small cap.",
        "Press Compress PDF and wait while the progress message moves through the pages. When it finishes, download the generated compressed PDF and note the reported size change.",
        "Open the downloaded file, zoom to 150–200 percent, and check signatures, tables, page numbers, and the last page before sending.",
        "If the file is still too large, open [Split PDF](/tools/split-pdf/) instead of compressing harder. Use a page range to create two or three parts, or extract only the pages the recipient actually needs, then attach the parts with clear filenames."
      ]
    },
    {
      "type": "callout",
      "text": "Do not compress an already signed or certified PDF if the recipient requires a verifiable digital signature. In that case, send the original through the provider or portal that issued the signature, or split off only non-sensitive pages that can be safely reduced."
    },
    {
      "type": "p",
      "text": "Splitting is also useful when a portal accepts several files but caps each one separately. For example, a 6 MB contract packet can become a 2.8 MB main agreement and a 2.1 MB exhibits file, both comfortably under a 3 MB per-file limit. Name the parts in a way the recipient can follow, such as \"Contract_Part1_Main.pdf\" and \"Contract_Part2_Exhibits.pdf\", and list the order in your email."
    },
    {
      "type": "p",
      "text": "Because compression happens locally, you can verify it in your browser's Network tab: after clearing the log and pressing Compress PDF, no request carries the PDF itself. Close the tab on shared computers and delete test downloads you no longer need."
    },
    {
      "type": "h2",
      "text": "Troubleshooting: why scanned PDFs barely shrink and how to fix them"
    },
    {
      "type": "p",
      "text": "If the compressed file is nearly as large as the original, the cause is usually what is already inside the PDF rather than the compressor. A scanned PDF often stores one JPEG per page that was created by the scanner at 300 or 600 DPI. Rebuilding the page from that image at similar quality does not recover much space. The same applies to photo-heavy brochures where most of the bytes are full-color images."
    },
    {
      "type": "p",
      "text": "Work through these checks in order:"
    },
    {
      "type": "ul",
      "items": [
        "Confirm the document is image-based: click and drag over a paragraph. If no text highlights, the pages are scans and the text layer is absent.",
        "Lower the effective resolution. With this compressor, Maximum uses a smaller render scale and lower JPEG quality than Standard; on a 600 DPI scan the difference is usually dramatic.",
        "Remove pages that do not need to travel. Cover sheets, terms you are not required to submit, and duplicate appendix pages add bytes without helping the recipient. Use [Split PDF](/tools/split-pdf/) with an extract-pages range instead of resending the whole packet.",
        "If the scan is in color but contains only black text, convert to grayscale in the scanner or the source app before re-exporting. Grayscale pages compress much better than color scans.",
        "Rescan at 150 or 200 DPI when you still have the paper original. Starting from a sensible scan is cleaner than compressing a 600 DPI file twice.",
        "If the recipient needs searchable text, run OCR as a separate step first and then create a smaller reading copy. OCR on a low-resolution, blurry scan produces poor accuracy, so keep a high-quality original for that workflow."
      ]
    },
    {
      "type": "p",
      "text": "A PDF may also fail to shrink because it contains layered vector graphics, embedded fonts, or large images with no useful redundancy left. Those documents benefit more from lowering the rasterization quality than from repeated lossless attempts. If the result looks soft, step back one level, check the file size again, and split the document if necessary rather than sacrificing the parts that matter."
    },
    {
      "type": "p",
      "text": "Some files carry hidden weight: embedded attachments, background layers, or unsubsetted fonts. If a simple-looking file stays large at Standard, open it in another viewer to look for hidden layers. For password-protected files, work from an unlocked copy so the recipient can open the result."
    },
    {
      "type": "p",
      "text": "Finally, do not judge by file size alone. Open the compressed PDF in a second viewer, check the page count, scroll to the signature page, and confirm that every page is present and oriented correctly. A file that arrives on time, opens cleanly, and is easy to read is the real goal of reducing PDF size for email."
    }
  ]
};

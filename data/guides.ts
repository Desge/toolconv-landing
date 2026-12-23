// 种子指南数据：3 篇白名单 /guides/ 文章，纯英文 SSR 正文。
// 正文中的站内链接仅允许指向该指南 targetTools 列出的白名单工具页。
export type GuideBlock =
  | { type: "p"; text: string }
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "table"; caption?: string; head: string[]; rows: string[][] }
  | { type: "callout"; text: string };

export interface Guide {
  slug: string;
  title: string;
  navLabel: string;
  description: string;
  cluster: "pdf";
  updated: string;
  readingMinutes: number;
  targetTools: string[];
  blocks: GuideBlock[];
}

export const GUIDES: Guide[] = [
  {
    slug: "how-to-reduce-pdf-size-for-email",
    title: "How to Reduce PDF Size for Email (Without Losing Readability)",
    navLabel: "Reduce PDF Size for Email",
    description:
      "Practical ways to shrink oversized PDF attachments for Gmail, Outlook, and government portals, with DPI benchmarks and a browser-local compression workflow.",
    cluster: "pdf",
    updated: "2026-12-23",
    readingMinutes: 8,
    targetTools: ["/tools/compress-pdf/", "/tools/split-pdf/"],
    blocks: [
      { type: "p", text: "A PDF that looked small on your laptop can still bounce back from an email server as an attachment that is too large. Scanned contracts, illustrated reports, and multi-page proposals often carry several megabytes of page images that nobody needs at full print resolution just to read a message. The fix is rarely one dramatic step: it is choosing an appropriate resolution, dropping pages the recipient does not need, and checking the result before you hit send." },
      { type: "p", text: "This guide walks through the practical limits used by common email services and portals, the real tradeoff between 72, 150, and 300 DPI, and a repeatable browser-local workflow that keeps sensitive documents on your device. It also explains why some scanned PDFs barely shrink and what to do about them." },
      { type: "h2", text: "Email attachment size limits at a glance" },
      { type: "p", text: "Every provider measures attachment size slightly differently, and the limit usually applies to the whole message after encoding. Base64 encoding makes binary attachments roughly one third larger while in transit, so a file that looks comfortably under a \"25 MB\" limit can still be rejected by a strict gateway. Use the table below as a planning guide, then leave headroom." },
      {
        type: "table",
        caption: "Typical attachment limits and safer working targets",
        head: ["Service or channel", "Stated limit", "Practical PDF target", "What to watch"],
        rows: [
          ["Gmail (personal and Workspace default)", "25 MB per message", "18 MB or less", "Large attachments may be converted to Drive links; enterprise admins can restrict external sharing."],
          ["Outlook.com and Microsoft 365", "20 MB default", "15 MB or less", "Organisations can lower the cap; some tenants block large attachments entirely."],
          ["Apple Mail / iCloud Mail", "20 MB", "15 MB or less", "Recipients with smaller mailbox quotas may still see a bounce."],
          ["Government, visa, and procurement portals", "2–5 MB per upload, sometimes per packet", "2 MB or split by section", "Many portals validate the file size before upload and reject the whole batch."],
          ["University and job application portals", "2–10 MB", "Below the portal's stated cap", "Some systems cap total attachments across all documents, not each file."],
          ["Standard corporate mail gateway", "10–20 MB often enforced", "10 MB or less", "Security scanners may strip or quarantine certain file types regardless of size."],
        ],
      },
      { type: "p", text: "If you are sending a packet to a portal with a 2 MB cap, do not try to squeeze a 40-page appendix into one file. Separate the pages that must travel together and send only what the form asks for. Splitting is often more reliable than aggressive compression, because a readable 1.5 MB file is more useful than an unreadable 1 MB file." },
      { type: "p", text: "To plan headroom, estimate the encoded attachment size before you compose the message. A 12 MB PDF can expand to roughly 16 MB while it is being transmitted, which still fits under a 20 MB limit but leaves little room for a second attachment. If you need to send three files, add their sizes first and compare the total with the provider's cap, not just each file individually. When a draft already feels heavy, remove the largest unnecessary page images first, then lower the resolution of what remains. Attaching the PDF from a desktop mail client or webmail can also change how the provider handles large files: some systems convert oversized attachments into expiring cloud links that the recipient may not be allowed to open. Keeping the final PDF comfortably under the target in the table avoids that surprise." },
      { type: "h2", text: "DPI downsampling tradeoffs: 72 vs 150 vs 300 DPI" },
      { type: "p", text: "DPI (dots per inch) describes how many pixels represent one inch of a scanned page. A4 at 300 DPI is about 2480 by 3508 pixels; at 150 DPI it is about 1240 by 1754 pixels. Because image data grows roughly with the square of the pixel dimensions, dropping from 300 to 150 DPI can remove about three quarters of the raw image data before compression even starts." },
      { type: "p", text: "The right value depends on what the recipient must do with the document. Screen reading needs far less resolution than professional printing or optical character recognition. Signatures, seals, and fine print are the places where over-compression becomes obvious, so check those areas before sending." },
      {
        type: "table",
        caption: "Typical output for a 12-page text-and-chart report originally scanned at 300 DPI (results vary with page content and settings)",
        head: ["Resolution", "A4 pixel size", "Typical PDF size", "Best for", "Readability notes"],
        rows: [
          ["300 DPI", "2480 x 3508 px", "8–12 MB", "Printing, OCR, archival copies", "Sharp small print and fine lines; usually overkill for email."],
          ["200 DPI", "1654 x 2339 px", "4–6 MB", "Detailed forms, signatures, stamped pages", "Very readable on screen and acceptable for most home printing."],
          ["150 DPI", "1240 x 1754 px", "2–3 MB", "Email review, contracts, routine attachments", "Comfortable on screen; very small footnotes may soften slightly."],
          ["120 DPI", "992 x 1404 px", "1.2–1.8 MB", "Quick previews and short documents", "Body text is legible, but small tables can blur."],
          ["72 DPI", "595 x 842 px", "0.5–0.9 MB", "Thumbnails or slide inserts only", "Not suitable for reading a multi-page text document."],
        ],
      },
      { type: "p", text: "Treat these ranges as planning numbers, not guarantees. A page of plain text compresses far better than a full-bleed photograph, and a color brochure may still be large at 150 DPI. Start at 150 DPI for ordinary reading copies, move to 200 DPI when a recipient needs to inspect signatures or dense tables, and keep 300 DPI when the file will be printed or fed to OCR later. Never upsample a low-resolution scan to make it look higher quality; it only increases size without adding detail." },
      { type: "p", text: "A simple way to choose is to match the resolution to the smallest detail the recipient must see. For a ten-page lease read on a laptop, 150 DPI makes body text and ordinary headings clear, while an inspection report with technical drawings may need 200 DPI so thin dimension lines do not merge. If the same document must be printed and signed, keep a 300 DPI master offline and produce a smaller reading copy for email. Also compare like with like: a 300 DPI scan of a mostly white text page may be only 2 MB, while a 150 DPI scan of a full-page color photo may still be 3 MB. Look at the actual output size after each change rather than assuming DPI alone predicts the result." },
      { type: "h2", text: "Step-by-step: compress a PDF in your browser without uploading sensitive attachments" },
      { type: "p", text: "Contracts, medical letters, and tax forms should not be emailed to an anonymous online compressor as a first move. Browser-local tools process the file with JavaScript and WebAssembly on your own machine, so the document does not have to be uploaded to a server. ToolConv's [Compress PDF](/tools/compress-pdf/) page follows this model: it loads the selected file locally, renders each page, and rebuilds a smaller PDF in the browser." },
      { type: "p", text: "The compressor rasterizes pages, which means each page becomes an image inside the new PDF. That is very effective for scanned pages and image-heavy reports, but the text in the output will no longer be selectable or searchable. Keep the original file if you need selectable text later. The three compression levels map to different tradeoffs: Light keeps more image quality, Standard is the usual email choice, and Maximum pushes the resolution and JPEG quality lower for tight portal limits." },
      {
        type: "ol",
        items: [
          "Open [Compress PDF](/tools/compress-pdf/) in a modern desktop browser and keep the tab open while it works.",
          "Drop in one PDF or use the file picker. The tool reads the page count locally so you can confirm you selected the right document.",
          "Choose a level: Light for clean on-screen reading or occasional printing, Standard for routine email attachments, and Maximum when a portal rejects anything above a small cap.",
          "Press Compress PDF and wait while the progress message moves through the pages. When it finishes, download the generated compressed PDF and note the reported size change.",
          "Open the downloaded file, zoom to 150–200 percent, and check signatures, tables, page numbers, and the last page before sending.",
          "If the file is still too large, open [Split PDF](/tools/split-pdf/) instead of compressing harder. Use a page range to create two or three parts, or extract only the pages the recipient actually needs, then attach the parts with clear filenames.",
        ],
      },
      { type: "callout", text: "Do not compress an already signed or certified PDF if the recipient requires a verifiable digital signature. In that case, send the original through the provider or portal that issued the signature, or split off only non-sensitive pages that can be safely reduced." },
      { type: "p", text: "Splitting is also useful when a portal accepts several files but caps each one separately. For example, a 6 MB contract packet can become a 2.8 MB main agreement and a 2.1 MB exhibits file, both comfortably under a 3 MB per-file limit. Name the parts in a way the recipient can follow, such as \"Contract_Part1_Main.pdf\" and \"Contract_Part2_Exhibits.pdf\", and list the order in your email." },
      { type: "p", text: "Because the compression happens locally, you can test a level without worrying that a draft is sitting on someone else's server. Open your browser's developer tools, switch to the Network tab, and clear the request log before you select the file and press Compress PDF. You should see the initial page assets load, but no request that carries the PDF itself. After the tool finishes, close the tab if you are on a shared computer and remove downloaded test copies you no longer need. This is also a sensible habit for other document chores such as splitting pages or removing a cover sheet before you email a confidential attachment." },
      { type: "h2", text: "Troubleshooting: why scanned PDFs barely shrink and how to fix them" },
      { type: "p", text: "If the compressed file is nearly as large as the original, the cause is usually what is already inside the PDF rather than the compressor. A scanned PDF often stores one JPEG per page that was created by the scanner at 300 or 600 DPI. Rebuilding the page from that image at similar quality does not recover much space. The same applies to photo-heavy brochures where most of the bytes are full-color images." },
      { type: "p", text: "Work through these checks in order:" },
      {
        type: "ul",
        items: [
          "Confirm the document is image-based: click and drag over a paragraph. If no text highlights, the pages are scans and the text layer is absent.",
          "Lower the effective resolution. With this compressor, Maximum uses a smaller render scale and lower JPEG quality than Standard; on a 600 DPI scan the difference is usually dramatic.",
          "Remove pages that do not need to travel. Cover sheets, terms you are not required to submit, and duplicate appendix pages add bytes without helping the recipient. Use [Split PDF](/tools/split-pdf/) with an extract-pages range instead of resending the whole packet.",
          "If the scan is in color but contains only black text, convert to grayscale in the scanner or the source app before re-exporting. Grayscale pages compress much better than color scans.",
          "Rescan at 150 or 200 DPI when you still have the paper original. Starting from a sensible scan is cleaner than compressing a 600 DPI file twice.",
          "If the recipient needs searchable text, run OCR as a separate step first and then create a smaller reading copy. OCR on a low-resolution, blurry scan produces poor accuracy, so keep a high-quality original for that workflow.",
        ],
      },
      { type: "p", text: "A PDF may also fail to shrink because it contains layered vector graphics, embedded fonts, or large images with no useful redundancy left. Those documents benefit more from lowering the rasterization quality than from repeated lossless attempts. If the result looks soft, step back one level, check the file size again, and split the document if necessary rather than sacrificing the parts that matter." },
      { type: "p", text: "Some files carry extra weight that is not visible on the page at all: embedded attachments, full-page background layers, or fonts that were never subset by the authoring program. If a file stays large at Standard even though the pages look simple, try opening it in a different viewer to see whether hidden layers or attachments are present. When the document is password-protected, make sure you are working from an unlocked copy; otherwise the compressor may refuse the file or produce a result that the recipient cannot open. Finally, check the generated file name and version before sending, especially when you have made several compression attempts. Sending the wrong draft is far harder to recover from than sending a file that is one megabyte larger than planned." },
      { type: "p", text: "Finally, do not judge by file size alone. Open the compressed PDF in a second viewer, check the page count, scroll to the signature page, and confirm that every page is present and oriented correctly. A file that arrives on time, opens cleanly, and is easy to read is the real goal of reducing PDF size for email." },
    ],
  },
  {
    slug: "how-to-compress-pdf",
    title: "How to Compress PDF Files: Lossless vs Lossy, Settings by Use Case",
    navLabel: "Compress PDF Files",
    description:
      "Understand what actually makes a PDF large, compare lossless and lossy compression, and choose safe settings for resumes, contracts, slide decks, and portfolios.",
    cluster: "pdf",
    updated: "2026-12-23",
    readingMinutes: 7,
    targetTools: ["/tools/compress-pdf/", "/tools/merge-pdf/"],
    blocks: [
      { type: "p", text: "PDF compression is not a single button with one correct answer. A PDF is a container for page content, fonts, vector drawing instructions, embedded images, form fields, and metadata, and each of those parts responds differently to compression. Understanding which part is taking up space helps you choose a setting that saves megabytes without turning important pages into mush." },
      { type: "p", text: "This guide explains the difference between lossless and lossy PDF compression, recommends settings for common documents, and gives you a quality inspection checklist to run before you send or upload a compressed file." },
      { type: "h2", text: "Lossless vs lossy PDF compression explained" },
      { type: "p", text: "Lossless compression reduces file size by removing redundancy without changing the visual output. A PDF writer can deduplicate repeated objects, subset fonts so only glyphs that actually appear are embedded, strip unused resources, and recompress internal streams. Text remains selectable, vectors stay sharp, and fonts stay crisp. The catch is that a modern PDF is already fairly efficient: lossless optimization often saves only a modest percentage on text-heavy documents, and can save almost nothing on files that are mostly large photographs." },
      { type: "p", text: "Lossy compression accepts a small, usually invisible change in the images in exchange for a much larger reduction. It typically resamples embedded page images to a lower resolution and re-encodes them as JPEG at a chosen quality. Scanned pages, brochures, and screenshot-heavy reports shrink dramatically because their bulk is raster image data. The risk is that fine print softens, thin lines disappear, or text stops being selectable if the whole page is rasterized." },
      {
        type: "table",
        caption: "What each compression approach affects",
        head: ["Approach", "What changes", "Typical savings", "Selectable text", "Best suited for"],
        rows: [
          ["Lossless / structural", "Fonts subset, duplicate objects removed, streams recompressed", "Often 5–20 percent; less on image-heavy files", "Preserved", "Tagged or accessible documents, text that must stay searchable"],
          ["Lossy image resampling", "Embedded images downsampled and re-encoded as JPEG", "30–80 percent on scanned or image-heavy PDFs", "Usually preserved when only images are changed", "Email copies, web downloads, scanned records"],
          ["Page rasterization", "Every page is rendered as an image and rebuilt into a PDF", "Large reduction; depends on scale and quality", "Not preserved", "Read-only visual copies, scanned packets, portal uploads"],
        ],
      },
      { type: "p", text: "ToolConv's [Compress PDF](/tools/compress-pdf/) uses the page-rasterization approach because it works consistently across mobile browsers and mixed PDFs without depending on hidden image encoders. Each page is rendered in the browser, embedded as a JPEG, and assembled into a new PDF. That makes it a good fit for scans, receipts, and printed documents where appearance matters more than copyable text. The level names correspond to different render scales and JPEG quality: Light keeps detail for clean reading, Standard balances size and clarity, and Maximum reduces both dimensions and quality for the tightest limits." },
      { type: "p", text: "The practical consequence is worth stating plainly: after rasterization, a paragraph that used to be live text becomes pixels. A recipient cannot highlight a clause, search for an account number, or paste an address into a form. If your workflow needs any of those actions, keep the original PDF and find another way to reduce size, such as trimming pages or exporting a lighter version from the application that created the document. A rasterized copy is excellent as an attachment for reading, printing, or archiving a visual record, but it should be treated as a separate deliverable rather than the only copy you keep." },
      { type: "p", text: "Before choosing a level, ask what the recipient will do with the file. If they need to highlight text, search for a clause, copy data into a spreadsheet, or run OCR, a rasterized PDF is the wrong output. In that case the better strategy is to keep the original vector text and reduce size through page selection, font discipline in the source app, or a lossless optimiser. If they simply need to read, sign, print, or archive the visual document, rasterization is usually the fastest reliable route." },
      { type: "p", text: "You can also reduce total size before compression by removing pages that do not belong in the final document, then merging related files into one clean deliverable. [Merge PDF](/tools/merge-pdf/) lets you combine several source files in a chosen order; it does not compress them, but it prevents the common mistake of sending six separate attachments and then trying to compress each one in isolation." },
      { type: "h2", text: "Recommended settings by use case" },
      { type: "p", text: "There is no universal quality setting, but most PDFs fall into a handful of recurring situations. Use these starting points and adjust based on the actual file size you see after compression." },
      { type: "h3", text: "Resumes and one-page profiles" },
      { type: "p", text: "Recruiters read resumes on screens and often on phones. A single-page resume should be small enough to open instantly, usually under 500 KB if possible, while keeping headings and small dates sharp. Start with Light if the resume contains a headshot or design elements, and use Standard for plain text resumes. Never use Maximum on a resume with fine typography: the loss of edge clarity is noticeable at normal zoom, and a slightly larger file is better than an unreadable one. Keep the resume as a single clean PDF rather than merging unrelated certificates into the same attachment." },
      { type: "h3", text: "Contracts and signed agreements" },
      { type: "p", text: "Contracts are read closely, stored for years, and often checked for signatures, dates, and initials. Use Standard or Light, and inspect signature pages at 200 percent zoom. If the original agreement uses digital signatures that depend on the PDF's internal structure, do not rasterize it at all: compressing by page rendering would flatten the signature and break its verifiability. For ordinary scanned contracts, Standard usually brings a 10 MB scan down to a comfortable email size. If the packet contains exhibits, merge the main agreement and exhibits first with [Merge PDF](/tools/merge-pdf/) so the page order is explicit, then compress the combined file." },
      { type: "h3", text: "Slide decks exported as PDF" },
      { type: "p", text: "Slide decks are usually a mix of large background images, charts, and text that is meant to be projected. Standard is a sensible default; Maximum can blur thin chart labels and make screen captures look muddy. If the deck is being emailed for review rather than printed, compress it and check that every chart axis and footnote is still readable on a laptop screen. For presenters who need a crisp backup copy, keep the original high-resolution export and create a separate \"email\" version." },
      { type: "h3", text: "Portfolios and photo-heavy documents" },
      { type: "p", text: "Portfolios are deliberately visual, so aggressive compression can damage the thing you are trying to show. Use Light or Standard, keep images large enough to judge detail, and reduce the number of pages instead of crushing image quality. If the portfolio is for a web upload with a hard cap, split it into two or three smaller PDFs by project or section. When a single page must stay large and sharp, keep that page in a separate file rather than forcing the whole portfolio through Maximum." },
      { type: "h3", text: "Scanned records, receipts, and forms" },
      { type: "p", text: "Scans are where page rasterization shines. A 600 DPI scan of a few typed pages may be 15 MB; rendered at a sensible screen resolution it can drop to 1–3 MB while remaining easy to read. Use Standard for reading copies and Maximum for tight portal limits. Check stamps, handwritten entries, and table lines after compression. If a scanned page contains tiny footnotes that matter, step up to Light or split the document so the critical pages can stay sharper." },
      { type: "h2", text: "Quality inspection checklist before submission" },
      { type: "p", text: "A compressed PDF is only useful if it still does its job. Run through this checklist every time, especially for contracts, applications, and client deliverables:" },
      {
        type: "ol",
        items: [
          "Confirm the page count matches the original and that no page is missing, duplicated, or out of order. If you merged sources first, verify the join points.",
          "Open the file in a second PDF viewer or browser tab. A file that renders in the editor's preview can still behave differently elsewhere.",
          "Zoom to 200 percent on a typical paragraph, a table, and any signature or stamp. Look for fuzzy edges, broken lines, or vanished punctuation.",
          "Check that the first page and every signature page are oriented correctly and not cropped. Rotation problems often show up only after rasterization.",
          "Decide whether the recipient needs selectable text. If yes, test with a text selection or search; if the words no longer highlight, use a lossless workflow or an OCR-first process instead.",
          "Verify the reported file size against the recipient's actual limit, leaving at least 10–20 percent headroom for email encoding.",
          "Look at the filename and document title. Replace generic names such as \"document_compressed.pdf\" with something the recipient can identify later.",
          "If the file is still too large or looks too soft, do not keep recompressing the already compressed output. Start again from the original with a different level, or split out only the pages that need to be sent.",
        ],
      },
      { type: "p", text: "One situation deserves a different strategy: documents that must remain accessible, searchable, or legally verifiable. Tagged PDFs used by screen readers, PDFs with live form fields, and contracts signed with certificate-based digital signatures all depend on internal structure that page rasterization destroys. For those files, keep the lossless original and reduce size through page selection, tighter image handling in the source application, or the signing platform's own export options. If a portal rejects the original because it is too large, ask whether the portal accepts a separate reading copy alongside the original, rather than flattening the only compliant version you have." },
      { type: "p", text: "One final habit prevents most surprises: keep the original source file untouched and treat the compressed PDF as a separate export. If a recipient asks for a clearer copy, or if an accessibility requirement appears later, you can regenerate from the original instead of trying to recover detail from a lossy copy. Compression is a delivery decision, not a permanent change to your master document." },
    ],
  },
  {
    slug: "organize-pdf-before-sending-contract",
    title: "Organize a PDF Before Sending a Contract: Page Order, Numbers, and Signatures",
    navLabel: "Organize a Contract PDF",
    description:
      "A pre-send checklist for contract packets: fix page order, remove blank pages, add page numbers and signatures locally, and verify the final PDF before delivery.",
    cluster: "pdf",
    updated: "2026-12-23",
    readingMinutes: 7,
    targetTools: [
      "/tools/organize-pdf/",
      "/tools/merge-pdf/",
      "/tools/page-numbers/",
      "/tools/sign-pdf/",
    ],
    blocks: [
      { type: "p", text: "A contract packet is judged before anyone reads the first clause. If Exhibit B appears before Exhibit A, a blank scan sits between pages, or the signature page is sideways, the recipient has to stop and ask you to resend. Cleaning up the packet is a five-minute job when you do it in a fixed order, and it avoids delays that are hard to recover once a deadline is close." },
      { type: "p", text: "This guide covers the pre-send contract packet checklist, how to add page numbers and signatures locally to keep an NDA-covered document on your device, and how to flatten and verify the final file before it leaves your hands." },
      { type: "h2", text: "Pre-send contract packet checklist: page order, blank pages, and orientation" },
      { type: "p", text: "Before touching a PDF tool, lay out the intended packet structure on paper or in a simple note. Most contracts follow the same skeleton: cover or title page, main agreement, schedules and exhibits in their referenced order, then signature pages and any required forms. Write down the exact order and the source file for each part. This short plan prevents the most common error, which is merging files in the order they happen to sit in a downloads folder." },
      { type: "p", text: "When you already have one combined PDF and only need to reorder or remove pages, use [Organize PDF](/tools/organize-pdf/). It takes a comma-separated page order such as 1, 3, 2, 4-6 and rebuilds the document in that exact sequence. It also offers presets for the original order, reverse order, odd pages, and even pages. Each page can appear only once, so if the original contains duplicates you need to pick the copy you want before running the tool." },
      {
        type: "table",
        caption: "Common packet defects and the fix to apply before sending",
        head: ["Check", "Typical defect", "Fix", "Where to do it"],
        rows: [
          ["Page order", "Exhibit pages before the main agreement, or pages out of sequence", "List the desired page numbers in order and rebuild the PDF", "[Organize PDF](/tools/organize-pdf/)"],
          ["Blank pages", "Scanner blank pages, separator sheets, back sides of duplex scans", "Omit those page numbers from the page order sequence", "[Organize PDF](/tools/organize-pdf/)"],
          ["Duplicates", "The same signature page appears twice after a re-scan", "Keep only the intended occurrence in the sequence", "[Organize PDF](/tools/organize-pdf/)"],
          ["Orientation", "A scanned exhibit is sideways or upside down", "Rotate the source in your scanner app or PDF viewer, then re-import the corrected page", "Source app before organizing"],
          ["Multiple source files", "Main agreement and exhibits are separate attachments", "Combine them in the planned order before numbering and signing", "[Merge PDF](/tools/merge-pdf/)"],
          ["Page numbers", "No numbering, or numbers restart on exhibits", "Add continuous numbering with a consistent position and format", "[Add Page Numbers](/tools/page-numbers/)"],
          ["Signature", "Unsigned signature block or signature on the wrong page", "Apply signature on the intended page and verify position and date", "[Sign PDF](/tools/sign-pdf/)"],
        ],
      },
      { type: "p", text: "Check orientation before you start numbering. If a page is sideways, fix it in the source application or scanner export and import the corrected file again; numbering and signing are easier once the page geometry is stable. Flipping a page after you add page numbers can leave the number rotated with the page or outside the visible area. When you merge separate files with [Merge PDF](/tools/merge-pdf/), select them in the exact order the final packet should read, then run the merged file through [Organize PDF](/tools/organize-pdf/) if any pages still need to move or be removed." },
      { type: "p", text: "Remove blank pages deliberately rather than relying on automatic detection. A page with a single handwritten note or a faint stamp is not blank, and scanners often treat a light page as empty. Scroll through thumbnails first, note the page numbers that are truly blank, and omit only those numbers from the sequence. After rebuilding, check that the new page count matches your plan and that no clause has been cut off at a page boundary." },
      { type: "p", text: "Give the final packet a predictable name and keep a short note of what changed between versions. A name such as \"Contract_Packet_Signed_2026-12-23.pdf\" is easier for the counterparty to file than \"scan_0042_final.pdf\", and a version note in your covering email prevents confusion when two drafts are circulating. If the agreement references exhibits by letter or number, check that the visible exhibit labels match the references in the text and that the table of contents still points to the right pages after you remove blanks. Small mismatches here are the ones that cause a legal reviewer to send the whole packet back for correction." },
      { type: "h2", text: "Adding page numbers and signatures locally to protect NDA confidentiality" },
      { type: "p", text: "Contracts frequently fall under an NDA or a confidentiality clause before they are signed. Uploading the draft to an unknown online service to add page numbers is a poor first step, even if the service promises deletion. Browser-local tools do the edits on your own device, which keeps the document out of a third-party upload queue. ToolConv's PDF organizers, page-number tool, and signature tool all run in the browser; you can confirm this by checking the network panel while the tool processes the file." },
      { type: "h3", text: "Add page numbers after the packet order is final" },
      { type: "p", text: "Open [Add Page Numbers](/tools/page-numbers/) only after the merged and organized packet is final. Choose a position that will not collide with clause text, headers, or signatures: bottom-center is the usual default for contracts, while bottom-right is common when the left edge is used for initials. Pick a format that suits cross-references: plain digits, \"Page 1\", \"1 / N\", or \"- 1 -\". The \"1 / N\" format is the most useful for a multi-exhibit packet because a reviewer can immediately see whether a page is missing." },
      { type: "p", text: "Set the starting number intentionally. Most packets should start at 1, but if you are numbering an excerpt or an exhibit that follows a numbered agreement, adjust the starting number so the printed page matches the packet's table of contents. Keep the font size legible when printed but smaller than the body text, typically around 10 points, and leave the color black unless your brand guidelines require otherwise. Export the numbered file and inspect the first page, a middle page, and the final page before moving on." },
      { type: "h3", text: "Apply signatures without uploading the contract" },
      { type: "p", text: "Open [Sign PDF](/tools/sign-pdf/) with the numbered packet. You can use a typed signature or an image of a handwritten signature. A typed signature is fine for internal drafts and initialled pages; an image looks better on a final execution copy. Choose the page scope carefully: apply to a single page for a signature block, or to all pages when initials are required on every page. Place the signature at bottom-right (or wherever the signature block sits), set the size and opacity so it does not obscure text, and turn on the date if the recipient expects one." },
      { type: "p", text: "Check the page number scope before committing: putting a signature image on all pages when only the final page needs it is a common and embarrassing mistake. Sign only after all page movement is finished, because changing page order afterward would move the signature relative to the clause it approves. Also remember that a visual signature applied in a browser tool is not the same thing as a certified electronic signature (such as a qualified eIDAS signature or a PAdES-sealed signature). If the contract requires a cryptographic signature with a certificate or audit trail, use the e-signature platform specified in the contract rather than a drawn signature." },
      { type: "p", text: "For initials on every page, a smaller signature image at the bottom margin works better than a full-size signature block, and it should not cover any text. If two parties sign, leave enough blank space in the signature block for the counterparty's name, title, and date, or send a clean unsigned copy after your own review rather than squeezing both signatures onto one line. When a witness or notary also needs to sign, add a separate signature page to the packet before you finalize the page order, then number and sign the completed set. Review the signed copy at normal zoom and at print size, because a faint signature can look fine on screen and nearly disappear on paper." },
      { type: "h3", text: "Run the workflow in the right order" },
      {
        type: "ol",
        items: [
          "Collect and merge the source files in the intended order with [Merge PDF](/tools/merge-pdf/).",
          "Remove blank or duplicate pages and reorder as needed with [Organize PDF](/tools/organize-pdf/).",
          "Inspect orientation and page count, then add continuous page numbers with [Add Page Numbers](/tools/page-numbers/).",
          "Apply the signature and date to the correct page with [Sign PDF](/tools/sign-pdf/).",
          "Download the final file and run the verification checks in the next section.",
        ],
      },
      { type: "h2", text: "Flattening and final file verification" },
      { type: "p", text: "Flattening means merging annotations, form fields, comments, and layers into the visible page content so the document looks the same everywhere. A flattened PDF cannot have a recipient accidentally move a signature field, leave a comment hidden, or open a document with a disabled font set. Tools that draw signatures and page numbers onto pages produce a visual result that prints consistently, but if the source document contains fillable form fields, sticky notes, or layers from a design app, export a flattened copy from that source application first. Then rebuild the packet with the cleaned pages." },
      { type: "p", text: "After flattening and finalizing the packet, open the downloaded file in a second viewer and run this verification pass:" },
      {
        type: "ul",
        items: [
          "Page count matches the planned packet, and exhibit pages appear in the order referenced by the agreement.",
          "No blank pages remain, and no page was accidentally dropped when removing duplicates.",
          "Every page is upright, not cropped, and has the same orientation as the rest of the packet.",
          "Page numbers are continuous, start at the intended value, and sit inside the visible page margin on every page.",
          "The signature appears on the correct page, is legible, does not cover clause text, and has a date if required.",
          "Zoom to 150–200 percent on the signature page and any tables to check that details survived the PDF export.",
          "Check the filename, file size, and that the document opens without warnings; rename it to something clear such as \"Contract_Packet_Signed_v2.pdf\".",
          "Print preview the packet or check it on a second device if the recipient will print and sign it by hand.",
        ],
      },
      { type: "p", text: "Keep an untouched master copy before you add signatures or page numbers. If a clause changes during negotiation, you can rebuild the packet from the clean source instead of trying to erase a signature from the PDF. When the packet is final, send the flattened, verified file through the channel required by the contract, and keep the original plus a copy of what was sent for your records. A few minutes of checking before sending is far cheaper than resending a contract after a counterparty has already started reviewing the wrong version." },
    ],
  },
];

export function getGuide(slug: string): Guide | undefined {
  return GUIDES.find((guide) => guide.slug === slug);
}

// 供构建检查与内容统计使用：提取正文的全部纯文本（链接保留可见文字）。
export function guidePlainText(guide: Guide): string {
  const chunks: string[] = [guide.title, guide.description];
  for (const block of guide.blocks) {
    if (block.type === "p" || block.type === "h2" || block.type === "h3" || block.type === "callout") {
      chunks.push(block.text);
    } else if (block.type === "ul" || block.type === "ol") {
      chunks.push(...block.items);
    } else if (block.type === "table") {
      chunks.push(...block.head, ...block.rows.flat());
    }
  }
  return chunks.join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
}

export function guideWordCount(guide: Guide): number {
  return guidePlainText(guide)
    .split(/\s+/)
    .filter((word) => /[a-zA-Z0-9]/.test(word)).length;
}

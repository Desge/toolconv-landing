// 指南正文：Scanned PDF vs Searchable PDF: OCR Accuracy and Privacy
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "scanned-pdf-vs-searchable-pdf-ocr",
  title: "Scanned PDF vs Searchable PDF: How to Check, OCR, and Keep It Private",
  navLabel: "Scanned vs Searchable PDF",
  description:
    "Tell an image-only scan from a text-layered PDF in five seconds, choose scan settings that improve OCR accuracy, and run recognition locally in your browser before converting to Word.",
  cluster: "pdf",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 8,
  targetTools: ["/tools/ocr-pdf/", "/convert/pdf-to-word/"],
  blocks: [
    {
      type: "p",
      text: "A scanned PDF and a searchable PDF can look identical on screen, yet they behave completely differently in every downstream workflow. One is a stack of page pictures; the other contains a layer of real characters that can be searched, copied, and converted. Choosing wrong wastes time: OCR on a document that already has text can add errors, while converting a scan directly to Word produces an empty file or a page of images.",
    },
    {
      type: "p",
      text: "This guide shows a five-second check for the text layer, explains which scan conditions push OCR accuracy from unusable to reliable, and walks through a browser-local OCR workflow with [OCR PDF](/tools/ocr-pdf/) and [PDF to Word](/convert/pdf-to-word/) so sensitive documents never leave your device.",
    },
    { type: "h2", text: "How to tell if a PDF is image-only vs text-layered in 5 seconds" },
    {
      type: "p",
      text: "You do not need a PDF inspector. Use any of these three checks in your normal PDF viewer. If any test finds real text, the page has a text layer for the words you tested. If every test fails, treat the page as a scan and plan for OCR.",
    },
    {
      type: "ol",
      items: [
        "Press Ctrl+F or Cmd+F and search for a word you can clearly see on the page. A highlight means selectable text exists; 'no results' means the page is image-only or the text layer is missing on that page.",
        "Drag the cursor across a sentence. If the selection follows the characters and shows a text highlight, there is a text layer. If the whole page highlights as one block or nothing selects, it is an image.",
        "Copy a short phrase and paste it into a plain-text editor. Real letters confirm a text layer; a blank paste or a single odd character indicates an image-only page.",
      ],
    },
    {
      type: "table",
      caption: "Text-layer detection results and what they mean",
      head: ["Check", "Image-only scan", "Searchable / text-layered PDF"],
      rows: [
        ["Search for a visible word", "No matches at all", "Match highlighted on the correct line"],
        ["Drag to select a sentence", "Whole page or nothing selects", "Characters select line by line"],
        ["Copy and paste to a text editor", "Empty or one replacement character", "Readable words and numbers appear"],
        ["File size clue", "Often large for the page count; a few pages can be 1-20 MB", "Can be small even with many pages, because text compresses well"],
        ["Hidden risk", "Needs OCR and proofreading", "Hidden OCR garbage or old text under new edits is still possible"],
      ],
    },
    {
      type: "p",
      text: "Mixed files are common. Invoices with scanned receipts, contracts with scanned exhibits, or reports with one photographed signature page can have text on some pages and images on others. Check the specific pages you need, not just page one. When you run OCR, convert only the pages that lack text, and keep the original text pages as they are.",
    },
    { type: "h2", text: "What actually improves OCR accuracy" },
    {
      type: "p",
      text: "OCR engines recognize characters from pixel shapes. Accuracy depends far more on the quality of the input image than on the brand of the OCR engine. A clean 300 DPI scan of straight, evenly lit text is easy. A 150 DPI phone photo with shadows, page curl, and perspective distortion will generate errors even in a strong engine. Before running recognition, spend two minutes improving the input.",
    },
    {
      type: "table",
      caption: "Representative OCR results for a 900-word typed letter on a flatbed scanner (results vary by font, language, and engine)",
      head: ["Scan condition", "Typical character accuracy", "Word errors per page", "Time in browser OCR", "Verdict"],
      rows: [
        ["300 DPI, grayscale, deskewed", "98-99%", "2-5", "4-8 s", "Reliable; quick proofread of numbers and names"],
        ["200 DPI, color, straight", "95-97%", "8-15", "3-6 s", "Usable for drafts; check dates and totals carefully"],
        ["150 DPI, phone photo, slight shadow", "82-90%", "25-60", "3-6 s", "Avoid for legal or numeric text; rescan or reshoot"],
        ["600 DPI, grayscale, straight", "98-99%", "2-5", "8-15 s", "No accuracy gain over 300 DPI, larger file and slower"],
        ["300 DPI, skewed 4-5 degrees", "90-94%", "15-30", "4-8 s", "Deskew before OCR; table columns often merge"],
      ],
    },
    {
      type: "p",
      text: "Three settings matter most. First, resolution: 300 DPI is the practical sweet spot for typed documents, while 200 DPI is acceptable for clean modern fonts. Higher resolution makes files larger and slower without meaningfully improving recognition. Second, contrast and color: grayscale or black-and-white text on a light background gives the cleanest character outlines; color scans work but add no accuracy advantage for text. Third, deskew: even a small rotation breaks line segmentation and merges table columns. Straighten the page before scanning, or rotate it in the viewer and re-export.",
    },
    {
      type: "code",
      language: "text",
      caption: "Local OCR pipeline used by browser OCR tools",
      code: `PDF file (stays in browser memory)
  -> render each page at target DPI on an offscreen canvas
  -> optional preprocess: grayscale -> contrast stretch -> deskew
  -> Tesseract.js worker recognizes page text (WASM)
  -> assemble plain text or searchable output
  -> user proofreads, then exports TXT or feeds text into Word

No upload step: File API -> Canvas -> Web Worker -> download blob`,
    },
    {
      type: "p",
      text: "For handwriting, stamps, and decorative fonts, expect lower accuracy regardless of DPI. OCR reads printed glyphs well and cursive handwriting poorly. If a page contains a handwritten annotation that matters, transcribe that line manually and mark it as manually checked. Tables need extra attention because recognition can flatten cells into one stream; proofread column alignment after export.",
    },
    { type: "h2", text: "Why run OCR in-browser for sensitive documents" },
    {
      type: "p",
      text: "Medical letters, tax forms, bank statements, ID copies, and signed contracts are exactly the documents people most often need to OCR, and exactly the ones that should not be uploaded to an anonymous conversion site. A server-based OCR tool receives the full file, processes it on someone else's machine, and may retain it temporarily or longer depending on its retention policy. That creates a compliance question before OCR even starts.",
    },
    {
      type: "p",
      text: "Browser-local OCR moves the engine into the page. The PDF is read through the browser's File API, pages are drawn to a canvas, and recognition runs in a Web Worker using WebAssembly. The document bytes stay on your device; the network only serves static application code and the language model file when the page loads. This is the same local-processing model used by [OCR PDF](/tools/ocr-pdf/), which reads the file through the browser File API and never places document bytes in a network request.",
    },
    {
      type: "p",
      text: "You can verify the local promise yourself. Open the tool, open browser DevTools, switch to the Network tab, and clear the log. Select the PDF and start OCR. You may see static JavaScript and OCR language data load, but no request carrying your file content. If a page needs a language pack for the first time, that download happens before recognition and is shared for future files.",
    },
    { type: "h2", text: "Step-by-step: from scan to editable text" },
    {
      type: "ol",
      items: [
        "Run the five-second text test on the pages you care about and note which pages are image-only.",
        "Improve the scan settings if you still have the paper original: 300 DPI, grayscale or clean color, page edges straight, shadows removed.",
        "Open [OCR PDF](/tools/ocr-pdf/) in a modern desktop browser. Add the PDF and select the pages that need recognition, or the whole file when every page is a scan.",
        "Choose the document language to match the text. Mixed-language documents are best split by page so each run uses the right model.",
        "Run OCR and wait for the progress indicator to finish. On a shared computer, keep the tab open only until you download the result.",
        "Open the output text and compare one dense paragraph, a table, and every number against the original page. Correct names, dates, account numbers, and totals first.",
        "If you need an editable Word document, pass the PDF through [PDF to Word](/convert/pdf-to-word/) for the native text pages and paste the corrected OCR text for scanned pages into the same document.",
        "Run one more search in the final file for a phrase from a scanned page to confirm the text is genuinely selectable and saved in the export.",
      ],
    },
    {
      type: "callout",
      text: "Never run OCR on a document that contains a live text layer just to 'make it searchable'. Check first with Ctrl+F or Cmd+F. OCR can replace clean characters with recognition errors and reduce the quality of an already searchable PDF.",
    },
    {
      type: "p",
      text: "Once a scan becomes a searchable PDF or editable text, label the version clearly so you do not confuse it with the original. Keep the untouched scan as the archival copy and add 'OCR' or 'searchable' to the working copy filename. That small habit protects you when a later reviewer asks whether a number was in the original scan or introduced during recognition, and it keeps the [PDF to Word](/convert/pdf-to-word/) workflow auditable.",
    },
  ],
};

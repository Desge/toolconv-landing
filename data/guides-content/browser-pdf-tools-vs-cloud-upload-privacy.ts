// 指南正文：Browser PDF Tools vs Cloud Upload: Privacy Architecture Compared
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "browser-pdf-tools-vs-cloud-upload-privacy",
  title: "Browser PDF Tools vs Cloud Upload: How to Verify Local Privacy",
  navLabel: "Browser PDF Tools vs Cloud Upload",
  description:
    "Compare client-side WebAssembly PDF tools with server-side upload services, verify with the browser Network panel that zero bytes leave your device, and map safe choices to HR, legal, tax, and medical documents.",
  cluster: "pdf",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 8,
  targetTools: ["/tools/merge-pdf/", "/tools/compress-pdf/", "/tools/sign-pdf/"],
  blocks: [
    {
      type: "p",
      text: "Most online PDF tools look the same: drag a file into a box, click a button, download the result. Under the interface, they fall into two very different architectures. One uploads the document to a server and returns a processed file; the other runs the processing code inside your browser and never sends the file anywhere. The visible workflow is identical, but the privacy and compliance consequences are not.",
    },
    {
      type: "p",
      text: "This guide compares client-side WebAssembly tools with cloud upload services, shows how to prove in Chrome DevTools that a page truly uploads nothing, and maps the choice to real compliance scenarios such as HR paperwork, legal contracts, tax forms, and medical records. You can test the local model directly with [Merge PDF](/tools/merge-pdf/), [Compress PDF](/tools/compress-pdf/), and [Sign PDF](/tools/sign-pdf/).",
    },
    { type: "h2", text: "Architecture comparison: client-side WebAssembly vs server-side upload" },
    {
      type: "p",
      text: "In a server-side tool, your browser sends the PDF bytes in an HTTP request, usually a multipart form POST. A server-side worker stores the file temporarily, runs a library such as Ghostscript or a PDF SDK, and returns a download link. The file crosses the network twice and exists on infrastructure you do not control. Good services disclose retention and delete files after minutes or hours, but the document was still uploaded and may be logged, scanned, or retained under a different policy.",
    },
    {
      type: "p",
      text: "In a client-side tool, the browser reads the chosen file into memory as an ArrayBuffer or File object. A JavaScript or WebAssembly engine such as pdf-lib or pdf.js processes those bytes in your tab. When the operation finishes, the page creates a new Blob and a temporary object URL for the download. The document never enters a request body. The server only delivers the HTML, JavaScript, CSS, and WebAssembly binaries needed to run the page.",
    },
    {
      type: "table",
      caption: "Architecture and risk comparison for common PDF operations",
      head: ["Dimension", "Browser-local tool (WASM/JS)", "Cloud upload tool", "What to ask a vendor"],
      rows: [
        ["Where the file is processed", "Inside your browser tab on your device", "On the vendor's server", "Which architecture do you use?"],
        ["Network transfer of the PDF", "None; static assets only", "Upload and download of the whole file", "Do you upload or process locally?"],
        ["Retention window", "No server copy exists", "Temporary or persistent storage", "How long are uploads stored and who can access them?"],
        ["Works offline after page load", "Often yes; engines and models cached", "No, requires server round-trips", "Does the tool function offline?"],
        ["Large-file limits", "Device memory and CPU, not a quota", "Plan limits and upload timeouts", "What is the per-file size limit?"],
        ["Compliance evidence", "Can be verified in DevTools Network tab", "Requires contract, audit, and DPA", "Can we inspect data-processing terms?"],
        ["Best for everyday merges, compression, signing", "Yes, for routine documents", "Only when a required feature is server-only", "Does the output need server-side forms or OCR?"],
      ],
    },
    {
      type: "code",
      language: "text",
      caption: "Data flow in a browser-local PDF tool",
      code: `User selects file
  -> <input type="file"> -> File object in browser memory
  -> arrayBuffer() -> pdf-lib / pdf.js / canvas / Wasm worker
  -> output bytes -> Blob -> URL.createObjectURL(blob)
  -> download link (object URL)
Network requests during this flow:
  static JS/CSS/Wasm/OCR language pack only (no PDF bytes)`,
    },
    {
      type: "p",
      text: "The browser-local model is not magic. Very large files can exhaust memory, some operations need specialized native features, and WebAssembly engines may perform differently from desktop software. The right question is not whether local tools are perfect, but whether a specific job needs the file to leave your device. For merging, splitting, compressing, reordering, numbering, and applying a visual signature, local processing covers most everyday needs.",
    },
    { type: "h2", text: "How to verify in Chrome DevTools that a tool uploads zero bytes" },
    {
      type: "p",
      text: "You do not have to trust a privacy badge. The browser Network panel shows every request the page makes. Run this test once on any tool you plan to use for confidential documents. The goal is to confirm that no request carries the PDF content while the tool processes the file.",
    },
    {
      type: "ol",
      items: [
        "Open the tool page in Chrome, Firefox, or Edge, then open DevTools with F12 or Ctrl+Shift+I and select the Network tab.",
        "Click the clear button (the circle with a slash) so the list contains only activity after this moment.",
        "Select a small, non-sensitive test PDF that you are comfortable downloading again. Watch the list of requests and the status bar.",
        "Press the tool's action button. Static assets may be requested on first use, especially for PDF engines or OCR language data, but they are code files, not your document.",
        "Inspect any new request. Click it and check the Size and Payload tabs, and the Request Method. A file upload normally appears as a large POST body to an endpoint such as /api/convert, /upload, or a third-party domain.",
        "For a definitive check, test offline: after the page has fully loaded once, switch DevTools to the Network tab and enable Offline, or disconnect the network, then try the tool. If it still produces a download, the conversion happened locally.",
        "Repeat the test with a file name you recognize. Some server tools send only a hash or metadata; looking at the request payload tells you what actually left the device.",
      ],
    },
    {
      type: "table",
      caption: "DevTools verification checklist: what local looks like versus upload",
      head: ["Observation in Network tab", "Browser-local tool", "Server upload tool", "Action"],
      rows: [
        ["New requests after choosing file", "None until first-time asset/model cache", "POST to an API endpoint", "Inspect request payload"],
        ["Request body during action", "No PDF bytes; static files only", "Multipart form data containing file", "Treat as cloud upload"],
        ["Request path", "Static asset paths and same-origin scripts", "Third-party or API routes like /api/*", "Check domain and retention policy"],
        ["Working with network disabled", "Completes and downloads", "Fails or hangs", "Prefer local tool for confidential files"],
        ["Output delivery", "Blob download created locally", "Signed URL or server link", "Check if result is stored on server"],
      ],
    },
    {
      type: "callout",
      text: "A page can be partly local and partly remote. A PDF merge may run locally while usage analytics still sends a page-view beacon. That is fine as long as the beacon contains no file content. Check the request payload to separate harmless telemetry from an actual upload.",
    },
    { type: "h2", text: "Compliance scenarios: HR, legal, tax, and medical documents" },
    {
      type: "p",
      text: "Privacy is not abstract when you handle documents for other people. A local browser tool reduces the number of systems that touch a file, which simplifies a compliance review. It does not replace your organization's own policies, but knowing the difference between local and uploaded processing helps you choose the right tool and ask the right vendor questions.",
    },
    {
      type: "p",
      text: "In HR, applicant packets often include resumes, ID scans, and salary details. Merging or reordering pages with a client-side tool keeps applicant documents off third-party servers. In legal, draft contracts and marked-up exhibits are often covered by a confidentiality clause or NDA; removing an uploaded copy from the equation avoids creating an additional custody record. For tax forms, accountant letters, and bank statements, local compression and signing keeps financial identifiers on your machine. For medical documents, the safest path is to avoid unknown upload sites altogether and use tools whose architecture you can verify.",
    },
    {
      type: "p",
      text: "When a vendor tool does require upload, ask four questions before using it: where is the file stored, how long is it retained, who can access it, and is a data processing agreement available. Those answers matter in regulated workflows. Where a browser-local tool fits the task, you can verify the claim in two minutes with the Network panel instead of negotiating a contract.",
    },
    { type: "h2", text: "Step-by-step: choose the safe path for a sensitive PDF" },
    {
      type: "ol",
      items: [
        "Classify the document: is it public, internal, or confidential, and does it contain personal or regulated information?",
        "List the operations you need. Merging packets, compressing for a portal, and adding a visual signature are routine local operations.",
        "Use [Merge PDF](/tools/merge-pdf/) to combine packets, [Compress PDF](/tools/compress-pdf/) for portal size limits, and [Sign PDF](/tools/sign-pdf/) for a visible signature, then run the Network test on each page during a non-sensitive trial.",
        "If the tool needs a capability that only a server can provide, use your organization's approved platform instead of an anonymous upload site.",
        "After processing, close the tab on shared computers, remove test downloads, and verify the final output before delivery.",
      ],
    },
    {
      type: "p",
      text: "The practical takeaway is simple: verify rather than assume. Open the Network tab, watch a test run, and look for an upload. If nothing carries the document, you have the evidence you need; if it does, you know the risk and can decide deliberately. For everyday PDF assembly, compression, and signing, a browser-local workflow keeps the document on your own device. [Merge PDF](/tools/merge-pdf/), [Compress PDF](/tools/compress-pdf/), and [Sign PDF](/tools/sign-pdf/) are built around that model, and the site's privacy policy explains the limited telemetry that never includes file contents.",
    },
  ],
};

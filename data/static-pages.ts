import type { ContentBlock } from "./content-blocks";

export type StaticPageKey = "about" | "privacy" | "terms" | "contact";

export interface StaticPageDef {
  title: { en: string; zh: string };
  description: string;
  updated: string;
  blocks: ContentBlock[];
}

// 白名单信任页正文：纯英文 SSR 内容，内链仅允许指向 63 条白名单路径。
export const STATIC_PAGES: Record<StaticPageKey, StaticPageDef> = {
  about: {
    title: { en: "About Us", zh: "关于 toolconv" },
    description:
      "toolconv is a small, independent collection of free browser-based file, image, PDF, data, and QR tools. Files are processed on your own device wherever possible.",
    updated: "2026-12-23",
    blocks: [
      {
        type: "p",
            text: "toolconv is a deliberately small collection of free browser utilities for PDF, image, data, developer, and QR tasks. There is no account system, newsletter wall, or upload box that secretly sends your file to a server. The public site currently holds 63 maintained pages: 33 browser tools, 5 conversion pages, 15 guides plus a /guides/ index, 4 format comparisons, and the home and trust pages. Every public link resolves, and every tool suits a job completed responsibly in a modern browser.",
      },
      {
        type: "h2",
        text: "What toolconv actually offers today",
      },
      {
        type: "p",
            text: "The tools fall into practical groups. PDF pages compress, merge, split, crop, rotate, reorder, number, watermark, annotate, sign, unlock, and OCR documents; conversion pages use [PDF to Word](/convert/pdf-to-word/), [PDF to JPG](/convert/pdf-to-jpg/), [JPG to PDF](/convert/jpg-to-pdf/), and [HEIC to PDF](/convert/heic-to-pdf/). Image pages cover compression, resizing, cropping, rotation, watermarks, metadata removal, favicons, SVG editing, screenshots, and Instagram grids. Data and developer pages include a [JSON formatter and validator](/tools/json-formatter-validator/), JSON diff, CSV cleanup, SQL formatting, regex testing, JWT decoding, and QR generators. The [compare article](/compare/pdf-vs-word/) explains format trade-offs, and the [PDF compression guide](/guides/how-to-compress-pdf/) shows how to pick settings.",
      },
      {
        type: "p",
            text: "We do not list tools we cannot keep working. Older experiments, duplicate language mirrors, and thin landing pages were retired rather than left to rot. The catalog stays focused on pages we can test and document honestly.",
      },
      {
        type: "h2",
        text: "Why your files stay on your device",
      },
      {
        type: "p",
            text: "The privacy model is architectural, not a footer promise. When you choose a file, the browser hands the page a File or Blob in memory. The tool reads it through the File API, processes bytes locally, and produces a download through an object URL; original bytes never enter a network request to toolconv. Different tools use different engines: pdf-lib edits PDFs, pdf.js parses and renders in a web worker, Tesseract.js runs OCR with WebAssembly, heic2any decodes HEIC, Canvas resizes and encodes images, and FFmpeg compiled to WebAssembly powers video-to-GIF inside a worker. The server serves page shells and JavaScript assets; it never receives your document, image, or text.",
      },
      {
        type: "p",
            text: "Two mechanics matter. Processing code and open-source runtime assets such as WebAssembly modules or OCR language packs may be fetched on first use; those requests carry code to your browser, not your file out. Large jobs are limited by your device's memory and CPU, not a cloud quota. There is no account or email requirement, so we have no profile to tie to your activity. Details appear in the [privacy policy](/privacy/).",
      },
      {
        type: "h2",
        text: "Remote diagnostics and honest exceptions",
      },
      {
        type: "p",
            text: "Not every utility can run offline. The codebase contains a small set of website diagnostic helpers, such as checks for robots.txt, sitemaps, redirects, HTTP headers, TLS certificates, and DNS records. They are not part of the current 50-page lineup; when enabled, they explicitly send only the public URL you enter to a first-party server endpoint for the lookup. They never accept local files, scan private networks, or claim to be local tools. If a future tool needs server processing, we will label it clearly.",
      },
      {
        type: "p",
            text: "Operational telemetry is disclosed too. A lightweight first-party beacon may send anonymous performance measurements and JavaScript error summaries, such as page path, error text, and Core Web Vitals values, so we notice broken releases. It never includes file contents, pasted documents, or tool input text.",
      },
      {
        type: "h2",
        text: "Who maintains the site and what we commit to",
      },
      {
        type: "p",
            text: "toolconv is maintained by a small independent developer team, not a content farm. Our commitments are testable: public pages load as static, readable HTML without JavaScript just to see the explanation; interactive tools disclose real limits; each change passes type checks, conversion-logic unit tests, and a production build; privacy statements match the code. We update pages when behavior changes and remove features that cannot meet that bar.",
      },
      {
        type: "p",
            text: "Browser limits are documented too. Local PDF compression rasterizes pages, making text non-selectable. Browser PDF-to-Word extracts text and page order rather than reconstructing layout. OCR needs proofreading. We state those boundaries on tool pages and in comparisons because trustworthy utilities say when to use another workflow.",
      },
      {
        type: "h2",
        text: "Feedback, corrections, and contact",
      },
      {
        type: "p",
            text: "Bug reports, corrections, accessibility issues, and suggestions that fit the local-processing model are welcome. Email [support@toolconv.com](mailto:support@toolconv.com) or use the [contact form](/contact/). Please do not attach confidential documents; describe the file type and steps instead. We aim to reply within two to three business days and fix material errors promptly. The [terms of service](/terms/) also govern use of the site.",
      },
    ],
  },
  privacy: {
    title: { en: "Privacy Policy", zh: "隐私政策" },
    description:
      "How toolconv handles files, diagnostics, cookies, analytics, and future advertising. Local tools process files in your browser without uploading them.",
    updated: "2026-12-23",
    blocks: [
      {
        type: "p",
        text: "This Privacy Policy explains how toolconv.com handles information when you use our browser tools, read guides, or contact us. It reflects the code running on the site as of the effective date and is not legal advice. Send questions or privacy requests to [support@toolconv.com](mailto:support@toolconv.com) or through the [contact page](/contact/).",
      },
      {
        type: "h2",
        text: "1. Core promise: local tools never upload your files",
      },
      {
        type: "p",
                text: "Every interactive tool in our 50-page public lineup processes input directly in your browser. When you select a PDF, image, spreadsheet, JSON, QR payload, or video, your browser loads it into page memory, runs JavaScript, WebAssembly, Canvas, or Web Worker code locally, and creates a downloadable Blob. File bytes, filenames, extracted text, and outputs are never sent to toolconv servers, stored, or shared with third parties. There is no server queue or retention period for local-tool files because we never receive them.",
      },
      {
        type: "p",
                text: "Because processing runs on your hardware, we cannot recover an undownloaded result, and deleting your download removes the only copy we touched. Large jobs are limited by device memory, not a cloud quota. Any future feature needing server processing will be labelled remote, require explicit action, and be added to this policy first.",
      },
      {
        type: "h2",
        text: "2. Information collected automatically",
      },
      {
        type: "p",
        text: "Our hosting and CDN provider processes standard technical logs to deliver pages and protect the service: IP address, request URL, timestamp, user agent, referrer, and response status. These are used for security, abuse prevention, performance, and troubleshooting, retained per the provider's schedule, and never sold.",
      },
      {
        type: "p",
        text: "A first-party monitoring beacon may also report Core Web Vitals and JavaScript error details: page path, locale, tool slug, metric values, error name, message, stack trace, and a short user agent or referer header. It never includes file contents, tool input text, outputs, or credentials because there are no accounts. Monitoring only detects broken layouts and runtime faults; content blockers may block it without affecting tools.",
      },
      {
        type: "h2",
        text: "3. Cookies and browser storage today",
      },
      {
        type: "p",
                text: "We use one first-party preference cookie named locale to remember your language choice and localStorage for your light or dark theme. These are functional, not tracking cookies, and are not shared. Public pages currently load no Google Analytics, third-party ad script, or AdSense tag. Clearing them in browser settings does not break tools.",
      },
      {
        type: "h2",
        text: "4. Analytics and future Google AdSense advertising",
      },
      {
        type: "p",
        text: "We may add privacy-respecting aggregate analytics later. Before enabling any third-party analytics or advertising code, we will describe the provider, data received, and opt-out here and update the effective date.",
      },
      {
        type: "p",
        text: "If toolconv introduces Google AdSense after meeting its eligibility requirements, Google and third-party vendors may use cookies, including the DoubleClick cookie or similar identifiers, to serve ads based on prior visits to this and other websites. Third-party vendors and ad networks may display ads here. You can opt out of personalised advertising through Google Ads Settings (google.com/settings/ads), aboutads.info/choices, and youronlinechoices.eu.",
      },
      {
        type: "p",
                text: "Where law requires, including the EEA, UK, Switzerland, and applicable U.S. states, we will deploy a consent management platform before non-essential ad cookies are set. Ad scripts stay blocked until you consent, and you can withdraw consent anytime through a persistent cookie settings link. In California and other states with comprehensive laws, we honour Global Privacy Control as an opt-out of sale or sharing and do not sell personal information. ads.txt lists authorised sellers; no ad code is active today.",
      },
      {
        type: "h2",
        text: "5. Third-party services and open-source assets",
      },
      {
        type: "p",
        text: "Pages load JavaScript libraries and open-source runtime assets such as WebAssembly codecs or OCR language data. Those requests deliver code or models to your browser; your file stays local. Some assets come from a content delivery network whose servers see standard request data such as your IP and user agent. We embed no social plug-ins, comment systems, or cross-site trackers.",
      },
      {
        type: "h2",
        text: "6. Your privacy rights (GDPR, UK GDPR, CCPA/CPRA)",
      },
      {
        type: "p",
        text: "Depending on your residence, you may request access to personal information we hold, correction, deletion, portability, restriction, objection, withdrawal of consent, or appeal of a refusal. California residents may request disclosure, deletion, or correction and opt out of sale or sharing; we do not sell personal information. Our legal bases are legitimate interests in operating and securing the site, consent for non-essential cookies or ads where required, and legal compliance.",
      },
      {
        type: "p",
        text: "Local tools send us no files and there are no accounts, so we often hold little linked information beyond technical logs and email you send. To exercise rights, email [support@toolconv.com](mailto:support@toolconv.com) with enough detail. We may verify your request and will respond within statutory deadlines. You may also complain to your data protection authority.",
      },
      {
        type: "h2",
        text: "7. Children, retention, and changes",
      },
      {
        type: "p",
                text: "toolconv is a general-purpose utility site not directed to children under 13 or the minimum age in your jurisdiction; we do not knowingly collect their personal data. Server logs are kept only as long as needed for security and operations, and support emails only to resolve requests and meet legal duties. We may update this policy as the site changes, posting revisions here with a new date. See also our [terms of service](/terms/) and [about page](/about/).",
      },
    ],
  },
  terms: {
    title: { en: "Terms of Service", zh: "服务条款" },
    description:
      "Terms governing use of toolconv: acceptable use, no-warranty limits, intellectual property, liability, and contact information.",
    updated: "2026-12-23",
    blocks: [
      {
        type: "p",
        text: "These Terms of Service govern your access to and use of toolconv.com, including the browser tools, conversion pages, guides, and comparison articles. By using the site you agree to these terms; if you do not agree, please do not use the site. These terms are general guidance and not legal advice. Questions can be sent to [support@toolconv.com](mailto:support@toolconv.com).",
      },
      {
        type: "h2",
        text: "Acceptance and permitted use",
      },
      {
        type: "p",
        text: "You may use toolconv for personal, professional, and internal business tasks without paying or creating an account, subject to these terms and applicable law. You are responsible for the files you process, the outputs you generate, and how you distribute them. Because browser-side tools run on your device, you should keep your own backups of important originals and verify outputs before relying on them.",
      },
      {
        type: "h2",
        text: "Acceptable use",
      },
      {
        type: "p",
        text: "You agree to use the site lawfully and responsibly. You must not process files you do not own or have permission to modify, including removing password protection from documents or bypassing restrictions without authorisation. You must not upload or transmit malware, illegal content, material that infringes intellectual property or privacy rights, or content you are prohibited from handling under your own laws or confidentiality duties. You must not attempt to probe, disrupt, overload, or gain unauthorised access to the site, its hosting infrastructure, or related endpoints; scrape the site in a way that degrades service; bypass rate limits; or misrepresent your identity or affiliation.",
      },
      {
        type: "h2",
        text: "Browser tools run on your device",
      },
      {
        type: "p",
        text: "Local tools process files inside your browser. That means we cannot recover lost outputs, retrieve files from your device, or guarantee that a result survives a browser crash, closed tab, low memory warning, or operating-system restart. Download and inspect results before clearing the page. Features that require a remote request, such as URL diagnostics or a contact form that opens your mail application, behave as described in their interface. [Sign PDF](/tools/sign-pdf/) adds a visible typed or image signature rather than a certificate-based digital signature, and [Unlock PDF](/tools/unlock-pdf/) is intended only for documents you are authorised to access. Those tools do not provide legal or professional advice.",
      },
      {
        type: "h2",
        text: "No warranty and accuracy limits",
      },
      {
        type: "p",
        text: "The site and all tools are provided on an as-is and as-available basis without warranties of any kind, whether express or implied, to the fullest extent permitted by law. We do not warrant that conversion, compression, OCR, formatting, or validation will be accurate, complete, error-free, or suitable for a particular purpose. Automated processing introduces known limits: compression can reduce readability, PDF-to-Word extraction may lose layout, OCR can misread names and numbers, and metadata removal changes file contents. You are solely responsible for reviewing results and for compliance obligations that apply to your documents.",
      },
      {
        type: "h2",
        text: "Your content and intellectual property",
      },
      {
        type: "p",
        text: "You retain all rights to files and content you process with toolconv. We do not claim ownership of your inputs or outputs, and local tools do not transmit them to us. The toolconv name, logo, website design, original text, and original code are owned by toolconv or its licensors and are protected by applicable intellectual property laws. We grant you a limited, non-exclusive, revocable licence to use the site for its intended purpose. You may not copy, resell, mirror, or systematically republish our tools or editorial content without written permission. Open-source dependencies remain under their own licences. If you send suggestions or feedback, you grant us a non-exclusive, perpetual, royalty-free licence to use them to improve the service without obligation to you.",
      },
      {
        type: "h2",
        text: "Third-party links and advertising",
      },
      {
        type: "p",
        text: "The site may link to third-party websites or open-source projects for reference. We do not control those destinations and are not responsible for their content, availability, or privacy practices. If advertising is introduced in the future, ads will be labelled or otherwise distinguishable, and the [privacy policy](/privacy/) will describe the relevant cookies and consent controls. You can also disable or configure JavaScript and tracking protections in your browser without losing access to the explanatory text on these pages.",
      },
      {
        type: "h2",
        text: "Limitation of liability",
      },
      {
        type: "p",
        text: "To the maximum extent permitted by applicable law, toolconv and its maintainers are not liable for any indirect, incidental, special, consequential, exemplary, or punitive damages, or for loss of data, profits, revenue, goodwill, or business opportunity arising from or connected with your use of, or inability to use, the site or its tools. To the same extent, our total aggregate liability for all claims relating to the site will not exceed the greater of the amount you paid us to use the service during the twelve months before the claim (which is zero for free use) or USD 10. Some jurisdictions do not allow certain exclusions or limitations, so these limitations apply only to the extent permitted; nothing in these terms limits rights you have under mandatory consumer protection law.",
      },
      {
        type: "h2",
        text: "Governing law, disputes, and changes",
      },
      {
        type: "p",
        text: "These terms are governed by the laws of the country and state in which the site operator maintains its principal place of business, without regard to conflict-of-laws rules. Before bringing a formal claim, please contact [support@toolconv.com](mailto:support@toolconv.com) so we can try to resolve the matter informally. If you are a consumer, you may also rely on any mandatory rights and courts available in your country of residence. If any provision of these terms is held unenforceable, the remaining provisions remain in effect. We may update these terms as the site evolves; the revised version becomes effective when posted with a new date, and continued use after that date constitutes acceptance. You can review our [privacy policy](/privacy/) and [about page](/about/), or reach us through the [contact page](/contact/).",
      },
    ],
  },
  contact: {
    title: { en: "Contact Us", zh: "联系 toolconv" },
    description:
      "Reach the toolconv team by email at support@toolconv.com or with the browser-side contact form. We reply to most messages within two to three business days.",
    updated: "2026-12-23",
    blocks: [
      {
        type: "p",
        text: "Need help with a tool, spotted a factual error, or have a privacy request? Email the team directly at [support@toolconv.com](mailto:support@toolconv.com). A real person reads the mailbox; there is no chat bot or ticket maze. We normally reply within two to three business days, and privacy or deletion requests are handled within the periods required by applicable law.",
      },
      {
        type: "h2",
        text: "What to include in a message",
      },
      {
        type: "p",
        text: "For a bug report, tell us the exact tool page you were using, your browser and operating system, the file type and approximate file size, the steps you took, what happened, and what you expected. Error text or a screenshot helps, but redact personal information first. Please do not attach confidential contracts, medical records, ID documents, or the original file itself: if a tool ran locally we cannot access your copy anyway, and a short description is usually enough for us to reproduce the problem with a test file.",
      },
      {
        type: "ul",
        items: [
          "Broken tool or incorrect output: include the page URL, browser, file type, and exact error message if one appeared.",
          "Correction to a comparison article or guide: cite the paragraph and the technical detail you believe is inaccurate.",
          "Tool suggestion: mention the real task, whether the processing can happen fully in the browser, and why existing tools do not cover it.",
          "Privacy request: describe the right you want to exercise and your country or state so we can review the applicable process.",
          "Partnership or media enquiry: explain the relevant audience and how the tool would be featured; we do not accept paid link placements.",
        ],
      },
      {
        type: "h2",
        text: "Using the browser-side contact form",
      },
      {
        type: "p",
        text: "The form below does not submit data to a toolconv server. When you press the button, your browser builds a pre-addressed email to support@toolconv.com with your subject and message filled in, then opens your default mail application. Nothing is stored or sent until you press Send in that mail application. If your device has no configured mail client, copy the address shown on the form and send the message from any email account. We will confirm receipt only by replying to the email address you provide.",
      },
      {
        type: "h2",
        text: "What we cannot do",
      },
      {
        type: "p",
        text: "Because browser tools never upload your files, we cannot retrieve a lost conversion, restore an overwritten download, or read the document you were working on. We also cannot help bypass passwords or restrictions on documents you are not authorised to open, provide legal advice, or guarantee that OCR and format conversions will be error-free. For more on how the site handles data, read the short explanation on the [about page](/about/), the [privacy policy](/privacy/), and the [terms of service](/terms/).",
      },
    ],
  },
};

export function getStaticPageTitle(page: StaticPageKey, locale: "en" | "zh") {
  return STATIC_PAGES[page].title[locale];
}

export function getStaticPageDescription(page: StaticPageKey) {
  return STATIC_PAGES[page].description;
}

// 指南正文：Organize a PDF Before Sending a Contract: Page Order, Numbers, and Signatures
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  "slug": "organize-pdf-before-sending-contract",
  "title": "Organize a PDF Before Sending a Contract: Page Order, Numbers, and Signatures",
  "navLabel": "Organize a Contract PDF",
  "description": "A pre-send checklist for contract packets: fix page order, remove blank pages, add page numbers and signatures locally, and verify the final PDF before delivery.",
  "cluster": "pdf",
  "author": "toolconv Editorial Team",
  "published": "2026-12-23",
  "updated": "2026-12-23",
  "readingMinutes": 7,
  "targetTools": [
    "/tools/organize-pdf/",
    "/tools/merge-pdf/",
    "/tools/page-numbers/",
    "/tools/sign-pdf/"
  ],
  "blocks": [
    {
      "type": "p",
      "text": "A contract packet is judged before anyone reads the first clause. If Exhibit B appears before Exhibit A, a blank scan sits between pages, or the signature page is sideways, the recipient has to stop and ask you to resend. Cleaning up the packet is a five-minute job when you do it in a fixed order, and it avoids delays that are hard to recover once a deadline is close."
    },
    {
      "type": "p",
      "text": "This guide covers the pre-send contract packet checklist, how to add page numbers and signatures locally to keep an NDA-covered document on your device, and how to flatten and verify the final file before it leaves your hands."
    },
    {
      "type": "h2",
      "text": "Pre-send contract packet checklist: page order, blank pages, and orientation"
    },
    {
      "type": "p",
      "text": "Before touching a PDF tool, lay out the intended packet structure on paper or in a simple note. Most contracts follow the same skeleton: cover or title page, main agreement, schedules and exhibits in their referenced order, then signature pages and any required forms. Write down the exact order and the source file for each part. This short plan prevents the most common error, which is merging files in the order they happen to sit in a downloads folder."
    },
    {
      "type": "p",
      "text": "When you already have one combined PDF and only need to reorder or remove pages, use [Organize PDF](/tools/organize-pdf/). It takes a comma-separated page order such as 1, 3, 2, 4-6 and rebuilds the document in that exact sequence. It also offers presets for the original order, reverse order, odd pages, and even pages. Each page can appear only once, so if the original contains duplicates you need to pick the copy you want before running the tool."
    },
    {
      "type": "table",
      "caption": "Common packet defects and the fix to apply before sending",
      "head": [
        "Check",
        "Typical defect",
        "Fix",
        "Where to do it"
      ],
      "rows": [
        [
          "Page order",
          "Exhibit pages before the main agreement, or pages out of sequence",
          "List the desired page numbers in order and rebuild the PDF",
          "[Organize PDF](/tools/organize-pdf/)"
        ],
        [
          "Blank pages",
          "Scanner blank pages, separator sheets, back sides of duplex scans",
          "Omit those page numbers from the page order sequence",
          "[Organize PDF](/tools/organize-pdf/)"
        ],
        [
          "Duplicates",
          "The same signature page appears twice after a re-scan",
          "Keep only the intended occurrence in the sequence",
          "[Organize PDF](/tools/organize-pdf/)"
        ],
        [
          "Orientation",
          "A scanned exhibit is sideways or upside down",
          "Rotate the source in your scanner app or PDF viewer, then re-import the corrected page",
          "Source app before organizing"
        ],
        [
          "Multiple source files",
          "Main agreement and exhibits are separate attachments",
          "Combine them in the planned order before numbering and signing",
          "[Merge PDF](/tools/merge-pdf/)"
        ],
        [
          "Page numbers",
          "No numbering, or numbers restart on exhibits",
          "Add continuous numbering with a consistent position and format",
          "[Add Page Numbers](/tools/page-numbers/)"
        ],
        [
          "Signature",
          "Unsigned signature block or signature on the wrong page",
          "Apply signature on the intended page and verify position and date",
          "[Sign PDF](/tools/sign-pdf/)"
        ]
      ]
    },
    {
      "type": "code",
      "language": "text",
      "caption": "Recommended packet order and step sequence",
      "code": "1. Merge sources        -> Merge PDF (planned order)\n2. Reorder / drop blanks -> Organize PDF (page sequence)\n3. Number continuously  -> Add Page Numbers (bottom-center, 1 / N)\n4. Apply signature      -> Sign PDF (correct page only)\n5. Verify & flatten      -> open in second viewer, check every page\n\nExample order: 1-3, 5, 7, 8-12  (skips blank pages 4 and 6)"
    },
    {
      "type": "p",
      "text": "Check orientation before you start numbering. If a page is sideways, fix it in the source application or scanner export and import the corrected file again; numbering and signing are easier once the page geometry is stable. Flipping a page after you add page numbers can leave the number rotated with the page or outside the visible area. When you merge separate files with [Merge PDF](/tools/merge-pdf/), select them in the exact order the final packet should read, then run the merged file through [Organize PDF](/tools/organize-pdf/) if any pages still need to move or be removed."
    },
    {
      "type": "p",
      "text": "Remove blank pages deliberately rather than relying on automatic detection. A page with a single handwritten note or a faint stamp is not blank, and scanners often treat a light page as empty. Scroll through thumbnails first, note the page numbers that are truly blank, and omit only those numbers from the sequence. After rebuilding, check that the new page count matches your plan and that no clause has been cut off at a page boundary."
    },
    {
      "type": "p",
      "text": "Give the final packet a predictable name and note what changed between versions. If the agreement references exhibits by letter or number, check that visible labels match the text and that the table of contents points to the right pages after blanks are removed."
    },
    {
      "type": "h2",
      "text": "Adding page numbers and signatures locally to protect NDA confidentiality"
    },
    {
      "type": "p",
      "text": "Contracts frequently fall under an NDA or a confidentiality clause before they are signed. Uploading the draft to an unknown online service to add page numbers is a poor first step, even if the service promises deletion. Browser-local tools do the edits on your own device, which keeps the document out of a third-party upload queue. ToolConv's PDF organizers, page-number tool, and signature tool all run in the browser; you can confirm this by checking the network panel while the tool processes the file."
    },
    {
      "type": "h3",
      "text": "Add page numbers after the packet order is final"
    },
    {
      "type": "p",
      "text": "Open [Add Page Numbers](/tools/page-numbers/) only after the merged and organized packet is final. Choose a position that will not collide with clause text, headers, or signatures: bottom-center is the usual default for contracts, while bottom-right is common when the left edge is used for initials. Pick a format that suits cross-references: plain digits, \"Page 1\", \"1 / N\", or \"- 1 -\". The \"1 / N\" format is the most useful for a multi-exhibit packet because a reviewer can immediately see whether a page is missing."
    },
    {
      "type": "p",
      "text": "Set the starting number intentionally. Most packets should start at 1, but if you are numbering an excerpt or an exhibit that follows a numbered agreement, adjust the starting number so the printed page matches the packet's table of contents. Keep the font size legible when printed but smaller than the body text, typically around 10 points, and leave the color black unless your brand guidelines require otherwise. Export the numbered file and inspect the first page, a middle page, and the final page before moving on."
    },
    {
      "type": "h3",
      "text": "Apply signatures without uploading the contract"
    },
    {
      "type": "p",
      "text": "Open [Sign PDF](/tools/sign-pdf/) with the numbered packet. You can use a typed signature or an image of a handwritten signature. A typed signature is fine for internal drafts and initialled pages; an image looks better on a final execution copy. Choose the page scope carefully: apply to a single page for a signature block, or to all pages when initials are required on every page. Place the signature at bottom-right (or wherever the signature block sits), set the size and opacity so it does not obscure text, and turn on the date if the recipient expects one."
    },
    {
      "type": "p",
      "text": "Check the page number scope before committing: putting a signature image on all pages when only the final page needs it is a common and embarrassing mistake. Sign only after all page movement is finished, because changing page order afterward would move the signature relative to the clause it approves. Also remember that a visual signature applied in a browser tool is not the same thing as a certified electronic signature (such as a qualified eIDAS signature or a PAdES-sealed signature). If the contract requires a cryptographic signature with a certificate or audit trail, use the e-signature platform specified in the contract rather than a drawn signature."
    },
    {
      "type": "p",
      "text": "For initials on every page, a smaller signature image at the bottom margin works better than a full-size signature block, and it should not cover any text. If two parties sign, leave enough blank space in the signature block for the counterparty's name, title, and date, or send a clean unsigned copy after your own review rather than squeezing both signatures onto one line. When a witness or notary also needs to sign, add a separate signature page to the packet before you finalize the page order, then number and sign the completed set. Review the signed copy at normal zoom and at print size, because a faint signature can look fine on screen and nearly disappear on paper."
    },
    {
      "type": "h3",
      "text": "Run the workflow in the right order"
    },
    {
      "type": "ol",
      "items": [
        "Collect and merge the source files in the intended order with [Merge PDF](/tools/merge-pdf/).",
        "Remove blank or duplicate pages and reorder as needed with [Organize PDF](/tools/organize-pdf/).",
        "Inspect orientation and page count, then add continuous page numbers with [Add Page Numbers](/tools/page-numbers/).",
        "Apply the signature and date to the correct page with [Sign PDF](/tools/sign-pdf/).",
        "Download the final file and run the verification checks in the next section."
      ]
    },
    {
      "type": "h2",
      "text": "Flattening and final file verification"
    },
    {
      "type": "p",
      "text": "Flattening means merging annotations, form fields, comments, and layers into the visible page content so the document looks the same everywhere. A flattened PDF cannot have a recipient accidentally move a signature field, leave a comment hidden, or open a document with a disabled font set. Tools that draw signatures and page numbers onto pages produce a visual result that prints consistently, but if the source document contains fillable form fields, sticky notes, or layers from a design app, export a flattened copy from that source application first. Then rebuild the packet with the cleaned pages."
    },
    {
      "type": "p",
      "text": "After flattening and finalizing the packet, open the downloaded file in a second viewer and run this verification pass:"
    },
    {
      "type": "ul",
      "items": [
        "Page count matches the planned packet, and exhibit pages appear in the order referenced by the agreement.",
        "No blank pages remain, and no page was accidentally dropped when removing duplicates.",
        "Every page is upright, not cropped, and has the same orientation as the rest of the packet.",
        "Page numbers are continuous, start at the intended value, and sit inside the visible page margin on every page.",
        "The signature appears on the correct page, is legible, does not cover clause text, and has a date if required.",
        "Zoom to 150–200 percent on the signature page and any tables to check that details survived the PDF export.",
        "Check the filename, file size, and that the document opens without warnings; rename it to something clear such as \"Contract_Packet_Signed_v2.pdf\".",
        "Print preview the packet or check it on a second device if the recipient will print and sign it by hand."
      ]
    },
    {
      "type": "p",
      "text": "Keep an untouched master copy before you add signatures or page numbers. If a clause changes during negotiation, you can rebuild the packet from the clean source instead of trying to erase a signature from the PDF. When the packet is final, send the flattened, verified file through the channel required by the contract, and keep the original plus a copy of what was sent for your records. A few minutes of checking before sending is far cheaper than resending a contract after a counterparty has already started reviewing the wrong version."
    }
  ]
};

// 指南正文：Clean and Merge Large CSV Files Without Excel Crashing
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "clean-and-merge-large-csv-without-excel-crash",
  title: "Clean and Merge Large CSV Files Without Excel Crashing",
  navLabel: "Clean & Merge Large CSV",
  description:
    "Understand why Excel mangles UTF-8 text, leading zeros, and million-row exports, then inspect, merge, deduplicate, and export clean UTF-8 CSV in the browser while fixing delimiter and quoting errors.",
  cluster: "data",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 9,
  targetTools: ["/tools/csv-viewer/", "/tools/csv-merge/", "/tools/csv-remove-duplicates/"],
  blocks: [
    {
      type: "p",
      text: "CSV looks like the simplest data format, yet it causes some of the most frustrating cleanup sessions. Excel opens a UTF-8 export with garbled non-English characters, strips leading zeros from ZIP codes and invoice numbers, truncates long IDs into scientific notation, or freezes on a file with more than a million rows. Meanwhile, a quoted field containing a comma can shift every column after it.",
    },
    {
      type: "p",
      text: "This guide explains why Excel mangles CSV files, walks through a browser-local workflow to inspect, merge, deduplicate, and export clean UTF-8 data, and gives a troubleshooting table for delimiter and quote-escaping errors. The tools used here are [CSV Viewer](/tools/csv-viewer/), [CSV Merge](/tools/csv-merge/), and [CSV Remove Duplicates](/tools/csv-remove-duplicates/), all of which process files in your browser.",
    },
    { type: "h2", text: "Why Excel mangles UTF-8, leading zeros, and million-row CSVs" },
    {
      type: "p",
      text: "Excel is a spreadsheet application, not a CSV editor. When you double-click a .csv file, Excel guesses the delimiter, encoding, and cell types before displaying anything. On many Windows locales it assumes a legacy encoding such as Windows-1252 or GBK instead of UTF-8, which turns non-English characters into mojibake. It also parses values heuristically: '00123' becomes the number 123, a 16-digit ID can lose trailing digits after Excel's 15-digit precision limit, dates are reinterpreted by locale, and formulas begin with =, +, -, or @ can be evaluated. When you save back to CSV, those display transformations are written to disk, permanently damaging the data.",
    },
    {
      type: "p",
      text: "Row limits are a separate problem. Excel worksheets cap at 1,048,576 rows, and CSV import may split or truncate beyond that. File size and memory also matter: loading a 1.5 GB CSV into Excel can freeze a laptop for many minutes or crash outright. For data inspection, merging, and simple deduplication, a browser-based CSV tool streams or parses text without applying cell type coercion, so values stay exactly as written.",
    },
    {
      type: "table",
      caption: "What Excel changes versus what browser CSV tools preserve",
      head: ["Data pattern", "Common Excel behavior", "Browser CSV tool behavior", "How to protect data"],
      rows: [
        ["UTF-8 non-English text", "Mojibake if opened by double-click on a legacy locale", "Reads and exports UTF-8 as-is", "Use UTF-8 export and avoid Excel round-trips"],
        ["Leading zeros (ZIP, SKU)", "'00123' becomes 123", "Kept as literal text 00123", "Inspect in [CSV Viewer](/tools/csv-viewer/) before export"],
        ["Long numeric IDs", "Precision loss after 15 digits; scientific notation", "String preserved exactly", "Never open and re-save long IDs in Excel"],
        ["Dates and booleans", "Reinterpreted by locale; 'true' may become TRUE", "Original text preserved", "Normalize date strings explicitly in your pipeline"],
        ["Fields with commas or quotes", "Usually parsed correctly if quoted; manual edits can break quoting", "Parser respects RFC 4180 quoting", "Check that quoted fields remain balanced"],
        ["More than 1M rows", "Truncated or refused at worksheet limit", "Handle large files limited mostly by browser memory", "Split inputs or use a stream-friendly tool for huge files"],
        ["Formulas starting with = or +", "May be evaluated and rewritten", "Treated as plain text", "Keep untrusted CSV out of spreadsheet auto-evaluation"],
      ],
    },
    {
      type: "p",
      text: "The safe habit is: use Excel for analysis only after importing with explicit UTF-8 encoding and setting ID columns to Text, and never use Excel as the intermediate save step for a CSV you plan to merge or feed into another system. Keep the exchange format as clean text.",
    },
    { type: "h2", text: "Step-by-step browser workflow: inspect, merge, deduplicate, export UTF-8" },
    {
      type: "p",
      text: "A reliable cleanup starts with inspection. Before combining files, confirm they actually share the same header, delimiter, encoding, and column order. Merging mismatched headers creates columns full of empty cells and silent data loss. The workflow below uses local browser tools throughout; the file bytes never leave your device.",
    },
    { type: "h3", text: "1. Inspect each file first" },
    {
      type: "p",
      text: "Open [CSV Viewer](/tools/csv-viewer/) and load one source file. Check the first rows to see whether the separator is a comma, semicolon, or tab. Look for a header row, confirm that quoted fields with commas are parsed as one cell, and verify that leading zeros and non-English characters appear correctly. Count the columns and note any trailing empty column caused by a stray delimiter at line ends. Repeat for every input file before merging.",
    },
    { type: "h3", text: "2. Merge files with consistent headers" },
    {
      type: "p",
      text: "Open [CSV Merge](/tools/csv-merge/) and add all files. If headers differ by case or extra spaces, fix them in the source first or map columns deliberately. Decide whether the merged output should include a header row only once or one per file; for downstream imports, one header at the top is usually correct. Review the merge preview to confirm row counts add up and no file was omitted. For files with different columns, merge only on shared columns or normalize the header order beforehand.",
    },
    { type: "h3", text: "3. Remove duplicates deliberately" },
    {
      type: "p",
      text: "Open [CSV Remove Duplicates](/tools/csv-remove-duplicates/) with the merged file. Decide which columns define identity: duplicate detection on every column will keep rows that differ only in a timestamp, while keying on email or order id may remove legitimate repeat purchases. Review a sample of removed rows before exporting, and keep the original merged file as a fallback. If a file contains exact duplicate rows from a retry or copy-paste, full-row matching is usually the right setting.",
    },
    { type: "h3", text: "4. Export UTF-8 and verify outside the browser" },
    {
      type: "p",
      text: "Download the cleaned file and open it with a plain-text editor or [CSV Viewer](/tools/csv-viewer/) again, not Excel. Confirm the header appears once, non-English text displays correctly, leading zeros are intact, and the row count matches expectations. Most browser CSV exports are UTF-8 without BOM; some spreadsheet importers prefer a BOM to detect encoding. If a specific downstream system needs a BOM, add that as a final explicit step rather than guessing.",
    },
    {
      type: "table",
      caption: "Troubleshooting: delimiter, quoting, and encoding symptoms",
      head: ["Symptom", "Likely cause", "Exact fix"],
      rows: [
        ["All data appears in one column", "File uses semicolons or tabs, not commas", "Detect delimiter and re-open with the correct separator in [CSV Viewer](/tools/csv-viewer/)"],
        ["Columns shift after one row", "Unquoted comma inside a field value", "Quote fields containing commas and double internal quotes per RFC 4180"],
        ["Quoted field splits into multiple lines", "Unbalanced quote or raw newline inside quotes", "Keep newlines inside quotes paired correctly; remove stray quote characters"],
        ["Non-English text looks garbled", "UTF-8 opened as legacy encoding", "Read and export as UTF-8; avoid double-clicking the file in Excel"],
        ["Leading zeros disappear after cleanup", "Spreadsheet coercion, not the CSV tool", "Inspect and edit as plain text; format ID columns as text if Excel is required"],
        ["Duplicate removal drops too many rows", "Dedupe keyed on all columns or wrong column choice", "Choose identity columns consciously; compare a sample of removed rows"],
        ["Merged file has many blank columns", "Input headers differ in name, order, or whitespace", "Normalize headers before merging or map columns explicitly"],
      ],
    },
    {
      type: "code",
      language: "text",
      caption: "RFC 4180 quoting rules illustrated",
      code: `Valid CSV:
id,email,note
001,A,"Hello, world"
002,B,"She said ""ok"""
003,C,"Line one
Line two"

Rules:
- Separator is a comma by default.
- Wrap a field in double quotes if it contains comma, quote, or newline.
- Escape a literal double quote by doubling it: "" inside a quoted field.
- Header row is optional but recommended when merging files.
- Keep encoding UTF-8 without BOM unless a target system requires BOM.`,
    },
    {
      type: "p",
      text: "Delimiter mismatch is more common than encoding trouble. European Excel exports often use semicolons because the comma is a decimal separator, while JSON-to-CSV scripts usually write commas. If a file opens with every row in column A, check for semicolon or tab delimiters and set the delimiter explicitly rather than replacing punctuation with find-and-replace, which can corrupt quoted content.",
    },
    { type: "h2", text: "Practical guardrails for large files" },
    {
      type: "ul",
      items: [
        "Split exports by month or region if a file is too large for your browser's memory; process controllable chunks instead of one giant file.",
        "Work on copies and keep the original exports in a read-only archive folder with dates in the filename.",
        "Use a consistent filename convention such as 'orders_2026-12_clean.csv' so downstream teammates can tell raw and cleaned files apart.",
        "Keep a short manifest with row counts before and after each step (inspect, merge, deduplicate). It makes anomalies obvious immediately.",
        "Avoid opening cleaned CSVs in Excel just to 'take a quick look' before handing them to a database or import script; viewing should use a text-safe viewer.",
        "If a downstream tool requires specific quoting or line endings, document that requirement once and apply it as a final export step.",
      ],
    },
    {
      type: "callout",
      text: "Do not use Excel's 'Save As CSV' as a conversion step for files containing IDs, phone numbers, non-English names, or more than a million rows. Any cleanup you do in Excel can silently rewrite those values before the next step sees them.",
    },
    { type: "h2", text: "When to use which tool: a quick checklist" },
    {
      type: "ol",
      items: [
        "Open each raw file in [CSV Viewer](/tools/csv-viewer/) and confirm header, delimiter, encoding, and column count.",
        "Normalize headers in your source files or a text editor if they differ across exports.",
        "Combine files in the intended order with [CSV Merge](/tools/csv-merge/) and check the merged row count.",
        "Remove exact duplicates, or choose key columns carefully, with [CSV Remove Duplicates](/tools/csv-remove-duplicates/).",
        "Re-open the cleaned result in [CSV Viewer](/tools/csv-viewer/) and compare sample rows, leading zeros, and non-English text against the originals.",
        "Export the final UTF-8 file, rename it clearly, and archive the originals. Share the cleaned file directly with the system that needs it instead of passing it through Excel.",
      ],
    },
    {
      type: "p",
      text: "Large CSV work is predictable once you respect the format: inspect before merging, keep IDs as text, control delimiters and quoting, and avoid spreadsheet round-trips. Browser-local tools make the workflow quick and private: [CSV Viewer](/tools/csv-viewer/) for checking raw data, [CSV Merge](/tools/csv-merge/) for combining exports, and [CSV Remove Duplicates](/tools/csv-remove-duplicates/) for cleanup. Your rows stay on your device, and the exported UTF-8 file arrives intact for the next system.",
    },
  ],
};

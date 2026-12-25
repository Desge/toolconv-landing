// 指南正文：Fix Common JSON Syntax Errors (With Broken vs Fixed Examples)
// 内链仅允许指向本指南 targetTools 中列出的白名单路径。
import type { Guide } from "../guides-types";

export const guide: Guide = {
  slug: "fix-common-json-syntax-errors",
  title: "Fix Common JSON Syntax Errors: 8 Parse Failures With Broken and Fixed Examples",
  navLabel: "Fix JSON Syntax Errors",
  description:
    "Fix the eight most common JSON parse errors with broken and corrected snippets, learn how to diff two API payloads cleanly, and avoid JSON, JSONC, and YAML pitfalls.",
  cluster: "dev",
  author: "toolconv Editorial Team",
  published: "2026-12-23",
  updated: "2026-12-23",
  readingMinutes: 9,
  targetTools: ["/tools/json-formatter-validator/", "/tools/json-diff/", "/compare/json-vs-yaml/"],
  blocks: [
    {
      type: "p",
      text: "JSON has only a few rules, yet a single stray comma, smart quote, or invisible character can make an entire API request fail with a generic parse error. The good news is that almost every failure falls into one of a small set of patterns, and each has a precise fix you can verify in seconds.",
    },
    {
      type: "p",
      text: "This guide covers the eight most common JSON syntax errors with broken and fixed snippets, shows how to compare two API payloads without drowning in formatting noise, and explains the differences between JSON, JSONC, and YAML. You can validate and format snippets locally in [JSON Formatter & Validator](/tools/json-formatter-validator/), compare revisions with [JSON Diff](/tools/json-diff/), and review the broader format trade-offs in [JSON vs YAML](/compare/json-vs-yaml/).",
    },
    { type: "h2", text: "Top 8 JSON parse errors: broken vs fixed" },
    {
      type: "p",
      text: "Each example below shows input that fails strict JSON.parse and the minimal corrected version. Copy a failing payload into [JSON Formatter & Validator](/tools/json-formatter-validator/) and fix the first reported error, then reformat. Fixing errors from the top down prevents confusion from stacked syntax issues.",
    },
    { type: "h3", text: "1. Trailing commas in objects and arrays" },
    {
      type: "code",
      language: "json",
      caption: "Broken: trailing comma after last property and last array item",
      code: `{
  "name": "Ada",
  "roles": ["admin", "editor",],
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: remove commas before } and ]",
      code: `{
  "name": "Ada",
  "roles": ["admin", "editor"]
}`,
    },
    {
      type: "p",
      text: "JavaScript object literals allow trailing commas, and many editors add them on save, so this is the most common copy-paste error. Strict JSON forbids a comma before a closing brace or bracket. Check the last line of every nested object when a parse error points near the end of the file.",
    },
    { type: "h3", text: "2. Single quotes or unquoted keys" },
    {
      type: "code",
      language: "json",
      caption: "Broken: JavaScript-style single quotes and bare keys",
      code: `{
  name: 'Ada',
  'active': true
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: double-quoted keys and string values",
      code: `{
  "name": "Ada",
  "active": true
}`,
    },
    {
      type: "p",
      text: "JSON strings and property names must use double quotes. Single quotes, backtick template strings, and unquoted keys are valid in JavaScript object literals but fail in JSON parsers. Also escape any double quote inside a string value with a backslash, such as 'She said \\\"hello\\\"'. If your data came from a config file or script, convert it to strict JSON before sending it over an API boundary.",
    },
    { type: "h3", text: "3. UTF-8 BOM at the start of a file" },
    {
      type: "code",
      language: "text",
      caption: "Broken: invisible UTF-8 BOM bytes at the start of the payload",
      code: `EF BB BF 7B 0D 0A 20 20 22 6E 61 6D 65 22 ...
(BOM appears before the opening { character)`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: save without BOM as UTF-8",
      code: `{
  "name": "Ada"
}`,
    },
    {
      type: "p",
      text: "A byte-order mark inserted by Windows Notepad or an export script can cause a parser to report an unexpected character on line 1 column 1, even though the visible text looks correct. Save the file as UTF-8 without BOM, or strip the first three bytes if they equal EF BB BF. Browser-based validators usually show the invisible character in the error detail, which is a quick clue.",
    },
    { type: "h3", text: "4. Unescaped newlines or tabs inside strings" },
    {
      type: "code",
      language: "json",
      caption: "Broken: literal line break inside a JSON string",
      code: `{
  "note": "Line one
Line two"
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: encode newlines as \\n and tabs as \\t",
      code: `{
  "note": "Line one\\nLine two"
}`,
    },
    {
      type: "p",
      text: "JSON strings cannot contain raw control characters such as line breaks, carriage returns, or tabs. Use the escape sequences \\n, \\r, and \\t inside the string. If a multi-line text block from a log or email was pasted directly into a JSON field, this is very often the cause.",
    },
    { type: "h3", text: "5. Comments in JSON" },
    {
      type: "code",
      language: "json",
      caption: "Broken: // and /* */ comments are not valid JSON",
      code: `{
  // user id from auth service
  "userId": 42, /* temporary */
  "active": true
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: remove comments or use a JSONC-aware tool for config files",
      code: `{
  "userId": 42,
  "active": true
}`,
    },
    {
      type: "p",
      text: "Strict JSON does not allow comments. Config formats such as tsconfig.json and VS Code settings accept JSON with comments and trailing commas (JSONC), but API payloads, package.json, and data exports do not. If you archive a commented config, store it with a .jsonc extension or remove comments before any strict parser sees it.",
    },
    { type: "h3", text: "6. Missing comma between properties or array items" },
    {
      type: "code",
      language: "json",
      caption: "Broken: two properties with no comma between them",
      code: `{
  "firstName": "Ada"
  "lastName": "Lovelace"
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: add the comma separator",
      code: `{
  "firstName": "Ada",
  "lastName": "Lovelace"
}`,
    },
    {
      type: "p",
      text: "This error usually appears when a line is deleted or a property is appended by hand. The parser reports an unexpected string or token; look one line above the reported position for the missing separator. Formatting the whole document after fixing helps expose any remaining missing commas.",
    },
    { type: "h3", text: "7. Smart quotes or invisible characters from rich-text editors" },
    {
      type: "code",
      language: "text",
      caption: "Broken: curly quotes and non-breaking spaces copied from a document",
      code: `{
  “id”: 10,  // U+201C and U+201D curly quotes
  "name": "Ada"
}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: plain ASCII double quotes and normal spaces",
      code: `{
  "id": 10,
  "name": "Ada"
}`,
    },
    {
      type: "p",
      text: "Copying JSON from a word processor, chat app, or PDF can turn straight quotes into curly quotes and spaces into non-breaking spaces. A validator highlights the exact character; replace all curly quotes with ASCII double quotes and remove zero-width characters. If the payload still fails, paste it through a plain-text editor before retrying.",
    },
    { type: "h3", text: "8. NaN, Infinity, or trailing data after the root value" },
    {
      type: "code",
      language: "json",
      caption: "Broken: JavaScript number literals and extra text after the object",
      code: `{
  "score": NaN,
  "max": Infinity
}
{"duplicate": true}`,
    },
    {
      type: "code",
      language: "json",
      caption: "Fixed: use null for missing numeric values and send one root value",
      code: `{
  "score": null,
  "max": 100
}`,
    },
    {
      type: "p",
      text: "JSON only supports finite numbers; NaN and Infinity are JavaScript values, not JSON. Use null or a string when a value is unknown. Also note that a JSON document has exactly one top-level value; two concatenated objects or extra text after the closing brace fail. For streaming multiple records, use NDJSON (one JSON value per line) with a parser designed for it.",
    },
    {
      type: "table",
      caption: "Quick troubleshooting table: error message to likely cause to exact fix",
      head: ["Parser message (typical)", "Likely cause", "Exact fix"],
      rows: [
        ["Unexpected token } / ] in JSON", "Trailing comma", "Delete the comma before the closing bracket"],
        ["Unexpected token ' in JSON", "Single quotes or unquoted key", "Use double quotes around every key and string"],
        ["Unexpected token at position 0", "UTF-8 BOM or non-JSON text at start", "Save as UTF-8 without BOM; strip hidden prefix characters"],
        ["Unterminated string", "Raw newline or unescaped quote", "Replace newlines with \\n and escape inner quotes"],
        ["Unexpected token / or comment", "Comments in strict JSON", "Remove // and /* */ comments before parsing"],
        ["Unexpected string / expected comma", "Missing comma between members", "Add comma after the preceding property or array item"],
        ["Invalid character in string", "Curly quotes or non-breaking spaces", "Replace with ASCII quotes and regular spaces"],
        ["Unexpected token N / I", "NaN or Infinity literal", "Use null or a finite number"],
        ["Unexpected non-whitespace after JSON", "Extra trailing text or two root values", "Keep one root value or switch to NDJSON"],
      ],
    },
    { type: "h2", text: "How to diff two API payloads cleanly" },
    {
      type: "p",
      text: "When two API responses differ, first normalize both sides. Format or minify both payloads consistently, sort keys if order does not matter, and remove volatile fields such as request ids, timestamps, and pagination cursors temporarily. Then compare them with a structural diff instead of a line diff. A line diff flags every shifted line after a single inserted key, while a JSON-aware diff shows the exact value that changed.",
    },
    {
      type: "p",
      text: "Use [JSON Diff](/tools/json-diff/) to load both payloads and inspect changed, added, and removed keys locally. A typical debugging loop looks like this: reproduce the request, save the actual response, save the expected fixture, diff them, and then check whether the mismatch is a missing field, a type change, an ordering difference, or a timestamp. If the diff shows dozens of unrelated changes, you probably forgot to normalize formatting or strip a volatile field such as traceId or updatedAt.",
    },
    {
      type: "ol",
      items: [
        "Format both payloads with [JSON Formatter & Validator](/tools/json-formatter-validator/) so indentation and key order are consistent.",
        "Remove or mask volatile fields (timestamps, request ids, tokens) before comparing.",
        "Open [JSON Diff](/tools/json-diff/) and paste the expected and actual payloads. Review value changes before structural ones.",
        "Check types carefully: the string '10' differs from the number 10, and null differs from a missing key.",
        "If a key appears in one payload and not the other, decide whether it is a version difference, optional field, or serialization bug.",
        "Save the failing case as a regression fixture and re-run after the fix.",
      ],
    },
    { type: "h2", text: "JSON vs JSONC vs YAML pitfalls" },
    {
      type: "p",
      text: "These formats look similar at first but have different rules. JSON is strict, widely supported, and the default for APIs and machine-to-machine communication. JSONC adds comments and trailing commas but is a configuration convenience, not a standard API payload format. YAML is a superset of JSON semantics with indentation-based structure, designed to be human-friendly; it accepts comments and anchors but adds pitfalls such as implicit typing, significant whitespace, and ambiguous values like yes/no or dates.",
    },
    {
      type: "table",
      caption: "JSON vs JSONC vs YAML: when to use and what trips people up",
      head: ["Feature", "JSON", "JSONC", "YAML"],
      rows: [
        ["Comments", "Not allowed", "Allowed", "Allowed with #"],
        ["Trailing commas", "Not allowed", "Often allowed by tooling", "Not applicable in flow style; block uses indentation"],
        ["Whitespace rules", "Insignificant except inside strings", "Same as JSON", "Indentation is syntax; tabs can break parsers"],
        ["Unquoted keys/strings", "Not allowed", "Not allowed", "Allowed; can be surprising with booleans and numbers"],
        ["Best use", "APIs, payloads, data interchange", "Editor and build-tool config files", "Readable configs, CI files, Kubernetes manifests"],
        ["Common failure", "Syntax errors from copy-paste", "Passed to strict API parser", "Implicit type mismatch (e.g., 'no' parsed as boolean or string)"],
      ],
    },
    {
      type: "p",
      text: "If you publish data to an API, emit strict JSON. For internal config that humans edit, JSONC or YAML may be nicer, but validate with a schema and convert to strict JSON before sending. The [JSON vs YAML comparison](/compare/json-vs-yaml/) explores these trade-offs with a decision table when your team is choosing a format.",
    },
    {
      type: "callout",
      text: "Never paste production API payloads, secrets, or tokens into an unknown server-side JSON validator. Use a browser-local validator so the payload never leaves your machine, and mask sensitive field values before sharing screenshots of error messages.",
    },
    {
      type: "p",
      text: "Nearly every JSON parse failure is one of the eight patterns above, and the fix is usually a one-character edit. Validate early with [JSON Formatter & Validator](/tools/json-formatter-validator/), compare payload revisions structurally in [JSON Diff](/tools/json-diff/), and choose JSON, JSONC, or YAML deliberately as explained in [JSON vs YAML](/compare/json-vs-yaml/). That workflow turns a vague 'invalid JSON' response into a specific, reproducible fix.",
    },
  ],
};

import type { ContentBlock } from "../content-blocks";

// /compare/json-vs-yaml/ 深度正文：规范差异、体积与解析成本、加载器安全陷阱、选型决策树。
export const JSON_VS_YAML_DETAILS: ContentBlock[] = [
  {
    type: "h2",
    text: "Two serialization formats with different design centers",
  },
  {
    type: "p",
    text: "JSON was standardized in RFC 8259 as a minimal interchange syntax derived from JavaScript object literals: objects, arrays, double-quoted strings, numbers, true, false, and null, with no comments or trailing commas. YAML 1.2.2 keeps a compatible data model but adds indentation-based block style, comments, anchors, custom tags, and multiple documents per stream. JSON optimizes for deterministic machines; YAML for readable, human-edited text.",
  },
  {
    type: "table",
    caption: "Syntax and type-system comparison matrix",
    head: ["Dimension", "JSON (RFC 8259)", "YAML 1.2.2"],
    rows: [
      ["Document model", "One value; root may be object or array", "One value, plus multi-document streams with ---"],
      ["Comments", "Not part of the grammar", "Supported with # outside quoted scalars"],
      ["Quoted strings", "Double quotes always required", "Plain, single, double-quoted, or block scalars (| and >)"],
      ["Anchors and aliases", "Not supported", "Native with &anchor and *alias"],
      ["Duplicate keys", "Grammar permits them; JavaScript keeps the last", "Spec says error; many parsers overwrite silently"],
      ["Implicit typing", "Only null, boolean, number, string, array, object", "Schema-dependent; YAML 1.1 reads yes/no/on/off as booleans"],
      ["Large integers", "No precision guarantee; JavaScript rounds above 2^53", "Arbitrary-size integers avoid that limit in many loaders"],
      ["Streaming", "NDJSON, one object per line", "Multi-document streams with ---"],
    ],
  },
  {
    type: "h2",
    text: "The size myth: YAML is usually smaller, not always",
  },
  {
    type: "p",
    text: "Removing braces and quotes makes a 40-line CI workflow shorter in YAML, and anchors collapse repeated blocks. That advantage shrinks for machine-generated data: indentation costs characters, and nested API payloads rarely look cleaner in block style. Minified JSON strips optional spaces and streams easily.",
  },
  {
    type: "table",
    caption: "Order-of-magnitude estimates; exact output depends on serializer",
    head: ["Workload", "JSON (minified)", "YAML (block style)", "What usually dominates"],
    rows: [
      ["CI matrix with 100 job entries", "14-18 KB", "9-12 KB", "YAML saves braces and repeated keys"],
      ["Compose or Kubernetes config for 3 services", "7-9 KB", "4.5-6 KB", "YAML comments and anchors help"],
      ["API response with 1,000 user records", "80-95 KB", "78-98 KB", "Similar size; JSON streams more simply"],
      ["Event log with 10,000 records", "About 2-3 MB as NDJSON", "2.5-3.5 MB as multi-document YAML", "Line-oriented JSON avoids a giant tree"],
      ["Single configuration under 50 KB", "Negligible", "Negligible", "Readability decides; parse time is negligible"],
    ],
  },
  {
    type: "p",
    text: "Parse speed follows grammar. JSON parsers validate in one pass with few allocations, and every mainstream language ships one. YAML parsers track indentation, resolve schemas, expand aliases, and honor tags, costing more CPU and memory per kilobyte. For a manifest that is invisible; for multi-megabyte logs use newline-delimited JSON, one line at a time.",
  },
  {
    type: "h2",
    text: "YAML's flexibility creates real security hazards",
  },
  {
    type: "p",
    text: "YAML can describe more than data: tags request object types, and anchors reference earlier nodes. A loader honoring arbitrary tags may instantiate classes or run constructors, which is why Python users were told to replace yaml.load with yaml.safe_load and Java/Ruby stacks offer safe constructors. Alias expansion is another trap: nested aliases can expand into an exponentially large graph and exhaust memory. Some parsers cap aliases; many do not.",
  },
  {
    type: "p",
    text: "Even data-only YAML surprises. Under YAML 1.1 rules, the country code NO or on becomes a boolean (the Norway problem), leading zeros can read as integers or octal, and ISO dates may arrive as Date objects in PyYAML. YAML 1.2 tightened typing, but older libraries persist. Duplicate keys are forbidden yet often overwritten silently. JSON avoids most of these ambiguities; its pitfalls are precision above 2^53 and duplicate keys, which schema validators flag.",
  },
  {
    type: "h2",
    text: "Where each format is the obvious default",
  },
  {
    type: "p",
    text: "Choose JSON for HTTP APIs, browser storage, package metadata, NDJSON telemetry, and contracts parsed by code you do not control. JSON Schema and OpenAPI provide a mature validation vocabulary. Choose YAML for files people edit: GitHub Actions, Kubernetes, Docker Compose, Ansible, and static-site configs. Comments explain settings, block scalars keep scripts readable, and anchors avoid repeated defaults.",
  },
  {
    type: "h3",
    text: "Best practices when both formats coexist",
  },
  {
    type: "ul",
    items: [
      "Keep one source of truth: generate machine-facing JSON from a validated YAML config.",
      "Quote strings like yes, no, on, off, null, and numeric IDs so older parsers do not retype them.",
      "Reject duplicate keys in CI with a strict YAML parser rather than trusting last-wins behavior.",
      "Never feed untrusted YAML to a generic loader; choose a safe schema, size cap, and alias limit.",
    ],
  },
  {
    type: "h2",
    text: "Validating, formatting, and comparing files locally",
  },
  {
    type: "p",
    text: "Most JSON mistakes become obvious once formatting is consistent and the parser points to a line. [JSON Formatter & Validator](/tools/json-formatter-validator/) parses input in your browser, reports syntax errors, and reformats or minifies without sending payloads anywhere. [JSON Diff](/tools/json-diff/) compares two revisions locally, and [JWT Decoder](/tools/jwt-decoder/) reads JWT header and claim JSON in the browser. For flat tables mistaken for JSON arrays, [CSV Viewer](/tools/csv-viewer/) and [CSV Remove Duplicates](/tools/csv-remove-duplicates/) clean rows without an upload.",
  },
  {
    type: "ol",
    items: [
      "Paste failing JSON into [JSON Formatter & Validator](/tools/json-formatter-validator/) and fix the first reported syntax error.",
      "Compare revisions in [JSON Diff](/tools/json-diff/) to isolate accidental edits.",
      "If the data is tabular, open it in [CSV Viewer](/tools/csv-viewer/) and drop duplicates with [CSV Remove Duplicates](/tools/csv-remove-duplicates/).",
    ],
  },
  {
    type: "h2",
    text: "Decision tree: pick a format for the next file",
  },
  {
    type: "decision",
    title: "Four questions that settle JSON versus YAML",
    steps: [
      {
        question: "Will software read and write the file without human editing?",
        branches: [
          { when: "Yes", then: "Use JSON; prefer NDJSON for streams and validate in [JSON Formatter & Validator](/tools/json-formatter-validator/)." },
          { when: "No", then: "Continue: someone maintains this file by hand." },
        ],
      },
      {
        question: "Do you need comments, multi-line scripts, or anchors?",
        branches: [
          { when: "Yes", then: "Use YAML with a safe parser; keep comments beside the settings." },
          { when: "No", then: "JSON is simpler and more explicit for reviewers." },
        ],
      },
      {
        question: "Does GitHub Actions, Kubernetes, or Compose require YAML?",
        branches: [
          { when: "Yes", then: "Write YAML, quote ambiguous scalars, and lint before committing." },
          { when: "No", then: "Keep JSON for strict grammar and broad parser support." },
        ],
      },
      {
        question: "Will the file accept untrusted external input?",
        branches: [
          { when: "Yes", then: "Prefer JSON with size limits and schema validation; otherwise use a safe YAML loader." },
          { when: "No", then: "Use whichever your team reads faster; compare changes with [JSON Diff](/tools/json-diff/)." },
        ],
      },
    ],
  },
  {
    type: "callout",
    text: "Checklist: JSON usually converts to YAML, but comments, anchors, tags, and multi-document separators vanish the other way. Quote yes, no, on, off, null, and numeric IDs so older YAML parsers do not retype them.",
  },
];

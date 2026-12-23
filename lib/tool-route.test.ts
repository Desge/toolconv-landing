import assert from "node:assert/strict";
import test from "node:test";
import { isConvertSlug, toolRoutePath } from "./tool-route";
import { toSearchTools } from "./tool-search";
import type { ToolIndexMeta } from "../data/tools-registry";

test("isConvertSlug detects X-to-Y slugs only", () => {
  assert.equal(isConvertSlug("pdf-to-word"), true);
  assert.equal(isConvertSlug("heic-to-pdf"), true);
  assert.equal(isConvertSlug("compress-pdf"), false);
  assert.equal(isConvertSlug("json-formatter-validator"), false);
});

test("toolRoutePath routes conversions to /convert/ and others to /tools/", () => {
  assert.equal(toolRoutePath("pdf-to-word"), "/convert/pdf-to-word/");
  assert.equal(toolRoutePath("compress-pdf"), "/tools/compress-pdf/");
});

test("toSearchTools keeps only compact localized index fields", () => {
  const tool = {
    slug: "compress-pdf",
    category: "pdf",
    title: { en: "Compress PDF", zh: "压缩 PDF" },
    description: { en: "Compress files", zh: "压缩文件" },
    keywords: { en: ["compress pdf"], zh: ["压缩 PDF"] },
    intro: { en: "Long intro", zh: "长正文" },
  } as unknown as ToolIndexMeta;

  assert.deepEqual(toSearchTools([tool], "zh"), [
    {
      slug: "compress-pdf",
      category: "pdf",
      title: "压缩 PDF",
      description: "压缩文件",
      keywords: ["压缩 PDF"],
    },
  ]);
});

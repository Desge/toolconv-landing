import assert from "node:assert/strict";
import test from "node:test";
import { TOOL_CONTENT, type ToolContent } from "../data/tool-content";
import { ALL_TOOLS } from "../data/tools-registry";
import { IMAGE_CONTENT } from "../data/tool-content.image";
import { PDF_CONTENT } from "../data/tool-content.pdf";
import { DATA_VIDEO_CONTENT } from "../data/tool-content.data-video";
import { CONVERT_CONTENT } from "../data/tool-content.convert";
import { ARITHMETIC_CONTENT } from "../data/tool-content.arithmetic";
import { CALC_CONTENT } from "../data/tool-content.calc";
import { AUDIO_CONTENT } from "../data/tool-content.audio";
import { QR_CONTENT } from "../data/tool-content.qr";
import { WEB_CONTENT } from "../data/tool-content.web";
import { UNIT_CONTENT } from "../data/tool-content.unit";
import { VIDEO_CONTENT } from "../data/tool-content.video";

const CONTENT_FILES: Array<[string, Record<string, ToolContent>]> = [
  ["image", IMAGE_CONTENT],
  ["pdf", PDF_CONTENT],
  ["data-video", DATA_VIDEO_CONTENT],
  ["convert", CONVERT_CONTENT],
  ["arithmetic", ARITHMETIC_CONTENT],
  ["calc", CALC_CONTENT],
  ["audio", AUDIO_CONTENT],
  ["qr", QR_CONTENT],
  ["web", WEB_CONTENT],
  ["unit", UNIT_CONTENT],
  ["video", VIDEO_CONTENT],
];

test("各 tool-content 文件之间不存在重复定义的 slug", () => {
  const seen = new Map<string, string>();
  const duplicates: string[] = [];
  for (const [fileName, content] of CONTENT_FILES) {
    for (const slug of Object.keys(content)) {
      if (seen.has(slug)) duplicates.push(`${slug}（${seen.get(slug)} → ${fileName}）`);
      else seen.set(slug, fileName);
    }
  }
  assert.deepEqual(duplicates, [], `duplicate tool-content slugs: ${duplicates.join(", ")}`);
});

test("json-to-csv 仅在 convert 内容文件中保留单一权威条目", () => {
  assert.ok(Object.prototype.hasOwnProperty.call(CONVERT_CONTENT, "json-to-csv"));
  assert.equal(DATA_VIDEO_CONTENT["json-to-csv"], undefined);
  assert.equal(TOOL_CONTENT["json-to-csv"], CONVERT_CONTENT["json-to-csv"]);
});

test("TOOL_CONTENT 覆盖全部 148 个登记工具且键数不减少", () => {
  assert.equal(ALL_TOOLS.length, 148);
  assert.equal(Object.keys(TOOL_CONTENT).length, 148);
  for (const tool of ALL_TOOLS) {
    assert.ok(TOOL_CONTENT[tool.slug], `missing content for ${tool.slug}`);
  }
});

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { SITE_ICONS } from "./site-icons";

const ROOT = path.resolve(__dirname, "..");

test("站点图标资产包含 16/32/48 多尺寸 ICO 与同配色 SVG，根布局 metadata 引用两者", () => {
  const ico = readFileSync(path.join(ROOT, "public", "favicon.ico"));
  assert.equal(ico.readUInt16LE(0), 0, "ICO reserved field");
  assert.equal(ico.readUInt16LE(2), 1, "ICO type field");
  const count = ico.readUInt16LE(4);
  const sizes: number[] = [];
  for (let index = 0; index < count; index += 1) {
    const entry = 6 + index * 16;
    const width = ico[entry] || 256;
    const height = ico[entry + 1] || 256;
    assert.equal(width, height, "ICO entries must be square");
    const bytes = ico.readUInt32LE(entry + 8);
    const offset = ico.readUInt32LE(entry + 12);
    assert.ok(bytes > 0 && offset + bytes <= ico.length, "ICO entry image data must be in bounds");
    sizes.push(width);
  }
  assert.deepEqual(sizes.sort((a, b) => a - b), [16, 32, 48]);

  const svg = readFileSync(path.join(ROOT, "public", "icon.svg"), "utf8");
  assert.match(svg, /fill="#0f766e"/, "SVG must use the header logo teal-700 background");
  assert.match(svg, /fill="#ffffff"[^>]*>TC</, "SVG must show white TC lettering");

  assert.deepEqual(SITE_ICONS.icon.map((icon) => icon.url), ["/favicon.ico", "/icon.svg"]);
});

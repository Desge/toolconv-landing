import assert from "node:assert/strict";
import test from "node:test";
import JSZip from "jszip";
import {
  buildFaviconHtmlSnippet,
  buildFaviconZipBytes,
  buildGridZipBytes,
  buildIcoContainer,
  buildWebManifest,
} from "./favicon-pack";

const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);

test("buildIcoContainer writes a valid ICO header, directory entries, and PNG payloads", () => {
  const f16 = new Uint8Array([...PNG_SIG, 16]);
  const f32 = new Uint8Array([...PNG_SIG, 32, 32]);
  const f48 = new Uint8Array([...PNG_SIG, 48, 48, 48]);
  const ico = buildIcoContainer([
    { size: 48, bytes: f48 },
    { size: 16, bytes: f16 },
    { size: 32, bytes: f32 },
  ]);

  const view = new DataView(ico.buffer, ico.byteOffset, ico.byteLength);
  assert.equal(view.getUint16(0, true), 0); // reserved
  assert.equal(view.getUint16(2, true), 1); // type = icon
  assert.equal(view.getUint16(4, true), 3); // 3 frames

  // Entries are sorted ascending: 16, 32, 48
  const expected = [
    { size: 16, len: f16.byteLength },
    { size: 32, len: f32.byteLength },
    { size: 48, len: f48.byteLength },
  ];
  let cursor = 6 + 16 * 3;
  expected.forEach((item, index) => {
    const entryOffset = 6 + index * 16;
    assert.equal(ico[entryOffset], item.size);
    assert.equal(ico[entryOffset + 1], item.size);
    assert.equal(view.getUint16(entryOffset + 4, true), 1);
    assert.equal(view.getUint16(entryOffset + 6, true), 32);
    assert.equal(view.getUint32(entryOffset + 8, true), item.len);
    assert.equal(view.getUint32(entryOffset + 12, true), cursor);
    assert.deepEqual(Array.from(ico.slice(cursor, cursor + 8)), Array.from(PNG_SIG.slice(0, 8)));
    cursor += item.len;
  });
  assert.equal(cursor, ico.byteLength);
});

test("buildFaviconZipBytes includes every file referenced by HTML snippet and manifest", async () => {
  const sizes = [16, 24, 32, 48, 64, 128, 180, 192, 256, 512];
  const entries = sizes.map((size) => ({
    size,
    filename: `favicon-${size}x${size}.png`,
    bytes: new Uint8Array([...PNG_SIG, size & 0xff]),
  }));

  const zipBytes = await buildFaviconZipBytes(entries, "ToolConv");
  const zip = await JSZip.loadAsync(zipBytes);
  const files = Object.keys(zip.files);

  const snippet = buildFaviconHtmlSnippet();
  const hrefMatches = Array.from(snippet.matchAll(/href="\/([^"]+)"/g)).map((m) => m[1]);
  assert.ok(hrefMatches.length >= 4);
  for (const referenced of hrefMatches) {
    assert.ok(files.includes(referenced), `missing referenced file in zip: ${referenced}`);
  }

  const manifestRaw = await zip.file("site.webmanifest")?.async("string");
  assert.ok(manifestRaw);
  const manifest = JSON.parse(manifestRaw) as { icons: Array<{ src: string }> };
  for (const icon of manifest.icons) {
    const file = icon.src.replace(/^\//, "");
    assert.ok(files.includes(file), `missing manifest icon in zip: ${file}`);
  }

  const icoBytes = await zip.file("favicon.ico")?.async("uint8array");
  assert.ok(icoBytes && icoBytes.byteLength > 6 + 16 * 3);
  assert.deepEqual(JSON.parse(buildWebManifest("Demo")).name, "Demo");
});

test("buildGridZipBytes packages all grid tiles", async () => {
  const zipBytes = await buildGridZipBytes([
    { filename: "instagram-tile-01.jpg", bytes: new Uint8Array([0xff, 0xd8, 0xff]) },
    { filename: "instagram-tile-02.jpg", bytes: new Uint8Array([0xff, 0xd8, 0xff]) },
  ]);
  const zip = await JSZip.loadAsync(zipBytes);
  assert.ok(zip.file("instagram-tile-01.jpg"));
  assert.ok(zip.file("instagram-tile-02.jpg"));
});

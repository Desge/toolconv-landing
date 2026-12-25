import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_RECENT_TOOLS,
  PREFERENCES_STORAGE_KEY,
  clearPreferences,
  getPreference,
  getRecentTools,
  loadPreferences,
  recordRecentTool,
  sanitizePreferences,
  setPreference,
} from "./tool-preferences";

function createMemoryStorage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear() {
      map.clear();
    },
    getItem(key: string) {
      return map.has(key) ? map.get(key)! : null;
    },
    key(index: number) {
      return Array.from(map.keys())[index] ?? null;
    },
    removeItem(key: string) {
      map.delete(key);
    },
    setItem(key: string, value: string) {
      map.set(key, value);
    },
  };
}

function createThrowingStorage(): Storage {
  const err = () => {
    throw new Error("SecurityError: localStorage disabled");
  };
  return {
    length: 0,
    clear: err,
    getItem: err,
    key: err,
    removeItem: err,
    setItem: err,
  };
}

test("sanitizePreferences drops unknown sensitive keys and invalid values", () => {
  const cleaned = sanitizePreferences({
    imageOutputFormat: "image/webp",
    imageQuality: 0.78,
    pdfCompressPreset: "maximum",
    pdfCompressMode: "target",
    pdfToJpgScale: 1.5,
    watermarkOpacity: 0.35,
    recentTools: ["compress-pdf", "not-a-real-tool", "compress-pdf", "sign-pdf"],
    // 禁止保存的敏感字段应被完全丢弃
    password: "secret",
    jwt: "eyJhbGciOiJIUzI1NiJ9.a.b",
    filename: "private.pdf",
    watermarkText: "CONFIDENTIAL",
    signatureDataUrl: "data:image/png;base64,xxx",
  });

  assert.deepEqual(cleaned, {
    imageOutputFormat: "image/webp",
    imageQuality: 0.78,
    pdfCompressPreset: "maximum",
    pdfCompressMode: "target",
    pdfToJpgScale: 1.5,
    watermarkOpacity: 0.35,
    recentTools: ["compress-pdf", "sign-pdf"],
  });

  assert.deepEqual(
    sanitizePreferences({
      imageQuality: 2.5,
      pdfToJpgScale: 99,
      watermarkOpacity: -1,
      imageOutputFormat: "image/svg+xml",
    }),
    {},
  );
});

test("setPreference and getPreference persist only allowlisted non-sensitive fields", () => {
  const storage = createMemoryStorage();
  assert.equal(setPreference("imageOutputFormat", "image/webp", storage), true);
  assert.equal(setPreference("imageQuality", 0.75, storage), true);
  assert.equal(setPreference("pdfCompressPreset", "light", storage), true);
  assert.equal(setPreference("pdfCompressMode", "target", storage), true);
  assert.equal(setPreference("pdfToJpgScale", 3, storage), true);
  assert.equal(setPreference("watermarkOpacity", 0.25, storage), true);

  // 非法键应被拒绝
  assert.equal(setPreference("password" as never, "123" as never, storage), false);

  assert.equal(getPreference("imageOutputFormat", storage), "image/webp");
  assert.equal(getPreference("imageQuality", storage), 0.75);
  assert.equal(getPreference("pdfCompressPreset", storage), "light");
  assert.equal(getPreference("pdfCompressMode", storage), "target");
  assert.equal(getPreference("pdfToJpgScale", storage), 3);
  assert.equal(getPreference("watermarkOpacity", storage), 0.25);

  const raw = storage.getItem(PREFERENCES_STORAGE_KEY);
  assert.ok(raw && !raw.includes("password"));

  clearPreferences(storage);
  assert.deepEqual(loadPreferences(storage), {});
});

test("recordRecentTool keeps at most 6 whitelisted slugs in MRU order", () => {
  const storage = createMemoryStorage();
  const slugs = [
    "compress-pdf",
    "merge-pdf",
    "sign-pdf",
    "crop-pdf",
    "image-compress",
    "image-crop",
    "remove-exif",
  ];
  for (const slug of slugs) {
    recordRecentTool(slug, storage);
  }
  assert.deepEqual(recordRecentTool("non-whitelisted-slug", storage), []);

  const recent = getRecentTools(undefined, storage);
  assert.equal(recent.length, MAX_RECENT_TOOLS);
  assert.equal(recent[0], "remove-exif");
  assert.ok(!recent.includes("compress-pdf"));

  // excludeSlug 过滤当前页
  const withoutCurrent = getRecentTools("remove-exif", storage);
  assert.equal(withoutCurrent.length, MAX_RECENT_TOOLS - 1);
  assert.ok(!withoutCurrent.includes("remove-exif"));
});

test("storage errors degrade silently without throwing", () => {
  const broken = createThrowingStorage();
  assert.deepEqual(loadPreferences(broken), {});
  assert.equal(getPreference("imageQuality", broken), undefined);
  assert.equal(setPreference("imageQuality", 0.8, broken), false);
  assert.deepEqual(recordRecentTool("compress-pdf", broken), []);
  assert.doesNotThrow(() => clearPreferences(broken));

  const corrupt = createMemoryStorage();
  corrupt.setItem(PREFERENCES_STORAGE_KEY, "{not-valid-json");
  assert.deepEqual(loadPreferences(corrupt), {});
});

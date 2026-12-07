import assert from "node:assert/strict";
import test from "node:test";
import { getComparePair, getCompareToolLinks } from "../data/compare-pairs";
import { LOCALES } from "./locale";

test("PNG、JPG 和 WebP 对比共用相应语言的图片压缩器入口", () => {
  const cases = [
    ["png-vs-jpg", "JPG"], ["jpg-vs-png", "JPG"], ["webp-vs-png", "WebP"], ["png-vs-webp", "WebP"],
  ];

  for (const [slug, format] of cases) {
    const pair = getComparePair(slug);
    assert.ok(pair?.toolAction, slug);
    for (const locale of LOCALES) {
      const zh = locale === "zh";
      assert.deepEqual(getCompareToolLinks(pair, locale), [{
        href: zh ? "/zh/tools/image-compress/" : "/tools/image-compress/",
        label: zh ? "图片压缩器" : "Image Compressor",
        primary: true,
      }], slug);
      assert.ok(pair.toolAction.instructions[locale].includes(`${format} ${zh ? "或" : "or"} PNG`), slug);
    }
  }
});

test("HEIC 与 JPG 的对比页不链接无关转换器", () => {
  const pair = getComparePair("heic-vs-jpg");
  assert.ok(pair);
  for (const locale of LOCALES) {
    assert.deepEqual(getCompareToolLinks(pair, locale), []);
  }
});

test("CSV 与 JSON 对比提供两个方向明确的同语言入口", () => {
  const pair = getComparePair("csv-vs-json");
  assert.ok(pair);
  assert.deepEqual(getCompareToolLinks(pair, "en"), [
    { href: "/convert/json-to-csv/", label: "JSON to CSV", primary: true },
    { href: "/convert/csv-to-json/", label: "CSV to JSON", primary: false },
  ]);
  assert.deepEqual(getCompareToolLinks(pair, "zh"), [
    { href: "/zh/convert/json-to-csv/", label: "JSON 转 CSV", primary: true },
    { href: "/zh/convert/csv-to-json/", label: "CSV 转 JSON", primary: false },
  ]);
});

test("对比工具入口只使用已登记的工具和对应语言的路径", () => {
  const pair = getComparePair("pdf-vs-word");
  assert.ok(pair);
  assert.deepEqual(getCompareToolLinks(pair, "zh").map(({ href }) => href), [
    "/zh/convert/word-to-pdf/", "/zh/convert/pdf-to-word/",
  ]);
  assert.deepEqual(getCompareToolLinks({
    ...pair,
    a: { ...pair.a, convertSlug: "jpg-to-png" },
  }, "en").map(({ href }) => href), ["/convert/pdf-to-word/"]);
});

import assert from "node:assert/strict";
import test from "node:test";
import { SITE_URL } from "./locale";
import { generateSitemaps } from "./sitemaps";

test("索引和七份子地图在没有可靠更新时间时省略 lastmod", () => {
  const { "sitemap.xml": index, ...children } = generateSitemaps();
  const filenames = Object.keys(children);
  const locations = [...index.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);

  assert.equal(filenames.length, 7);
  assert.deepEqual(locations, filenames.map((name) => `${SITE_URL}/${name}`));
  assert.doesNotMatch(index, /<lastmod[\s/>]/);
  for (const [name, xml] of Object.entries(children)) {
    assert.match(xml, /<urlset\b/);
    assert.doesNotMatch(xml, /<lastmod[\s/>]/, name);
  }
});

test("同一份内容在不同生成日期产生字节一致的地图", ({ mock }) => {
  mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 11, 8) });
  const first = generateSitemaps();

  mock.timers.setTime(Date.UTC(2027, 0, 12));
  assert.deepEqual(generateSitemaps(), first);
});

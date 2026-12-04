import assert from "node:assert/strict";
import test from "node:test";
import { buildCustomRoute } from "next/dist/lib/build-custom-route";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import nextConfig from "../next.config";
import { rootRedirects } from "./root-redirects";

const origin = "https://toolconv.com";
const route = (path: string) => unstable_getResponseFromNextConfig({ url: new URL(path, origin).href, nextConfig });

test("已知根站历史路径一步跳到带尾斜线的等价页并保留参数", async () => {
  for (const [source, destination] of [
    ["/en", "/"],
    ["/en/tools/image-compress/", "/tools/image-compress/"],
    ["/en/tools/csv-to-json?from=guide", "/convert/csv-to-json/?from=guide"],
    ["/tools/pdf-to-word/", "/convert/pdf-to-word/"],
    ["/zh/tools/pdf-to-word", "/zh/convert/pdf-to-word/"],
    ["/zh", "/zh/"],
    ["/zh/tools/length-converter", "/zh/tools/length-converter/"],
  ]) {
    const response = await route(source);
    assert.equal(response.status, 308, source);
    assert.equal(response.headers.get("location"), new URL(destination, origin).href, source);
    assert.equal((await route(destination)).headers.get("location"), null, destination);
  }
});

test("未知地址不匹配根站重定向规则", async () => {
  for (const path of ["/blog", "/de/", "/fr/tools/length-converter/", "/en/blog/", "/en/zh/about/", "/en/tools/no-such-tool", "/tools/word-to-missing/", "/zh/convert/tile-calculator/"]) {
    assert.equal((await route(path)).headers.get("location"), null, path);
  }
});

test("Vercel 按不区分大小写的方式编译时仍只匹配登记的路径", () => {
  const patterns = rootRedirects().map((redirect) =>
    new RegExp(buildCustomRoute("redirect", redirect, ["/_next"]).regex, "i"));
  const matches = (path: string) => patterns.some((pattern) => pattern.test(path));

  for (const path of ["/en/", "/en/about/", "/tools/pdf-to-word/", "/zh/tools/pdf-to-word", "/zh"]) {
    assert.equal(matches(path), true, path);
  }
  for (const path of ["/EN/", "/en/About/", "/TOOLS/PDF-TO-WORD/", "/en/Tools/pdf-to-word/", "/zh/tools/PDF-TO-WORD/", "/ZH"]) {
    assert.equal(matches(path), false, path);
  }
});

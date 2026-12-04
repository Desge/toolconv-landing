import assert from "node:assert/strict";
import test from "node:test";
import { buildCustomRoute } from "next/dist/lib/build-custom-route";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import nextConfig from "../next.config";
import { rootRedirects } from "./root-redirects";

const origin = "https://toolconv.com";
const wwwOrigin = "https://www.toolconv.com";
const route = (path: string, requestOrigin = origin) =>
  unstable_getResponseFromNextConfig({ url: new URL(path, requestOrigin).href, nextConfig });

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
    for (const requestOrigin of [origin, wwwOrigin]) {
      assert.equal((await route(path, requestOrigin)).headers.get("location"), null, `${requestOrigin}${path}`);
    }
  }
});

test("www 的正式页面与已知旧址单跳到 HTTPS 根域并保留查询参数", async () => {
  const query = "?unit=m%2Fs&tag=x%2By&name=%E4%B8%AD&empty=";
  for (const [source, destination] of [
    ["/", "/"],
    ["/au/", "/au/"],
    ["/au", "/au/"],
    ["/zh/", "/zh/"],
    ["/zh", "/zh/"],
    [`/tools/length-converter/${query}`, `/tools/length-converter/${query}`],
    ["/en/", "/"],
    ["/en/about/?from=guide", "/about/?from=guide"],
    ["/en/tools/csv-to-json?from=guide", "/convert/csv-to-json/?from=guide"],
    ["/zh/tools/pdf-to-word/", "/zh/convert/pdf-to-word/"],
  ]) {
    const response = await route(source, wwwOrigin);
    assert.equal(response.status, 308, source);
    assert.equal(response.headers.get("location"), `${origin}${destination}`, source);
    assert.equal((await route(destination)).headers.get("location"), null, destination);
  }
});

test("只有准确的 www 主机名触发域名规范跳转", async () => {
  for (const requestOrigin of [origin, "https://preview.vercel.app", "https://www-toolconv-com", "https://www.toolconv.com.example"]) {
    assert.equal((await route("/au/", requestOrigin)).headers.get("location"), null, requestOrigin);
    const alias = await route("/en/au?from=guide", requestOrigin);
    assert.equal(alias.headers.get("location"), `${requestOrigin}/au/?from=guide`, requestOrigin);
  }

  const forwarded = await unstable_getResponseFromNextConfig({
    url: `${origin}/au/`,
    headers: { "x-forwarded-host": "www.toolconv.com" },
    nextConfig,
  });
  assert.equal(forwarded.headers.get("location"), null);

  const caseVariant = await unstable_getResponseFromNextConfig({
    url: `${wwwOrigin}/au/`,
    headers: { host: "WWW.ToolConv.COM:443" },
    nextConfig,
  });
  assert.equal(caseVariant.headers.get("location"), `${origin}/au/`);
});

test("www 的 SEO 文件、静态资源和接口保留原路由", async () => {
  for (const path of ["/robots.txt", "/ads.txt", "/sitemap.xml", "/sitemap-au.xml", "/llms.txt", "/og-image.png", "/_next/static/app.js", "/api/check/robots", "/api/monitoring"]) {
    assert.equal((await route(path, wwwOrigin)).headers.get("location"), null, path);
  }
});

test("Vercel 提前处理根级补斜线规则时，相对跳转仍排除 www", () => {
  const slashRedirect = rootRedirects().find((rule) =>
    rule.destination === "/:slug/" && new RegExp(buildCustomRoute("redirect", rule, ["/_next"]).regex, "i").test("/au"));
  assert.ok(slashRedirect && "missing" in slashRedirect);
  assert.deepEqual(slashRedirect.missing, [{ type: "host", value: "www\\.toolconv\\.com" }]);
});

test("Vercel 按不区分大小写的方式编译时仍只匹配登记的路径", () => {
  const patterns = rootRedirects().map((redirect) =>
    new RegExp(buildCustomRoute("redirect", redirect, ["/_next"]).regex, "i"));
  const matches = (path: string) => patterns.some((pattern) => pattern.test(path));

  for (const path of ["/en/", "/en/about/", "/tools/pdf-to-word/", "/zh/tools/pdf-to-word", "/zh", "/au/", "/zh/about/"]) {
    assert.equal(matches(path), true, path);
  }
  for (const path of ["/EN/", "/en/About/", "/TOOLS/PDF-TO-WORD/", "/en/Tools/pdf-to-word/", "/zh/tools/PDF-TO-WORD/", "/ZH", "/AU/", "/zh/About/", "/au/Tax-return-checklist-2026/"]) {
    assert.equal(matches(path), false, path);
  }
});

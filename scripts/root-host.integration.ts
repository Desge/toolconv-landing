import assert from "node:assert/strict";
import { request as httpRequest, type IncomingHttpHeaders } from "node:http";
import { request as httpsRequest } from "node:https";
import test from "node:test";
import { SITE_URL } from "../lib/locale";

const base = new URL(process.env.VERIFY_BASE_URL || "http://127.0.0.1:3197");
const canonicalHost = new URL(SITE_URL).hostname;
const wwwHost = `www.${canonicalHost}`;
const request = base.protocol === "https:" ? httpsRequest : httpRequest;

function read(path: string, host: string, method = "GET") {
  return new Promise<{ status?: number; headers: IncomingHttpHeaders; body: string }>((resolve, reject) => {
    request(new URL(path, base), { method, headers: { host }, signal: AbortSignal.timeout(10_000) }, (response) => {
      response.setEncoding("utf8");
      let body = "";
      response.on("data", (chunk) => { body += chunk; });
      response.on("error", reject);
      response.on("end", () => resolve({ status: response.statusCode, headers: response.headers, body }));
    }).on("error", reject).end();
  });
}

test("www 代表页面、工具查询和旧址一次抵达可用的根域规范页", async () => {
  const query = "?source=www&unit=m%2Fs&tag=x%2By&tag=%E4%B8%AD&empty=";
  for (const [source, target] of [
    ["/", "/"], ["/au/", "/au/"], ["/au", "/au/"], ["/zh/", "/zh/"], ["/zh", "/zh/"],
    [`/tools/length-converter/${query}`, `/tools/length-converter/${query}`],
    ["/en/", "/"], ["/en/tools/csv-to-json?from=guide", "/convert/csv-to-json/?from=guide"],
    ["/zh/tools/pdf-to-word", "/zh/convert/pdf-to-word/"],
  ]) {
    const www = await read(source, wwwHost);
    assert.equal(www.status, 308, source);
    assert.equal(www.headers.location, `${SITE_URL}${target}`, source);

    const canonical = await read(target, canonicalHost);
    const pathname = new URL(target, SITE_URL).pathname;
    assert.equal(canonical.status, 200, target);
    assert.equal(canonical.headers.location, undefined, target);
    assert.ok(canonical.body.includes(`rel="canonical" href="${SITE_URL}${pathname}"`), target);
  }
});

test("根域与预览主机保留既有路由，www 的未知路径返回真实 404", async () => {
  for (const host of [canonicalHost, base.host, "preview.vercel.app", "www-toolconv-com"]) {
    const page = await read("/au/", host);
    assert.equal(page.status, 200, host);
    assert.equal(page.headers.location, undefined, host);
    const alias = await read("/en/about?from=guide", host);
    assert.equal(alias.status, 308, host);
    assert.equal(alias.headers.location, "/about/?from=guide", host);
  }

  for (const path of ["/missing-toolconv-audit/", "/de/", "/en/blog/", "/en/tools/unknown-tool", "/EN/", "/zh/Tools/pdf-to-word/"]) {
    const page = await read(path, wwwHost);
    assert.equal(page.status, 404, path);
    assert.equal(page.headers.location, undefined, path);
    assert.match(page.body, /name="robots" content="noindex"/, path);
    assert.doesNotMatch(page.body, /rel="canonical"/, path);
  }
});

test("SEO 文件、静态资源与接口可按原有路径访问", async () => {
  const robots = await read("/robots.txt", canonicalHost);
  const ads = await read("/ads.txt", canonicalHost);
  assert.match(robots.body, /^Sitemap: https:\/\/toolconv\.com\/sitemap\.xml$/m);
  assert.match(ads.body, /^google\.com, pub-\d+, DIRECT, /m);

  const home = await read("/", canonicalHost);
  const script = home.body.match(/\bsrc="(\/_next\/static\/[^"?]+\.js)"/)?.[1];
  assert.ok(script);

  for (const host of [canonicalHost, wwwHost]) {
    for (const [path, expected] of [["/robots.txt", robots.body], ["/ads.txt", ads.body]]) {
      const file = await read(path, host);
      assert.equal(file.status, 200, `${host}${path}`);
      assert.equal(file.body, expected, `${host}${path}`);
    }

    for (const path of ["/llms.txt", "/og-image.png", "/pdf.worker.min.mjs", script]) {
      assert.equal((await read(path, host, "HEAD")).status, 200, `${host}${path}`);
    }

    for (const path of ["/api/check/robots", "/api/monitoring"]) {
      assert.equal((await read(path, host)).status, 405, `${host}${path}`);
      const options = await read(path, host, "OPTIONS");
      assert.equal(options.status, 204, `${host}${path}`);
      assert.ok(options.headers.allow?.split(/\s*,\s*/).includes("POST"), `${host}${path}`);
    }
  }
});

test("双域返回 XML 地图，442 个规范页均可访问且 www 逐条返回同路径 308", async () => {
  async function sitemapLocations(path: string) {
    const canonical = await read(path, canonicalHost);
    const www = await read(path, wwwHost);
    assert.equal(canonical.status, 200, path);
    assert.equal(www.status, 200, path);
    assert.match(canonical.headers["content-type"] ?? "", /^application\/xml(?:;|$)/, path);
    assert.equal(www.headers["content-type"], canonical.headers["content-type"], path);
    assert.equal(www.body, canonical.body, path);
    assert.doesNotMatch(canonical.body, /<lastmod[\s/>]/, path);
    const urls = [...canonical.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]));
    assert.ok(urls.every((url) => url.origin === SITE_URL), path);
    return urls;
  }

  const sitemaps = await sitemapLocations("/sitemap.xml");
  assert.equal(sitemaps.length, 7);
  const urls = (await Promise.all(sitemaps.map((url) => sitemapLocations(url.pathname)))).flat();
  assert.equal(urls.length, 442);
  assert.equal(new Set(urls.map((url) => url.href)).size, urls.length);

  for (let index = 0; index < urls.length; index += 8) {
    await Promise.all(urls.slice(index, index + 8).map(async (url) => {
      const www = await read(url.pathname, wwwHost, "HEAD");
      assert.equal(www.status, 308, url.pathname);
      assert.equal(www.headers.location, url.href, url.pathname);
      const canonical = await read(url.pathname, canonicalHost, "HEAD");
      assert.equal(canonical.status, 200, url.pathname);
      assert.equal(canonical.headers.location, undefined, url.pathname);
    }));
  }
});

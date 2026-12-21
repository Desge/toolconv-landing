import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import NextLink from "next/link";
import { createElement, isValidElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { POST as monitoringPost } from "../app/api/monitoring/route";
import AppLink from "../components/common/AppLink";
import {
  MAX_ERROR_REPORTS_PER_SESSION,
  WEB_VITAL_SAMPLE_RATE,
  createMonitoringClient,
} from "../components/monitoring/client-monitoring";
import { isAutomatedBrowser, isAutomatedUserAgent } from "./monitoring-bot";
import { ASSET_STATIC_CACHE_CONTROL, SEO_STATIC_CACHE_CONTROL, staticAssetHeaders } from "./static-headers";

const ROOT = path.resolve(__dirname, "..");

function walkSourceFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkSourceFiles(full, acc);
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
}

// 按 robots.txt 分组语义解析每个 User-agent 的规则
function parseRobotsGroups(content: string) {
  const groups = new Map<string, Array<{ type: "allow" | "disallow"; value: string }>>();
  let currentAgents: string[] = [];
  let sawRule = false;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) {
      currentAgents = [];
      sawRule = false;
      continue;
    }
    const separator = line.indexOf(":");
    if (separator === -1) continue;
    const key = line.slice(0, separator).trim().toLowerCase();
    const value = line.slice(separator + 1).trim();

    if (key === "user-agent") {
      if (sawRule) {
        currentAgents = [];
        sawRule = false;
      }
      const agent = value.toLowerCase();
      currentAgents.push(agent);
      if (!groups.has(agent)) groups.set(agent, []);
    } else if ((key === "allow" || key === "disallow") && currentAgents.length > 0) {
      sawRule = true;
      for (const agent of currentAgents) {
        groups.get(agent)!.push({ type: key, value });
      }
    }
  }
  return groups;
}

function isAllowedByRobots(groups: Map<string, Array<{ type: "allow" | "disallow"; value: string }>>, agent: string, urlPath: string) {
  const rules = groups.get(agent.toLowerCase()) ?? groups.get("*") ?? [];
  let matched: { type: "allow" | "disallow"; value: string } | null = null;
  for (const rule of rules) {
    if (!rule.value) continue;
    if (urlPath.startsWith(rule.value)) {
      if (!matched || rule.value.length > matched.value.length || (rule.value.length === matched.value.length && rule.type === "allow")) {
        matched = rule;
      }
    }
  }
  return matched ? matched.type === "allow" : true;
}

test("AppLink 默认关闭视口预取并输出标准可抓取 <a> 标签，全站禁止绕过封装直引 next/link", () => {
  const element = AppLink({ href: "/tools/gs1-check-digit-calculator/", children: "GS1 Check Digit" });
  assert.ok(isValidElement<{ href: string; prefetch?: boolean | null }>(element));
  assert.equal(element.type, NextLink);
  assert.equal(element.props.prefetch, false);

  const explicit = AppLink({ href: "/tools/", prefetch: true, children: "Tools" });
  assert.ok(isValidElement<{ prefetch?: boolean | null }>(explicit));
  assert.equal(explicit.props.prefetch, true);

  const html = renderToStaticMarkup(createElement(AppLink, { href: "/tools/gs1-check-digit-calculator/" }, "GS1 Check Digit"));
  const baselineHtml = renderToStaticMarkup(
    createElement(NextLink, { href: "/tools/gs1-check-digit-calculator/", prefetch: false }, "GS1 Check Digit"),
  );
  assert.equal(html, baselineHtml);
  assert.match(html, /^<a href="\/tools\/gs1-check-digit-calculator\/?">GS1 Check Digit<\/a>$/);

  const files = [
    ...walkSourceFiles(path.join(ROOT, "app")),
    ...walkSourceFiles(path.join(ROOT, "components")),
  ];
  const allowedWrapper = path.join(ROOT, "components", "common", "AppLink.tsx");
  const directNextLinkImports = files
    .filter((file) => file !== allowedWrapper)
    .filter((file) => /from\s+["']next\/link["']/.test(readFileSync(file, "utf8")))
    .map((file) => path.relative(ROOT, file));

  assert.deepEqual(directNextLinkImports, [], `发现直接引用 next/link 的文件: ${directNextLinkImports.join(", ")}`);
});

test("public/robots.txt 放行主流搜索引擎与轻量问答爬虫，显式拦截高消耗/无头/训练/SEO 爬虫", () => {
  const content = readFileSync(path.join(ROOT, "public", "robots.txt"), "utf8");
  assert.match(content, /^Sitemap:\s*https:\/\/toolconv\.com\/sitemap\.xml$/m);

  const groups = parseRobotsGroups(content);

  const allowedAgents = [
    "*",
    "Googlebot",
    "Google-InspectionTool",
    "Mediapartners-Google",
    "AdsBot-Google",
    "Bingbot",
    "Applebot",
    "DuckDuckBot",
    "OAI-SearchBot",
    "ChatGPT-User",
    "PerplexityBot",
    "Claude-SearchBot",
    "Claude-User",
  ];
  for (const agent of allowedAgents) {
    assert.ok(groups.has(agent.toLowerCase()), `robots.txt 缺少显式声明: ${agent}`);
    assert.equal(isAllowedByRobots(groups, agent, "/"), true, `${agent} 应允许抓取 /`);
    assert.equal(
      isAllowedByRobots(groups, agent, "/tools/gs1-check-digit-calculator/"),
      true,
      `${agent} 应允许抓取工具页`,
    );
  }

  const disallowedAgents = [
    "meta-webindexer",
    "meta-externalagent",
    "meta-externalfetcher",
    "Bytespider",
    "CCBot",
    "ClaudeBot",
    "anthropic-ai",
    "GPTBot",
    "Google-Extended",
    "Amazonbot",
    "PetalBot",
    "AhrefsBot",
    "SemrushBot",
    "MJ12bot",
    "DotBot",
    "BLEXBot",
    "DataForSeoBot",
    "Barkrowler",
    "SeznamBot",
    "Sogou",
    "YisouSpider",
    "Scrapy",
  ];
  for (const agent of disallowedAgents) {
    const rules = groups.get(agent.toLowerCase());
    assert.ok(rules && rules.length > 0, `robots.txt 缺少拦截规则: ${agent}`);
    assert.ok(!rules.some((rule) => rule.type === "allow" && rule.value === "/"), `${agent} 不应保留 Allow: /`);
    assert.equal(isAllowedByRobots(groups, agent, "/"), false, `${agent} 应被禁止抓取 /`);
    assert.equal(
      isAllowedByRobots(groups, agent, "/tools/gs1-check-digit-calculator/"),
      false,
      `${agent} 应被禁止抓取工具页`,
    );
  }
});

test("自动化爬虫识别准确区分爬虫/无头浏览器与正常访客浏览器", () => {
  const botUAs = [
    "meta-webindexer/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)",
    "Scrapy/2.11.2 (+https://scrapy.org)",
    "curl/8.7.1",
  ];
  for (const ua of botUAs) {
    assert.equal(isAutomatedUserAgent(ua), true, `应识别为爬虫或自动化客户端: ${ua}`);
  }

  const humanUAs = [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:132.0) Gecko/20100101 Firefox/132.0",
  ];
  for (const ua of humanUAs) {
    assert.equal(isAutomatedUserAgent(ua), false, `不应误伤正常浏览器 UA: ${ua}`);
    assert.equal(isAutomatedBrowser({ webdriver: false, userAgent: ua }), false);
    assert.equal(isAutomatedBrowser({ webdriver: true, userAgent: ua }), true);
  }
});

test("客户端监控在爬虫/webdriver 下跳过上报，正常访客按 10% 采样并在 flush 时合并单次发送", () => {
  assert.equal(WEB_VITAL_SAMPLE_RATE, 0.1);
  const humanUA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

  // 1. webdriver 或爬虫 UA：无论 web-vital 还是错误事件均完全跳过
  const botSent: string[] = [];
  const webdriverClient = createMonitoringClient({
    random: () => 0.01,
    getNavigator: () => ({ webdriver: true, userAgent: humanUA }),
    getContext: () => ({ page: "/tools/gs1-check-digit-calculator/", locale: "en", toolSlug: "gs1-check-digit-calculator" }),
    send: (payload) => {
      botSent.push(payload);
      return true;
    },
  });
  assert.equal(webdriverClient.reportMonitoringEvent({ type: "web-vital", name: "LCP", value: 1200 }), false);
  assert.equal(webdriverClient.reportClientError("runtime-error", new Error("boom")), false);
  assert.equal(webdriverClient.flushWebVitals(), false);
  assert.equal(botSent.length, 0);

  const crawlerClient = createMonitoringClient({
    random: () => 0.01,
    getNavigator: () => ({ webdriver: false, userAgent: "meta-webindexer/1.1" }),
    send: (payload) => {
      botSent.push(payload);
      return true;
    },
  });
  assert.equal(crawlerClient.reportMonitoringEvent({ type: "web-vital", name: "FCP", value: 800 }), false);
  assert.equal(crawlerClient.flushWebVitals(), false);
  assert.equal(botSent.length, 0);

  // 2. 正常访客未命中 10% 采样：零缓存、零上报
  const unsampledSent: string[] = [];
  const unsampledClient = createMonitoringClient({
    random: () => 0.5,
    getNavigator: () => ({ webdriver: false, userAgent: humanUA }),
    send: (payload) => {
      unsampledSent.push(payload);
      return true;
    },
  });
  assert.equal(unsampledClient.reportMonitoringEvent({ type: "web-vital", name: "LCP", value: 1100 }), false);
  assert.equal(unsampledClient.bufferedCount(), 0);
  assert.equal(unsampledClient.flushWebVitals(), false);
  assert.equal(unsampledSent.length, 0);

  // 3. 正常访客命中 10% 采样：多条指标仅缓存不立即发送，flush 时合并为 1 次批量请求，重复指标保留最新值
  const sampledSent: string[] = [];
  const sampledClient = createMonitoringClient({
    random: () => 0.05,
    now: () => 1_700_000_000_000,
    getNavigator: () => ({ webdriver: false, userAgent: humanUA }),
    getContext: () => ({ page: "/tools/gs1-check-digit-calculator/", locale: "en", toolSlug: "gs1-check-digit-calculator" }),
    send: (payload) => {
      sampledSent.push(payload);
      return true;
    },
  });
  assert.equal(sampledClient.reportMonitoringEvent({ type: "web-vital", name: "TTFB", value: 120 }), true);
  assert.equal(sampledClient.reportMonitoringEvent({ type: "web-vital", name: "FCP", value: 420 }), true);
  assert.equal(sampledClient.reportMonitoringEvent({ type: "web-vital", name: "LCP", value: 980 }), true);
  assert.equal(sampledClient.reportMonitoringEvent({ type: "web-vital", name: "LCP", value: 1050 }), true);
  assert.equal(sampledSent.length, 0, "页面停留期间不应立即发送 web-vital 请求");
  assert.equal(sampledClient.bufferedCount(), 3, "同名指标应合并覆盖，仅保留 3 项");

  assert.equal(sampledClient.flushWebVitals(), true);
  assert.equal(sampledSent.length, 1, "pagehide/visibilitychange 时应合并为 1 次发送");
  assert.equal(sampledClient.flushWebVitals(), false, "重复 flush 不应再次发送");

  const batch = JSON.parse(sampledSent[0]) as { type: string; metrics: Array<{ name: string; value: number }> };
  assert.equal(batch.type, "web-vital-batch");
  assert.equal(batch.metrics.length, 3);
  assert.equal(batch.metrics.find((m) => m.name === "LCP")?.value, 1050);

  // 4. 错误事件按会话去重并受上限保护
  const errorSent: string[] = [];
  const errorClient = createMonitoringClient({
    getNavigator: () => ({ webdriver: false, userAgent: humanUA }),
    getContext: () => ({ page: "/tools/merge-pdf/", locale: "en", toolSlug: "merge-pdf" }),
    send: (payload) => {
      errorSent.push(payload);
      return true;
    },
  });
  assert.equal(errorClient.reportClientError("tool-error", new Error("same-err")), true);
  assert.equal(errorClient.reportClientError("tool-error", new Error("same-err")), false, "重复错误应去重");
  for (let i = 0; i < MAX_ERROR_REPORTS_PER_SESSION + 3; i += 1) {
    errorClient.reportClientError("runtime-error", new Error(`err-${i}`));
  }
  assert.equal(errorSent.length, MAX_ERROR_REPORTS_PER_SESSION);
});

test("服务端 POST /api/monitoring/ 快速丢弃爬虫请求不打日志，并支持批量与单条合法上报", async () => {
  const infoLogs: unknown[][] = [];
  const warnLogs: unknown[][] = [];
  const originalInfo = console.info;
  const originalWarn = console.warn;
  console.info = (...args) => infoLogs.push(args);
  console.warn = (...args) => warnLogs.push(args);

  try {
    const botReq = new Request("https://toolconv.com/api/monitoring/", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "user-agent": "meta-webindexer/1.1 (+https://developers.facebook.com/docs/sharing/webmasters/crawler)",
      },
      body: JSON.stringify({ type: "web-vital", name: "LCP", value: 1200 }),
    });
    const botRes = await monitoringPost(botReq);
    assert.equal(botRes.status, 202);
    assert.deepEqual(await botRes.json(), { ok: true, ignored: true });
    assert.equal(infoLogs.length, 0);
    assert.equal(warnLogs.length, 0);

    const humanUA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
    const batchReq = new Request("https://toolconv.com/api/monitoring/", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": humanUA },
      body: JSON.stringify({
        type: "web-vital-batch",
        page: "/tools/gs1-check-digit-calculator/",
        locale: "en",
        metrics: [
          { name: "FCP", value: 450, rating: "good" },
          { name: "LCP", value: 1120, rating: "good" },
        ],
        timestamp: 1_700_000_000_000,
      }),
    });
    const batchRes = await monitoringPost(batchReq);
    assert.equal(batchRes.status, 200);
    assert.deepEqual(await batchRes.json(), { ok: true });
    assert.equal(infoLogs.length, 1);

    const singleErrReq = new Request("https://toolconv.com/api/monitoring/", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": humanUA },
      body: JSON.stringify({ type: "tool-error", name: "Error", message: "sample" }),
    });
    const singleErrRes = await monitoringPost(singleErrReq);
    assert.equal(singleErrRes.status, 200);
    assert.equal(warnLogs.length, 1);

    const emptyBatchReq = new Request("https://toolconv.com/api/monitoring/", {
      method: "POST",
      headers: { "content-type": "application/json", "user-agent": humanUA },
      body: JSON.stringify({ type: "web-vital-batch", metrics: [] }),
    });
    assert.equal((await monitoringPost(emptyBatchReq)).status, 400);
  } finally {
    console.info = originalInfo;
    console.warn = originalWarn;
  }
});

test("静态资产缓存头覆盖 SEO 与 public 资源，且不污染 HTML 页面或 API 路由", () => {
  const rules = staticAssetHeaders();
  const bySource = new Map(rules.map((rule) => [rule.source, rule.headers[0]?.value]));

  for (const source of ["/robots.txt", "/ads.txt", "/llms.txt", "/llms-full.txt", "/sitemap.xml"]) {
    assert.equal(bySource.get(source), SEO_STATIC_CACHE_CONTROL, source);
  }
  assert.equal(bySource.get("/:file(sitemap-[a-z0-9-]+\\.xml)"), SEO_STATIC_CACHE_CONTROL);

  for (const source of ["/og-image.png", "/og-image.svg", "/pdf.worker.min.mjs", "/media-ffmpeg-worker.js", "/ffmpeg/:path*"]) {
    assert.equal(bySource.get(source), ASSET_STATIC_CACHE_CONTROL, source);
  }

  for (const rule of rules) {
    assert.notEqual(rule.source, "/");
    assert.notEqual(rule.source, "/:path*");
    assert.ok(!rule.source.startsWith("/api"), `静态缓存头不应覆盖 API 路由: ${rule.source}`);
  }
});

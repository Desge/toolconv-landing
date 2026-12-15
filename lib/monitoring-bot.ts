// 常见爬虫、无头浏览器与自动化客户端的 User-Agent 特征，供浏览器端与服务端监控共用。
const AUTOMATED_UA_PATTERN = new RegExp(
  [
    "bot\\b",
    "crawler\\b",
    "spider\\b",
    "slurp\\b",
    "meta-webindexer",
    "meta-externalagent",
    "meta-externalfetcher",
    "headlesschrome",
    "phantomjs",
    "playwright",
    "puppeteer",
    "selenium",
    "webdriver",
    "scrapy",
    "curl/",
    "wget/",
    "python-requests",
    "go-http-client",
    "lighthouse",
    "pagespeed",
    "gtmetrix",
    "pingdom",
    "uptimerobot",
    "bytespider",
    "ccbot",
    "claudebot",
    "anthropic-ai",
    "gptbot",
    "google-extended",
    "amazonbot",
    "petalbot",
    "ahrefsbot",
    "semrushbot",
    "mj12bot",
    "dotbot",
    "blexbot",
    "dataforseobot",
    "barkrowler",
    "seznambot",
    "sogou",
    "yisouspider",
    "bingpreview",
    "facebookexternalhit",
    "twitterbot",
    "linkedinbot",
    "whatsapp",
    "telegrambot",
    "discordbot",
    "oai-searchbot",
    "chatgpt-user",
    "perplexitybot",
  ].join("|"),
  "i",
);

export function isAutomatedUserAgent(userAgent?: string | null): boolean {
  if (!userAgent) return false;
  return AUTOMATED_UA_PATTERN.test(userAgent);
}

export function isAutomatedBrowser(
  nav: { webdriver?: boolean; userAgent?: string } | undefined = typeof navigator !== "undefined" ? navigator : undefined,
): boolean {
  if (!nav) return false;
  return nav.webdriver === true || isAutomatedUserAgent(nav.userAgent);
}

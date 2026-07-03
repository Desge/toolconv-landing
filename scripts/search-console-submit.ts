const DEFAULT_SITE_URL = "https://toolconv.com/";
const DEFAULT_SITEMAP_URL = "https://toolconv.com/sitemap.xml";
const API_ROOT = "https://www.googleapis.com/webmasters/v3";

function requiredEnv(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}. Provide an OAuth access token with the Search Console webmasters scope.`);
  return value;
}

function apiPath(siteUrl: string, sitemapUrl?: string) {
  const site = encodeURIComponent(siteUrl);
  if (!sitemapUrl) return `${API_ROOT}/sites/${site}/sitemaps`;
  return `${API_ROOT}/sites/${site}/sitemaps/${encodeURIComponent(sitemapUrl)}`;
}

async function googleFetch(url: string, token: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set("authorization", `Bearer ${token}`);

  const response = await fetch(url, {
    ...init,
    headers,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Google Search Console API returned ${response.status}: ${body}`);
  }

  return response;
}

async function submitSitemap(siteUrl: string, sitemapUrl: string, token: string) {
  await googleFetch(apiPath(siteUrl, sitemapUrl), token, { method: "PUT" });
}

async function getSitemap(siteUrl: string, sitemapUrl: string, token: string) {
  const response = await googleFetch(apiPath(siteUrl, sitemapUrl), token);
  return response.json() as Promise<{
    path?: string;
    lastSubmitted?: string;
    lastDownloaded?: string;
    isPending?: boolean;
    warnings?: string | number;
    errors?: string | number;
  }>;
}

async function listSitemaps(siteUrl: string, token: string) {
  const response = await googleFetch(apiPath(siteUrl), token);
  return response.json() as Promise<{ sitemap?: Array<{ path?: string; lastSubmitted?: string; errors?: string | number; warnings?: string | number }> }>;
}

async function main() {
  const siteUrl = process.env.SEARCH_CONSOLE_SITE_URL || DEFAULT_SITE_URL;
  const sitemapUrl = process.env.SEARCH_CONSOLE_SITEMAP_URL || DEFAULT_SITEMAP_URL;
  const dryRun = process.env.SEARCH_CONSOLE_DRY_RUN === "1";

  console.log(`Search Console site: ${siteUrl}`);
  console.log(`Sitemap: ${sitemapUrl}`);

  if (dryRun) {
    console.log("Dry run only; sitemap was not submitted.");
    return;
  }

  const token = requiredEnv("GOOGLE_SEARCH_CONSOLE_ACCESS_TOKEN");
  await submitSitemap(siteUrl, sitemapUrl, token);
  console.log("Submitted sitemap to Google Search Console.");

  const sitemap = await getSitemap(siteUrl, sitemapUrl, token).catch(async () => {
    const list = await listSitemaps(siteUrl, token);
    return list.sitemap?.find((item) => item.path === sitemapUrl) || null;
  });

  if (sitemap) {
    console.log(JSON.stringify({
      path: sitemap.path,
      lastSubmitted: sitemap.lastSubmitted,
      lastDownloaded: "lastDownloaded" in sitemap ? sitemap.lastDownloaded : undefined,
      isPending: "isPending" in sitemap ? sitemap.isPending : undefined,
      warnings: sitemap.warnings,
      errors: sitemap.errors,
    }, null, 2));
  } else {
    console.log("Sitemap is not visible in the API response yet; check Search Console after Google processes it.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

export {};

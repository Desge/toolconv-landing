"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import {
  buildHreflangTags,
  buildMetaTags,
  buildUtmUrl,
  calculateSubnet,
  decodeJwt,
  generateUuidList,
  hashText,
  remoteCheckForToolSlug,
  type CheckResult,
  type RemoteCheckSlug,
  type SubnetResult,
  type WebToolSlug,
} from "@/lib/web-processing";

const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
const textAreaClass = `${inputClass} font-mono leading-6`;
const primaryButtonClass = "w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";

const TOOL_COPY: Record<WebToolSlug, { title: { en: string; zh: string }; intro: { en: string; zh: string } }> = {
  "utm-builder": {
    title: { en: "UTM Builder", zh: "UTM 链接生成器" },
    intro: { en: "Create campaign URLs with consistent tracking parameters.", zh: "创建包含规范追踪参数的营销链接。" },
  },
  "meta-tag-generator": {
    title: { en: "Meta Tag Generator", zh: "Meta 标签生成器" },
    intro: { en: "Generate title, description, canonical, robots, and Open Graph tags.", zh: "生成标题、描述、Canonical、Robots 和 Open Graph 标签。" },
  },
  "open-graph-preview": {
    title: { en: "Open Graph Preview", zh: "Open Graph 预览" },
    intro: { en: "Preview and copy Open Graph tags for social sharing cards.", zh: "预览并复制社交分享卡片的 Open Graph 标签。" },
  },
  "hreflang-generator": {
    title: { en: "Hreflang Generator", zh: "Hreflang 生成器" },
    intro: { en: "Generate alternate language tags for multilingual pages.", zh: "为多语言页面生成 alternate language 标签。" },
  },
  "ip-subnet-calculator": {
    title: { en: "IP/Subnet Calculator", zh: "IP/子网计算器" },
    intro: { en: "Calculate IPv4 network, broadcast, and usable host range.", zh: "计算 IPv4 网络地址、广播地址和可用主机范围。" },
  },
  "jwt-decoder": {
    title: { en: "JWT Decoder", zh: "JWT 解码器" },
    intro: { en: "Decode JWT headers and payloads locally without signature verification.", zh: "在本地解码 JWT Header 和 Payload，不验证签名。" },
  },
  "uuid-generator": {
    title: { en: "UUID Generator", zh: "UUID 生成器" },
    intro: { en: "Generate secure UUID v4 identifiers in your browser.", zh: "在浏览器中生成安全的 UUID v4 标识符。" },
  },
  "hash-generator": {
    title: { en: "Hash Generator", zh: "哈希生成器" },
    intro: { en: "Generate SHA-256, SHA-384, or SHA-512 digests locally.", zh: "在本地生成 SHA-256、SHA-384 或 SHA-512 摘要。" },
  },
  "robots-txt-tester": {
    title: { en: "Robots.txt Tester", zh: "Robots.txt 测试器" },
    intro: { en: "Check whether a public page is allowed or blocked by robots.txt.", zh: "检查公开页面是否被 robots.txt 允许或拦截。" },
  },
  "sitemap-validator": {
    title: { en: "Sitemap Validator", zh: "Sitemap 验证器" },
    intro: { en: "Validate a public sitemap URL or the default /sitemap.xml location.", zh: "验证公开 sitemap URL 或默认 /sitemap.xml 位置。" },
  },
  "redirect-checker": {
    title: { en: "Redirect Checker", zh: "重定向检查器" },
    intro: { en: "Follow public HTTP redirects and inspect the final destination.", zh: "追踪公开 HTTP 重定向并检查最终目标。" },
  },
  "http-header-checker": {
    title: { en: "HTTP Header Checker", zh: "HTTP 头检查器" },
    intro: { en: "Inspect response headers and common security recommendations.", zh: "检查响应头和常见安全建议。" },
  },
  "ssl-certificate-checker": {
    title: { en: "SSL Certificate Checker", zh: "SSL 证书检查器" },
    intro: { en: "Check TLS certificate validity, issuer, and expiration details.", zh: "检查 TLS 证书有效性、签发者和过期信息。" },
  },
  "dns-lookup": {
    title: { en: "DNS Lookup", zh: "DNS 查询" },
    intro: { en: "Resolve public A, AAAA, CNAME, and MX records for a domain.", zh: "查询公开域名的 A、AAAA、CNAME 和 MX 记录。" },
  },
};

const DEFAULT_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNzEwMDAwMDAwfQ.signature";
const REMOTE_DEFAULT_INPUT: Record<RemoteCheckSlug, string> = {
  robots: "https://example.com/",
  sitemap: "https://example.com/sitemap.xml",
  redirects: "https://example.com/",
  headers: "https://example.com/",
  ssl: "https://example.com/",
  dns: "example.com",
};

function label(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function WebToolFrame({ toolSlug, locale, remote = false, children }: { toolSlug: WebToolSlug; locale: Locale; remote?: boolean; children: React.ReactNode }) {
  const copy = TOOL_COPY[toolSlug];
  const isZh = locale === "zh";
  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{isZh ? copy.title.zh : copy.title.en}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{isZh ? copy.intro.zh : copy.intro.en}</p>
      </div>
      {children}
      <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
        {remote
          ? (isZh ? "隐私：远程检查会由 ToolConv 服务器请求公开 URL；私有、本地和内网地址会被拦截。" : "Privacy: remote checks are requested by the ToolConv server against public URLs; private, local, and internal addresses are blocked.")
          : (isZh ? "隐私：当前工具在浏览器本地处理输入，不会上传到服务器。" : "Privacy: this tool processes input locally in your browser without server upload.")}
      </p>
    </section>
  );
}

function Field({ labelText, htmlFor, children }: { labelText: string; htmlFor: string; children: React.ReactNode }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-2 block text-sm font-bold text-slate-700">{labelText}</span>
      {children}
    </label>
  );
}

function ErrorMessage({ message }: { message: string }) {
  if (!message) return null;
  return <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{message}</p>;
}

function EmptyResult({ locale }: { locale: Locale }) {
  return (
    <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
      {label(locale, "Run the tool to see the result.", "运行工具后即可查看结果。")}
    </p>
  );
}

function ResultBox({ title, value, locale }: { title: string; value: string; locale: Locale }) {
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    await navigator.clipboard?.writeText(value);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }, [value]);

  return (
    <div className="rounded border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-black text-slate-950">{title}</p>
        <button type="button" onClick={copy} className={secondaryButtonClass}>
          {copied ? label(locale, "Copied", "已复制") : label(locale, "Copy", "复制")}
        </button>
      </div>
      <pre className="mt-3 max-h-[420px] overflow-auto rounded bg-slate-950 p-3 text-xs leading-5 text-slate-50">{value}</pre>
    </div>
  );
}

function UtmTool({ locale }: { locale: Locale }) {
  const [values, setValues] = useState({ baseUrl: "https://example.com/pricing?plan=pro", source: "newsletter", medium: "email", campaign: "summer", term: "", content: "" });
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const update = useCallback((key: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }, []);

  const run = useCallback(() => {
    try {
      if (!values.source.trim() || !values.medium.trim() || !values.campaign.trim()) {
        throw new Error(label(locale, "Source, medium, and campaign are required.", "来源、媒介和活动名称为必填。"));
      }
      setResult(buildUtmUrl(values));
      setError("");
    } catch (value) {
      setResult("");
      setError(localizeToolError(locale, value, label(locale, "Failed to build URL.", "生成链接失败。")));
    }
  }, [locale, values]);

  const fields: [keyof typeof values, string, boolean][] = [
    ["source", label(locale, "Campaign source", "活动来源"), true],
    ["medium", label(locale, "Campaign medium", "活动媒介"), true],
    ["campaign", label(locale, "Campaign name", "活动名称"), true],
    ["term", label(locale, "Campaign term", "关键词"), false],
    ["content", label(locale, "Campaign content", "内容标识"), false],
  ];

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "Base URL", "基础 URL")} htmlFor="utm-base-url">
          <input id="utm-base-url" className={inputClass} value={values.baseUrl} onChange={(event) => update("baseUrl", event.target.value)} />
        </Field>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {fields.map(([key, fieldLabel, required]) => (
            <Field key={key} labelText={`${fieldLabel}${required ? " *" : ""}`} htmlFor={`utm-${key}`}>
              <input id={`utm-${key}`} className={inputClass} value={values[key]} onChange={(event) => update(key, event.target.value)} />
            </Field>
          ))}
        </div>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Build URL", "生成链接")}</button>
      </div>
      <div>{result ? <ResultBox title={label(locale, "Generated URL", "生成结果")} value={result} locale={locale} /> : <EmptyResult locale={locale} />}</div>
    </form>
  );
}

function MetaTool({ locale }: { locale: Locale }) {
  const [values, setValues] = useState({
    title: "ToolConv - Free Online Tools",
    description: "Convert, calculate, and process files with fast browser-based tools.",
    canonical: "https://toolconv.com/tools/meta-tag-generator/",
    image: "https://toolconv.com/og-image.png",
    siteName: "ToolConv",
    noindex: false,
  });
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const update = useCallback((key: keyof typeof values, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }, []);

  const run = useCallback(() => {
    try {
      setResult(buildMetaTags(values));
      setError("");
    } catch (value) {
      setResult("");
      setError(localizeToolError(locale, value, label(locale, "Failed to generate tags.", "生成标签失败。")));
    }
  }, [locale, values]);

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={`${label(locale, "Title", "标题")} (${values.title.length}/60)`} htmlFor="meta-title">
          <input id="meta-title" className={inputClass} value={values.title} onChange={(event) => update("title", event.target.value)} />
        </Field>
        <Field labelText={`${label(locale, "Description", "描述")} (${values.description.length}/160)`} htmlFor="meta-description">
          <textarea id="meta-description" rows={4} className={textAreaClass} value={values.description} onChange={(event) => update("description", event.target.value)} />
        </Field>
        <Field labelText="Canonical URL" htmlFor="meta-canonical">
          <input id="meta-canonical" className={inputClass} value={values.canonical} onChange={(event) => update("canonical", event.target.value)} />
        </Field>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field labelText={label(locale, "Social image URL", "社交图片 URL")} htmlFor="meta-image">
            <input id="meta-image" className={inputClass} value={values.image} onChange={(event) => update("image", event.target.value)} />
          </Field>
          <Field labelText={label(locale, "Site name", "站点名称")} htmlFor="meta-site-name">
            <input id="meta-site-name" className={inputClass} value={values.siteName} onChange={(event) => update("siteName", event.target.value)} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={values.noindex} onChange={(event) => update("noindex", event.target.checked)} className="h-4 w-4 accent-teal-600" />
          {label(locale, "Prevent indexing", "阻止搜索引擎索引")}
        </label>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Generate tags", "生成标签")}</button>
      </div>
      <div className="space-y-4">
        <div className="rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{label(locale, "Search preview", "搜索预览")}</p>
          <div className="mt-3 rounded border border-slate-200 p-3">
            <p className="text-sm text-emerald-700">{values.canonical || "https://example.com/"}</p>
            <p className="mt-1 text-lg font-semibold text-blue-700">{values.title || label(locale, "Page title", "页面标题")}</p>
            <p className="mt-1 text-sm leading-5 text-slate-600">{values.description || label(locale, "Page description", "页面描述")}</p>
          </div>
        </div>
        {result ? <ResultBox title={label(locale, "Generated HTML", "生成的 HTML")} value={result} locale={locale} /> : <EmptyResult locale={locale} />}
      </div>
    </form>
  );
}

function OpenGraphPreviewTool({ locale }: { locale: Locale }) {
  const [values, setValues] = useState({
    title: "ToolConv - Free Online Tools",
    description: "Convert, calculate, and process files with fast browser-based tools.",
    canonical: "https://toolconv.com/tools/open-graph-preview/",
    image: "https://toolconv.com/og-image.png",
    siteName: "ToolConv",
    noindex: false,
  });
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const update = useCallback((key: keyof typeof values, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError("");
  }, []);

  const run = useCallback(() => {
    try {
      setResult(buildMetaTags(values));
      setError("");
    } catch (value) {
      setResult("");
      setError(localizeToolError(locale, value, label(locale, "Failed to build Open Graph tags.", "生成 Open Graph 标签失败。")));
    }
  }, [locale, values]);

  // 本站默认图片改用同源相对路径预览，避免本地与 Preview 域名下跨域加载失败；生成的标签仍保留完整绝对 URL。
  const previewImageSrc = values.image.replace(/^https:\/\/toolconv\.com(?=\/)/, "");

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={`${label(locale, "OG title", "OG 标题")} (${values.title.length}/60)`} htmlFor="og-title">
          <input id="og-title" className={inputClass} value={values.title} onChange={(event) => update("title", event.target.value)} />
        </Field>
        <Field labelText={`${label(locale, "OG description", "OG 描述")} (${values.description.length}/160)`} htmlFor="og-description">
          <textarea id="og-description" rows={4} className={textAreaClass} value={values.description} onChange={(event) => update("description", event.target.value)} />
        </Field>
        <Field labelText={label(locale, "Page URL", "页面 URL")} htmlFor="og-url">
          <input id="og-url" className={inputClass} value={values.canonical} onChange={(event) => update("canonical", event.target.value)} />
        </Field>
        <Field labelText={label(locale, "Image URL", "图片 URL")} htmlFor="og-image">
          <input id="og-image" className={inputClass} value={values.image} onChange={(event) => update("image", event.target.value)} />
        </Field>
        <Field labelText={label(locale, "Site name", "站点名称")} htmlFor="og-site-name">
          <input id="og-site-name" className={inputClass} value={values.siteName} onChange={(event) => update("siteName", event.target.value)} />
        </Field>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Generate OG tags", "生成 OG 标签")}</button>
      </div>
      <div className="space-y-4">
        <div className="overflow-hidden rounded border border-slate-200 bg-white">
          <div className="flex aspect-[1.91/1] items-center justify-center overflow-hidden bg-slate-100">
            {values.image ? (
              // 图片只用于本地预览；生成结果仍以用户填写的 URL 为准。
              <img src={previewImageSrc} alt={label(locale, "Social card image preview", "社交卡片图片预览")} className="h-full w-full object-cover" />
            ) : (
              <span className="text-sm font-bold text-slate-400">{label(locale, "Image preview", "图片预览")}</span>
            )}
          </div>
          <div className="p-4">
            <p className="text-xs font-bold uppercase text-slate-500">{values.siteName || "Website"}</p>
            <p className="mt-1 text-base font-black text-slate-950">{values.title || label(locale, "Open Graph title", "Open Graph 标题")}</p>
            <p className="mt-1 line-clamp-3 text-sm leading-5 text-slate-600">{values.description || label(locale, "Open Graph description", "Open Graph 描述")}</p>
            <p className="mt-2 truncate text-xs text-slate-500">{values.canonical || "https://example.com/"}</p>
          </div>
        </div>
        {result ? <ResultBox title={label(locale, "Generated tags", "生成的标签")} value={result} locale={locale} /> : <EmptyResult locale={locale} />}
      </div>
    </form>
  );
}

function HreflangTool({ locale }: { locale: Locale }) {
  const [rows, setRows] = useState("en, https://toolconv.com/tools/meta-tag-generator/\nzh-CN, https://toolconv.com/zh/tools/meta-tag-generator/");
  const [xDefault, setXDefault] = useState("https://toolconv.com/tools/meta-tag-generator/");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");

  const run = useCallback(() => {
    try {
      const parsed = rows.split(/\r?\n/)
        .map((row) => row.trim())
        .filter(Boolean)
        .map((row) => {
          const index = row.indexOf(",");
          if (index < 0) throw new Error(label(locale, "Use one `language, URL` pair per line.", "每行使用一个“语言代码, URL”组合。"));
          return { locale: row.slice(0, index).trim(), url: row.slice(index + 1).trim() };
        });
      setResult(buildHreflangTags(parsed, xDefault));
      setError("");
    } catch (value) {
      setResult("");
      setError(localizeToolError(locale, value, label(locale, "Failed to generate hreflang tags.", "生成 hreflang 标签失败。")));
    }
  }, [locale, rows, xDefault]);

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "Language URLs", "语言 URL")} htmlFor="hreflang-rows">
          <textarea id="hreflang-rows" rows={9} className={textAreaClass} value={rows} onChange={(event) => setRows(event.target.value)} spellCheck={false} />
        </Field>
        <Field labelText="x-default URL" htmlFor="hreflang-x-default">
          <input id="hreflang-x-default" className={inputClass} value={xDefault} onChange={(event) => setXDefault(event.target.value)} />
        </Field>
        <p className="text-xs leading-5 text-slate-500">{label(locale, "Format: `en, https://example.com/`", "格式：`zh-CN, https://example.com/zh/`")}</p>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Generate hreflang", "生成 hreflang")}</button>
      </div>
      <div>{result ? <ResultBox title={label(locale, "Alternate tags", "Alternate 标签")} value={result} locale={locale} /> : <EmptyResult locale={locale} />}</div>
    </form>
  );
}

function SubnetTool({ locale }: { locale: Locale }) {
  const [value, setValue] = useState("192.168.1.42/24");
  const [result, setResult] = useState<SubnetResult | null>(() => calculateSubnet("192.168.1.42/24"));
  const [error, setError] = useState("");

  const run = useCallback(() => {
    try {
      setResult(calculateSubnet(value));
      setError("");
    } catch (reason) {
      setResult(null);
      setError(localizeToolError(locale, reason, label(locale, "Calculation failed.", "计算失败。")));
    }
  }, [locale, value]);

  const rows = useMemo(() => {
    if (!result) return [];
    return [
      [label(locale, "IP address", "IP 地址"), result.ip],
      [label(locale, "Prefix", "前缀"), String(result.prefix)],
      [label(locale, "Subnet mask", "子网掩码"), result.mask],
      [label(locale, "Network", "网络地址"), result.network],
      [label(locale, "Broadcast", "广播地址"), result.broadcast],
      [label(locale, "First host", "第一个主机"), result.firstHost],
      [label(locale, "Last host", "最后一个主机"), result.lastHost],
      [label(locale, "Total addresses", "总地址数"), result.total.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")],
      [label(locale, "Usable hosts", "可用主机数"), result.usable.toLocaleString(locale === "zh" ? "zh-CN" : "en-US")],
    ];
  }, [locale, result]);

  const resultText = rows.map(([key, item]) => `${key}: ${item}`).join("\n");

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "IPv4 CIDR", "IPv4 CIDR")} htmlFor="subnet-cidr">
          <input id="subnet-cidr" className={`${inputClass} font-mono`} value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Calculate subnet", "计算子网")}</button>
      </div>
      <div className="space-y-4">
        {result ? (
          <>
            <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
              {rows.map(([key, item]) => (
                <div key={key} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                  <span className="text-slate-600">{key}</span>
                  <strong className="text-right font-mono text-slate-950">{item}</strong>
                </div>
              ))}
            </div>
            <ResultBox title={label(locale, "Plain text result", "文本结果")} value={resultText} locale={locale} />
          </>
        ) : <EmptyResult locale={locale} />}
      </div>
    </form>
  );
}

function JwtTool({ locale }: { locale: Locale }) {
  const [token, setToken] = useState(DEFAULT_JWT);
  const [result, setResult] = useState<ReturnType<typeof decodeJwt> | null>(null);
  const [error, setError] = useState("");

  const run = useCallback(() => {
    try {
      setResult(decodeJwt(token));
      setError("");
    } catch (reason) {
      setResult(null);
      setError(localizeToolError(locale, reason, label(locale, "JWT decoding failed.", "JWT 解码失败。")));
    }
  }, [locale, token]);

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "Encoded JWT", "编码后的 JWT")} htmlFor="jwt-token">
          <textarea id="jwt-token" rows={10} className={textAreaClass} value={token} onChange={(event) => setToken(event.target.value)} spellCheck={false} />
        </Field>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Decode JWT", "解码 JWT")}</button>
        <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
          {label(locale, "This decoder does not verify the signature or trust the token.", "此解码器不会验证签名，也不代表令牌可信。")}
        </p>
      </div>
      <div className="space-y-4">
        {result ? (
          <>
            <ResultBox title={label(locale, "Header", "Header")} value={JSON.stringify(result.header, null, 2)} locale={locale} />
            <ResultBox
              title={`${label(locale, "Payload", "Payload")}${result.expired ? ` · ${label(locale, "expired", "已过期")}` : ""}`}
              value={JSON.stringify(result.payload, null, 2)}
              locale={locale}
            />
          </>
        ) : <EmptyResult locale={locale} />}
      </div>
    </form>
  );
}

function UuidTool({ locale }: { locale: Locale }) {
  const [count, setCount] = useState(5);
  const [values, setValues] = useState<string[]>([]);
  const [error, setError] = useState("");

  const run = useCallback(() => {
    try {
      const safe = Number.isFinite(count) ? Math.max(1, Math.min(100, Math.floor(count))) : 1;
      setCount(safe);
      setValues(generateUuidList(safe));
      setError("");
    } catch (reason) {
      setValues([]);
      setError(localizeToolError(locale, reason, label(locale, "UUID generation failed.", "UUID 生成失败。")));
    }
  }, [count, locale]);

  const text = values.join("\n");

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "Number of UUIDs (1-100)", "UUID 数量（1-100）")} htmlFor="uuid-count">
          <input id="uuid-count" type="number" min="1" max="100" className={inputClass} value={count} onChange={(event) => setCount(Number(event.target.value))} />
        </Field>
        <ErrorMessage message={error} />
        <button type="submit" className={primaryButtonClass}>{label(locale, "Generate UUID v4", "生成 UUID v4")}</button>
      </div>
      <div>{text ? <ResultBox title={label(locale, `${values.length} UUIDs`, `${values.length} 个 UUID`)} value={text} locale={locale} /> : <EmptyResult locale={locale} />}</div>
    </form>
  );
}

function HashTool({ locale }: { locale: Locale }) {
  const [value, setValue] = useState("ToolConv Web");
  const [algorithm, setAlgorithm] = useState<"SHA-256" | "SHA-384" | "SHA-512">("SHA-256");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  const run = useCallback(async () => {
    setIsProcessing(true);
    try {
      setResult(await hashText(value, algorithm));
      setError("");
    } catch (reason) {
      setResult("");
      setError(localizeToolError(locale, reason, label(locale, "Hash generation failed.", "哈希生成失败。")));
    } finally {
      setIsProcessing(false);
    }
  }, [algorithm, locale, value]);

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, "Text to hash", "待哈希文本")} htmlFor="hash-text">
          <textarea id="hash-text" rows={8} className={textAreaClass} value={value} onChange={(event) => setValue(event.target.value)} />
        </Field>
        <Field labelText={label(locale, "Algorithm", "算法")} htmlFor="hash-algorithm">
          <select id="hash-algorithm" className={inputClass} value={algorithm} onChange={(event) => setAlgorithm(event.target.value as typeof algorithm)}>
            <option>SHA-256</option>
            <option>SHA-384</option>
            <option>SHA-512</option>
          </select>
        </Field>
        <ErrorMessage message={error} />
        <button type="submit" disabled={isProcessing} className={primaryButtonClass}>
          {isProcessing ? label(locale, "Generating...", "生成中...") : label(locale, "Generate hash", "生成哈希")}
        </button>
      </div>
      <div>{result ? <ResultBox title={`${algorithm} ${label(locale, "hash", "哈希")}`} value={result} locale={locale} /> : <EmptyResult locale={locale} />}</div>
    </form>
  );
}

function statusClass(status: CheckResult["status"]): string {
  if (status === "pass") return "border-emerald-200 bg-emerald-50 text-emerald-800";
  if (status === "warning") return "border-amber-200 bg-amber-50 text-amber-800";
  return "border-red-200 bg-red-50 text-red-800";
}

function statusText(locale: Locale, status: CheckResult["status"]): string {
  if (status === "pass") return label(locale, "Pass", "通过");
  if (status === "warning") return label(locale, "Warning", "警告");
  return label(locale, "Error", "错误");
}

function RemoteTool({ locale, checkSlug }: { locale: Locale; checkSlug: RemoteCheckSlug }) {
  const [url, setUrl] = useState(REMOTE_DEFAULT_INPUT[checkSlug]);
  const [userAgent, setUserAgent] = useState("Googlebot");
  const [result, setResult] = useState<CheckResult | null>(null);
  const [error, setError] = useState("");
  const [isChecking, setIsChecking] = useState(false);

  const run = useCallback(async () => {
    setIsChecking(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch(`/api/check/${checkSlug}/`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          url,
          userAgent: checkSlug === "robots" ? userAgent : undefined,
        }),
      });
      const payload = await response.json() as CheckResult | { error?: string };
      if (!response.ok) throw new Error("error" in payload && payload.error ? payload.error : label(locale, "Remote check failed.", "远程检查失败。"));
      setResult(payload as CheckResult);
    } catch (reason) {
      setError(localizeToolError(locale, reason, label(locale, "Remote check failed.", "远程检查失败。")));
    } finally {
      setIsChecking(false);
    }
  }, [checkSlug, locale, url, userAgent]);

  const details = result?.details ? JSON.stringify(result.details, null, 2) : "";

  return (
    <form
      className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
      onSubmit={(event) => {
        event.preventDefault();
        void run();
      }}
    >
      <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
        <Field labelText={label(locale, checkSlug === "dns" ? "Domain or URL" : "Public URL", checkSlug === "dns" ? "域名或 URL" : "公开 URL")} htmlFor={`remote-${checkSlug}-url`}>
          <input id={`remote-${checkSlug}-url`} className={inputClass} value={url} onChange={(event) => setUrl(event.target.value)} />
        </Field>
        {checkSlug === "robots" ? (
          <Field labelText="User-Agent" htmlFor="remote-robots-user-agent">
            <input id="remote-robots-user-agent" className={inputClass} value={userAgent} onChange={(event) => setUserAgent(event.target.value)} />
          </Field>
        ) : null}
        <ErrorMessage message={error} />
        <button type="submit" disabled={isChecking} className={primaryButtonClass}>
          {isChecking ? label(locale, "Checking...", "检查中...") : label(locale, "Run check", "开始检查")}
        </button>
        <p className="rounded border border-slate-200 bg-white px-3 py-2 text-xs leading-5 text-slate-500">
          {label(locale, "Only public HTTP/HTTPS targets on standard ports are allowed.", "仅支持标准端口上的公开 HTTP/HTTPS 目标。")}
        </p>
      </div>
      <div className="space-y-4">
        {result ? (
          <div className="rounded border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm font-black text-slate-950">{localizeToolText(locale, result.title)}</p>
              <span className={`rounded border px-2 py-1 text-xs font-black uppercase ${statusClass(result.status)}`}>
                {statusText(locale, result.status)}
              </span>
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-700">{localizeToolText(locale, result.summary)}</p>
            {details ? (
              <pre className="mt-3 max-h-[420px] overflow-auto rounded bg-slate-950 p-3 text-xs leading-5 text-slate-50">{details}</pre>
            ) : null}
          </div>
        ) : <EmptyResult locale={locale} />}
      </div>
    </form>
  );
}

export default function WebToolWorkspace({ toolSlug, locale }: { toolSlug: WebToolSlug; locale: Locale }) {
  let content: React.ReactNode;
  const remoteCheck = remoteCheckForToolSlug(toolSlug);

  if (remoteCheck) content = <RemoteTool locale={locale} checkSlug={remoteCheck} />;
  else if (toolSlug === "utm-builder") content = <UtmTool locale={locale} />;
  else if (toolSlug === "meta-tag-generator") content = <MetaTool locale={locale} />;
  else if (toolSlug === "open-graph-preview") content = <OpenGraphPreviewTool locale={locale} />;
  else if (toolSlug === "hreflang-generator") content = <HreflangTool locale={locale} />;
  else if (toolSlug === "ip-subnet-calculator") content = <SubnetTool locale={locale} />;
  else if (toolSlug === "jwt-decoder") content = <JwtTool locale={locale} />;
  else if (toolSlug === "uuid-generator") content = <UuidTool locale={locale} />;
  else content = <HashTool locale={locale} />;

  return <WebToolFrame toolSlug={toolSlug} locale={locale} remote={Boolean(remoteCheck)}>{content}</WebToolFrame>;
}

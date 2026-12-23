import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { absoluteLocalizedUrl, localizedPath } from "@/lib/locale";
import type { CategoryDef } from "@/data/categories";
import type { ToolIndexMeta } from "@/data/tools-registry";
import { CATEGORIES } from "@/data/categories";
import ToolCard from "@/components/tools/ToolCard";
import ToolSearch from "@/components/tools/ToolSearch";
import { toSearchTools } from "@/lib/tool-search";
import { ALL_TOOLS, toolRoutePath } from "@/data/tools-registry";
import { JsonLd, breadcrumbSchema, collectionPageSchema, itemListSchema } from "@/components/seo/JsonLd";

const CATEGORY_SEO: Record<string, { intro: Record<Locale, string>; tasks: Record<Locale, string[]> }> = {
  unit: {
    intro: {
      en: "Unit conversion pages help you move between everyday measurement systems without opening a spreadsheet. The tools cover length, weight, temperature, speed, area, volume, time, storage, pressure, and energy. Each converter keeps the formula visible enough to understand the relationship while keeping the controls compact for quick lookup. Use this category when comparing product dimensions, recipe amounts, travel distances, file sizes, physics values, or construction measurements that need reliable decimal output.",
      zh: "单位换算页面用于在常见计量系统之间快速转换，不需要打开表格。这里覆盖长度、重量、温度、速度、面积、体积、时间、数据存储、压力和能量等场景。每个工具保留公式和精度提示，同时让输入控件保持紧凑，方便查询产品尺寸、食谱用量、旅行距离、文件大小、物理数值或施工测量结果。",
    },
    tasks: { en: ["Convert length and distance", "Compare weights", "Switch temperature scales", "Calculate area or volume"], zh: ["转换长度距离", "比较重量", "切换温标", "计算面积体积"] },
  },
  image: {
    intro: {
      en: "Image tools focus on practical browser-side editing tasks: compressing photos, resizing assets, cropping frames, rotating images, removing metadata, generating favicons, and preparing visual layouts. These tools are useful before uploading pictures to websites, forms, marketplaces, social platforms, or documents. Most work happens locally in the browser, so common image adjustments can be finished quickly while preserving a direct download workflow for the processed file.",
      zh: "图片工具聚焦常见的浏览器端编辑任务：压缩照片、调整尺寸、裁剪画面、旋转图片、移除元数据、生成 favicon，以及整理展示素材。这些工具适合在上传网站、表单、电商平台、社交平台或文档之前处理图片。多数操作在浏览器本地完成，并提供直接下载处理结果的流程。",
    },
    tasks: { en: ["Compress images", "Resize or crop photos", "Remove EXIF metadata", "Create favicons"], zh: ["压缩图片", "调整或裁剪照片", "移除 EXIF", "生成 favicon"] },
  },
  pdf: {
    intro: {
      en: "PDF tools cover document workflows that usually require a desktop application: merge files, split pages, compress documents, convert between images and PDF, extract text, add signatures, add watermarks, protect files, unlock documents, and organize pages. The category is built for office, study, tax, and publishing tasks where the output must remain downloadable and predictable. File limits and password handling are surfaced inside each tool.",
      zh: "PDF 工具覆盖许多原本需要桌面软件的文档流程：合并、拆分、压缩、图片互转、提取文本、添加签名、水印、保护、解锁和整理页面。这个分类适合办公、学习、税务和发布场景，重点是输出可下载且结果可预期。文件限制和密码处理会在具体工具中提示。",
    },
    tasks: { en: ["Merge or split PDFs", "Compress PDF files", "Convert PDF and images", "Sign or watermark documents"], zh: ["合并或拆分 PDF", "压缩 PDF", "PDF 与图片互转", "签名或加水印"] },
  },
  audio: {
    intro: {
      en: "Audio tools use the browser workspace for common sound editing and conversion tasks. You can convert formats, trim clips, merge tracks, compress files, adjust volume, change playback speed, and extract audio from video. The FFmpeg engine is loaded only when an audio or video tool needs it, which keeps directory pages light while still supporting downloadable output for short clips and everyday audio assets.",
      zh: "音频工具在浏览器工作区内处理常见声音编辑和转换任务。你可以转换格式、裁剪片段、合并音轨、压缩文件、调整音量、改变速度，或从视频中提取音频。FFmpeg 引擎只在具体音视频工具需要时加载，目录页保持轻量，同时支持短片段和常见音频素材下载输出。",
    },
    tasks: { en: ["Convert audio formats", "Trim clips", "Merge audio files", "Extract audio from video"], zh: ["转换音频格式", "裁剪音频", "合并音频", "从视频提取音频"] },
  },
  calc: {
    intro: {
      en: "Calculator tools are grouped for quick everyday estimates across math, finance, health, dates, time cards, and construction materials. Each calculator exposes the input range and a short formula so the result is easier to trust and reproduce. Use this category for percentage changes, loans, mortgage payments, BMI, BMR, calorie estimates, business days, running pace, concrete volume, paint quantity, tile counts, and flooring boxes.",
      zh: "计算器工具用于快速完成数学、金融、健康、日期、工时和建筑材料估算。每个计算器都会展示输入范围和简短公式，便于理解和复核结果。这个分类可用于百分比变化、贷款、房贷、BMI、BMR、热量、工作日、跑步配速、混凝土体积、油漆用量、瓷砖数量和地板箱数等场景。",
    },
    tasks: { en: ["Calculate percentages", "Estimate loans", "Check health metrics", "Plan materials"], zh: ["计算百分比", "估算贷款", "查看健康指标", "规划材料"] },
  },
  data: {
    intro: {
      en: "Data tools help clean, compare, convert, and validate structured text and spreadsheets. The category includes JSON formatting, JSON diff, CSV conversion, Excel conversion, YAML, XML, SQL formatting, regex testing, and timestamp conversion. These tools are useful for developers, analysts, operators, and content teams that need quick transformations without setting up a local script. Text conversions run in the browser, and spreadsheet conversions keep files local.",
      zh: "数据工具用于清理、比较、转换和验证结构化文本与表格。这里包含 JSON 格式化、JSON 差异、CSV 转换、Excel 转换、YAML、XML、SQL 格式化、正则测试和时间戳转换。适合开发、分析、运营和内容团队快速完成转换，不必临时写脚本。文本转换在浏览器执行，表格文件也保持本地处理。",
    },
    tasks: { en: ["Format JSON", "Convert CSV and Excel", "Validate YAML or XML", "Test regex patterns"], zh: ["格式化 JSON", "转换 CSV 和 Excel", "验证 YAML 或 XML", "测试正则"] },
  },
  qr: {
    intro: {
      en: "QR and barcode tools cover both generation and scanning workflows. You can create URL, Wi-Fi, vCard, email, SMS, phone, event, logo QR codes, generate retail and logistics barcodes, calculate GS1 check digits, prepare printable labels, and scan codes from camera or uploaded files. The tools are designed for practical sharing, inventory, packaging, event, and contact-card tasks with downloadable SVG or image output.",
      zh: "二维码与条码工具覆盖生成和扫描流程。你可以创建 URL、Wi-Fi、vCard、邮件、短信、电话、日历事件、带 Logo 的二维码，生成零售和物流条码，计算 GS1 校验位，准备可打印标签，也可以通过摄像头或上传文件扫码。适合分享、库存、包装、活动和联系人卡片等任务，并支持下载 SVG 或图片结果。",
    },
    tasks: { en: ["Generate QR codes", "Scan QR files", "Create barcodes", "Print labels"], zh: ["生成二维码", "扫描二维码", "创建条码", "打印标签"] },
  },
  video: {
    intro: {
      en: "Video tools provide browser-based processing for short clips and common editing tasks. You can convert videos, compress files, trim segments, create GIFs, resize frames, rotate or flip footage, change speed, mute audio, adjust volume, add a text watermark, and burn subtitle files. FFmpeg is loaded inside the media workspace only when needed, with progress and cancel controls for heavier operations.",
      zh: "视频工具为短片段和常见编辑任务提供浏览器处理流程。你可以转换视频、压缩文件、裁剪片段、生成 GIF、调整尺寸、旋转或翻转、改变速度、静音、调节音量、添加文字水印和烧录字幕。FFmpeg 只在媒体工作区需要时加载，并提供进度和取消控制。",
    },
    tasks: { en: ["Convert video", "Compress clips", "Make GIFs", "Add subtitles"], zh: ["转换视频", "压缩片段", "制作 GIF", "添加字幕"] },
  },
  web: {
    intro: {
      en: "Web tools support SEO, diagnostics, and developer utility workflows. Local tools can build UTM links, generate meta tags, preview Open Graph cards, decode JWTs, create UUIDs, calculate subnets, and generate hashes. Remote checks inspect public robots.txt, sitemaps, redirects, headers, TLS certificates, and DNS records with private networks blocked. Use this category when publishing pages, debugging launches, or validating technical SEO details.",
      zh: "网页工具支持 SEO、诊断和开发者实用流程。本地工具可以生成 UTM 链接、Meta 标签、Open Graph 预览、JWT 解码、UUID、子网计算和哈希；远程检查可分析公开 robots.txt、sitemap、重定向、HTTP 头、TLS 证书和 DNS 记录，并拦截私有网络。适合发布页面、排查上线问题和验证技术 SEO。",
    },
    tasks: { en: ["Build SEO tags", "Check redirects", "Inspect DNS or SSL", "Generate developer IDs"], zh: ["生成 SEO 标签", "检查重定向", "检查 DNS 或 SSL", "生成开发标识"] },
  },
};

export default function CategoryPageContent({
  category,
  tools,
  locale,
}: {
  category: CategoryDef;
  tools: ToolIndexMeta[];
  locale: Locale;
}) {
  const isZh = locale === "zh";
  const seo = CATEGORY_SEO[category.key];
  const itemList = tools.slice(0, 24).map((tool) => ({ name: tool.title[locale], url: absoluteLocalizedUrl(locale, toolRoutePath(tool.slug)) }));

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 md:py-8">
      <JsonLd data={breadcrumbSchema([
        { name: isZh ? "首页" : "Home", url: absoluteLocalizedUrl(locale) },
        { name: isZh ? "工具" : "Tools", url: absoluteLocalizedUrl(locale, "/tools/") },
        { name: category.name[locale], url: absoluteLocalizedUrl(locale, `/categories/${category.key}/`) },
      ])} />
      <JsonLd data={collectionPageSchema(category.name[locale], seo?.intro[locale] || category.description[locale], absoluteLocalizedUrl(locale, `/categories/${category.key}/`))} />
      <JsonLd data={itemListSchema(`${category.name[locale]} tools`, itemList)} />

      <nav className="mb-5 text-sm text-slate-500">
        <Link prefetch={false} href={localizedPath(locale)} className="hover:text-teal-700">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">/</span>
        <Link prefetch={false} href={localizedPath(locale, "/tools/")} className="hover:text-teal-700">{isZh ? "工具" : "Tools"}</Link>
        <span className="mx-2">/</span>
        <span className="font-medium text-slate-700">{category.name[locale]}</span>
      </nav>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-end">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-950">
            {category.name[locale]}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-7 text-slate-600">
            {seo?.intro[locale] || category.description[locale]}
          </p>
          <p className="mt-2 text-sm font-semibold text-teal-700">
            {tools.length} {isZh ? "个工具" : "tools"}
          </p>
        </div>
        <ToolSearch tools={toSearchTools(ALL_TOOLS, locale)} locale={locale} />
      </div>

      {seo && (
        <section className="mt-6 rounded border border-slate-200 bg-white p-4">
          <h2 className="text-lg font-black text-slate-950">{isZh ? "常用任务" : "Common tasks"}</h2>
          <ul className="mt-3 flex flex-wrap gap-2 list-none p-0">
            {seo.tasks[locale].map((task) => (
              <li key={task} className="rounded bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-700">{task}</li>
            ))}
          </ul>
        </section>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => (
          <Link prefetch={false}
            key={cat.key}
            href={localizedPath(locale, `/categories/${cat.key}/`)}
            className={`rounded border px-3 py-2 text-sm font-semibold ${
              cat.key === category.key
                ? "border-teal-700 bg-teal-700 text-white"
                : "border-slate-300 bg-white text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            }`}
          >
            {cat.name[locale]}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} locale={locale} />
        ))}
      </div>
    </div>
  );
}

// /compare/ 对比页数据 — GEO 动作 G3：语义化表格，LLM 解析强于 div
// 首批高价值对比对：图像/文档/数据/视频格式

import type { Locale } from "../lib/locale";
import { getToolBySlug, getToolUrl } from "./tools-registry";

export interface CompareRow {
  label: { en: string; zh: string };
  a: { en: string; zh: string };
  b: { en: string; zh: string };
}

export interface ComparePair {
  slug: string; // "png-vs-jpg"
  a: { name: { en: string; zh: string }; convertSlug?: string };
  b: { name: { en: string; zh: string }; convertSlug?: string };
  toolAction?: { slugs: string[]; instructions: Record<Locale, string> };
  category: string; // "image" | "data" | "pdf" 等
  intro: { en: string; zh: string };
  rows: CompareRow[];
  verdict: { en: string; zh: string };
  faq: { q: { en: string; zh: string }; a: { en: string; zh: string } }[];
}

const pngJpgAction = {
  slugs: ["image-compress"],
  instructions: {
    en: "Choose a PNG or JPG image, select JPG or PNG under Output format, then click Compress image and download the result. JPG fills transparent areas with white.",
    zh: "选择一张 PNG 或 JPG 图片，在「输出格式」中选择 JPG 或 PNG，再点「压缩图片」并下载结果。导出 JPG 时，透明区域会填成白色。",
  },
};

const pngWebpAction = {
  slugs: ["image-compress"],
  instructions: {
    en: "Choose a PNG or WebP image, select WebP or PNG under Output format, then click Compress image and download the result.",
    zh: "选择一张 PNG 或 WebP 图片，在「输出格式」中选择 WebP 或 PNG，再点「压缩图片」并下载结果。",
  },
};

export const COMPARE_PAIRS: ComparePair[] = [
  {
    slug: "png-vs-jpg",
    a: { name: { en: "PNG", zh: "PNG" } },
    b: { name: { en: "JPG", zh: "JPG" } },
    toolAction: pngJpgAction,
    category: "image",
    intro: {
      en: "PNG and JPG (JPEG) are the two most common image formats on the web, but they are optimized for very different kinds of images. PNG uses lossless compression and supports transparency, making it ideal for graphics, logos, screenshots, and any image with sharp edges or text. JPG uses lossy compression to achieve much smaller file sizes, which is why it dominates photography and large hero images.",
      zh: "PNG 和 JPG（JPEG）是网络上最常见的两种图像格式，但它们针对截然不同的图像类型做了优化。PNG 采用无损压缩并支持透明度，非常适合图形、Logo、截图以及任何带有锐利边缘或文字的图像。JPG 采用有损压缩以获得更小的文件体积，因此主宰了摄影和大图横幅。",
    },
    rows: [
      {
        label: { en: "Compression", zh: "压缩方式" },
        a: { en: "Lossless", zh: "无损" },
        b: { en: "Lossy", zh: "有损" },
      },
      {
        label: { en: "Transparency", zh: "透明度" },
        a: { en: "Yes (alpha channel)", zh: "支持（Alpha 通道）" },
        b: { en: "No", zh: "不支持" },
      },
      {
        label: { en: "File size", zh: "文件体积" },
        a: { en: "Larger", zh: "较大" },
        b: { en: "Much smaller", zh: "小得多" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Logos, icons, screenshots, text", zh: "Logo、图标、截图、文字" },
        b: { en: "Photographs, gradients", zh: "照片、渐变" },
      },
      {
        label: { en: "Sharp edges / text", zh: "锐利边缘/文字" },
        a: { en: "Crisp, no artifacts", zh: "清晰无伪影" },
        b: { en: "Ringing artifacts", zh: "易出现振铃伪影" },
      },
      {
        label: { en: "Animation", zh: "动画" },
        a: { en: "No (use APNG)", zh: "不支持（用 APNG）" },
        b: { en: "No", zh: "不支持" },
      },
    ],
    verdict: {
      en: "Use PNG for anything with text, sharp lines, or transparency — logos, UI screenshots, icons. Use JPG for photographs and full-bleed images where small file size matters more than pixel-perfect edges.",
      zh: "凡是含文字、锐利线条或需要透明的图像（Logo、UI 截图、图标）用 PNG；照片和全幅大图，体积比像素精确更重要的场合用 JPG。",
    },
    faq: [
      {
        q: { en: "Does JPG support transparency?", zh: "JPG 支持透明度吗？" },
        a: {
          en: "No. JPG cannot store an alpha channel, so transparent areas become filled with white or black. For transparency you need PNG, WebP, or GIF.",
          zh: "不支持。JPG 无法存储 Alpha 通道，透明区域会被填成白色或黑色。需要透明请用 PNG、WebP 或 GIF。",
        },
      },
      {
        q: { en: "Which is smaller, PNG or JPG?", zh: "PNG 和 JPG 哪个体积更小？" },
        a: {
          en: "JPG is typically 5–10x smaller for photographs. PNG can be smaller for flat graphics with few colors, but it is much larger for photos.",
          zh: "对于照片，JPG 通常小 5–10 倍。对于颜色很少的扁平图形，PNG 可能更小，但对照片则大得多。",
        },
      },
      {
        q: { en: "Can I convert between PNG and JPG?", zh: "可以在 PNG 和 JPG 之间互转吗？" },
        a: {
          en: "Yes. Converting JPG to PNG preserves the current pixels but cannot restore lost detail. Converting PNG to JPG applies lossy compression and discards transparency, so save a copy first.",
          zh: "可以。JPG 转 PNG 保留当前像素但无法恢复已丢失细节；PNG 转 JPG 会进行有损压缩并丢弃透明度，建议先留备份。",
        },
      },
    ],
  },
  {
    slug: "webp-vs-png",
    a: { name: { en: "WebP", zh: "WebP" } },
    b: { name: { en: "PNG", zh: "PNG" } },
    toolAction: pngWebpAction,
    category: "image",
    intro: {
      en: "WebP is Google's modern image format designed to replace PNG, JPG, and GIF on the web. It supports both lossy and lossless compression, transparency, and animation, often producing files 25–35% smaller than PNG. PNG remains the safest universal format when you need maximum compatibility or pixel-perfect lossless output that every tool will read.",
      zh: "WebP 是 Google 推出的现代图像格式，旨在替代网络上的 PNG、JPG 和 GIF。它同时支持有损和无损压缩、透明度及动画，文件常比 PNG 小 25–35%。当你需要最大兼容性，或需要每个工具都能读取的像素级无损输出时，PNG 仍是最稳妥的通用格式。",
    },
    rows: [
      {
        label: { en: "Compression", zh: "压缩方式" },
        a: { en: "Lossy & lossless", zh: "有损与无损" },
        b: { en: "Lossless only", zh: "仅无损" },
      },
      {
        label: { en: "Transparency", zh: "透明度" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "Yes", zh: "支持" },
      },
      {
        label: { en: "Animation", zh: "动画" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No (use APNG)", zh: "不支持（用 APNG）" },
      },
      {
        label: { en: "File size (lossless)", zh: "体积（无损）" },
        a: { en: "~25–35% smaller than PNG", zh: "比 PNG 小约 25–35%" },
        b: { en: "Baseline", zh: "基准" },
      },
      {
        label: { en: "Browser support", zh: "浏览器支持" },
        a: { en: "All modern browsers (95%+)", zh: "所有现代浏览器（95%+）" },
        b: { en: "Universal", zh: "通用" },
      },
      {
        label: { en: "Tooling / editing", zh: "工具/编辑支持" },
        a: { en: "Improving, some legacy tools fail", zh: "改善中，旧工具可能失败" },
        b: { en: "Universal", zh: "通用" },
      },
    ],
    verdict: {
      en: "Serve WebP on the web for smaller payloads with the same visual quality. Keep PNG as the source/master format for editing and for environments where universal compatibility is required.",
      zh: "在网页上用 WebP 投递更小的体积且视觉质量相当；保留 PNG 作为编辑用的源/主格式，以及需要通用兼容的环境。",
    },
    faq: [
      {
        q: { en: "Is WebP always smaller than PNG?", zh: "WebP 总是比 PNG 小吗？" },
        a: {
          en: "For lossless photographic content, yes — typically 25–35%. For tiny single-color icons, PNG can occasionally be smaller, so test both.",
          zh: "对无损照片内容通常小 25–35%。对于极小的单色图标，PNG 偶尔更小，建议两者都测一下。",
        },
      },
      {
        q: { en: "Does WebP support transparency?", zh: "WebP 支持透明度吗？" },
        a: {
          en: "Yes. WebP supports full 8-bit alpha transparency in both lossy and lossless modes, unlike JPG.",
          zh: "支持。与 JPG 不同，WebP 在有损和无损模式下都支持完整 8 位 Alpha 透明度。",
        },
      },
    ],
  },
  {
    slug: "pdf-vs-word",
    a: { name: { en: "PDF", zh: "PDF" }, convertSlug: "word-to-pdf" },
    b: { name: { en: "Word (DOCX)", zh: "Word (DOCX)" }, convertSlug: "pdf-to-word" },
    category: "pdf",
    intro: {
      en: "PDF and Word (DOCX) are the two dominant document formats, but they serve different stages of a document's life. Word is an editable working format designed for authoring, reviewing, and collaboration. PDF is a fixed-layout format designed for final distribution, where the document must look identical on every screen and printer.",
      zh: "PDF 和 Word（DOCX）是两种主流文档格式，但服务于文档生命周期的不同阶段。Word 是可编辑的工作格式，专为撰写、审阅和协作设计；PDF 是固定版式格式，专为最终分发设计，确保文档在每块屏幕和每台打印机上呈现一致。",
    },
    rows: [
      {
        label: { en: "Layout", zh: "版式" },
        a: { en: "Fixed, pixel-identical everywhere", zh: "固定，处处像素一致" },
        b: { en: "Reflows per device/font", zh: "随设备/字体重排" },
      },
      {
        label: { en: "Editing", zh: "可编辑性" },
        a: { en: "Hard, designed for output", zh: "困难，面向输出" },
        b: { en: "Easy, designed for authoring", zh: "容易，面向撰写" },
      },
      {
        label: { en: "Fonts", zh: "字体" },
        a: { en: "Embedded, portable", zh: "内嵌，可移植" },
        b: { en: "Depends on viewer's fonts", zh: "依赖查看者字体" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "Usually smaller (compressed)", zh: "通常更小（已压缩）" },
        b: { en: "Larger (stores revisions, XML)", zh: "较大（含修订、XML）" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Contracts, invoices, final delivery", zh: "合同、发票、最终交付" },
        b: { en: "Drafts, collaboration, editing", zh: "草稿、协作、编辑" },
      },
      {
        label: { en: "Accessibility", zh: "无障碍" },
        a: { en: "Tagged PDF supports screen readers", zh: "带标签的 PDF 支持读屏" },
        b: { en: "Native heading/alt-text structure", zh: "原生标题/替代文本结构" },
      },
    ],
    verdict: {
      en: "Write and collaborate in Word. When the content is final and must look the same for everyone — contracts, invoices, print — export to PDF and distribute that.",
      zh: "撰写和协作用 Word；当内容定稿且需人人所见一致（合同、发票、印刷）时，导出为 PDF 再分发。",
    },
    faq: [
      {
        q: { en: "Can I edit a PDF like a Word doc?", zh: "可以像 Word 那样编辑 PDF 吗？" },
        a: {
          en: "Only partially. PDF editors can change text and images but layout reflow is limited. For substantial edits, convert PDF to Word, edit, then re-export to PDF.",
          zh: "只能部分编辑。PDF 编辑器可改文字和图片，但版式重排受限。大幅修改建议把 PDF 转 Word，编辑后再导回 PDF。",
        },
      },
      {
        q: { en: "Does PDF preserve Word's fonts?", zh: "PDF 会保留 Word 的字体吗？" },
        a: {
          en: "Yes — when exported correctly, PDF embeds the fonts so the document looks identical even on machines without those fonts installed.",
          zh: "会。正确导出时 PDF 会内嵌字体，即使接收方未安装该字体，文档外观仍一致。",
        },
      },
    ],
  },
  {
    slug: "json-vs-yaml",
    a: { name: { en: "JSON", zh: "JSON" } },
    b: { name: { en: "YAML", zh: "YAML" }, convertSlug: "json-to-yaml" },
    category: "data",
    intro: {
      en: "JSON and YAML are both human-readable serialization formats, but they trade off differently. JSON is strict, ubiquitous, and the default for APIs. YAML is more compact, supports comments, and is favored for configuration files where humans write and edit by hand.",
      zh: "JSON 和 YAML 都是人类可读的序列化格式，但取舍不同。JSON 严格、无处不在，是 API 的默认格式；YAML 更紧凑、支持注释，更受需要人工编写和编辑的配置文件青睐。",
    },
    rows: [
      {
        label: { en: "Syntax", zh: "语法" },
        a: { en: "Braces & quotes, strict", zh: "花括号与引号，严格" },
        b: { en: "Indentation-based, lenient", zh: "基于缩进，宽松" },
      },
      {
        label: { en: "Comments", zh: "注释" },
        a: { en: "Not allowed", zh: "不允许" },
        b: { en: "Yes (#)", zh: "支持（#）" },
      },
      {
        label: { en: "Quotes on strings", zh: "字符串引号" },
        a: { en: "Required", zh: "必需" },
        b: { en: "Optional for most", zh: "多数可省" },
      },
      {
        label: { en: "Multi-line strings", zh: "多行字符串" },
        a: { en: "Awkward (\\n escapes)", zh: "笨拙（\\n 转义）" },
        b: { en: "Native block scalars", zh: "原生块标量" },
      },
      {
        label: { en: "Trailing commas", zh: "尾逗号" },
        a: { en: "Forbidden", zh: "禁止" },
        b: { en: "Allowed", zh: "允许" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "APIs, data interchange", zh: "API、数据交换" },
        b: { en: "Config files, CI, docs", zh: "配置文件、CI、文档" },
      },
    ],
    verdict: {
      en: "Use JSON for machine-to-machine APIs and anywhere strict parsing matters. Use YAML for human-authored configuration, CI pipelines, and long documents with comments.",
      zh: "机器间 API 和需要严格解析的场合用 JSON；人工编写的配置、CI 流水线和带注释的长文档用 YAML。",
    },
    faq: [
      {
        q: { en: "Is YAML a superset of JSON?", zh: "YAML 是 JSON 的超集吗？" },
        a: {
          en: "Practically yes — most JSON is valid YAML 1.2, but edge cases around numbers, booleans, and duplicate keys mean you should not rely on it blindly.",
          zh: "实际上是的——大多数 JSON 是合法的 YAML 1.2，但在数字、布尔值和重复键上存在边界情况，不能盲目依赖。",
        },
      },
      {
        q: { en: "Why do APIs use JSON not YAML?", zh: "为何 API 用 JSON 而非 YAML？" },
        a: {
          en: "JSON parses faster, has one strict grammar, and is built into every language's standard library. YAML's leniency creates security and ambiguity risks for untrusted input.",
          zh: "JSON 解析更快、语法唯一且严格，且内置于每种语言的标准库。YAML 的宽松性对不可信输入带来安全与歧义风险。",
        },
      },
    ],
  },
  {
    slug: "json-vs-xml",
    a: { name: { en: "JSON", zh: "JSON" } },
    b: { name: { en: "XML", zh: "XML" }, convertSlug: "json-to-xml" },
    category: "data",
    intro: {
      en: "JSON and XML are both widely used data interchange formats. JSON emerged from the web and is now the default for REST APIs. XML is older, richer, and still common in enterprise systems, document storage (OOXML, SVG), and SOAP services. JSON is lighter; XML is more expressive with attributes, namespaces, and mixed content.",
      zh: "JSON 和 XML 都是广泛使用的数据交换格式。JSON 起源于 Web，现已成为 REST API 的默认格式；XML 更早、更丰富，仍常见于企业系统、文档存储（OOXML、SVG）和 SOAP 服务。JSON 更轻量；XML 借助属性、命名空间和混合内容更具表达力。",
    },
    rows: [
      {
        label: { en: "Syntax style", zh: "语法风格" },
        a: { en: "Object/Array key-value", zh: "对象/数组键值" },
        b: { en: "Tags with attributes", zh: "带属性的标签" },
      },
      {
        label: { en: "Verbosity", zh: "冗余度" },
        a: { en: "Compact", zh: "紧凑" },
        b: { en: "Verbose (closing tags)", zh: "冗长（闭合标签）" },
      },
      {
        label: { en: "Attributes vs elements", zh: "属性 vs 元素" },
        a: { en: "Only key-value", zh: "仅键值" },
        b: { en: "Both attributes and elements", zh: "属性与元素皆有" },
      },
      {
        label: { en: "Namespaces", zh: "命名空间" },
        a: { en: "No native support", zh: "无原生支持" },
        b: { en: "Yes", zh: "支持" },
      },
      {
        label: { en: "Mixed content (text + tags)", zh: "混合内容" },
        a: { en: "Awkward", zh: "笨拙" },
        b: { en: "Native", zh: "原生" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Web APIs, config", zh: "Web API、配置" },
        b: { en: "Documents, enterprise, SVG", zh: "文档、企业、SVG" },
      },
    ],
    verdict: {
      en: "Use JSON for new web APIs and configuration. Keep XML where it's already entrenched — enterprise systems, Office documents, SVG, and any domain that needs namespaces or mixed content.",
      zh: "新建 Web API 和配置用 JSON；XML 留给已深度使用它的领域——企业系统、Office 文档、SVG，以及任何需要命名空间或混合内容的场景。",
    },
    faq: [
      {
        q: { en: "Is JSON faster than XML?", zh: "JSON 比 XML 快吗？" },
        a: {
          en: "Generally yes. JSON parses faster and produces smaller payloads because it lacks closing tags and attributes. The gap narrows with compressed streams, but JSON still wins in most web scenarios.",
          zh: "通常是的。JSON 无闭合标签和属性，解析更快、负载更小。压缩后差距缩小，但在多数 Web 场景下 JSON 仍胜出。",
        },
      },
    ],
  },
  {
    slug: "csv-vs-json",
    a: { name: { en: "CSV", zh: "CSV" } },
    b: { name: { en: "JSON", zh: "JSON" } },
    toolAction: {
      slugs: ["json-to-csv", "csv-to-json"],
      instructions: {
        en: "Paste a JSON array of objects to create a CSV table. Paste CSV rows to create a JSON array with one object per data row.",
        zh: "粘贴 JSON 对象数组可生成 CSV 表格。粘贴 CSV 数据可生成 JSON 数组，每条数据行对应一个对象。",
      },
    },
    category: "data",
    intro: {
      en: "CSV and JSON both store tabular-ish data, but at different altitudes. CSV is the lingua franca of spreadsheets and databases — flat, tiny, and instantly openable in Excel. JSON handles nested, hierarchical data that CSV cannot represent without denormalization. Choose by structure: flat tables → CSV; nested objects → JSON.",
      zh: "CSV 和 JSON 都存储偏表格的数据，但层级不同。CSV 是电子表格和数据库的通用语——扁平、极小、可在 Excel 即开即用；JSON 可处理 CSV 无法直接表达（除非反规范化）的嵌套层次化数据。按结构选：扁平表格 → CSV；嵌套对象 → JSON。",
    },
    rows: [
      {
        label: { en: "Structure", zh: "结构" },
        a: { en: "Flat rows & columns", zh: "扁平行列" },
        b: { en: "Nested objects & arrays", zh: "嵌套对象与数组" },
      },
      {
        label: { en: "Hierarchies", zh: "层次结构" },
        a: { en: "No (must denormalize)", zh: "不支持（须反规范化）" },
        b: { en: "Native", zh: "原生" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "Smallest", zh: "最小" },
        b: { en: "Larger (keys repeated)", zh: "较大（键重复）" },
      },
      {
        label: { en: "Excel compatibility", zh: "Excel 兼容" },
        a: { en: "Native", zh: "原生" },
        b: { en: "Needs import", zh: "需导入" },
      },
      {
        label: { en: "Data types", zh: "数据类型" },
        a: { en: "Strings only (implicit)", zh: "仅字符串（隐式）" },
        b: { en: "String/number/bool/null", zh: "字符串/数字/布尔/null" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Tabular exports, logs", zh: "表格导出、日志" },
        b: { en: "APIs, nested config", zh: "API、嵌套配置" },
      },
    ],
    verdict: {
      en: "Use CSV for flat tabular data exchanged with spreadsheets and databases. Use JSON the moment your data is nested, has mixed types, or needs to round-trip through an API.",
      zh: "扁平表格数据（与电子表格、数据库交换）用 CSV；数据一旦嵌套、含混合类型或需经 API 往返，就用 JSON。",
    },
    faq: [
      {
        q: { en: "Can CSV store nested data?", zh: "CSV 能存嵌套数据吗？" },
        a: {
          en: "Not natively. You must flatten/denormalize (repeating parent values per row) or JSON-encode a column. Both hurt readability — switch to JSON instead.",
          zh: "不能原生存储。须扁平化/反规范化（每行重复父值）或将某列 JSON 编码，两者都损害可读性——建议改用 JSON。",
        },
      },
    ],
  },
  {
    slug: "mp4-vs-webm",
    a: { name: { en: "MP4", zh: "MP4" } },
    b: { name: { en: "WebM", zh: "WebM" } },
    category: "video",
    intro: {
      en: "MP4 and WebM are the two container formats that dominate web video. MP4 (typically H.264/AAC) has near-universal support including older devices, Safari, and editing software. WebM (VP8/VP9 or AV1) is open and royalty-free, optimized for the web, and produces smaller files — but lacks support in some legacy Apple environments.",
      zh: "MP4 和 WebM 是主宰网络视频的两种容器格式。MP4（通常 H.264/AAC）近乎通用，支持旧设备、Safari 和剪辑软件；WebM（VP8/VP9 或 AV1）开放且免版税、为 Web 优化、文件更小，但在部分老旧 Apple 环境下缺乏支持。",
    },
    rows: [
      {
        label: { en: "Codec", zh: "编解码器" },
        a: { en: "H.264 / AAC (typical)", zh: "H.264 / AAC（典型）" },
        b: { en: "VP8/VP9/AV1 + Opus", zh: "VP8/VP9/AV1 + Opus" },
      },
      {
        label: { en: "Royalty", zh: "授权" },
        a: { en: "Patent-encumbered", zh: "受专利约束" },
        b: { en: "Royalty-free, open", zh: "免版税、开放" },
      },
      {
        label: { en: "Browser support", zh: "浏览器支持" },
        a: { en: "Universal", zh: "通用" },
        b: { en: "Chrome/Firefox/Edge (not old Safari)", zh: "Chrome/Firefox/Edge（旧 Safari 不支持）" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "Larger", zh: "较大" },
        b: { en: "Smaller at same quality", zh: "同等质量下更小" },
      },
      {
        label: { en: "Editing software", zh: "剪辑软件" },
        a: { en: "Universal", zh: "通用" },
        b: { en: "Limited", zh: "有限" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Compatibility, downloads, editing", zh: "兼容、下载、剪辑" },
        b: { en: "Web streaming, embeds", zh: "网页流式、嵌入" },
      },
    ],
    verdict: {
      en: "Use MP4 when you need maximum compatibility — downloads, Safari, older devices, editing. Use WebM for web-embedded video where smaller payloads matter and you can fall back to MP4 for Safari.",
      zh: "需要最大兼容性（下载、Safari、旧设备、剪辑）时用 MP4；网页嵌入视频、体积优先且可为 Safari 回退 MP4 时用 WebM。",
    },
    faq: [
      {
        q: { en: "Does Safari support WebM?", zh: "Safari 支持 WebM 吗？" },
        a: {
          en: "Modern Safari 17+ supports WebM (VP9), but older versions and iOS historically do not. Serve MP4 as a fallback or use a format like HLS for cross-platform video.",
          zh: "现代 Safari 17+ 支持 WebM（VP9），但旧版本和 iOS 历来不支持。请提供 MP4 回退，或使用 HLS 等格式实现跨平台播放。",
        },
      },
    ],
  },
  {
    slug: "gif-vs-mp4",
    a: { name: { en: "GIF", zh: "GIF" }, convertSlug: "video-to-gif" },
    b: { name: { en: "MP4", zh: "MP4" } },
    category: "image",
    intro: {
      en: "GIF and MP4 are both used for short looping animations, but MP4 almost always wins on quality and size. GIF is limited to 256 colors, has no audio, and produces files 5–10x larger than the equivalent MP4. GIF's remaining advantage is autoplay-in-loop with no controls and universal inline embedding — but modern browsers also autoplay muted MP4, making MP4 the better choice for almost every use case.",
      zh: "GIF 和 MP4 都用于短循环动画，但 MP4 几乎在质量和体积上都胜出。GIF 仅限 256 色、无音频，文件比等效 MP4 大 5–10 倍。GIF 仅剩的优势是无控件自动循环播放且通用内联嵌入，但现代浏览器也支持静音 MP4 自动播放，使 MP4 在几乎所有场景下都是更优选择。",
    },
    rows: [
      {
        label: { en: "Type", zh: "类型" },
        a: { en: "Image (animated)", zh: "图像（动画）" },
        b: { en: "Video", zh: "视频" },
      },
      {
        label: { en: "Colors", zh: "颜色" },
        a: { en: "256 max", zh: "最多 256 色" },
        b: { en: "Millions (16-bit+)", zh: "数百万（16 位+）" },
      },
      {
        label: { en: "Audio", zh: "音频" },
        a: { en: "No", zh: "无" },
        b: { en: "Yes", zh: "有" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "5–10x larger", zh: "大 5–10 倍" },
        b: { en: "Small", zh: "小" },
      },
      {
        label: { en: "Autoplay loop", zh: "自动循环" },
        a: { en: "Yes, no controls", zh: "是，无控件" },
        b: { en: "Yes if muted", zh: "静音时可" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Tiny inline loops, memes", zh: "小型内联循环、表情包" },
        b: { en: "Anything >3s, with sound", zh: ">3 秒或含声音的内容" },
      },
    ],
    verdict: {
      en: "Use MP4 for any clip longer than a couple seconds or with audio — it's dramatically smaller and higher quality. Reserve GIF for tiny inline loops under ~3 seconds where zero-controls autoplay still matters.",
      zh: "超过几秒或含声音的片段用 MP4——体积显著更小、质量更高；GIF 仅留给 3 秒以内的微型内联循环，且无控件自动播放仍重要的场景。",
    },
    faq: [
      {
        q: { en: "Why are GIFs so large?", zh: "为何 GIF 体积那么大？" },
        a: {
          en: "GIF uses LZW lossless compression on a palette of at most 256 colors and stores every frame as a full image grid. It has no inter-frame compression like MP4's, so file sizes balloon.",
          zh: "GIF 对最多 256 色调色板使用 LZW 无损压缩，且每帧存储完整图像栅格。它没有 MP4 那样的帧间压缩，因此体积膨胀。",
        },
      },
    ],
  },
  {
    slug: "heic-vs-jpg",
    a: { name: { en: "HEIC", zh: "HEIC" } },
    b: { name: { en: "JPG", zh: "JPG" } },
    category: "image",
    intro: {
      en: "HEIC (High Efficiency Image Container) is Apple's modern default for photos, using HEVC compression to store images at roughly half the size of JPG at the same quality. JPG remains the universal interchange format — every browser, device, and editor reads it. HEIC's downsides are spotty support outside Apple and patent licensing concerns.",
      zh: "HEIC（高效图像容器）是 Apple 现代照片默认格式，采用 HEVC 压缩，在同等质量下体积约为 JPG 的一半。JPG 仍是通用交换格式——所有浏览器、设备和编辑器都能读取。HEIC 的短板是在 Apple 生态之外支持参差，且涉及专利授权。",
    },
    rows: [
      {
        label: { en: "Compression", zh: "压缩" },
        a: { en: "HEVC, ~2x more efficient", zh: "HEVC，效率约 2 倍" },
        b: { en: "JPEG, older", zh: "JPEG，较旧" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "~50% of JPG", zh: "约为 JPG 的 50%" },
        b: { en: "Baseline", zh: "基准" },
      },
      {
        label: { en: "Transparency", zh: "透明度" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No", zh: "不支持" },
      },
      {
        label: { en: "Multiple images", zh: "多图" },
        a: { en: "Yes (bursts, depth)", zh: "支持（连拍、深度）" },
        b: { en: "One per file", zh: "一文件一图" },
      },
      {
        label: { en: "Universal support", zh: "通用支持" },
        a: { en: "Apple-centric; spotty elsewhere", zh: "以 Apple 为主，他处参差" },
        b: { en: "Universal", zh: "通用" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "iPhone photo storage", zh: "iPhone 照片存储" },
        b: { en: "Sharing, web, editing", zh: "分享、网页、编辑" },
      },
    ],
    verdict: {
      en: "Keep HEIC for on-device iPhone storage to save space. Convert to JPG before sharing or uploading to the web, where HEIC support is not guaranteed.",
      zh: "在 iPhone 上保留 HEIC 以节省空间；分享或上传网页前转成 JPG，因为无法保证对方支持 HEIC。",
    },
    faq: [
      {
        q: { en: "Can Windows open HEIC?", zh: "Windows 能打开 HEIC 吗？" },
        a: {
          en: "Only after installing the HEIF Image Extensions (and HEVC Video Extensions, which may be paid). Without them, Windows shows HEIC files as unsupported. Converting to JPG avoids the problem entirely.",
          zh: "需先安装 HEIF 图像扩展（以及可能收费的 HEVC 视频扩展），否则 Windows 显示不支持。直接转成 JPG 可彻底规避。",
        },
      },
    ],
  },
  {
    slug: "jpg-vs-png",
    a: { name: { en: "JPG", zh: "JPG" } },
    b: { name: { en: "PNG", zh: "PNG" } },
    toolAction: pngJpgAction,
    category: "image",
    intro: {
      en: "JPG vs PNG is the same decision as PNG vs JPG — just viewed from the other side. JPG is the lossy, compact choice for photographs; PNG is the lossless, transparent-capable choice for graphics and text. The rule of thumb: if it has hard edges or needs transparency, PNG; if it's a photo, JPG.",
      zh: "JPG 对比 PNG 与 PNG 对比 JPG 是同一个决策，只是视角不同。JPG 是面向照片的有损紧凑之选；PNG 是面向图形和文字的无损、可透明之选。经验法则：含硬边缘或需透明用 PNG；是照片就用 JPG。",
    },
    rows: [
      {
        label: { en: "Compression", zh: "压缩" },
        a: { en: "Lossy", zh: "有损" },
        b: { en: "Lossless", zh: "无损" },
      },
      {
        label: { en: "Transparency", zh: "透明度" },
        a: { en: "No", zh: "不支持" },
        b: { en: "Yes", zh: "支持" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "Small (photos)", zh: "小（照片）" },
        b: { en: "Larger", zh: "较大" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Photographs", zh: "照片" },
        b: { en: "Graphics, text, logos", zh: "图形、文字、Logo" },
      },
      {
        label: { en: "Repeated save", zh: "多次保存" },
        a: { en: "Quality degrades (generation loss)", zh: "质量下降（代际损失）" },
        b: { en: "No degradation", zh: "无损" },
      },
      {
        label: { en: "Animation", zh: "动画" },
        a: { en: "No", zh: "不支持" },
        b: { en: "No (use APNG)", zh: "不支持（用 APNG）" },
      },
    ],
    verdict: {
      en: "Pick JPG for photographs and large images where small size matters. Pick PNG whenever the image has text, sharp edges, or transparency, or you need to re-save without quality loss.",
      zh: "照片和体积重要的大图选 JPG；图像含文字、锐利边缘或透明，或需反复保存而不掉质量时选 PNG。",
    },
    faq: [
      {
        q: { en: "Why does JPG lose quality each save?", zh: "为何 JPG 每次保存都掉质量？" },
        a: {
          en: "JPG is lossy — every re-encode discards data. This 'generation loss' compounds, so avoid re-saving JPGs repeatedly. Edit a lossless master (PNG/TIFF) and export to JPG once at the end.",
          zh: "JPG 是有损格式，每次重新编码都丢弃数据，这种“代际损失”会累积。应编辑无损主文件（PNG/TIFF），最后一次性导出为 JPG。",
        },
      },
    ],
  },
  {
    slug: "excel-vs-csv",
    a: { name: { en: "Excel (XLSX)", zh: "Excel (XLSX)" }, convertSlug: "csv-to-excel" },
    b: { name: { en: "CSV", zh: "CSV" }, convertSlug: "excel-to-csv" },
    category: "data",
    intro: {
      en: "Excel (XLSX) and CSV are both used for tabular data, but they live at different altitudes. XLSX is a full spreadsheet — formulas, formatting, multiple sheets, charts. CSV is plain text: just rows of comma-separated values with no formatting or formulas. CSV is universal and tiny; XLSX is powerful and rich.",
      zh: "Excel（XLSX）和 CSV 都用于表格数据，但层级不同。XLSX 是完整电子表格——含公式、格式、多表、图表；CSV 是纯文本：仅一行行逗号分隔的值，无格式无公式。CSV 通用且极小；XLSX 强大且丰富。",
    },
    rows: [
      {
        label: { en: "Format", zh: "格式" },
        a: { en: "Binary (zipped XML)", zh: "二进制（压缩 XML）" },
        b: { en: "Plain text", zh: "纯文本" },
      },
      {
        label: { en: "Formulas", zh: "公式" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No (only values)", zh: "不支持（仅值）" },
      },
      {
        label: { en: "Formatting", zh: "格式化" },
        a: { en: "Yes (colors, fonts, charts)", zh: "支持（颜色、字体、图表）" },
        b: { en: "No", zh: "不支持" },
      },
      {
        label: { en: "Multiple sheets", zh: "多工作表" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No (one table per file)", zh: "不支持（一文件一表）" },
      },
      {
        label: { en: "File size", zh: "体积" },
        a: { en: "Larger", zh: "较大" },
        b: { en: "Much smaller", zh: "小得多" },
      },
      {
        label: { en: "Universal parse", zh: "通用解析" },
        a: { en: "Needs Excel-compatible app", zh: "需 Excel 兼容应用" },
        b: { en: "Any text/tool", zh: "任何文本/工具" },
      },
    ],
    verdict: {
      en: "Use XLSX for working spreadsheets that need formulas, formatting, or multiple sheets. Use CSV as the exchange format for moving flat tabular data between systems, databases, and tools.",
      zh: "需要公式、格式或多工作表的工作电子表格用 XLSX；CSV 用作在系统、数据库和工具间搬运扁平表格数据的交换格式。",
    },
    faq: [
      {
        q: { en: "Does CSV keep Excel formulas?", zh: "CSV 会保留 Excel 公式吗？" },
        a: {
          en: "No. CSV stores only the computed values as text. If you save an XLSX as CSV, formulas are replaced by their current results and cannot be restored.",
          zh: "不会。CSV 仅以文本存储计算后的值。把 XLSX 另存为 CSV 时，公式会被当前结果取代且无法恢复。",
        },
      },
    ],
  },
  {
    slug: "yaml-vs-json",
    a: { name: { en: "YAML", zh: "YAML" }, convertSlug: "json-to-yaml" },
    b: { name: { en: "JSON", zh: "JSON" }, convertSlug: "yaml-to-json" },
    category: "data",
    intro: {
      en: "YAML vs JSON is the same comparison as JSON vs YAML, viewed from the configuration-file perspective. YAML shines for humans: comments, clean indentation, multi-line blocks. JSON shines for machines: strict, fast, ubiquitous. When in doubt, default to JSON for data interchange and reach for YAML only for hand-edited config.",
      zh: "YAML 对比 JSON 与 JSON 对比 YAML 是同一比较，只是从配置文件视角出发。YAML 为人而优：注释、整洁缩进、多行块；JSON 为机器而优：严格、快速、无处不在。拿不准时，数据交换默认用 JSON，仅在人工编辑的配置时才用 YAML。",
    },
    rows: [
      {
        label: { en: "Primary use", zh: "主要用途" },
        a: { en: "Config files", zh: "配置文件" },
        b: { en: "APIs, data interchange", zh: "API、数据交换" },
      },
      {
        label: { en: "Comments", zh: "注释" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No", zh: "不支持" },
      },
      {
        label: { en: "Readability", zh: "可读性" },
        a: { en: "High (indentation)", zh: "高（缩进）" },
        b: { en: "Moderate (punctuation)", zh: "中等（标点）" },
      },
      {
        label: { en: "Parse strictness", zh: "解析严格度" },
        a: { en: "Lenient, error-prone", zh: "宽松，易错" },
        b: { en: "Strict, predictable", zh: "严格，可预期" },
      },
      {
        label: { en: "Tooling", zh: "工具支持" },
        a: { en: "Good in dev tools", zh: "开发工具良好" },
        b: { en: "Universal, every language", zh: "通用，每种语言" },
      },
      {
        label: { en: "Security (untrusted input)", zh: "安全（不可信输入）" },
        a: { en: "Risky (some loaders execute)", zh: "有风险（部分加载器会执行）" },
        b: { en: "Safe (data only)", zh: "安全（仅数据）" },
      },
    ],
    verdict: {
      en: "Use YAML for configuration you write by hand. Use JSON for any data crossing a trust or process boundary, including APIs, IPC, and untrusted config.",
      zh: "人工编写的配置用 YAML；任何跨越信任或进程边界的数据（含 API、IPC 及不可信配置）用 JSON。",
    },
    faq: [
      {
        q: { en: "Is YAML safe to parse from untrusted input?", zh: "解析不可信的 YAML 安全吗？" },
        a: {
          en: "Not always. Some YAML loaders support tags that instantiate arbitrary objects (e.g. !!python/object), enabling code execution. Use a safe loader or switch to JSON for untrusted input.",
          zh: "并非总是安全。某些 YAML 加载器支持实例化任意对象的标签（如 !!python/object），可触发代码执行。对不可信输入应使用安全加载器或改用 JSON。",
        },
      },
    ],
  },
  {
    slug: "word-vs-pdf",
    a: { name: { en: "Word (DOCX)", zh: "Word (DOCX)" }, convertSlug: "pdf-to-word" },
    b: { name: { en: "PDF", zh: "PDF" }, convertSlug: "word-to-pdf" },
    category: "pdf",
    intro: {
      en: "Word vs PDF is the authoring-vs-distribution decision seen from the document's start rather than its end. Word is where you write, review, and revise. PDF is what you send when the content is final and must render identically everywhere. Most documents live as Word while in progress and become PDF for delivery.",
      zh: "Word 对比 PDF 是“撰写 vs 分发”的决策，只是从文档起点而非终点看。Word 是你撰写、审阅、修订的地方；PDF 是内容定稿且需处处一致渲染时分发的产物。多数文档在编辑期以 Word 存在，交付时转为 PDF。",
    },
    rows: [
      {
        label: { en: "Stage", zh: "阶段" },
        a: { en: "Authoring / editing", zh: "撰写/编辑" },
        b: { en: "Final delivery", zh: "最终交付" },
      },
      {
        label: { en: "Layout", zh: "版式" },
        a: { en: "Reflows per viewer", zh: "随查看者重排" },
        b: { en: "Fixed, identical", zh: "固定，一致" },
      },
      {
        label: { en: "Editing", zh: "编辑" },
        a: { en: "Easy, native", zh: "容易，原生" },
        b: { en: "Hard, limited", zh: "困难，有限" },
      },
      {
        label: { en: "Track changes", zh: "修订追踪" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "No (annotations only)", zh: "不支持（仅注释）" },
      },
      {
        label: { en: "Print fidelity", zh: "打印保真" },
        a: { en: "Depends on fonts", zh: "依赖字体" },
        b: { en: "Guaranteed", zh: "有保证" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Drafts, collaboration", zh: "草稿、协作" },
        b: { en: "Contracts, archives", zh: "合同、归档" },
      },
    ],
    verdict: {
      en: "Work in Word while the document is alive and changing. Export to PDF at the moment of delivery so that recipients see exactly what you intended, regardless of their device or fonts.",
      zh: "文档仍在修改时用 Word；交付时导出为 PDF，使接收方无论设备或字体都看到与你一致的内容。",
    },
    faq: [
      {
        q: { en: "Can recipients edit my Word doc?", zh: "收件人能编辑我的 Word 文档吗？" },
        a: {
          en: "Yes, unless you protect it. That's the point of Word — but also why PDF exists for final delivery: PDF preserves layout and discourages edits.",
          zh: "可以，除非你加以保护。这正是 Word 的意义，也是 PDF 用于最终交付的原因：PDF 保留版式并抑制编辑。",
        },
      },
    ],
  },
  {
    slug: "png-vs-webp",
    a: { name: { en: "PNG", zh: "PNG" } },
    b: { name: { en: "WebP", zh: "WebP" } },
    toolAction: pngWebpAction,
    category: "image",
    intro: {
      en: "PNG vs WebP is the compatibility-vs-efficiency decision for lossless images with transparency. PNG is the universally supported, pixel-perfect master format. WebP delivers the same transparency and lossless quality at 25–35% smaller sizes, but a few legacy tools and workflows still don't accept it. Serve WebP where you can; keep PNG as the source.",
      zh: "PNG 对比 WebP 是“兼容 vs 效率”的决策，针对带透明度的无损图像。PNG 是通用支持、像素完美的主格式；WebP 以小 25–35% 的体积提供相同的透明度与无损质量，但少数旧工具和工作流仍不接受它。能投递 WebP 就投递；PNG 留作源文件。",
    },
    rows: [
      {
        label: { en: "Compression", zh: "压缩" },
        a: { en: "Lossless only", zh: "仅无损" },
        b: { en: "Lossy & lossless", zh: "有损与无损" },
      },
      {
        label: { en: "Transparency", zh: "透明度" },
        a: { en: "Yes", zh: "支持" },
        b: { en: "Yes", zh: "支持" },
      },
      {
        label: { en: "Lossless size", zh: "无损体积" },
        a: { en: "Baseline (larger)", zh: "基准（较大）" },
        b: { en: "25–35% smaller", zh: "小 25–35%" },
      },
      {
        label: { en: "Animation", zh: "动画" },
        a: { en: "No (APNG only)", zh: "不支持（仅 APNG）" },
        b: { en: "Yes", zh: "支持" },
      },
      {
        label: { en: "Universal support", zh: "通用支持" },
        a: { en: "Yes", zh: "是" },
        b: { en: "Modern browsers; some tools fail", zh: "现代浏览器；部分工具失败" },
      },
      {
        label: { en: "Best for", zh: "最适合" },
        a: { en: "Source/master, universal use", zh: "源/主文件、通用用途" },
        b: { en: "Web serving", zh: "网页投递" },
      },
    ],
    verdict: {
      en: "Keep PNG as your editable master and for anywhere universal compatibility is required. Transcode to WebP for web delivery to cut payload without losing transparency or quality.",
      zh: "保留 PNG 作为可编辑主文件，以及任何需要通用兼容的场合；网页投递时转码为 WebP，在不损失透明度或质量的前提下削减负载。",
    },
    faq: [
      {
        q: { en: "Will WebP replace PNG entirely?", zh: "WebP 会完全取代 PNG 吗？" },
        a: {
          en: "Not for masters. WebP is a delivery format; PNG remains the safe source format for editing and archival. The two coexist: PNG to store, WebP to serve.",
          zh: "主文件不会被取代。WebP 是投递格式；PNG 仍是编辑与归档的安全源格式。两者共存：PNG 存储、WebP 投递。",
        },
      },
    ],
  },
];

export function getComparePair(slug: string): ComparePair | undefined {
  return COMPARE_PAIRS.find((p) => p.slug === slug);
}

export function getCompareToolLinks(pair: ComparePair, locale: Locale) {
  const actions = pair.toolAction
    ? pair.toolAction.slugs.map((slug, index) => ({ slug, label: undefined, primary: index === 0 }))
    : [pair.a, pair.b].map(({ convertSlug, name }, index) => ({
        slug: convertSlug,
        label: locale === "zh" ? `转换 ${name[locale]}` : `Convert ${name[locale]}`,
        primary: index === 0,
      }));

  return actions.flatMap(({ slug, label, primary }) => {
    const tool = slug ? getToolBySlug(slug) : undefined;
    return tool ? [{ href: getToolUrl(tool, locale), label: label ?? tool.title[locale], primary }] : [];
  });
}

export function getAllCompareSlugs(): string[] {
  return COMPARE_PAIRS.map((p) => p.slug);
}

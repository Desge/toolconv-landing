// Glossary 术语数据 —— 用于 /learn/[term]/ 路由
// 目标：抓 TOF "what is X" 搜索流量 + 喂 LLM 问答（GEO）
// 每条 entry 自包含、可引用，便于 LLM 直接复述

export interface GlossaryEntry {
  slug: string; // "what-is-heic"
  term: { en: string; zh: string }; // 术语缩写/名称，如 "HEIC"
  definition: { en: string; zh: string }; // 可引用定义段，40-80 词，自包含
  body: { en: string; zh: string }; // 详细解释 2-3 段（\n\n 分段）
  relatedToolSlug?: string; // 指向 /tools/ 或 /convert/ 的工具 slug
  relatedTerms?: string[]; // 相关术语 slug
  faq: { q: { en: string; zh: string }; a: { en: string; zh: string } }[]; // 3-5 条
}

export const GLOSSARY: GlossaryEntry[] = [
  {
    slug: "what-is-heic",
    term: { en: "HEIC", zh: "HEIC" },
    definition: {
      en: "HEIC (High Efficiency Image Container) is a modern image file format that stores images using advanced compression, typically HEVC. It produces files about half the size of JPEG at the same visual quality. Apple adopted HEIC as the default photo format in iOS 11, and it is now common on iPhone, though many Windows and web tools still require conversion to JPG or PNG.",
      zh: "HEIC（高效图像容器）是一种现代图像文件格式，使用先进压缩算法（通常为 HEVC）存储图像。在相同视觉质量下，其文件体积约为 JPEG 的一半。苹果自 iOS 11 起将 HEIC 作为默认照片格式，目前在 iPhone 上普遍使用，但许多 Windows 与网页工具仍需先转换为 JPG 或 PNG。",
    },
    body: {
      en: "HEIC was developed by the Moving Picture Experts Group (MPEG) and standardized under MPEG-H Part 12. Compared with JPEG, it supports better compression, 16-bit color depth, transparency, and multiple images in a single file, which is why Live Photos and image bursts can be stored efficiently on iPhone.\n\nThe main drawback is compatibility. While macOS and iOS handle HEIC natively, older Windows versions, many browsers, and some CMS platforms cannot read HEIC directly. That is why users frequently need to convert HEIC to JPG or PDF before sharing or uploading.\n\nToolConv offers a free HEIC to PDF converter that runs entirely in your browser — no upload, no signup, and your photos never leave your device.",
      zh: "HEIC 由运动图像专家组（MPEG）开发，标准化为 MPEG-H 第 12 部分。相比 JPEG，它支持更优的压缩比、16 位色深、透明通道，以及在一个文件中保存多张图像，这正是 iPhone 上 Live Photos 与连拍照片能高效存储的原因。\n\n其主要短板是兼容性。macOS 与 iOS 原生支持 HEIC，但旧版 Windows、许多浏览器及部分 CMS 平台无法直接读取，因此用户在分享或上传前常常需要将 HEIC 转换为 JPG 或 PDF。\n\nToolConv 提供免费的 HEIC 转 PDF 工具，完全在浏览器中运行 —— 无需上传、无需注册，照片不会离开你的设备。",
    },
    relatedToolSlug: "heic-to-pdf",
    relatedTerms: ["what-is-jpg", "what-is-png", "what-is-exif"],
    faq: [
      {
        q: { en: "Is HEIC better than JPG?", zh: "HEIC 比 JPG 更好吗？" },
        a: {
          en: "Yes, in most cases. HEIC files are roughly half the size of JPG files at the same quality, and they support 16-bit color and transparency. The trade-off is compatibility: older software may not open HEIC.",
          zh: "在多数情况下是的。相同质量下 HEIC 文件体积约为 JPG 的一半，且支持 16 位色深与透明通道。代价是兼容性：较旧的软件可能无法打开 HEIC。",
        },
      },
      {
        q: { en: "How do I open HEIC files on Windows?", zh: "如何在 Windows 上打开 HEIC 文件？" },
        a: {
          en: "Install the free HEIF Image Extensions from the Microsoft Store, or convert the HEIC file to JPG using an online converter. ToolConv's HEIC to PDF tool also lets you turn HEIC photos into a universal PDF.",
          zh: "可从微软商店安装免费的 HEIF 图像扩展，或使用在线转换器将 HEIC 转为 JPG。ToolConv 的 HEIC 转 PDF 工具还可将 HEIC 照片转为通用的 PDF。",
        },
      },
      {
        q: { en: "Does HEIC lose quality?", zh: "HEIC 会有画质损失吗？" },
        a: {
          en: "HEIC uses lossy compression by default, so some quality is lost, but it preserves more detail than JPEG at the same file size. It can also store lossless image data.",
          zh: "HEIC 默认使用有损压缩，因此会损失少量画质，但在相同文件体积下比 JPEG 保留更多细节。它也可存储无损图像数据。",
        },
      },
    ],
  },
  {
    slug: "what-is-webp",
    term: { en: "WebP", zh: "WebP" },
    definition: {
      en: "WebP is an image format introduced by Google that provides superior lossy and lossless compression for images on the web. WebP lossy files are about 25-35% smaller than comparable JPEGs, while lossless WebP is about 26% smaller than PNG. It supports transparency and animation, making it a versatile choice for modern websites.",
      zh: "WebP 是 Google 推出的图像格式，为网页图像提供更优的有损与无损压缩。有损 WebP 文件比同等 JPEG 小约 25-35%，无损 WebP 比 PNG 小约 26%。它支持透明与动画，是现代网站的多用途之选。",
    },
    body: {
      en: "WebP was announced by Google in 2010 based on technology from the VP8 video codec. It supports both lossy compression (like JPEG) and lossless compression (like PNG), plus alpha transparency and animation, so a single WebP file can replace JPEG, PNG, and GIF in most use cases.\n\nToday all major browsers support WebP, including Chrome, Firefox, Edge, and Safari (since iOS 14). Using WebP on a website can significantly reduce page weight and improve Core Web Vitals such as LCP.\n\nTo create or optimize WebP images, you can compress existing PNG or JPG files into WebP with an online image compressor.",
      zh: "WebP 由 Google 于 2010 年发布，技术源自 VP8 视频编解码器。它同时支持有损压缩（类似 JPEG）和无损压缩（类似 PNG），并支持 Alpha 透明与动画，因此单个 WebP 文件在多数场景下可替代 JPEG、PNG 与 GIF。\n\n如今所有主流浏览器都支持 WebP，包括 Chrome、Firefox、Edge 以及自 iOS 14 起的 Safari。在网站使用 WebP 可显著降低页面体积并改善 LCP 等 Core Web Vitals 指标。\n\n要创建或优化 WebP 图像，可使用在线图像压缩工具将现有的 PNG 或 JPG 文件压缩为 WebP。",
    },
    relatedToolSlug: "image-compress",
    relatedTerms: ["what-is-png", "what-is-jpg", "what-is-gif"],
    faq: [
      {
        q: { en: "Is WebP better than PNG?", zh: "WebP 比 PNG 更好吗？" },
        a: {
          en: "For the web, yes. Lossless WebP is about 26% smaller than PNG with identical quality. However, PNG is more widely supported in editing software and older systems.",
          zh: "对网页而言是的。无损 WebP 在同等质量下比 PNG 小约 26%。但 PNG 在编辑软件与旧系统中支持更广。",
        },
      },
      {
        q: { en: "Does WebP support animation?", zh: "WebP 支持动画吗？" },
        a: {
          en: "Yes. WebP supports both animated and static images, making it an alternative to GIF with much smaller file sizes and better color depth.",
          zh: "支持。WebP 同时支持动画与静态图像，可作为 GIF 的替代方案，文件体积更小且色彩更丰富。",
        },
      },
      {
        q: { en: "Is WebP lossless?", zh: "WebP 是无损的吗？" },
        a: {
          en: "WebP supports both lossy and lossless modes. You choose the mode when exporting, depending on whether you prioritize file size or pixel-perfect quality.",
          zh: "WebP 同时支持有损与无损模式。导出时可按需选择，取决于是优先文件体积还是像素级完美质量。",
        },
      },
    ],
  },
  {
    slug: "what-is-png",
    term: { en: "PNG", zh: "PNG" },
    definition: {
      en: "PNG (Portable Network Graphics) is a raster image format that uses lossless data compression. It supports full-color images, alpha transparency, and is the standard format for images that require sharp edges, text, or transparent backgrounds. PNG was created as an improved, patent-free replacement for GIF.",
      zh: "PNG（便携式网络图像）是一种使用无损数据压缩的位图图像格式。它支持全彩图像与 Alpha 透明，是要求锐利边缘、文字或透明背景图像的标准格式。PNG 作为 GIF 的改良、无专利替代方案而被创造。",
    },
    body: {
      en: "PNG was developed in 1995 as a response to the patent disputes surrounding the GIF format and the LZW compression algorithm. It uses DEFLATE compression, which is lossless, meaning no image data is discarded when the file is saved repeatedly.\n\nPNG is ideal for logos, icons, UI elements, screenshots, and any image with sharp lines or text. For photographic images, JPEG or WebP usually produce smaller files, since PNG's lossless compression is less efficient on noisy pixel data.\n\nPNG also supports an 8-bit alpha channel, giving smooth transparency gradients that GIF cannot match.",
      zh: "PNG 于 1995 年开发，旨在应对围绕 GIF 格式与 LZW 压缩算法的专利争议。它使用 DEFLATE 无损压缩，意味着反复保存文件不会丢失任何图像数据。\n\nPNG 非常适合 logo、图标、UI 元素、截图以及任何包含锐利线条或文字的图像。对于照片类图像，JPEG 或 WebP 通常体积更小，因为 PNG 的无损压缩对噪点较多的像素数据效率较低。\n\nPNG 还支持 8 位 Alpha 通道，能呈现 GIF 无法比拟的平滑透明渐变。",
    },
    relatedToolSlug: "image-compress",
    relatedTerms: ["what-is-jpg", "what-is-webp", "what-is-gif", "what-is-svg"],
    faq: [
      {
        q: { en: "Is PNG lossless?", zh: "PNG 是无损的吗？" },
        a: {
          en: "Yes. PNG uses lossless DEFLATE compression, so the image quality never degrades no matter how many times the file is saved.",
          zh: "是的。PNG 使用无损 DEFLATE 压缩，无论保存多少次，图像质量都不会下降。",
        },
      },
      {
        q: { en: "Does PNG support transparency?", zh: "PNG 支持透明吗？" },
        a: {
          en: "Yes. PNG supports an 8-bit alpha channel, allowing smooth, semi-transparent edges, which makes it ideal for logos and UI graphics.",
          zh: "支持。PNG 支持 8 位 Alpha 通道，允许平滑的半透明边缘，非常适合 logo 与 UI 图形。",
        },
      },
      {
        q: { en: "PNG vs JPG, which should I use?", zh: "PNG 与 JPG 该用哪个？" },
        a: {
          en: "Use PNG for graphics with sharp edges, text, or transparency, such as logos and screenshots. Use JPG for photographs where small file size matters more than pixel-perfect edges.",
          zh: "含锐利边缘、文字或透明的图形（如 logo、截图）用 PNG。照片类图像、更看重小体积而非像素级边缘时用 JPG。",
        },
      },
    ],
  },
  {
    slug: "what-is-jpg",
    term: { en: "JPG", zh: "JPG" },
    definition: {
      en: "JPG (or JPEG) is the most widely used image format for photographs and web images. It uses lossy compression to dramatically reduce file size, discarding visual data that the human eye is less likely to notice. JPG supports up to 16 million colors and is universally supported across browsers, devices, and software.",
      zh: "JPG（即 JPEG）是照片与网页图像最广泛使用的图像格式。它使用有损压缩大幅减小文件体积，丢弃人眼不易察觉的视觉数据。JPG 支持多达 1600 万种颜色，被所有浏览器、设备与软件普遍支持。",
    },
    body: {
      en: "JPEG stands for Joint Photographic Experts Group, the committee that created the standard in 1992. The format uses a Discrete Cosine Transform (DCT) to compress 8x8 pixel blocks, which is why highly compressed JPEGs show visible blocky artifacts around sharp edges and text.\n\nJPG does not support transparency or animation, so it is unsuitable for logos and UI graphics that need an alpha channel. It is, however, the default format for digital cameras and smartphones because of its excellent size-to-quality ratio for photographic content.\n\nWhen editing JPGs repeatedly, quality degrades with each save due to generation loss. For archival or further editing, consider PNG or TIFF instead.",
      zh: "JPEG 全称为联合图像专家组，是该委员会于 1992 年制定的标准。格式使用离散余弦变换（DCT）压缩 8x8 像素块，这也是高压缩率 JPEG 在锐利边缘与文字周围出现明显块状伪影的原因。\n\nJPG 不支持透明与动画，因此不适合需要 Alpha 通道的 logo 与 UI 图形。但由于对照片内容有极佳的体积质量比，它仍是数码相机与智能手机的默认格式。\n\n反复编辑保存 JPG 会因代际损失导致画质下降。若需归档或继续编辑，建议改用 PNG 或 TIFF。",
    },
    relatedToolSlug: "jpg-to-pdf",
    relatedTerms: ["what-is-png", "what-is-webp", "what-is-heic"],
    faq: [
      {
        q: { en: "Is JPG lossy or lossless?", zh: "JPG 是有损还是无损？" },
        a: {
          en: "JPG is lossy. Each save discards some image data, so repeated editing causes generation loss. For lossless editing, use PNG or TIFF.",
          zh: "JPG 是有损的。每次保存都会丢弃部分图像数据，反复编辑会导致代际损失。若需无损编辑，请使用 PNG 或 TIFF。",
        },
      },
      {
        q: { en: "Does JPG support transparency?", zh: "JPG 支持透明吗？" },
        a: {
          en: "No. JPG does not support alpha transparency. For images that need a transparent background, use PNG or WebP instead.",
          zh: "不支持。JPG 不支持 Alpha 透明。需要透明背景的图像请使用 PNG 或 WebP。",
        },
      },
      {
        q: { en: "What does JPG stand for?", zh: "JPG 是什么的缩写？" },
        a: {
          en: "JPG is short for JPEG, which stands for Joint Photographic Experts Group, the committee that created the image compression standard in 1992.",
          zh: "JPG 是 JPEG 的简写，全称为联合图像专家组，即 1992 年制定该图像压缩标准的委员会。",
        },
      },
    ],
  },
  {
    slug: "what-is-pdf",
    term: { en: "PDF", zh: "PDF" },
    definition: {
      en: "PDF (Portable Document Format) is a file format developed by Adobe to present documents consistently across hardware, operating systems, and applications. A PDF preserves fonts, images, vector graphics, and layout exactly as designed, making it the standard for contracts, invoices, ebooks, and printable forms.",
      zh: "PDF（便携式文档格式）是 Adobe 开发的文件格式，用于在不同硬件、操作系统与应用间一致地呈现文档。PDF 能精确保留字体、图像、矢量图形与版式，是合同、发票、电子书与可打印表单的标准格式。",
    },
    body: {
      en: "PDF was introduced by Adobe in 1993 and became an ISO standard (ISO 32000) in 2008. It is container-based and can hold text, raster images, vector drawings, embedded fonts, interactive forms, annotations, and digital signatures.\n\nThe format is favored for documents that must look the same everywhere, because it embeds all necessary resources and does not rely on the receiving system's fonts or settings. PDFs can also be encrypted, password-protected, and signed for legal validity.\n\nCommon PDF operations include merging multiple files, splitting a large PDF, compressing to reduce size, and converting between PDF and Word, Excel, PowerPoint, or image formats.",
      zh: "PDF 由 Adobe 于 1993 年推出，并于 2008 年成为 ISO 标准（ISO 32000）。它基于容器结构，可容纳文本、位图、矢量图、嵌入字体、交互表单、注释与数字签名。\n\n该格式适用于必须处处一致的文档，因为它嵌入了所有必要资源，不依赖接收系统的字体或设置。PDF 还可加密、密码保护与签名以具备法律效力。\n\n常见 PDF 操作包括合并多个文件、拆分大体积 PDF、压缩以减小体积，以及在 PDF 与 Word、Excel、PowerPoint 或图像格式间转换。",
    },
    relatedToolSlug: "merge-pdf",
    relatedTerms: ["what-is-jpg", "what-is-png", "what-is-ocr"],
    faq: [
      {
        q: { en: "Is PDF editable?", zh: "PDF 可以编辑吗？" },
        a: {
          en: "PDFs are designed for viewing, not editing, but you can edit them with a PDF editor or by converting to Word. ToolConv lets you convert PDF to Word for further editing.",
          zh: "PDF 设计用于查看而非编辑，但可借助 PDF 编辑器或转换为 Word 来编辑。ToolConv 提供将 PDF 转为 Word 的工具以便进一步编辑。",
        },
      },
      {
        q: { en: "Does PDF compress images?", zh: "PDF 会压缩图像吗？" },
        a: {
          en: "PDF can embed images in various formats and qualities. When saving, you can choose compression levels. Use a PDF compressor to reduce file size without noticeably degrading quality.",
          zh: "PDF 可嵌入不同格式与质量的图像。保存时可选择压缩级别。使用 PDF 压缩工具可在无明显画质损失下减小文件体积。",
        },
      },
      {
        q: { en: "Are PDFs secure?", zh: "PDF 安全吗？" },
        a: {
          en: "PDFs can be encrypted, password-protected, and digitally signed, making them suitable for legal and financial documents. Use the Protect PDF tool to add a password.",
          zh: "PDF 可加密、密码保护并数字签名，适合法律与金融文档。可使用 Protect PDF 工具添加密码。",
        },
      },
    ],
  },
  {
    slug: "what-is-json",
    term: { en: "JSON", zh: "JSON" },
    definition: {
      en: "JSON (JavaScript Object Notation) is a lightweight, text-based data interchange format that is easy for humans to read and for machines to parse. It represents data as key-value pairs and ordered lists, using syntax derived from JavaScript. JSON is the de facto standard for web APIs and configuration files.",
      zh: "JSON（JavaScript 对象表示法）是一种轻量级、基于文本的数据交换格式，易于人类阅读与机器解析。它以键值对与有序列表表示数据，语法源自 JavaScript。JSON 是 Web API 与配置事实上的标准。",
    },
    body: {
      en: "JSON was specified by Douglas Crockford in the early 2000s and standardized as ECMA-404 and RFC 8259. It supports six data types: string, number, boolean, null, object, and array. Despite its JavaScript origins, JSON is language-independent and supported by virtually every programming language.\n\nJSON has largely replaced XML in web APIs because it is less verbose and faster to parse. Common uses include REST API responses, package.json files, NoSQL databases such as MongoDB, and application configuration.\n\nWhen working with JSON, developers frequently need to format, validate, diff, or convert it to other formats like CSV, YAML, or XML.",
      zh: "JSON 由 Douglas Crockford 在 21 世纪初制定，并标准化为 ECMA-404 与 RFC 8259。它支持六种数据类型：字符串、数字、布尔、null、对象与数组。尽管源自 JavaScript，JSON 与语言无关，几乎所有编程语言都支持。\n\nJSON 因更简洁、解析更快，已在 Web API 中基本取代 XML。常见用途包括 REST API 响应、package.json 文件、MongoDB 等 NoSQL 数据库以及应用配置。\n\n处理 JSON 时，开发者常需要格式化、校验、比对，或将其转换为 CSV、YAML、XML 等其他格式。",
    },
    relatedToolSlug: "json-formatter-validator",
    relatedTerms: ["what-is-yaml", "what-is-csv", "what-is-xml"],
    faq: [
      {
        q: { en: "Is JSON a programming language?", zh: "JSON 是编程语言吗？" },
        a: {
          en: "No. JSON is a data format, not a programming language. It only describes data structure; it cannot contain logic or executable code.",
          zh: "不是。JSON 是数据格式而非编程语言。它只描述数据结构，不能包含逻辑或可执行代码。",
        },
      },
      {
        q: { en: "How do I validate JSON?", zh: "如何校验 JSON？" },
        a: {
          en: "Paste your JSON into a formatter and validator tool. It will highlight syntax errors and reformat the document with proper indentation.",
          zh: "将 JSON 粘贴到格式化与校验工具中，它会高亮语法错误并以正确缩进重新排版。",
        },
      },
      {
        q: { en: "JSON vs XML, which is better?", zh: "JSON 与 XML 哪个更好？" },
        a: {
          en: "For web APIs, JSON is generally better: smaller, faster to parse, and easier to read. XML remains useful for document-centric data that needs attributes and mixed content.",
          zh: "对 Web API 而言 JSON 通常更好：体积更小、解析更快、更易读。需要属性与混合内容的文档型数据，XML 仍有其价值。",
        },
      },
    ],
  },
  {
    slug: "what-is-yaml",
    term: { en: "YAML", zh: "YAML" },
    definition: {
      en: "YAML (YAML Ain't Markup Language) is a human-friendly data serialization format used primarily for configuration files. It uses indentation and minimal punctuation, making it more readable than JSON or XML. YAML is widely used in CI/CD pipelines, Kubernetes manifests, Docker Compose, and application config.",
      zh: "YAML（YAML 不是标记语言）是一种对人类友好的数据序列化格式，主要用于配置文件。它使用缩进与最少的标点，比 JSON 或 XML 更易读。YAML 广泛用于 CI/CD 流水线、Kubernetes 清单、Docker Compose 与应用配置。",
    },
    body: {
      en: "YAML was created in 2001 and has evolved through several specifications (currently YAML 1.2). Unlike JSON, YAML relies on significant indentation, similar to Python, and supports comments with the # symbol. These features make it ideal for hand-edited configuration files.\n\nYAML supports scalars (strings, numbers, booleans, null), sequences (lists), and mappings (key-value pairs). It also has advanced features such as anchors, aliases, and multi-document streams separated by ---.\n\nBecause indentation is meaningful, YAML can be error-prone for beginners. A YAML validator helps catch structural mistakes before deployment, and conversion tools can switch between YAML and JSON when needed.",
      zh: "YAML 创建于 2001 年，历经多个规范（目前为 YAML 1.2）。与 JSON 不同，YAML 依赖有意义的缩进（类似 Python），并支持以 # 符号注释。这些特性使其非常适合手工编辑的配置文件。\n\nYAML 支持标量（字符串、数字、布尔、null）、序列（列表）与映射（键值对），还具备锚点、别名以及以 --- 分隔的多文档流等高级特性。\n\n由于缩进具有意义，YAML 对初学者容易出错。YAML 校验器能在部署前捕获结构性错误，转换工具则可在 YAML 与 JSON 之间切换。",
    },
    relatedToolSlug: "yaml-validator",
    relatedTerms: ["what-is-json", "what-is-xml", "what-is-markdown"],
    faq: [
      {
        q: { en: "Is YAML better than JSON?", zh: "YAML 比 JSON 更好吗？" },
        a: {
          en: "For human-edited configuration, YAML is usually better thanks to comments and indentation. For machine-to-machine data exchange, JSON is simpler and faster to parse.",
          zh: "对人工编辑的配置，YAML 因支持注释与缩进通常更好。对机器间数据交换，JSON 更简洁且解析更快。",
        },
      },
      {
        q: { en: "Does YAML support comments?", zh: "YAML 支持注释吗？" },
        a: {
          en: "Yes. YAML supports comments using the # symbol, which JSON does not. This is one reason YAML is preferred for configuration files.",
          zh: "支持。YAML 使用 # 符号注释，而 JSON 不支持。这是 YAML 更适合配置文件的原因之一。",
        },
      },
      {
        q: { en: "Why is YAML indentation-sensitive?", zh: "为什么 YAML 对缩进敏感？" },
        a: {
          en: "YAML uses indentation to define structure instead of brackets. This improves readability but means even a single space error can break the file. A YAML validator catches such mistakes.",
          zh: "YAML 用缩进而非括号定义结构，提升了可读性，但意味着哪怕一个空格的错误都会破坏文件。YAML 校验器可捕获此类错误。",
        },
      },
    ],
  },
  {
    slug: "what-is-csv",
    term: { en: "CSV", zh: "CSV" },
    definition: {
      en: "CSV (Comma-Separated Values) is a plain-text format for storing tabular data. Each line is a row, and each field within a row is separated by a comma. CSV is universally supported by spreadsheets, databases, and data analysis tools, making it the simplest way to exchange tabular data between systems.",
      zh: "CSV（逗号分隔值）是一种用于存储表格数据的纯文本格式。每行为一条记录，行内字段以逗号分隔。CSV 被电子表格、数据库与数据分析工具普遍支持，是系统间交换表格数据最简单的方式。",
    },
    body: {
      en: "CSV has no single formal specification, but RFC 4180 describes the most widely followed conventions. Fields containing commas, quotes, or newlines must be wrapped in double quotes, and embedded quotes are escaped by doubling them. Despite these rules, variations exist, such as semicolon delimiters in European locales.\n\nCSV is ideal for large datasets because it is compact and streaming-friendly. However, it does not support data types, formulas, or formatting, which is why Excel (.xlsx) is used for richer spreadsheets.\n\nCommon operations include merging multiple CSV files, removing duplicates, splitting large files, and converting between CSV, Excel, and JSON.",
      zh: "CSV 没有统一的正式规范，但 RFC 4180 描述了最广为遵循的约定。包含逗号、引号或换行的字段须用双引号包裹，嵌入的引号通过双写转义。尽管有这些规则，仍存在差异，例如欧洲地区使用分号分隔。\n\nCSV 非常适合大型数据集，因为它紧凑且便于流式处理。但它不支持数据类型、公式或格式，因此更丰富的电子表格仍使用 Excel（.xlsx）。\n\n常见操作包括合并多个 CSV、去重、拆分大文件，以及在 CSV、Excel 与 JSON 之间转换。",
    },
    relatedToolSlug: "csv-viewer",
    relatedTerms: ["what-is-json", "what-is-xml"],
    faq: [
      {
        q: { en: "What is the difference between CSV and Excel?", zh: "CSV 与 Excel 有何区别？" },
        a: {
          en: "CSV is plain text with only values, no formatting or formulas. Excel (.xlsx) supports formulas, styling, multiple sheets, and data types. Use CSV for data exchange and Excel for richer analysis.",
          zh: "CSV 是纯文本，仅含数值，无格式或公式。Excel（.xlsx）支持公式、样式、多工作表与数据类型。数据交换用 CSV，更丰富分析用 Excel。",
        },
      },
      {
        q: { en: "How do I open a CSV file?", zh: "如何打开 CSV 文件？" },
        a: {
          en: "Any text editor or spreadsheet program can open CSV. For large files, a dedicated CSV viewer displays rows in a readable table without loading everything into memory.",
          zh: "任何文本编辑器或电子表格程序都能打开 CSV。大文件可使用专用 CSV 查看器，以可读表格形式展示而无需全部载入内存。",
        },
      },
      {
        q: { en: "Does CSV support formulas?", zh: "CSV 支持公式吗？" },
        a: {
          en: "No. CSV stores only raw values. If you need formulas, use Excel (.xlsx) and convert to CSV only when exporting data.",
          zh: "不支持。CSV 仅存储原始数值。若需公式，请使用 Excel（.xlsx），仅在导出数据时转为 CSV。",
        },
      },
    ],
  },
  {
    slug: "what-is-xml",
    term: { en: "XML", zh: "XML" },
    definition: {
      en: "XML (eXtensible Markup Language) is a markup language that defines rules for encoding documents in a format readable by both humans and machines. It uses tags similar to HTML but allows users to define their own tags. XML is widely used in enterprise systems, RSS feeds, SOAP web services, and document storage.",
      zh: "XML（可扩展标记语言）是一种定义文档编码规则的标记语言，格式同时便于人类与机器阅读。它使用类似 HTML 的标签，但允许用户自定义标签。XML 广泛用于企业系统、RSS 订阅、SOAP Web 服务与文档存储。",
    },
    body: {
      en: "XML was standardized by the W3C in 1998 as a simplified subset of SGML. Unlike HTML, XML does not define any predefined tags; instead, it provides a framework for creating application-specific markup languages such as SVG, MathML, and RSS.\n\nXML's strengths are extensibility, strict structure (well-formedness), and rich tooling (XPath, XSLT, XSD schemas). These make it suitable for complex, document-centric data interchange in finance, healthcare, and publishing.\n\nFor modern web APIs, JSON has largely replaced XML due to lower overhead. However, XML remains important where validation, attributes, and mixed content matter. XML formatters and converters help developers work with legacy systems.",
      zh: "XML 于 1998 年由 W3C 标准化，是 SGML 的简化子集。与 HTML 不同，XML 不定义任何预置标签，而是提供创建 SVG、MathML、RSS 等应用特定标记语言的框架。\n\nXML 的优势在于可扩展性、严格的结构（良构性）以及丰富的工具链（XPath、XSLT、XSD 模式），这使其适合金融、医疗与出版领域复杂的文档型数据交换。\n\n在现代 Web API 中，JSON 因开销更低已基本取代 XML。但在需要校验、属性与混合内容的场景，XML 仍很重要。XML 格式化与转换工具帮助开发者处理遗留系统。",
    },
    relatedToolSlug: "xml-formatter",
    relatedTerms: ["what-is-json", "what-is-html", "what-is-svg"],
    faq: [
      {
        q: { en: "Is XML still used?", zh: "XML 还在用吗？" },
        a: {
          en: "Yes. While JSON dominates web APIs, XML remains heavily used in enterprise systems, finance (e.g. XBRL), healthcare (HL7), office documents (DOCX, XLSX are ZIP+XML), and SVG graphics.",
          zh: "仍在用。虽然 JSON 主导 Web API，但 XML 在企业系统、金融（如 XBRL）、医疗（HL7）、办公文档（DOCX/XLSX 实为 ZIP+XML）与 SVG 图形中仍被大量使用。",
        },
      },
      {
        q: { en: "XML vs HTML, what is the difference?", zh: "XML 与 HTML 有何区别？" },
        a: {
          en: "HTML has predefined tags for displaying web pages, while XML lets you define your own tags to describe data. HTML is about presentation; XML is about structure and meaning.",
          zh: "HTML 有预定义标签用于展示网页，而 XML 允许自定义标签描述数据。HTML 关注展示，XML 关注结构与含义。",
        },
      },
      {
        q: { en: "How do I format XML?", zh: "如何格式化 XML？" },
        a: {
          en: "Use an XML formatter to add proper indentation and validate well-formedness. This makes nested tags easier to read and debug.",
          zh: "使用 XML 格式化工具添加正确缩进并校验良构性，使嵌套标签更易阅读与调试。",
        },
      },
    ],
  },
  {
    slug: "what-is-ocr",
    term: { en: "OCR", zh: "OCR" },
    definition: {
      en: "OCR (Optical Character Recognition) is a technology that converts images of typed, handwritten, or printed text into machine-readable text. It is used to digitize scanned documents, receipts, invoices, and screenshots, making their contents searchable, editable, and indexable by search engines and other software.",
      zh: "OCR（光学字符识别）是一种将打字、手写或印刷文本图像转换为机器可读文本的技术。用于数字化扫描文档、收据、发票与截图，使其内容可被搜索引擎及其他软件搜索、编辑与索引。",
    },
    body: {
      en: "OCR works by analyzing the shapes of characters in an image and matching them against known patterns. Modern OCR engines combine classical computer vision with machine learning, especially deep neural networks, to handle different fonts, languages, layouts, and even handwriting.\n\nCommon applications include digitizing books, automating data entry from invoices, extracting text from screenshots, and making scanned PDFs searchable. Accuracy depends on image quality, font clarity, and language support.\n\nA typical workflow is to run OCR on a scanned PDF, then export the recognized text or a searchable PDF. Many online OCR tools process documents directly in the browser for privacy.",
      zh: "OCR 通过分析图像中字符的形状并与已知模式匹配来工作。现代 OCR 引擎结合经典计算机视觉与机器学习（尤其是深度神经网络），以处理不同字体、语言、版式乃至手写体。\n\n常见应用包括数字化书籍、发票自动数据录入、从截图提取文本，以及使扫描 PDF 可搜索。准确率取决于图像质量、字体清晰度与语言支持。\n\n典型流程是对扫描 PDF 运行 OCR，再导出识别文本或可搜索 PDF。许多在线 OCR 工具为保护隐私直接在浏览器中处理文档。",
    },
    relatedToolSlug: "ocr-pdf",
    relatedTerms: ["what-is-pdf", "what-is-png"],
    faq: [
      {
        q: { en: "How accurate is OCR?", zh: "OCR 准确率如何？" },
        a: {
          en: "On clean, high-resolution printed text, modern OCR can exceed 99% accuracy. Handwriting, low-quality scans, or unusual fonts reduce accuracy significantly.",
          zh: "对清晰、高分辨率的印刷文本，现代 OCR 准确率可超过 99%。手写、低质量扫描或异常字体会显著降低准确率。",
        },
      },
      {
        q: { en: "Can OCR recognize handwriting?", zh: "OCR 能识别手写吗？" },
        a: {
          en: "Yes, but with lower accuracy than printed text. Specialized handwriting recognition engines and clear, consistent handwriting produce the best results.",
          zh: "可以，但准确率低于印刷文本。专用手写识别引擎加上清晰、一致的字迹效果最佳。",
        },
      },
      {
        q: { en: "Is online OCR safe for sensitive documents?", zh: "在线 OCR 处理敏感文档安全吗？" },
        a: {
          en: "Browser-based OCR that runs locally is safe because files never leave your device. Avoid uploading sensitive documents to server-side tools you do not trust.",
          zh: "在本地运行的浏览器端 OCR 是安全的，因为文件不会离开你的设备。避免将敏感文档上传到不可信的服务器端工具。",
        },
      },
    ],
  },
  {
    slug: "what-is-base64",
    term: { en: "Base64", zh: "Base64" },
    definition: {
      en: "Base64 is a binary-to-text encoding scheme that represents binary data using 64 printable ASCII characters (A-Z, a-z, 0-9, +, /). It is commonly used to embed images, fonts, or other binary files inside text-based formats such as HTML, CSS, JSON, and XML, where raw bytes cannot be stored directly.",
      zh: "Base64 是一种二进制到文本的编码方案，使用 64 个可打印 ASCII 字符（A-Z、a-z、0-9、+、/）表示二进制数据。常用于将图像、字体或其他二进制文件嵌入 HTML、CSS、JSON、XML 等无法直接存储原始字节的文本格式中。",
    },
    body: {
      en: "Base64 works by grouping input bytes into 24-bit chunks and splitting each chunk into four 6-bit indices, which map to characters in the Base64 alphabet. This expands data size by about 33%, so it is a trade-off: portability at the cost of size.\n\nThe most common use cases are data URIs in CSS (embedding small images directly), embedding images in JSON APIs, and transmitting binary data in email (MIME). Base64 is encoding, not encryption — it provides no confidentiality.\n\nWhen working with images, developers often convert an image to a Base64 string for inlining, or decode a Base64 string back into an image file.",
      zh: "Base64 将输入字节按 24 位分组，再拆分为四个 6 位索引，映射到 Base64 字母表中的字符。这会使数据体积增大约 33%，因此是一种以体积换可移植性的权衡。\n\n最常见用途包括 CSS 中的 data URI（直接嵌入小图）、在 JSON API 中嵌入图像，以及在邮件（MIME）中传输二进制数据。Base64 是编码而非加密，不提供机密性。\n\n处理图像时，开发者常将图像转为 Base64 字符串以行内嵌入，或将 Base64 字符串解码回图像文件。",
    },
    relatedToolSlug: "image-base64",
    relatedTerms: ["what-is-json", "what-is-xml", "what-is-png"],
    faq: [
      {
        q: { en: "Is Base64 encryption?", zh: "Base64 是加密吗？" },
        a: {
          en: "No. Base64 is encoding, not encryption. Anyone can decode it. Never use Base64 to protect sensitive data; use proper encryption instead.",
          zh: "不是。Base64 是编码而非加密，任何人都能解码。切勿用 Base64 保护敏感数据，请使用真正的加密。",
        },
      },
      {
        q: { en: "Why does Base64 increase file size?", zh: "为什么 Base64 会增大文件体积？" },
        a: {
          en: "Base64 represents every 3 bytes as 4 characters, so the encoded output is about 33% larger than the original binary data.",
          zh: "Base64 将每 3 字节表示为 4 个字符，因此编码后输出比原始二进制数据大约 33%。",
        },
      },
      {
        q: { en: "How do I convert an image to Base64?", zh: "如何将图像转为 Base64？" },
        a: {
          en: "Use an image-to-Base64 converter. It reads the image bytes and outputs a data URI string that you can paste directly into HTML or CSS.",
          zh: "使用图像转 Base64 工具，读取图像字节并输出可直接粘贴到 HTML 或 CSS 的 data URI 字符串。",
        },
      },
    ],
  },
  {
    slug: "what-is-exif",
    term: { en: "EXIF", zh: "EXIF" },
    definition: {
      en: "EXIF (Exchangeable Image File Format) is a standard for storing metadata in image and audio files, especially those produced by digital cameras and smartphones. EXIF data includes camera model, exposure settings, focal length, GPS coordinates, and the date the photo was taken, embedded directly inside the file.",
      zh: "EXIF（可交换图像文件格式）是在图像与音频文件中存储元数据的标准，尤其用于数码相机与智能手机拍摄的照片。EXIF 数据包括相机型号、曝光参数、焦距、GPS 坐标与拍摄日期，直接嵌入文件内部。",
    },
    body: {
      en: "EXIF was created by the Japan Electronic Industries Development Association (JEIDA) and is maintained by the Camera & Imaging Products Association (CIPA). For JPEG files, EXIF data is stored in application markers within the file header.\n\nWhile EXIF is useful for organizing and editing photos, it raises privacy concerns: a photo shared online may reveal the exact location where it was taken, the device used, and the timestamp. Social media platforms usually strip EXIF on upload, but email and direct file sharing often do not.\n\nTo protect privacy, you can remove EXIF metadata from photos before sharing. This also slightly reduces file size.",
      zh: "EXIF 由日本电子工业振兴协会（JEIDA）制定，现由相机与影像产品协会（CIPA）维护。对 JPEG 文件，EXIF 数据存储在文件头的应用标记中。\n\nEXIF 虽便于整理与编辑照片，但也带来隐私顾虑：在线分享的照片可能泄露拍摄地点、所用设备与时间戳。社交媒体平台通常在上传时剥离 EXIF，但邮件与直接文件分享往往不会。\n\n为保护隐私，可在分享前移除照片中的 EXIF 元数据，这同时能略微减小文件体积。",
    },
    relatedToolSlug: "remove-exif",
    relatedTerms: ["what-is-jpg", "what-is-png", "what-is-heic"],
    faq: [
      {
        q: { en: "Does EXIF include location?", zh: "EXIF 包含位置信息吗？" },
        a: {
          en: "Yes, if GPS was enabled when the photo was taken, EXIF stores exact latitude and longitude. To protect privacy, remove EXIF metadata before sharing.",
          zh: "包含。若拍摄时开启了 GPS，EXIF 会存储精确经纬度。为保护隐私，分享前请移除 EXIF 元数据。",
        },
      },
      {
        q: { en: "How do I remove EXIF data?", zh: "如何移除 EXIF 数据？" },
        a: {
          en: "Use a Remove EXIF tool that strips metadata from your photo while keeping the image pixels intact. Most tools run in the browser so your photos stay private.",
          zh: "使用 Remove EXIF 工具剥离照片元数据，同时保持图像像素不变。多数工具在浏览器中运行，照片不外泄。",
        },
      },
      {
        q: { en: "Does PNG support EXIF?", zh: "PNG 支持 EXIF 吗？" },
        a: {
          en: "PNG supports EXIF through the eXIF chunk, though it is less common than in JPEG. JPEG and HEIC are the primary formats that carry EXIF metadata.",
          zh: "PNG 通过 eXIF 块支持 EXIF，但不如 JPEG 常见。JPEG 与 HEIC 是承载 EXIF 元数据的主要格式。",
        },
      },
    ],
  },
  {
    slug: "what-is-bmi",
    term: { en: "BMI", zh: "BMI" },
    definition: {
      en: "BMI (Body Mass Index) is a simple measure that uses your height and weight to estimate whether your weight is healthy. It is calculated as weight in kilograms divided by height in meters squared (kg/m^2). BMI is widely used by doctors and health organizations as a quick screening tool for underweight, healthy, overweight, and obese categories.",
      zh: "BMI（身体质量指数）是一种利用身高与体重估算体重是否健康的简单指标。计算公式为体重（千克）除以身高（米）的平方（kg/m²）。BMI 被医生与健康机构广泛用作体重过轻、正常、超重与肥胖的快速筛查工具。",
    },
    body: {
      en: "BMI was devised by the Belgian mathematician Adolphe Quetelet in the 1830s and is sometimes called the Quetelet Index. The World Health Organization defines standard adult categories: underweight (below 18.5), healthy (18.5-24.9), overweight (25-29.9), and obese (30 and above).\n\nBMI is popular because it is quick, cheap, and requires only two measurements. However, it does not distinguish between muscle and fat, so very muscular individuals may register as overweight despite low body fat. It also does not account for fat distribution, age, or sex differences.\n\nFor a more complete picture, BMI is often combined with waist circumference and body fat percentage. Still, BMI remains a useful first-pass indicator for most adults.",
      zh: "BMI 由比利时数学家阿道夫·凯特勒于 19 世纪 30 年代提出，有时也称凯特勒指数。世界卫生组织定义了成人标准分类：过轻（低于 18.5）、正常（18.5-24.9）、超重（25-29.9）与肥胖（30 及以上）。\n\nBMI 之所以流行，是因为它快速、廉价且只需两项测量。但它不区分肌肉与脂肪，因此肌肉发达者可能体脂低却被归为超重；它也不考虑脂肪分布、年龄与性别差异。\n\n为获得更全面的判断，BMI 常与腰围和体脂率结合使用。尽管如此，对大多数成年人而言，BMI 仍是有效的初步指标。",
    },
    relatedToolSlug: "bmi-calculator",
    relatedTerms: ["what-is-compound-interest", "what-is-apr"],
    faq: [
      {
        q: { en: "What is a healthy BMI?", zh: "健康的 BMI 是多少？" },
        a: {
          en: "For most adults, a BMI between 18.5 and 24.9 is considered healthy. Below 18.5 is underweight, 25-29.9 is overweight, and 30 or above is obese.",
          zh: "对多数成年人，BMI 在 18.5 至 24.9 之间视为正常。低于 18.5 为过轻，25-29.9 为超重，30 及以上为肥胖。",
        },
      },
      {
        q: { en: "Is BMI accurate for athletes?", zh: "BMI 对运动员准确吗？" },
        a: {
          en: "Not always. BMI does not distinguish muscle from fat, so muscular athletes may score in the overweight range despite low body fat. Body fat percentage is a better metric in such cases.",
          zh: "不一定。BMI 不区分肌肉与脂肪，因此肌肉发达的运动员可能被归为超重，尽管体脂很低。这种情况下体脂率是更好的指标。",
        },
      },
      {
        q: { en: "How is BMI calculated?", zh: "BMI 如何计算？" },
        a: {
          en: "BMI equals weight in kilograms divided by height in meters squared (kg/m^2). For pounds and inches, multiply the result by 703. A BMI calculator does this instantly.",
          zh: "BMI 等于体重（千克）除以身高（米）的平方（kg/m²）。若用磅与英寸，需将结果乘以 703。BMI 计算器可一键完成。",
        },
      },
    ],
  },
  {
    slug: "what-is-compound-interest",
    term: { en: "Compound Interest", zh: "复利" },
    definition: {
      en: "Compound interest is interest calculated on the initial principal and also on the accumulated interest of previous periods. Compared with simple interest, which is paid only on the principal, compounding causes savings and debts to grow exponentially over time. It is the foundation of long-term investing and loan cost.",
      zh: "复利是指在初始本金以及之前各期累计利息之上计算的利息。与仅按本金计息的简单利息相比，复利会使储蓄与债务随时间呈指数增长。它是长期投资与贷款成本的基础。",
    },
    body: {
      en: "The formula for compound interest is A = P(1 + r/n)^(nt), where P is the principal, r is the annual interest rate, n is the number of compounding periods per year, and t is the number of years. The more frequently interest compounds, the faster the balance grows.\n\nCompound interest benefits savers and investors over the long term: even modest monthly contributions can grow substantially thanks to decades of compounding. Conversely, it works against borrowers — credit card balances and high-interest loans can spiral when interest is added to the principal.\n\nUnderstanding the difference between compound and simple interest helps you compare savings accounts, loans, and investments. Online calculators make it easy to project future values.",
      zh: "复利公式为 A = P(1 + r/n)^(nt)，其中 P 为本金，r 为年利率，n 为每年计息次数，t 为年数。计息越频繁，余额增长越快。\n\n复利在长期对储蓄者与投资者有利：即便每月少量投入，也因数十年复利而显著增长。反之，它对借款人不利 —— 当利息并入本金时，信用卡欠款与高息贷款可能迅速膨胀。\n\n理解复利与简单利息的区别，有助于比较储蓄账户、贷款与投资。在线计算器可轻松预测未来价值。",
    },
    relatedToolSlug: "compound-interest-calculator",
    relatedTerms: ["what-is-apr", "what-is-bmi"],
    faq: [
      {
        q: { en: "What is the difference between simple and compound interest?", zh: "复利与简单利息有何区别？" },
        a: {
          en: "Simple interest is paid only on the principal, while compound interest is paid on both the principal and accumulated interest. Over time, compounding produces significantly larger growth.",
          zh: "简单利息仅按本金计息，复利则对本金与累计利息一起计息。随时间推移，复利增长明显更大。",
        },
      },
      {
        q: { en: "What is the compound interest formula?", zh: "复利公式是什么？" },
        a: {
          en: "A = P(1 + r/n)^(nt), where P is principal, r is the annual rate, n is compounding periods per year, and t is years. A compound interest calculator handles the math for you.",
          zh: "A = P(1 + r/n)^(nt)，其中 P 为本金，r 为年利率，n 为每年计息次数，t 为年数。复利计算器可替你完成运算。",
        },
      },
      {
        q: { en: "How often should interest compound?", zh: "利息多久计息一次更好？" },
        a: {
          en: "For savings, more frequent compounding (daily or monthly) is better because interest is added sooner. For loans, less frequent compounding costs you less.",
          zh: "对储蓄而言，计息越频繁（每日或每月）越好，因为利息更早并入。对贷款而言，计息越不频繁成本越低。",
        },
      },
    ],
  },
  {
    slug: "what-is-apr",
    term: { en: "APR", zh: "APR" },
    definition: {
      en: "APR (Annual Percentage Rate) is the yearly cost of borrowing money, expressed as a percentage. Unlike a simple interest rate, APR includes certain fees and charges, giving a more accurate picture of what a loan or credit card actually costs per year. APR makes it easier to compare financial products on equal terms.",
      zh: "APR（年百分比利率）是借款的年度成本，以百分比表示。与简单利率不同，APR 包含某些费用与收费，能更准确反映贷款或信用卡的实际年成本。APR 让金融产品可在同等条件下比较。",
    },
    body: {
      en: "APR was introduced in the United States by the Truth in Lending Act of 1968 to standardize how lenders disclose borrowing costs. It typically includes the interest rate plus origination fees, points, and some closing costs, though it excludes penalties and one-time charges that are not financed.\n\nFor credit cards, APR usually equals the nominal interest rate because there are few upfront fees. For mortgages, APR is often higher than the quoted rate because it bundles in fees. A lower APR means a cheaper loan, all else equal.\n\nNote that APR does not account for compounding. For products where compounding matters, lenders also disclose APY (Annual Percentage Yield), which is usually higher than APR.",
      zh: "APR 于 1968 年由美国《诚实借贷法》引入，旨在统一贷款方披露借款成本的方式。它通常包含利率外加发起费、点数与部分结算成本，但不包括罚金与未融资的一次性费用。\n\n对信用卡，APR 通常等于名义利率，因为前置费用很少。对房贷，APR 常高于挂牌利率，因为它打包了各项费用。在其他条件相同时，APR 越低，贷款越便宜。\n\n注意 APR 不考虑复利。对复利重要的产品，贷款方还会披露 APY（年百分比收益率），通常高于 APR。",
    },
    relatedToolSlug: "compound-interest-calculator",
    relatedTerms: ["what-is-compound-interest"],
    faq: [
      {
        q: { en: "What is the difference between APR and interest rate?", zh: "APR 与利率有何区别？" },
        a: {
          en: "The interest rate is the cost of borrowing the principal alone, while APR includes the interest rate plus fees such as origination charges, giving the true yearly cost of the loan.",
          zh: "利率仅指借用本金的成本，而 APR 包含利率外加发起费等费用，反映贷款的真实年成本。",
        },
      },
      {
        q: { en: "What is the difference between APR and APY?", zh: "APR 与 APY 有何区别？" },
        a: {
          en: "APR is the annual rate without compounding, while APY includes the effect of compounding. APY is usually higher than APR for the same nominal rate.",
          zh: "APR 是不计复利的年利率，APY 则包含复利效应。对相同名义利率，APY 通常高于 APR。",
        },
      },
      {
        q: { en: "Is a lower APR always better?", zh: "APR 越低一定越好吗？" },
        a: {
          en: "Generally yes for borrowing, because it means lower yearly cost. But also check loan term, fees, and whether the rate is fixed or variable before deciding.",
          zh: "对借款而言通常如此，意味着年成本更低。但决定前还应比较贷款期限、费用以及利率是固定还是浮动。",
        },
      },
    ],
  },
  {
    slug: "what-is-favicon",
    term: { en: "Favicon", zh: "Favicon" },
    definition: {
      en: "A favicon (short for favorite icon) is a small icon associated with a website, displayed in browser tabs, bookmarks, history, and address bars. Favicons help users identify and switch between sites quickly. They are typically 16x16 or 32x32 pixels and are linked from the HTML head using link tags.",
      zh: "Favicon（即收藏夹图标）是与网站关联的小图标，显示在浏览器标签页、书签、历史记录与地址栏中。Favicon 帮助用户快速识别并在站点间切换。通常为 16x16 或 32x32 像素，通过 HTML head 中的 link 标签引入。",
    },
    body: {
      en: "Favicons were introduced by Internet Explorer 5 in 1999 as a way to display a 16x16 icon next to bookmarked URLs. Originally a single ICO file, modern favicons can be PNG, SVG, or ICO, and websites often provide multiple sizes for different contexts such as home-screen icons on mobile.\n\nA well-designed favicon improves brand recognition and professionalism. Since it appears in every browser tab, a missing or generic favicon makes a site look unfinished. Best practice is to provide an SVG favicon for crisp rendering on high-DPI screens, plus fallback PNG and ICO files.\n\nFavicon generators convert a source image into all the sizes and formats needed, including the apple-touch-icon and web manifest entries.",
      zh: "Favicon 于 1999 年由 Internet Explorer 5 引入，用于在书签 URL 旁显示 16x16 图标。最初为单个 ICO 文件，现代 favicon 可为 PNG、SVG 或 ICO，网站通常为不同场景（如手机主屏图标）提供多种尺寸。\n\n设计良好的 favicon 能提升品牌识别度与专业感。由于它出现在每个浏览器标签页，缺失或使用默认 favicon 会让站点显得未完成。最佳实践是提供用于高清屏锐利渲染的 SVG favicon，并辅以 PNG 与 ICO 回退文件。\n\nFavicon 生成器可将源图像转换为所需的所有尺寸与格式，包括 apple-touch-icon 与 web manifest 条目。",
    },
    relatedToolSlug: "favicon-generator",
    relatedTerms: ["what-is-svg", "what-is-png"],
    faq: [
      {
        q: { en: "What size should a favicon be?", zh: "Favicon 应该是多大？" },
        a: {
          en: "Provide multiple sizes: 16x16 and 32x32 for browser tabs, 180x180 for Apple touch icons, and 192x192 / 512x512 for Android. A favicon generator creates them all from one source image.",
          zh: "建议提供多种尺寸：标签页用 16x16 与 32x32，Apple touch 图标用 180x180，安卓用 192x192 与 512x512。Favicon 生成器可从一张源图生成全部。",
        },
      },
      {
        q: { en: "What format should a favicon be?", zh: "Favicon 应该用什么格式？" },
        a: {
          en: "ICO is the traditional format and is universally supported. PNG works in modern browsers, and SVG gives the sharpest result on high-DPI screens. Supplying all three is ideal.",
          zh: "ICO 是传统格式且通用支持。PNG 适用于现代浏览器，SVG 在高清屏上最锐利。理想做法是三者都提供。",
        },
      },
      {
        q: { en: "Where is the favicon linked in HTML?", zh: "Favicon 在 HTML 中如何引入？" },
        a: {
          en: "Inside the <head> section using <link rel='icon' href='/favicon.ico'>. Multiple link tags can specify different sizes and formats for different devices.",
          zh: "在 <head> 中使用 <link rel='icon' href='/favicon.ico'> 引入。可用多个 link 标签为不同设备指定不同尺寸与格式。",
        },
      },
    ],
  },
  {
    slug: "what-is-qr-code",
    term: { en: "QR Code", zh: "二维码" },
    definition: {
      en: "A QR code (Quick Response code) is a two-dimensional barcode that stores information in a square grid of black and white modules. Unlike traditional barcodes, QR codes can hold text, URLs, contact details, Wi-Fi credentials, and payment data, and can be scanned quickly by smartphone cameras from any angle.",
      zh: "二维码（快速响应码）是一种二维条形码，以黑白方块组成的方阵存储信息。与一维条形码不同，二维码可存储文本、URL、联系人、Wi-Fi 凭证与支付数据，并可被手机摄像头从任意角度快速扫描。",
    },
    body: {
      en: "QR codes were invented in 1994 by the Japanese company Denso Wave for tracking automotive parts. The design includes position markers in three corners that allow scanners to read the code from any orientation, which is why they are called Quick Response.\n\nQR codes are now ubiquitous: restaurant menus, event tickets, product packaging, payment apps, and contactless check-in all rely on them. They support error correction, so a partially damaged code can still be read. Capacity ranges from a few dozen digits to several thousand characters depending on the version and error-correction level.\n\nModern QR generators can create codes for URLs, vCards, Wi-Fi, email, SMS, and calendar events, often with custom logos and colors while preserving scannability.",
      zh: "二维码由日本电装公司于 1994 年发明，最初用于追踪汽车零部件。其设计在三个角设有定位标记，使扫描器可从任意方向读取，故名“快速响应”。\n\n如今二维码无处不在：餐厅菜单、活动门票、产品包装、支付应用与非接触式登记都依赖它。它支持纠错，部分损坏仍可读取。容量从几十位数字到数千字符不等，取决于版本与纠错等级。\n\n现代二维码生成器可为 URL、vCard、Wi-Fi、邮件、短信与日历事件生成二维码，常可加自定义 logo 与颜色同时保持可扫描性。",
    },
    relatedToolSlug: "bulk-qr-code-generator",
    relatedTerms: ["what-is-svg", "what-is-png"],
    faq: [
      {
        q: { en: "What can a QR code store?", zh: "二维码能存储什么？" },
        a: {
          en: "Text, URLs, contact info (vCard), Wi-Fi credentials, email, SMS, phone numbers, calendar events, and payment links. Capacity depends on the data type and error-correction level.",
          zh: "文本、URL、联系人（vCard）、Wi-Fi 凭证、邮件、短信、电话号码、日历事件与支付链接。容量取决于数据类型与纠错等级。",
        },
      },
      {
        q: { en: "Do QR codes expire?", zh: "二维码会过期吗？" },
        a: {
          en: "Static QR codes never expire because the data is encoded in the image itself. Dynamic QR codes that redirect through a URL can expire if the redirect service shuts down.",
          zh: "静态二维码永不过期，因为数据直接编码在图像中。通过 URL 跳转的动态二维码若跳转服务关闭则会失效。",
        },
      },
      {
        q: { en: "Can a QR code have a logo?", zh: "二维码可以加 logo 吗？" },
        a: {
          en: "Yes, thanks to error correction you can place a logo in the center of a QR code and it will still scan. A QR code with logo generator handles placement safely.",
          zh: "可以。得益于纠错机制，可在二维码中央放置 logo 且仍可扫描。带 logo 的二维码生成器能安全处理位置。",
        },
      },
    ],
  },
  {
    slug: "what-is-svg",
    term: { en: "SVG", zh: "SVG" },
    definition: {
      en: "SVG (Scalable Vector Graphics) is an XML-based vector image format that describes two-dimensional graphics using paths, shapes, text, and filters. Unlike raster formats such as PNG or JPG, SVG images scale to any size without losing quality, making them ideal for logos, icons, illustrations, and responsive web design.",
      zh: "SVG（可缩放矢量图形）是一种基于 XML 的矢量图像格式，用路径、形状、文字与滤镜描述二维图形。与 PNG、JPG 等位图不同，SVG 图像可任意缩放而不失真，非常适合 logo、图标、插图与响应式网页设计。",
    },
    body: {
      en: "SVG was developed by the W3C and became a recommendation in 2001. Because it is plain XML, SVG files are text-based: you can edit them in any text editor, compress them well, and even animate them with CSS or JavaScript. Browsers render SVG natively, so no plugin is required.\n\nSVG is the default choice for logos, icons, charts, and any graphic that must look sharp at every resolution, from favicon to billboard. For photographic images with millions of colors, raster formats such as JPG or WebP remain better.\n\nCommon SVG operations include editing paths, optimizing file size by removing unused definitions, and converting SVG to PNG for compatibility with software that does not support vectors.",
      zh: "SVG 由 W3C 开发，于 2001 年成为推荐标准。由于是纯 XML，SVG 文件基于文本：可在任意文本编辑器中编辑、压缩率高，甚至可用 CSS 或 JavaScript 制作动画。浏览器原生渲染 SVG，无需插件。\n\nSVG 是 logo、图标、图表以及需在从 favicon 到广告牌各分辨率都保持锐利的图形的首选。对于含数百万色彩的照片类图像，JPG 或 WebP 等位图格式仍更合适。\n\n常见 SVG 操作包括编辑路径、通过移除未使用定义优化体积，以及将 SVG 转为 PNG 以兼容不支持矢量的软件。",
    },
    relatedToolSlug: "svg-editor",
    relatedTerms: ["what-is-png", "what-is-xml", "what-is-favicon"],
    faq: [
      {
        q: { en: "Is SVG a vector format?", zh: "SVG 是矢量格式吗？" },
        a: {
          en: "Yes. SVG stores shapes as mathematical paths rather than pixels, so it scales without any quality loss. This makes it perfect for logos and icons.",
          zh: "是的。SVG 以数学路径而非像素存储形状，因此可无失真缩放，非常适合 logo 与图标。",
        },
      },
      {
        q: { en: "Can SVG be animated?", zh: "SVG 可以做动画吗？" },
        a: {
          en: "Yes. SVG supports animation through SMIL, CSS, and JavaScript. Many interactive charts and illustrations on the web are animated SVG.",
          zh: "可以。SVG 支持 SMIL、CSS 与 JavaScript 动画。网页上许多交互图表与插图都是动画 SVG。",
        },
      },
      {
        q: { en: "How do I edit an SVG file?", zh: "如何编辑 SVG 文件？" },
        a: {
          en: "Open it in a text editor for direct XML editing, or use an SVG editor for visual path manipulation. An online SVG editor lets you edit paths and shapes without installing software.",
          zh: "可在文本编辑器中直接编辑 XML，或使用 SVG 编辑器可视化操作路径。在线 SVG 编辑器无需安装即可编辑路径与形状。",
        },
      },
    ],
  },
  {
    slug: "what-is-gif",
    term: { en: "GIF", zh: "GIF" },
    definition: {
      en: "GIF (Graphics Interchange Format) is a bitmap image format that supports up to 256 colors per frame and animation. Introduced by CompuServe in 1987, GIF became popular for short, looping animations on the web. Its lossless LZW compression and animation support keep it relevant for memes, stickers, and simple motion graphics.",
      zh: "GIF（图像互换格式）是一种位图图像格式，每帧最多支持 256 种颜色并支持动画。由 CompuServe 于 1987 年推出，因网页上短循环动画而流行。其无损 LZW 压缩与动画支持使其在表情包、贴纸与简单动态图形中仍占一席之地。",
    },
    body: {
      en: "GIF uses LZW lossless compression, but is limited to a 256-color palette per frame, which makes it poorly suited for photographs. Its strength is animation: a single GIF can contain multiple frames that play in sequence, looping indefinitely without requiring a video player or plugin.\n\nToday, animated WebP and short MP4 videos offer better compression and color depth than GIF, and modern browsers support both. However, GIF remains universally supported and instantly recognizable, which keeps it useful for simple, low-frame-rate animations.\n\nCommon workflows include converting video to GIF for sharing, or converting GIF to video (MP4/WebM) to reduce file size dramatically while preserving quality.",
      zh: "GIF 使用 LZW 无损压缩，但每帧仅限 256 色调色板，因此不适合照片。其优势在于动画：单个 GIF 可包含多帧按序播放并无限循环，无需视频播放器或插件。\n\n如今，动画 WebP 与短 MP4 视频在压缩率与色彩深度上都优于 GIF，且现代浏览器均支持。但 GIF 具备通用支持与即时辨识度，对简单低帧率动画仍有价值。\n\n常见流程包括将视频转为 GIF 以便分享，或将 GIF 转为视频（MP4/WebM）以大幅减小体积同时保持质量。",
    },
    relatedToolSlug: "video-to-gif",
    relatedTerms: ["what-is-webp", "what-is-png", "what-is-svg"],
    faq: [
      {
        q: { en: "Does GIF support sound?", zh: "GIF 支持声音吗？" },
        a: {
          en: "No. GIF is an image format and cannot contain audio. For sound, use MP4 or WebM video instead, or convert a GIF to video and add a soundtrack.",
          zh: "不支持。GIF 是图像格式，无法包含音频。需要声音请使用 MP4 或 WebM 视频，或将 GIF 转为视频再加音轨。",
        },
      },
      {
        q: { en: "How many colors can a GIF have?", zh: "GIF 能有多少种颜色？" },
        a: {
          en: "Up to 256 colors per frame due to its 8-bit palette. This is why GIF is unsuitable for photographs and produces banding on gradients.",
          zh: "每帧最多 256 种颜色（8 位调色板）。因此 GIF 不适合照片，且在渐变上会出现色带。",
        },
      },
      {
        q: { en: "GIF vs MP4, which is smaller?", zh: "GIF 与 MP4 哪个体积更小？" },
        a: {
          en: "MP4 is usually much smaller for the same animation, often 5-10x, because video codecs compress motion far more efficiently than GIF. Converting GIF to MP4 saves bandwidth.",
          zh: "相同动画下 MP4 通常小得多，常为 5-10 倍，因为视频编解码器对运动的压缩效率远高于 GIF。将 GIF 转为 MP4 可节省带宽。",
        },
      },
    ],
  },
  {
    slug: "what-is-markdown",
    term: { en: "Markdown", zh: "Markdown" },
    definition: {
      en: "Markdown is a lightweight markup language that lets you format plain text using simple symbols such as #, *, and -. Created by John Gruber in 2004, Markdown is designed to be readable as-is and easily converted to HTML. It is the default format for README files, documentation, blogs, and many note-taking apps.",
      zh: "Markdown 是一种轻量级标记语言，使用 #、*、- 等简单符号为纯文本排版。由 John Gruber 于 2004 年创建，设计上既可直接阅读，又能轻松转为 HTML。它是 README 文件、文档、博客与许多笔记应用的默认格式。",
    },
    body: {
      en: "Markdown was created by John Gruber with input from Aaron Swartz, with the goal of making a format that is as readable in its source form as in its rendered output. A # denotes a heading, **text** makes bold, *text* makes italic, and - creates list items. Despite its simplicity, Markdown supports images, links, code blocks, tables (in extended variants), and blockquotes.\n\nMarkdown is now ubiquitous in software development: GitHub, GitLab, Stack Overflow, Reddit, Notion, and Obsidian all use it. CommonMark and GitHub Flavored Markdown (GFM) are the most widely supported specifications.\n\nCommon tasks include previewing rendered Markdown, converting Markdown to PDF or HTML for sharing, and converting existing documents (Word, HTML) into Markdown for editing.",
      zh: "Markdown 由 John Gruber 在 Aaron Swartz 协助下创建，目标是让格式在源码与渲染后都同样易读。# 表示标题，**文本** 加粗，*文本* 斜体，- 创建列表项。尽管简单，Markdown 还支持图像、链接、代码块、表格（扩展变体）与引用块。\n\n如今 Markdown 在软件开发中无处不在：GitHub、GitLab、Stack Overflow、Reddit、Notion 与 Obsidian 都使用它。CommonMark 与 GitHub Flavored Markdown（GFM）是支持最广的规范。\n\n常见操作包括预览渲染后的 Markdown、将 Markdown 转为 PDF 或 HTML 以便分享，以及将现有文档（Word、HTML）转为 Markdown 进行编辑。",
    },
    relatedToolSlug: "markdown-to-pdf",
    relatedTerms: ["what-is-html", "what-is-yaml"],
    faq: [
      {
        q: { en: "Is Markdown the same as HTML?", zh: "Markdown 与 HTML 相同吗？" },
        a: {
          en: "No. Markdown is a simpler markup that converts to HTML. Markdown is easier to write and read, while HTML offers finer control. Most Markdown also supports inline HTML.",
          zh: "不同。Markdown 是更简洁的标记，可转为 HTML。Markdown 更易写易读，HTML 提供更精细控制。多数 Markdown 也支持内联 HTML。",
        },
      },
      {
        q: { en: "How do I convert Markdown to PDF?", zh: "如何将 Markdown 转为 PDF？" },
        a: {
          en: "Use a Markdown to PDF converter that renders the Markdown to styled HTML and then exports a printable PDF. This is handy for sharing documentation.",
          zh: "使用 Markdown 转 PDF 工具，先将 Markdown 渲染为带样式的 HTML，再导出可打印的 PDF。便于分享文档。",
        },
      },
      {
        q: { en: "What is GitHub Flavored Markdown?", zh: "什么是 GitHub Flavored Markdown？" },
        a: {
          en: "GFM is an extension of CommonMark used by GitHub. It adds tables, task lists, strikethrough, autolinks, and fenced code blocks with syntax highlighting.",
          zh: "GFM 是 GitHub 使用的 CommonMark 扩展，新增了表格、任务列表、删除线、自动链接与带语法高亮的围栏代码块。",
        },
      },
    ],
  },
];

// 按 slug 取术语条目
export function getGlossaryEntry(slug: string): GlossaryEntry | undefined {
  return GLOSSARY.find((g) => g.slug === slug);
}

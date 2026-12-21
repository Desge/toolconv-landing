import type { Locale } from "../lib/locale";

export interface CapabilityCase {
  route: string;
  formats?: string;
  forbid?: Record<Locale, string[]>;
  require?: Record<Locale, string[]>;
}

// 第 8 轮 O34：数据与 Web 工具能力对齐断言用例（26 个工具页，中英双语各校验一次）。
export const WEB_AND_DATA_CAPABILITY_CASES: CapabilityCase[] = [
    {
      route: "/tools/utm-builder/",
      forbid: { en: ["lowercases values to match GA4", "Live decoded preview so", "for tagging dozens of links", "encodeURIComponent", "utm_id / tc_", "warn on spaces, non-ASCII"], zh: ["自动小写以匹配 GA4", "实时解码预览让你", "一次为几十条链接套用相同", "encodeURIComponent", "utm_id / tc_", "对空格、非 ASCII 字符"] },
      require: { en: ["Build URL", "Campaign source", "utm_content", "Existing query parameters are kept"], zh: ["生成链接", "活动来源", "utm_content", "保留原有查询参数"] },
    },
    {
      route: "/tools/meta-tag-generator/",
      forbid: { en: ["twitter:card set first", "1200×630", "export it as a snippet file", "in one form", "155 characters", "index/noindex, follow/nofollow"], zh: ["1200×630", "导出为代码片段文件", "在一张表单内完成", "155 字符", "index/noindex、follow/nofollow"] },
      require: { en: ["Generate tags", "Prevent indexing", "Search preview", "noindex, nofollow", "og:site_name"], zh: ["生成标签", "阻止搜索引擎索引", "搜索预览", "noindex, nofollow", "og:site_name"] },
    },
    {
      route: "/tools/robots-txt-tester/",
      forbid: { en: ["It reports crawl-delay", "crawl-delay, sitemap declarations", "Surfaces common mistakes", "matched rule length", "first matching record", "User-agent: * that overrides"], zh: ["会报告 crawl-delay", "常见错误——", "显示命中规则的长度", "只使用第一条匹配记录", "查看指令摘要"] },
      require: { en: ["/robots.txt", "User-Agent", "Googlebot", "Allow wins ties", "Run check"], zh: ["/robots.txt", "User-Agent", "Googlebot", "Allow 优先", "开始检查"] },
    },
    {
      route: "/tools/sitemap-validator/",
      forbid: { en: ["follows up to one level of nested index", "decompresses it if .gz", "50,000-entry / 50MB", "same domain as the sitemap", "lastmod format", "duplicate &lt;loc&gt;"], zh: ["跟随一层嵌套索引", "若为 .gz 会先解压", "50,000 条 / 50MB", "同域或同子域", "校验 lastmod 格式", "重复 &lt;loc&gt;"] },
      require: { en: ["1.2 MB", "/sitemap.xml", "sitemapindex", "urlset", "location count"], zh: ["1.2 MB", "/sitemap.xml", "sitemapindex", "urlset", "条目数"] },
    },
    {
      route: "/tools/hreflang-generator/",
      forbid: { en: ["auto-adds the mandatory self-referential", "bidirectional return-tagging", "zh-Hans and zh-Hant", "ISO 639-1", "underscore codes", "self-referencing tag for every locale"], zh: ["自动为每个列出的语言版本补充", "双向回链", "zh-Hans 与 zh-Hant", "ISO 639-1", "下划线代码"] },
      require: { en: ["Language URLs", "x-default", "Generate hreflang", "at least two entries"], zh: ["语言 URL", "x-default", "生成 hreflang", "至少两条"] },
    },
    {
      route: "/tools/redirect-checker/",
      forbid: { en: ["inspects the final HTML", "longer than 5 hops", "loop-detection", "detects loops by tracking visited URLs", "reports meta-refresh/JS redirects", "Distinguishes permanent"], zh: ["会检查最终 HTML 中的", "超过 5 跳", "跟踪链中已访问 URL", "报告 meta-refresh/JS 重定向", "区分永久（301/308）与临时（302/307）"] },
      require: { en: ["Run check", "more than one redirect", "HTTPS-to-HTTP downgrade", "10 hops"], zh: ["开始检查", "超过一次重定向", "HTTPS 降级到 HTTP", "10 跳"] },
    },
    {
      route: "/tools/ssl-certificate-checker/",
      forbid: { en: ["validity window, the signature algorithm", "SHA-1 signatures", "RSA keys under 2048", "TLS 1.3", "grade panel", "SHA-1", "expiring within 30 days"], zh: ["SHA-1", "TLS 1.3", "评级面板", "30 天", "密钥类型与长度"] },
      require: { en: ["Run check", "authorized", "14 days", "validTo", "subjectAltName"], zh: ["开始检查", "authorized", "14 天", "validTo", "subjectAltName"] },
    },
    {
      route: "/tools/ip-subnet-calculator/",
      forbid: { en: ["IPv6 block like", "wildcard mask, and the binary representation", "inverse operation", "splits a /24 into four", "RFC 3021", "binary arithmetic by hand"], zh: ["IPv6 段", "通配符掩码以及每个八位组", "反向运算", "拆成四个等大", "RFC 3021", "手算二进制"] },
      require: { en: ["Calculate subnet", "Subnet mask", "Usable hosts", "0 to 32"], zh: ["计算子网", "子网掩码", "可用主机", "0 到 32"] },
    },
    {
      route: "/tools/jwt-decoder/",
      forbid: { en: ["Web Crypto API", "RS256", "EdDSA", "HS256", "human-readable", "as hex", "unprotected header"], zh: ["Web Crypto API", "RS256", "EdDSA", "HS256", "人类可读", "十六进制", "不受保护的 header"] },
      require: { en: ["Decode JWT", "Header", "Payload", "expired", "three segments"], zh: ["解码 JWT", "Header", "Payload", "已过期", "三段"] },
    },
    {
      route: "/tools/uuid-generator/",
      forbid: { en: ["v7 (time-ordered, combining", "all zeros, used as a sentinel", "strip hyphens (for compact", "batch of thousands", "duplicate-detection pass", "wrap in braces (Microsoft-style"], zh: ["version 7（时间有序，结合 Unix 毫秒时间戳", "全零，部分协议用作哨兵", "去掉连字符（便于紧凑", "批量数千", "批量生成后还会做一次重复检测", "微软风格 GUID"] },
      require: { en: ["Generate UUID v4", "1-100", "crypto.randomUUID"], zh: ["生成 UUID v4", "1-100", "crypto.randomUUID"] },
    },
    {
      route: "/tools/hash-generator/",
      forbid: { en: ["drop a file", "streaming chunk read", "SHA-1 (legacy", "MD5 family", "hex output (default)", "non-crypto MD5", "multiple algorithms in a single pass"], zh: ["SHA-1（遗留", "流式分块读取", "拖入文件", "非加密用途的 MD5", "十六进制输出（默认）", "一次遍历中计算多种算法"] },
      require: { en: ["Generate hash", "SHA-256", "SHA-384", "SHA-512", "lowercase hexadecimal"], zh: ["生成哈希", "SHA-256", "SHA-384", "SHA-512", "小写十六进制"] },
    },
    {
      route: "/convert/json-to-csv/",
      formats: "json → csv",
      forbid: { en: ["Include header row", "expand into indexed columns", "joined with a configurable delimiter", "dropdown of candidates", "RFC 4180 exactly", "20 MB is comfortable", "UTF-8 BOM option and re-download"], zh: ["Include header row", "拆成多列", "候选下拉框", "严格按 RFC 4180 输出", "约 20MB 以内比较舒适", "勾选 Add UTF-8 BOM 后重新下载"] },
      require: { en: ["Convert to CSV", "converted.csv", "root-level array of objects", "dot-notation"], zh: ["转换为 CSV", "converted.csv", "根级 JSON 对象数组", "点号路径"] },
    },
    {
      route: "/tools/json-diff/",
      formats: "json → txt",
      forbid: { en: ["longest-common-subsequence", "Ignore key order", "Ignore whitespace in strings", "RFC 6902", "download an HTML side-by-side report", "10 MB compare in a few seconds", "JSONC"], zh: ["最长公共子序列", "Ignore key order", "Ignore whitespace", "按下标（默认）或按键", "在 1000 项列表顶部", "可复制 JSON patch（RFC 6902", "或下载 HTML 并排报告用于 Bug 单归档"] },
      require: { en: ["Compare JSON", "json-diff.txt", "No differences", "---"], zh: ["对比 JSON", "json-diff.txt", "No differences", "---"] },
    },
    {
      route: "/tools/csv-viewer/",
      formats: "csv, tsv → md",
      forbid: { en: ["Virtualized grid", "200,000", "sort by any column", "filter rows by substring", "freeze the header", "formula bar", "state machine", "auto-detected delimiter", "drop a .csv"], zh: ["虚拟化网格", "20 万行", "按任意列排序", "正则过滤", "冻结表头", "编辑栏", "RFC 4180 状态机", "自动检测的分隔符", "拖到拖放区"] },
      require: { en: ["Build table preview", "csv-preview.md", "Markdown", "first row"], zh: ["生成表格预览", "csv-preview.md", "Markdown", "首行"] },
    },
    {
      route: "/tools/csv-split/",
      formats: "csv, tsv → txt",
      forbid: { en: ["by number of output files", "distinct values of a column", "part_001", "click Split and download a .zip", "part_010", "Streaming parse", "Drop your .csv"], zh: ["按输出文件数拆", "按某列的去重值", "region_EU.csv", "part_001", "点击 Split", "流式处理", "拖到上传区"] },
      require: { en: ["Split CSV", "Rows per chunk", "csv-chunks.txt", "# chunk-1.csv"], zh: ["拆分 CSV", "每段行数", "csv-chunks.txt", "# chunk-1.csv"] },
    },
    {
      route: "/tools/csv-merge/",
      formats: "csv, tsv → csv",
      forbid: { en: ["union of all headers", "left/inner/outer", "zip-merge", "key-merge", "Drop two or more", "auto-detected independently", "SQL-style join"], zh: ["计算所有表头的并集", "left/inner/outer", "zip-merge", "key-merge", "共享连接列", "独立自动识别", "拖到上传区"] },
      require: { en: ["Merge CSV", "merged.csv", "different header", "identical header row"], zh: ["合并 CSV", "merged.csv", "表头不一致", "完全一致"] },
    },
    {
      route: "/tools/csv-remove-duplicates/",
      formats: "csv, tsv → csv",
      forbid: { en: ["subset of columns", "Case sensitivity and whitespace trimming", "Keep last occurrence", "separate download of just the removed", "O(n)", "Drop your .csv"], zh: ["大小写敏感与空白裁剪", "Keep last occurrence", "仅含被删重复行的单独下载", "流式遍历", "O(n)", "拖到上传区"] },
      require: { en: ["Remove duplicates", "deduplicated.csv", "duplicates removed", "first occurrence"], zh: ["移除重复行", "deduplicated.csv", "重复行", "首次出现"] },
    },
    {
      route: "/tools/xml-formatter/",
      formats: "xml → xml",
      forbid: { en: ["browser's built-in DOMParser", "constructs a real DOM tree", "CDATA sections, processing instructions", "exact position where well-formedness breaks", "preserve whitespace text nodes", "drag a .xml", "becomes &lt;tag/&gt; after formatting"], zh: ["构建真实 DOM 树", "CDATA 段、处理指令", "精确到行列", "拖到拖放区", "变成 &lt;tag/&gt; 后", "一行一行"] },
      require: { en: ["Format XML", "formatted.xml", "single root", "2- or 4-space"], zh: ["格式化 XML", "formatted.xml", "单一根元素", "2 或 4 个空格"] },
    },
    {
      route: "/tools/yaml-validator/",
      formats: "yaml, yml → json",
      forbid: { en: ["a real parser", "flow vs block style", "rejects invalid indentation", "resolves anchors and aliases", "Show as JSON", "line and column", "drag a .yaml", "side panel"], zh: ["真实解析器", "flow 与 block 风格", "拒绝非法缩进", "解析锚点与别名", "Show as JSON", "精确行列", "拖到拖放区", "侧栏显示"] },
      require: { en: ["Validate YAML", "yaml-validation.json", "valid", "Unsupported YAML line"], zh: ["验证 YAML", "yaml-validation.json", "valid", "Unsupported YAML line"] },
    },
    {
      route: "/tools/sql-formatter/",
      formats: "sql → sql",
      forbid: { en: ["supports dialect-specific rules", "PostgreSQL, MySQL, SQL Server", "Oracle PL/SQL", "string literals containing keywords", "One clause per line", "keyword case (upper, lower, preserve)", "SQLite"], zh: ["PostgreSQL、MySQL", "T-SQL", "Oracle PL/SQL", "分词器", "关键字大小写（大写、小写、保留）", "让 SELECT 列、FROM 表、AND/OR 条件各自独占一行", "SQLite"] },
      require: { en: ["Format SQL", "formatted.sql", "uppercase", "Rule-based"], zh: ["格式化 SQL", "formatted.sql", "大写", "规则式"] },
    },
    {
      route: "/tools/regex-tester/",
      formats: "text → txt",
      forbid: { en: ["Live match highlighting", "plain-language explanations", "catastrophic backtracking", "with backreferences", "regex101", "side by side"], zh: ["灾难性回溯", "匹配高亮", "带反向引用的查找替换", "regex101", "并排显示", "通俗语言解释"] },
      require: { en: ["Run matches", "regex-matches.txt", "No matches", "zero-length"], zh: ["运行匹配", "regex-matches.txt", "No matches", "零长度"] },
    },
    {
      route: "/tools/unix-timestamp-converter/",
      formats: "text → csv",
      forbid: { en: ["Intl.DateTimeFormat", "IANA timezone identifiers", "America/New_York", "in 3 days", "day-of-week", "chosen target timezone", "dropdown lists common zones"], zh: ["Intl.DateTimeFormat", "IANA 时区", "America/New_York", "3 天后", "星期几", "目标时区", "下拉框列出常用时区"] },
      require: { en: ["Convert timestamps", "timestamps.csv", "unix_seconds", "UTC ISO 8601"], zh: ["转换时间", "timestamps.csv", "unix_seconds", "UTC ISO 8601"] },
    },
    {
      route: "/convert/json-to-xml/",
      formats: "json → xml",
      forbid: { en: ["Sanitizes invalid XML tag names and uses CDATA", "Custom root element name and pretty/compact output", "Optional array container wrapping", "wrap arrays in a container element", "CDATA sections are used for values", "drop in a .json file", "invalid leading characters are escaped", "promote them", "depending on the output mode you choose", "well-formed XML with a single root"], zh: ["含尖括号或其他标记的值则用 CDATA 段处理", "自定义根元素名、选择美化或紧凑输出", "数组用容器元素包裹", "拖入 .json 文件", "用属性包裹", "提升为属性", "取决于所选输出模式", "特殊字符转义/CDATA 包裹", "替换为下划线"] },
      require: { en: ["Convert to XML", "converted.xml", "fixed as root", "item-", "XML-escaped"], zh: ["转换为 XML", "converted.xml", "固定为 root", "item-", "XML 转义"] },
    },
    {
      route: "/convert/xml-to-json/",
      formats: "xml → json",
      forbid: { en: ["SAX-style parser", "how attributes are prefixed", "Toggle 'trim whitespace'", "coerce types", "preserve mixed content order", "drop in an .xml file", "expanded to full URIs"], zh: ["SAX 风格解析器", "选择属性前缀（默认：@）", "设置文本内容的键名", "裁剪空白", "保留混合内容顺序", "拖入 .xml 文件", "展开为完整 URI"] },
      require: { en: ["Convert to JSON", "converted.json", "@attributes", "#text", "single root"], zh: ["转换为 JSON", "converted.json", "@attributes", "#text", "单一根元素"] },
    },
    {
      route: "/convert/json-to-yaml/",
      formats: "json → yaml",
      forbid: { en: ["YAML 1.2-compliant output", "Block scalars (| and >) for multi-line strings", "30–50% smaller", "Kubernetes manifests, CI/CD configs", "drop in a .json file", "valid YAML 1.2", "Helm or Ansible", "use block scalars for multi-line strings", "does not change the YAML output", "always uses two-space indentation"], zh: ["遵循 YAML 1.2", "对多行字符串使用块标量（| 与 >）", "小 30–50%", "Kubernetes 清单", "拖入 .json 文件", "合法 YAML 1.2", "Helm、Ansible", "多行字符串用块标量", "不会改变 YAML 输出", "固定使用 2 空格缩进", "不会改变结果"] },
      require: { en: ["Convert to YAML", "converted.yaml", "two or four spaces", "\\n"], zh: ["转换为 YAML", "converted.yaml", "2 或 4 个空格", "\\n"] },
    },
    {
      route: "/convert/yaml-to-json/",
      formats: "yaml, yml → json",
      forbid: { en: ["YAML 1.2 parser compiled to JavaScript", "anchors and aliases, multi-document streams", "Pretty-print or minified JSON output", "Optional type coercion of unquoted scalars", "drop in a .yaml/.yml file", "YAML 1.1 compatibility", "reports the line and column"], zh: ["编译为 JavaScript 的 YAML 1.2 解析器", "解析锚点（&）与别名（*）", "美化或压缩 JSON 输出", "可选对无引号标量做类型转换", "拖入 .yaml/.yml 文件", "YAML 1.1 兼容", "报出错误的行与列"] },
      require: { en: ["Convert to JSON", "converted.json", "Unsupported YAML line", "flow arrays/objects"], zh: ["转换为 JSON", "converted.json", "Unsupported YAML line", "流式数组/对象"] },
    },
];

// 第 8 轮 O36：媒体工具首屏 FFmpeg 引擎下载预告覆盖的代表路由。
export const MEDIA_ENGINE_NOTICE_ROUTES = ["/tools/audio-convert/", "/tools/video-compress/", "/convert/video-to-gif/", "/tools/video-subtitles/"];

// 第 9 轮 O38：数据工具侧栏缩进控件的真实能力分组（工作区是否读取 options.indent）。
export const DATA_TOOL_INDENT_SLUGS = [
  "json-formatter-validator",
  "json-to-xml",
  "xml-to-json",
  "csv-to-json",
  "json-to-yaml",
  "yaml-to-json",
  "xml-formatter",
  "yaml-validator",
] as const;

export const DATA_TOOL_NO_INDENT_SLUGS = [
  "json-diff",
  "json-to-csv",
  "csv-viewer",
  "csv-split",
  "csv-merge",
  "csv-remove-duplicates",
  "sql-formatter",
  "regex-tester",
  "unix-timestamp-converter",
] as const;

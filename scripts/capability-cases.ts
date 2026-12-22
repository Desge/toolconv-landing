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

// 第 10 轮 O39：计算器、单位换算、Excel、图片与 PDF 工具能力对齐断言用例（67 个重写工具页，中英双语各校验一次）。
export const O39_CAPABILITY_CASES: CapabilityCase[] = [
    {
      route: "/tools/age-calculator/",
      forbid: {
        en: ["defaults to today","weeks, and days","Copy whichever form"],
        zh: ["默认为今天","按月、周、天计","复制对应形式"],
      },
      require: {
        en: ["completed years, months, and days","total elapsed months and days"],
        zh: ["完整年、月、日","相隔总月数和总天数"],
      },
    },
    {
      route: "/tools/date-difference-calculator/",
      forbid: {
        en: ["include end date","year/month/day breakdown"],
        zh: ["包含结束日期","工作日与周末天数","按年、月、日的分解"],
      },
      require: {
        en: ["weeks plus remaining days","inclusive count"],
        zh: ["周加剩余天数","含首尾天数"],
      },
    },
    {
      route: "/tools/add-subtract-days-calculator/",
      forbid: {
        en: ["days, weeks, months, or years","business-day mode","negative offset"],
        zh: ["工作日模式","负数天"],
      },
      require: {
        en: ["Add days or Subtract days","non-negative day count"],
        zh: ["增加天数","非负整数天数"],
      },
    },
    {
      route: "/tools/business-days-calculator/",
      forbid: {
        en: ["custom holiday list","add N business days"],
        zh: ["添加 N 个工作日","自定义节假日列表","周六也算"],
      },
      require: {
        en: ["including both dates when they fall on weekdays","Public holidays are not built in"],
        zh: ["包含首尾日期","未内置法定节假日"],
      },
    },
    {
      route: "/tools/hours-calculator/",
      forbid: {
        en: ["12-hour or 24-hour","AM/PM input","Toggle 12-hour"],
        zh: ["12 小时或 24 小时","切换 12 小时","AM/PM 输入"],
      },
      require: {
        en: ["decimal clock hours","crossing midnight"],
        zh: ["十进制小时","跨午夜"],
      },
    },
    {
      route: "/tools/loan-calculator/",
      forbid: {
        en: ["amortization preview","extra $50/month","term in years or months"],
        zh: ["摊还预览","提前还款"],
      },
      require: {
        en: ["does not build a full amortization schedule","term in years"],
        zh: ["不生成完整摊还表","贷款本金、总利息与总还款"],
      },
    },
    {
      route: "/tools/mortgage-calculator/",
      forbid: {
        en: ["PITI","annual property tax","home insurance optional"],
        zh: ["PITI"],
      },
      require: {
        en: ["principal and interest only","Down payment must be less than the home price"],
        zh: ["只包含本金和利息","首付必须小于房价"],
      },
    },
    {
      route: "/tools/compound-interest-calculator/",
      forbid: {
        en: ["optional recurring contributions","PMT","daily, monthly, quarterly, and annual"],
        zh: ["可选定期追加投入","每日、每月、每季度"],
      },
      require: {
        en: ["no recurring contribution field","Compounds per year is a numeric field"],
        zh: ["没有定期追加投入字段","每年复利次数"],
      },
    },
    {
      route: "/tools/simple-interest-calculator/",
      forbid: {
        en: ["Accept time in years or months","months, which are converted"],
        zh: ["时间可按年或月输入","按年或月"],
      },
      require: {
        en: ["The time field is in years only","rate is annual"],
        zh: ["仅以年为单位","年利率"],
      },
    },
    {
      route: "/tools/savings-calculator/",
      forbid: {
        en: ["side by side","target ending balance","start of the month"],
        zh: ["并排比较","年初存入"],
      },
      require: {
        en: ["compounded monthly","At the end of each month"],
        zh: ["按月复利","月末存入"],
      },
    },
    {
      route: "/tools/investment-return-calculator/",
      forbid: {
        en: ["holding period in years (or months","Total return % = (FV/PV"],
        zh: ["总回报率"],
      },
      require: {
        en: ["does not ask for a holding period","Net gain or loss"],
        zh: ["不要求持有期限","投入金额"],
      },
    },
    {
      route: "/tools/time-card-calculator/",
      forbid: {
        en: ["clock-in and clock-out","lunch-break length","1.5×"],
        zh: ["1.5×","午餐休息时长"],
      },
      require: {
        en: ["five day fields","overtime-after threshold"],
        zh: ["五个每日小时字段","加班阈值"],
      },
    },
    {
      route: "/tools/discount-calculator/",
      forbid: {
        en: ["stacked discounts","effective discount","sales-tax toggle"],
        zh: ["有效折扣"],
      },
      require: {
        en: ["Only one discount rate is supported","price before tax"],
        zh: ["只支持一个折扣率","税前价格"],
      },
    },
    {
      route: "/tools/monthly-payment-calculator/",
      forbid: {
        en: ["per-payment breakdown","months or years"],
        zh: ["逐笔拆分","按月或按年"],
      },
      require: {
        en: ["The term field is in years only","first-month split"],
        zh: ["期限字段只接受年数","首月利息和本金拆分"],
      },
    },
    {
      route: "/tools/amortization-calculator/",
      forbid: {
        en: ["export the schedule","yearly interest totals"],
        zh: ["导出摊还表","年度利息汇总","额外还款场景"],
      },
      require: {
        en: ["first-month summary","no extra-payment"],
        zh: ["只展示首月摘要","不生成逐月完整摊还表"],
      },
    },
    {
      route: "/tools/bmi-calculator/",
      forbid: {
        en: ["ft/in","703"],
        zh: ["703"],
      },
      require: {
        en: ["metric only","screening estimate, not a diagnosis"],
        zh: ["只使用公制","筛查估算而非医学诊断"],
      },
    },
    {
      route: "/tools/bmr-calculator/",
      forbid: {
        en: ["Harris-Benedict","Katch-McArdle","imperial input support"],
        zh: ["Harris-Benedict","Katch-McArdle"],
      },
      require: {
        en: ["Mifflin-St Jeor","reference row 300 kcal below"],
        zh: ["Mifflin-St Jeor","±300 kcal"],
      },
    },
    {
      route: "/tools/tdee-calculator/",
      forbid: {
        en: ["extra active","Which activity level should I pick?"],
        zh: ["极高"],
      },
      require: {
        en: ["Athlete (1.9)","Mild fat loss (maintenance − 300 kcal)"],
        zh: ["运动员级（1.9）","温和减脂"],
      },
    },
    {
      route: "/tools/calorie-calculator/",
      forbid: {
        en: ["Choose a goal: lose, maintain, or gain","mild, standard, aggressive","macro suggestions"],
        zh: ["选择目标：减脂","宏量营养素建议"],
      },
      require: {
        en: ["same inputs as the TDEE tool","There is no goal selector"],
        zh: ["相同的输入","没有目标选择"],
      },
    },
    {
      route: "/tools/body-fat-calculator/",
      forbid: {
        en: ["essential, athletic, fitness, average","category labels"],
        zh: ["分类标签","必需、运动、健身"],
      },
      require: {
        en: ["U.S. Navy circumference method","male formula ignores it"],
        zh: ["美军围度法","男性公式不会使用它"],
      },
    },
    {
      route: "/tools/running-pace-calculator/",
      forbid: {
        en: ["unit switching","Riegel"],
        zh: ["单位切换","Riegel"],
      },
      require: {
        en: ["distance in kilometers","pace per mile"],
        zh: ["距离字段只按公里输入","每英里配速"],
      },
    },
    {
      route: "/tools/concrete-calculator/",
      forbid: {
        en: ["40kg, 60kg, 80kg","bag counts"],
        zh: ["40kg"],
      },
      require: {
        en: ["rectangular pour","cubic yards"],
        zh: ["矩形浇筑","立方码"],
      },
    },
    {
      route: "/tools/paint-calculator/",
      forbid: {
        en: ["Room-mode","room length × width × height"],
        zh: ["房间模式"],
      },
      require: {
        en: ["total wall area","US gallons"],
        zh: ["总墙面面积","美制加仑"],
      },
    },
    {
      route: "/tools/weight-converter/",
      forbid: {
        en: ["Live multi-target conversion with copy-on-click","Adjust decimal precision","decimal precision"],
        zh: ["点击即可复制","小数位数"],
      },
      require: {
        en: ["seven mass units","exactly 0.45359237 kg"],
        zh: ["七种质量单位","0.45359237"],
      },
    },
    {
      route: "/tools/temperature-converter/",
      forbid: {
        en: ["one click","Copy the converted value"],
        zh: ["一键复制"],
      },
      require: {
        en: ["affine formulas","all four scales"],
        zh: ["仿射公式","四种温标"],
      },
    },
    {
      route: "/tools/speed-converter/",
      forbid: {
        en: ["speed-of-sound","fps, or Mach"],
        zh: ["声速"],
      },
      require: {
        en: ["m/s, km/h, mph, ft/s, and knots","five speed units"],
        zh: ["米/秒、公里/小时、英里/小时、英尺/秒和节","五个单位"],
      },
    },
    {
      route: "/tools/area-converter/",
      forbid: {
        en: ["East Asian","cadastral"],
        zh: ["东亚","地籍"],
      },
      require: {
        en: ["squared length factors","square yards"],
        zh: ["长度因子的平方","平方码"],
      },
    },
    {
      route: "/tools/volume-converter/",
      forbid: {
        en: ["imperial UK liquid units","tablespoon or teaspoon","US/UK flag"],
        zh: ["英制（UK）液量"],
      },
      require: {
        en: ["US customary liquid measures","US quart"],
        zh: ["美制液量单位","美制夸脱"],
      },
    },
    {
      route: "/tools/time-converter/",
      forbid: {
        en: ["9,192,631,770","leap second","nanoseconds and microseconds"],
        zh: ["闰秒","铯-133"],
      },
      require: {
        en: ["fixed average factors","2,629,746 seconds"],
        zh: ["固定平均因子","2,629,746"],
      },
    },
    {
      route: "/tools/data-storage-converter/",
      forbid: {
        en: ["network throughput","Toggle between byte and bit","8 × 10⁹ bits"],
        zh: ["网络吞吐","精确字节数"],
      },
      require: {
        en: ["decimal byte units","binary units"],
        zh: ["十进制字节单位","二进制单位"],
      },
    },
    {
      route: "/tools/pressure-converter/",
      forbid: {
        en: ["blood pressure","gauge vs absolute","torr definition"],
        zh: ["血压","表压与绝压"],
      },
      require: {
        en: ["pascal, kilopascal, megapascal, bar, psi, atmosphere, and millimeter of mercury","does not include kgf/cm²"],
        zh: ["帕斯卡、千帕、兆帕、巴、psi、大气压和毫米汞柱","不包含 kgf/cm²"],
      },
    },
    {
      route: "/tools/energy-converter/",
      forbid: {
        en: ["24 orders of magnitude","click any result"],
        zh: ["24 个数量级","点击任意结果"],
      },
      require: {
        en: ["joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, BTU, and electronvolts","food-label kilocalories"],
        zh: ["焦耳、千焦、卡、千卡、瓦时、千瓦时、英热单位和电子伏特","食品标签千卡"],
      },
    },
    {
      route: "/convert/excel-to-csv/",
      formats: "xlsx → csv",
      forbid: {
        en: ["each worksheet as a CSV","semicolon","zipped together"],
        zh: ["每个工作表导出","分号","打包为 ZIP"],
      },
      require: {
        en: ["first worksheet","converted.csv","cached formula results"],
        zh: ["第一张工作表","converted.csv","缓存的公式结果"],
      },
    },
    {
      route: "/convert/excel-to-json/",
      formats: "xlsx → json",
      forbid: {
        en: ["grouped object output shape","ISO 8601","output shape"],
        zh: ["分组对象输出","ISO 8601","输出形态：对象"],
      },
      require: {
        en: ["JSON array of objects","column_1","converted.json"],
        zh: ["JSON 对象数组","column_1","converted.json"],
      },
    },
    {
      route: "/convert/csv-to-excel/",
      formats: "csv → xlsx",
      forbid: {
        en: ["auto-detected","styled header row","multiple CSVs"],
        zh: ["带样式的表头"],
      },
      require: {
        en: ["pasted into the input box","Sheet1","converted.xlsx"],
        zh: ["粘贴在输入框中","Sheet1","converted.xlsx"],
      },
    },
    {
      route: "/convert/json-to-excel/",
      formats: "json → xlsx",
      forbid: {
        en: ["three array-handling modes","repeat rows","auto-estimated column widths"],
        zh: ["三种数组处理模式","重复行","列宽自动"],
      },
      require: {
        en: ["array of objects","dot-notation","JSON strings"],
        zh: ["对象数组","点号键名","JSON 字符串"],
      },
    },
    {
      route: "/tools/image-crop/",
      formats: "JPG, PNG, WebP → JPG, PNG, WebP",
      forbid: {
        en: ["drag the crop handles","aspect-ratio presets","rule-of-thirds"],
        zh: ["拖拽裁剪手柄","裁剪手柄","三分法"],
      },
      require: {
        en: ["numeric X, Y, width, and height fields","1:1, 4:3, 16:9, 9:16","center a crop box"],
        zh: ["数值 X、Y、宽度和高度字段","1:1、4:3、16:9、9:16","居中生成"],
      },
    },
    {
      route: "/tools/image-rotate/",
      formats: "JPG, PNG, WebP → JPG, PNG, WebP",
      forbid: {
        en: ["0.1°","batch-rotate","Crop to visible"],
        zh: ["0.1°","批量旋转"],
      },
      require: {
        en: ["90°, 180°, or 270°","horizontal and vertical flip"],
        zh: ["90°、180°、270°","水平、垂直翻转"],
      },
    },
    {
      route: "/tools/image-watermark/",
      formats: "JPG, PNG, WebP → JPG, PNG, WebP",
      forbid: {
        en: ["transparent PNG logo","Nine position","Real-time canvas preview"],
        zh: ["透明 PNG Logo","九种位置"],
      },
      require: {
        en: ["text watermark","six preset colors","tile mode"],
        zh: ["文字水印","六种预设颜色","铺满模式"],
      },
    },
    {
      route: "/tools/image-color-palette/",
      formats: "JPG, PNG, WebP → PNG",
      forbid: {
        en: ["WCAG","lock a swatch"],
        zh: ["WCAG","锁定色块"],
      },
      require: {
        en: ["24-step RGB buckets","4 to 12","PNG strip"],
        zh: ["24 级 RGB 分桶","4 到 12","色块条"],
      },
    },
    {
      route: "/tools/favicon-generator/",
      formats: "JPG, PNG, WebP, GIF, SVG → PNG",
      forbid: {
        en: ["full PWA set","rounded-corner and circular masks","site.webmanifest"],
        zh: ["完整 PWA 图标集","圆角与圆形遮罩","site.webmanifest"],
      },
      require: {
        en: ["ten sizes","16, 24, 32, 48, 64, 128, 180, 192, 256, and 512","three PNG icon link tags"],
        zh: ["十种尺寸","16、24、32、48、64、128、180、192、256、512","三个 PNG 图标链接标签"],
      },
    },
    {
      route: "/tools/screenshot-beautify/",
      formats: "JPG, PNG, WebP → PNG",
      forbid: {
        en: ["browser chrome","solid color, gradient, or transparent"],
        zh: ["纯色、渐变或透明"],
      },
      require: {
        en: ["six preset gradient backgrounds","always a PNG","padding, rounded corners, and a drop shadow"],
        zh: ["六种预设渐变背景","始终为 PNG","留白、圆角和阴影"],
      },
    },
    {
      route: "/tools/image-base64/",
      formats: "JPG, PNG, WebP, GIF, SVG → Data URI, HTML, CSS",
      forbid: {
        en: ["raw base64, data URI","GIF and SVG inputs"],
        zh: ["原始 base64","四种输出模式"],
      },
      require: {
        en: ["Data URI","image-base64.txt","read-only text box"],
        zh: ["只读文本框","image-base64.txt","Data URI"],
      },
    },
    {
      route: "/tools/image-collage/",
      formats: "JPG, PNG, WebP → JPG, PNG, WebP",
      forbid: {
        en: ["masonry","polaroid","4096"],
        zh: ["4096","拍立得"],
      },
      require: {
        en: ["Five fixed grid layouts","1600","center-cropped"],
        zh: ["五种固定网格布局","1600","居中裁切"],
      },
    },
    {
      route: "/tools/instagram-grid/",
      formats: "JPG, PNG, WebP → JPG",
      forbid: {
        en: ["reverse order","seamless panorama","numbered ZIP"],
        zh: ["相反顺序","无缝全景","编号 ZIP"],
      },
      require: {
        en: ["3×3, 3×2, 3×1, 2×2, or 2×1","instagram-tile-01.jpg"],
        zh: ["3×3、3×2、3×1、2×2 或 2×1","instagram-tile-01.jpg"],
      },
    },
    {
      route: "/tools/remove-exif/",
      formats: "JPG, PNG, WebP → JPG, PNG, WebP",
      forbid: {
        en: ["batch mode","Preserve orientation","before/after metadata"],
        zh: ["批量模式","保留方向标签"],
      },
      require: {
        en: ["re-encodes one JPG, PNG, or WebP image","metadata are not carried over"],
        zh: ["重新导出","不会携带相机型号"],
      },
    },
    {
      route: "/tools/svg-editor/",
      formats: "SVG → SVG, PNG",
      forbid: {
        en: ["Figma","visual panel","30–60%"],
        zh: ["Figma","可视化面板","30–60%"],
      },
      require: {
        en: ["sanitized live preview","edited.svg","64 to 4096"],
        zh: ["安全清理","edited.svg","64 到 4096"],
      },
    },
    {
      route: "/tools/split-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["thumbnail strip","split plan","re-anchored"],
        zh: ["缩略图条","重新锚定"],
      },
      require: {
        en: ["Every page","comma-separated ranges","Extract"],
        zh: ["每页拆分","页码范围","提取页面"],
      },
    },
    {
      route: "/tools/organize-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["drag pages","multi-select","Shift+click"],
        zh: ["拖动页面","多选","拖拽缩略图"],
      },
      require: {
        en: ["page-order text field","Original, Reverse, Odd, or Even","Each page can appear only once"],
        zh: ["页面顺序文本框","奇数页","每个页面只能出现一次"],
      },
    },
    {
      route: "/tools/edit-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["true redaction","flattened","FreeText"],
        zh: ["永久删除","FreeText"],
      },
      require: {
        en: ["one line of text","X position (0–100%","All pages"],
        zh: ["添加一行文字","全部页面","距底部 Y"],
      },
    },
    {
      route: "/tools/watermark-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["recipient email","logo tiled","behind content"],
        zh: ["接收者的邮箱","Logo 平铺"],
      },
      require: {
        en: ["every page","Sans serif, Serif, or Mono","tile mode"],
        zh: ["每一页","无衬线、衬线或等宽字体","铺满模式"],
      },
    },
    {
      route: "/tools/rotate-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["range of pages","single page, a range"],
        zh: ["单页或范围","奇数页"],
      },
      require: {
        en: ["every page","90°, 180°, or 270°","lossless"],
        zh: ["全部页面","90°、180° 或 270°","保持无损"],
      },
    },
    {
      route: "/tools/page-numbers/",
      formats: "pdf → pdf",
      forbid: {
        en: ["Page X of Y","literal text like"],
        zh: ["罗马数字"],
      },
      require: {
        en: ["four formats","nine positions","Helvetica"],
        zh: ["四种格式","九个位置","Helvetica"],
      },
    },
    {
      route: "/tools/crop-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["MediaBox","visual crop frame","per-page crop"],
        zh: ["MediaBox","拖动裁剪框"],
      },
      require: {
        en: ["PDF points","CropBox","72 points"],
        zh: ["PDF points","CropBox","72 points"],
      },
    },
    {
      route: "/tools/sign-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["PKCS#7","Web Crypto","drag-and-drop placement"],
        zh: ["PKCS#7","Web Crypto","数字签名模式"],
      },
      require: {
        en: ["Typed signature","Image signature","certificate-based digital signature"],
        zh: ["文字签名","图片签名","不生成基于证书的数字签名"],
      },
    },
    {
      route: "/tools/protect-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["256-bit AES","form filling","Web Crypto"],
        zh: ["256 位 AES","填写表单","Web Crypto"],
      },
      require: {
        en: ["AES-256 or RC4","password and confirm-password","printing, copying, and editing"],
        zh: ["AES-256 或 RC4","密码和确认密码","打印、复制和编辑"],
      },
    },
    {
      route: "/tools/unlock-pdf/",
      formats: "pdf → pdf",
      forbid: {
        en: ["byte-identical","128-bit RC4","Web Crypto"],
        zh: ["字节级一致","128 位 RC4","Web Crypto"],
      },
      require: {
        en: ["correct password","does not crack","_unlocked.pdf"],
        zh: ["正确密码","不破解","_unlocked.pdf"],
      },
    },
    {
      route: "/convert/pdf-to-jpg/",
      formats: "pdf → jpg",
      forbid: {
        en: ["72 for screen","page range like 1-5"],
        zh: ["页面范围"],
      },
      require: {
        en: ["1x, 1.5x, 2x HD, or 3x","JPG quality from 30% to 100%"],
        zh: ["1x、1.5x、2x HD 或 3x","30%–100% 的 JPG 质量"],
      },
    },
    {
      route: "/convert/jpg-to-pdf/",
      formats: "jpg, jpeg, png → pdf",
      forbid: {
        en: ["drag-to-reorder","Legal","auto-downscaling"],
        zh: ["拖拽","自动缩小","Legal"],
      },
      require: {
        en: ["page size A4, Letter, or Original image dimensions","margin None, Small, Medium, or Large"],
        zh: ["A4、Letter 或原图尺寸","无、小、中或大边距"],
      },
    },
    {
      route: "/convert/pdf-to-png/",
      formats: "pdf → png",
      forbid: {
        en: ["DPI","page range"],
        zh: ["DPI","页面范围"],
      },
      require: {
        en: ["lossless PNG","1x, 1.5x, 2x HD, or 3x"],
        zh: ["无损 PNG","1x、1.5x、2x HD 或 3x"],
      },
    },
    {
      route: "/convert/pdf-to-image/",
      formats: "pdf → jpg, png",
      forbid: {
        en: ["three output formats","per-format quality"],
        zh: ["三种输出格式","混合输出"],
      },
      require: {
        en: ["JPG or PNG","WebP is not available"],
        zh: ["JPG 或 PNG","不支持 WebP"],
      },
    },
    {
      route: "/convert/pdf-to-text/",
      formats: "pdf → txt",
      forbid: {
        en: ["split per page","one file per page","output mode"],
        zh: ["每页文件","输出模式"],
      },
      require: {
        en: ["page-break marker","Download TXT"],
        zh: ["分页标记","下载 TXT"],
      },
    },
    {
      route: "/convert/word-to-pdf/",
      formats: "docx, doc → pdf",
      forbid: {
        en: ["client-side document engine","tracked changes","embedded images"],
        zh: ["内嵌图片","修订"],
      },
      require: {
        en: ["text-based PDF","headings, columns, tables, images"],
        zh: ["文本型 PDF","标题样式、分栏、表格、图片"],
      },
    },
    {
      route: "/convert/excel-to-pdf/",
      formats: "xlsx → pdf",
      forbid: {
        en: ["repeated header rows","charts","50MB"],
        zh: ["页面方向","50MB"],
      },
      require: {
        en: ["first worksheet","vertical bars","A4 or Letter"],
        zh: ["第一张工作表","竖线分隔","A4 或 Letter"],
      },
    },
    {
      route: "/convert/pdf-to-ppt/",
      formats: "pdf → pptx",
      forbid: {
        en: ["16:9 widescreen or 4:3","embedded images","embedded fonts"],
        zh: ["16:9 宽屏","内嵌图片"],
      },
      require: {
        en: ["slide title prefix","one slide per PDF page"],
        zh: ["幻灯片标题前缀","每个 PDF 页面对应一张幻灯片"],
      },
    },
    {
      route: "/convert/pdf-to-excel/",
      formats: "pdf → xlsx",
      forbid: {
        en: ["ruling lines","Output as .xlsx or .csv","merge multi-page tables"],
        zh: ["框线识别","多页表格合并"],
      },
      require: {
        en: ["PDF Text","Page, Line, and Text","single-sheet"],
        zh: ["PDF Text","Page、Line、Text","单表"],
      },
    },
    {
      route: "/convert/heic-to-pdf/",
      formats: "heic, heif → pdf",
      forbid: {
        en: ["libheif","jsPDF","drag-to-reorder"],
        zh: ["libheif","jsPDF","拖拽排序"],
      },
      require: {
        en: ["HEIC and HEIF photos","heic-images.pdf","Original image size"],
        zh: ["HEIC/HEIF 照片","heic-images.pdf","原图尺寸"],
      },
    },
];

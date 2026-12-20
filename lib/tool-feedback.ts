import type { Locale } from "./locale";

// 工具工作区处理反馈（错误、结果摘要、提示）的中文本地化。
// 各 lib 处理模块保持英文错误消息不变（便于测试与排查），展示层在中文页面通过本模块统一转换；
// 未收录的异常消息回退到调用方给出的中文兜底文案，避免中文界面混入英文。

const CJK_PATTERN = /[㐀-鿿]/;

const QR_FIELD_LABELS: Record<string, string> = {
  "Website URL": "网站 URL",
  "Network name": "网络名称",
  Password: "密码",
  "Full name": "姓名",
  "Email address": "邮箱地址",
  "Phone number": "电话号码",
  "Event title": "活动标题",
  "Start time": "开始时间",
  "End time": "结束时间",
};

const MEDIA_LABELS: Record<string, string> = {
  "Audio merge": "音频合并",
  "Video subtitles": "视频字幕",
};

const EXACT_ZH: Record<string, string> = {
  // 计算器
  "Enter a valid number.": "请输入有效的数值。",
  "Enter a positive number.": "请输入大于 0 的数值。",
  "Enter a valid date.": "请输入有效的日期。",
  "Target date must be after birth date.": "目标日期必须晚于出生日期。",
  "Denominator cannot be zero.": "分母不能为 0。",
  "End date must be after start date.": "结束日期必须晚于开始日期。",
  "Old value cannot be zero.": "原值不能为 0。",
  "Enter valid numbers.": "请输入有效的数值。",
  "Enter at least one value.": "请至少输入一个数值。",
  "Discount must be between 0 and 100.": "折扣必须在 0 到 100 之间。",
  "Down payment must be less than home price.": "首付必须小于房价。",
  "Starting value plus contributions must be greater than zero.": "起始金额加上定投金额必须大于 0。",
  "Measurements are outside the supported formula range.": "测量数据超出该公式支持的范围。",
  "Enter a positive total time.": "请输入大于 0 的总时长。",
  "Break cannot exceed the worked time.": "休息时间不能超过工作时长。",
  "Unsupported calculator.": "不支持的计算器。",
  // 数据工具
  "Invalid JSON.": "JSON 内容无效。",
  "Add two input blocks separated by a line containing ---.": "请添加两个输入块，并用单独一行的 --- 分隔。",
  "CSV contains an unclosed quoted field.": "CSV 中存在未闭合的引号字段。",
  "JSON to CSV requires a root array of objects.": "JSON 转 CSV 需要以对象数组作为根节点。",
  "Add XML before processing.": "请先添加 XML 内容再处理。",
  "Invalid XML tag.": "XML 标签无效。",
  "XML contains unclosed tags.": "XML 中存在未闭合的标签。",
  "XML must have a single root element.": "XML 必须只有一个根元素。",
  "CSV has no rows.": "CSV 中没有数据行。",
  "Add at least two CSV blocks separated by a line containing ---.": "请至少添加两个 CSV 块，并用单独一行的 --- 分隔。",
  "Invalid regular expression.": "正则表达式无效。",
  "Add data before processing.": "请先添加数据再处理。",
  "Unsupported data tool.": "不支持的数据工具。",
  // Excel 工具
  "JSON to Excel requires an array of objects.": "JSON 转 Excel 需要以对象数组作为根节点。",
  "Workbook metadata is missing.": "工作簿缺少元数据。",
  "Workbook has no visible sheet.": "工作簿中没有可见工作表。",
  "Workbook relationships are missing.": "工作簿缺少关系定义。",
  "First sheet relationship is missing.": "缺少第一个工作表的关系定义。",
  "First sheet XML is missing.": "缺少第一个工作表的 XML。",
  // PDF 工具
  "Select at least two PDF files to merge.": "请至少选择两个要合并的 PDF 文件。",
  "Enter page ranges like 1-3, 4-6.": "请输入类似 1-3, 4-6 的页码范围。",
  "Page ranges must use positive page numbers.": "页码范围必须使用正整数页码。",
  "Enter page numbers like 1, 3, 5.": "请输入类似 1, 3, 5 的页码。",
  "Each page can appear only once when organizing a PDF.": "整理 PDF 时每一页只能出现一次。",
  "Enter or upload content before creating the PDF.": "请先输入或上传内容再创建 PDF。",
  "No readable text was found in the Word document.": "Word 文档中未找到可读取的文本。",
  "No worksheet was found in the Excel file.": "Excel 文件中未找到工作表。",
  "No worksheet rows were found in the Excel file.": "Excel 文件中未找到工作表数据行。",
  "No readable cells were found in the first worksheet.": "第一个工作表中未找到可读取的单元格。",
  "Select at least one JPG or PNG image.": "请至少选择一张 JPG 或 PNG 图片。",
  "Enter watermark text.": "请输入水印文字。",
  "Enter annotation text before editing the PDF.": "请先输入标注文字再编辑 PDF。",
  "Enter a signature or upload a signature image.": "请输入签名或上传签名图片。",
  "No PDF pages were found to convert.": "未找到可转换的 PDF 页面。",
  "Enter a password to protect the PDF.": "请输入用于保护 PDF 的密码。",
  "Use at least 4 characters for the PDF password.": "PDF 密码至少需要 4 个字符。",
  "Enter the PDF password to unlock it.": "请输入用于解锁 PDF 的密码。",
  // QR / 条码工具
  "Enter a complete URL, such as https://example.com.": "请输入完整 URL，例如 https://example.com。",
  "Only HTTP and HTTPS URLs can be opened safely.": "仅 HTTP 和 HTTPS URL 可以安全打开。",
  "Choose WPA, WEP, or Open network.": "请选择 WPA、WEP 或开放网络。",
  "Enter a valid email address.": "请输入有效的邮箱地址。",
  "Enter valid start and end times.": "请输入有效的开始和结束时间。",
  "End date cannot be before start date.": "结束日期不能早于开始日期。",
  "End time must be after start time.": "结束时间必须晚于开始时间。",
  "This content is too long for the selected QR settings.": "内容超出了当前二维码设置的长度上限。",
  "GS1 values must contain digits only.": "GS1 数值只能包含数字。",
  "Enter digits only. Spaces and hyphens are allowed as separators.": "只能输入数字，空格和连字符可用作分隔符。",
  "Barcode content is required.": "请输入条码内容。",
  "Code 128 content is limited to 80 characters in this tool.": "此工具中的 Code 128 内容最多 80 个字符。",
  "Control characters are not supported.": "不支持控制字符。",
  "Code 39 supports A-Z, 0-9, space, and . - $ / + %.": "Code 39 仅支持 A-Z、0-9、空格以及 . - $ / + %。",
  "Code 39 content is limited to 48 characters.": "Code 39 内容最多 48 个字符。",
  "Unclosed quote.": "引号未闭合。",
  "Enter a complete URL.": "请输入完整 URL。",
  "Invalid CSV row.": "无效的 CSV 行。",
  // Web 工具
  "Enter a valid absolute URL.": "请输入有效的绝对 URL。",
  "Title and description are required.": "标题和描述为必填项。",
  "Enter valid canonical and image URLs.": "请输入有效的 canonical 和图片 URL。",
  "At least two language URLs are required.": "至少需要两个语言 URL。",
  "Invalid x-default URL.": "x-default URL 无效。",
  "Base64 decoding is not available.": "当前环境不支持 Base64 解码。",
  "Invalid Base64URL segment.": "Base64URL 段无效。",
  "A JWT must contain three segments.": "JWT 必须包含三个段。",
  "The JWT header or payload is not valid JSON.": "JWT 头部或载荷不是有效的 JSON。",
  "Enter a valid IPv4 address.": "请输入有效的 IPv4 地址。",
  "CIDR prefix must be between 0 and 32.": "CIDR 前缀必须在 0 到 32 之间。",
  "Secure random generation is not available.": "当前环境不支持安全随机数生成。",
  "Web Crypto digest is not available.": "当前环境不支持 Web Crypto 摘要计算。",
  // 远程网站检查
  "Too many concurrent requests to this domain. Please try again shortly.": "向该域名发起的并发请求过多，请稍后重试。",
  "Enter a public website URL.": "请输入公开的网站 URL。",
  "The URL is too long.": "URL 过长。",
  "Enter a complete HTTP or HTTPS URL.": "请输入完整的 HTTP 或 HTTPS URL。",
  "Only HTTP and HTTPS URLs are supported.": "仅支持 HTTP 和 HTTPS URL。",
  "URLs containing credentials are not supported.": "不支持包含账号或密码的 URL。",
  "Only standard HTTP and HTTPS ports can be checked.": "仅支持检查标准 HTTP 和 HTTPS 端口。",
  "Private and local network addresses cannot be checked.": "无法检查私有地址和本地网络地址。",
  "The domain could not be resolved.": "无法解析该域名。",
  "The domain did not resolve to an address.": "该域名未解析到任何地址。",
  "The redirect chain could not be completed.": "重定向链无法完成。",
  "Unknown website check.": "未知的网站检查类型。",
  // 媒体工具
  "Speed must be greater than zero.": "速度必须大于 0。",
  // PDF 结果与进度
  "Unlocked the PDF and removed password protection.": "已解锁 PDF 并移除密码保护。",
  "Converted the first worksheet to PDF.": "已将第一个工作表转换为 PDF。",
  "Building Word document": "正在构建 Word 文档",
  "Building Excel workbook": "正在构建 Excel 工作簿",
  "Building PowerPoint deck": "正在构建 PowerPoint 演示文稿",
  "Creating PDF": "正在创建 PDF",
  "Loading OCR engine": "正在加载 OCR 引擎",
  "Recognizing text": "正在识别文字",
  // QR 提示
  "QR and background colors may not have enough contrast.": "二维码颜色与背景的对比度可能不足。",
  "A quiet zone of at least 4 modules is recommended.": "建议保留至少 4 个模块的留白区。",
  "Test the branded QR code at its final printed size.": "请在最终印刷尺寸下测试带 Logo 的二维码。",
  // 远程检查标题
  "Sitemap": "站点地图",
  "Redirects": "重定向",
  "HTTP headers": "HTTP 响应头",
  "SSL certificate": "SSL 证书",
  "DNS records": "DNS 记录",
  "No robots.txt file was found; crawling is allowed by default.": "未找到 robots.txt 文件；默认允许抓取。",
  "The file is larger than 512 KB and was only partially checked.": "文件超过 512 KB，仅检查了部分内容。",
  "No sitemap.xml file was found at the default location.": "未在默认位置找到 sitemap.xml 文件。",
  "The sitemap exceeds the 1.2 MB online validation limit.": "sitemap 超过 1.2 MB 在线校验上限。",
  "The response is not a valid sitemap URL set or sitemap index.": "响应不是有效的 sitemap URL 集或 sitemap 索引。",
  "The chain downgrades from HTTPS to HTTP.": "重定向链从 HTTPS 降级到 HTTP。",
  "No redirects; the target responded directly.": "没有重定向；目标直接响应。",
  "One redirect leads to the final URL.": "经过一次重定向到达最终 URL。",
  "The URL uses HTTP, so no TLS certificate was checked.": "该 URL 使用 HTTP，未检查 TLS 证书。",
  "A valid TLS certificate was presented.": "已提供有效的 TLS 证书。",
  "The certificate has expired.": "证书已过期。",
  "The TLS handshake timed out.": "TLS 握手超时。",
  "The domain resolved for the check, but no selected record types were returned.": "域名已解析，但未返回所选记录类型。",
  // SVG 编辑器
  "Empty SVG": "SVG 内容为空。",
  "Invalid SVG markup": "SVG 标记无效。",
  // 数据工具结果摘要与提示
  "valid YAML subset": "有效 YAML 子集",
  "Nested arrays or objects are stored as JSON strings in the CSV output.": "嵌套数组或对象会以 JSON 字符串形式保存在 CSV 输出中。",
  "Arrays are emitted as repeated XML elements.": "数组会输出为重复的 XML 元素。",
  "Attributes are stored under @attributes and mixed text under #text.": "属性保存在 @attributes 下，混合文本保存在 #text 下。",
  "Download output is a multi-section text file. Copy each section into a separate CSV when needed.": "下载结果为多段文本文件，需要时将各段分别复制到独立的 CSV 中。",
  "This validator covers common YAML maps, arrays, and scalars.": "此验证器覆盖常见的 YAML 映射、数组与标量。",
  "Lightweight SQL formatting does not parse vendor-specific syntax.": "轻量 SQL 格式化不会解析特定数据库厂商的语法。",
  "JSON conversion cannot create YAML comments, anchors, or custom tags.": "JSON 转换无法生成 YAML 注释、锚点或自定义标签。",
  "This lightweight parser supports common YAML maps, arrays, and scalars. Comments and anchors are not preserved.": "此轻量解析器支持常见的 YAML 映射、数组与标量，不会保留注释与锚点。",
};

type PatternRule = { pattern: RegExp; translate: (match: RegExpExecArray) => string };

const PATTERN_ZH: PatternRule[] = [
  // 数据 / Excel 动态错误
  { pattern: /^Item (\d+) is not an object\.$/, translate: (m) => `第 ${m[1]} 项不是对象。` },
  { pattern: /^CSV block (\d+) has a different header\.$/, translate: (m) => `第 ${m[1]} 个 CSV 块的表头不一致。` },
  { pattern: /^Invalid timestamp or date: (.+)$/, translate: (m) => `无效的时间戳或日期：${m[1]}` },
  { pattern: /^Unsupported YAML line: (.+)$/, translate: (m) => `不支持的 YAML 行：${m[1]}` },
  { pattern: /^Mismatched XML closing tag: (.+)\.$/, translate: (m) => `XML 结束标签不匹配：${m[1]}。` },
  { pattern: /^(?:Unexpected|Expected).*JSON|in JSON at position/i, translate: () => "JSON 格式有误，请检查输入内容。" },
  { pattern: /^Invalid regular expression\b.*$/i, translate: () => "正则表达式无效。" },
  // PDF 动态错误
  { pattern: /^One or more pages are outside this (\d+)-page PDF\.$/, translate: (m) => `部分页码超出了这份 ${m[1]} 页 PDF 的范围。` },
  { pattern: /^Range (\d+)-(\d+) is outside this (\d+)-page PDF\.$/, translate: (m) => `范围 ${m[1]}-${m[2]} 超出了这份 ${m[3]} 页 PDF 的范围。` },
  { pattern: /^One or more requested pages are outside this (\d+)-page PDF\.$/, translate: (m) => `部分所选页码超出了这份 ${m[1]} 页 PDF 的范围。` },
  { pattern: /^Crop margins are too large for page (\d+)\.$/, translate: (m) => `第 ${m[1]} 页的裁剪边距过大。` },
  { pattern: /^Page (\d+) is outside the PDF page range\.$/, translate: (m) => `第 ${m[1]} 页超出了 PDF 的页码范围。` },
  // QR / 条码动态错误
  { pattern: /^(.+) is required\.$/, translate: (m) => `${QR_FIELD_LABELS[m[1]] ?? m[1]} 为必填项。` },
  { pattern: /^(.+) requires (\d+) digits to calculate or (\d+) digits to validate\.$/, translate: (m) => `${m[1]} 需要 ${m[2]} 位数字才能计算，或 ${m[3]} 位数字才能校验。` },
  { pattern: /^Batch limit is (\d+) rows\.$/, translate: (m) => `批量上限为 ${m[1]} 行。` },
  { pattern: /^Invalid check digit\. Expected (.+)\.$/, translate: (m) => `校验位无效，应为 ${m[1]}。` },
  { pattern: /^Unsupported barcode format: (.+)$/, translate: (m) => `不支持的条码格式：${m[1]}` },
  // Web 动态错误
  { pattern: /^Invalid language code: (.+)$/, translate: (m) => `无效的语言代码：${m[1]}` },
  { pattern: /^Duplicate language code: (.+)$/, translate: (m) => `重复的语言代码：${m[1]}` },
  { pattern: /^Invalid URL for (.+)\.$/, translate: (m) => `${m[1]} 的 URL 无效。` },
  // 远程检查动态错误
  { pattern: /^Rate limit exceeded\. Try again in (\d+) seconds\.$/, translate: (m) => `请求过于频繁，请在 ${m[1]} 秒后重试。` },
  { pattern: /^HTTP (\d+) did not include a Location header\.$/, translate: (m) => `HTTP ${m[1]} 响应未包含 Location 头。` },
  { pattern: /^More than (\d+) redirects were detected\.$/, translate: (m) => `检测到超过 ${m[1]} 次重定向。` },
  // 媒体动态错误
  { pattern: /^(.+) requires at least (\d+) input files?\.$/, translate: (m) => `${MEDIA_LABELS[m[1]] ?? m[1]} 至少需要 ${m[2]} 个输入文件。` },
  { pattern: /^Unsupported media tool: (.+)$/, translate: (m) => `不支持的媒体工具：${m[1]}` },
  // 数据 / Excel 结果摘要
  { pattern: /^(\d+) rows?$/, translate: (m) => `${m[1]} 行` },
  { pattern: /^(\d+) columns?$/, translate: (m) => `${m[1]} 列` },
  { pattern: /^(\d+) objects?$/, translate: (m) => `${m[1]} 个对象` },
  { pattern: /^(\d+) fields?$/, translate: (m) => `${m[1]} 个字段` },
  { pattern: /^(\d+) differences?$/, translate: (m) => `${m[1]} 处差异` },
  { pattern: /^(\d+) lines?$/, translate: (m) => `${m[1]} 行` },
  { pattern: /^(\d+) data rows?$/, translate: (m) => `${m[1]} 行数据` },
  { pattern: /^(\d+) chunks?$/, translate: (m) => `${m[1]} 个分段` },
  { pattern: /^(\d+) files?$/, translate: (m) => `${m[1]} 个文件` },
  { pattern: /^(\d+) duplicates removed$/, translate: (m) => `已移除 ${m[1]} 条重复项` },
  { pattern: /^root: (.+)$/, translate: (m) => `根节点：${m[1]}` },
  { pattern: /^(\d+) matches?$/, translate: (m) => `${m[1]} 处匹配` },
  { pattern: /^(\d+) converted$/, translate: (m) => `已转换 ${m[1]} 行` },
  { pattern: /^(\d+) space indent$/, translate: (m) => `缩进 ${m[1]} 个空格` },
  { pattern: /^(\d+) characters?$/, translate: (m) => `${m[1]} 个字符` },
  // PDF 结果消息
  { pattern: /^Merged (\d+) PDFs into (\d+) pages\.$/, translate: (m) => `已将 ${m[1]} 个 PDF 合并为 ${m[2]} 页。` },
  { pattern: /^Rotated (\d+) pages? by (\d+) degrees\.$/, translate: (m) => `已将 ${m[1]} 页旋转 ${m[2]} 度。` },
  { pattern: /^Split (\d+) pages into individual PDFs\.$/, translate: (m) => `已将 ${m[1]} 页拆分为单独的 PDF。` },
  { pattern: /^Created (\d+) PDF range files\.$/, translate: (m) => `已创建 ${m[1]} 个 PDF 范围文件。` },
  { pattern: /^Extracted (\d+) pages? into one PDF\.$/, translate: (m) => `已提取 ${m[1]} 页到单个 PDF。` },
  { pattern: /^Organized (\d+) of (\d+) pages?\.$/, translate: (m) => `已整理 ${m[2]} 页中的 ${m[1]} 页。` },
  { pattern: /^Cropped (\d+) pages?\.$/, translate: (m) => `已裁剪 ${m[1]} 页。` },
  { pattern: /^Created a (\d+)-page PDF from (.+) content\.$/, translate: (m) => `已从 ${m[2]} 内容创建 ${m[1]} 页 PDF。` },
  { pattern: /^Converted Word document to a (downloadable|generated) PDF\.$/, translate: (m) => m[1] === "downloadable" ? "已将 Word 文档转换为可下载的 PDF。" : "已生成 Word 文档对应的 PDF。" },
  { pattern: /^Converted (\d+) images? into a PDF\.$/, translate: (m) => `已将 ${m[1]} 张图片转换为 PDF。` },
  { pattern: /^Added watermark to (\d+) pages?\.$/, translate: (m) => `已为 ${m[1]} 页添加水印。` },
  { pattern: /^Added page numbers to (\d+) pages?\.$/, translate: (m) => `已为 ${m[1]} 页添加页码。` },
  { pattern: /^Added text annotation to (\d+) pages?\.$/, translate: (m) => `已为 ${m[1]} 页添加文字标注。` },
  { pattern: /^Added signature to (\d+) pages?\.$/, translate: (m) => `已为 ${m[1]} 页添加签名。` },
  { pattern: /^Converted (\d+) pages? to a text-based Word document\.$/, translate: (m) => `已将 ${m[1]} 页转换为文本型 Word 文档。` },
  { pattern: /^Converted (\d+) PDF pages? to an Excel workbook\.$/, translate: (m) => `已将 ${m[1]} 个 PDF 页面转换为 Excel 工作簿。` },
  { pattern: /^Converted (\d+) PDF pages? to a PowerPoint deck\.$/, translate: (m) => `已将 ${m[1]} 个 PDF 页面转换为 PowerPoint 演示文稿。` },
  { pattern: /^Protected the PDF with (\w+) encryption\.$/, translate: (m) => `已使用 ${m[1]} 加密保护该 PDF。` },
  { pattern: /^Converted (\d+) pages? to ([A-Z0-9]+)\.$/, translate: (m) => `已将 ${m[1]} 页转换为 ${m[2]}。` },
  { pattern: /^Compressed (\d+) pages?\. Size change: ([\d.]+) MB to ([\d.]+) MB \(([\d.]+)% smaller\)\.$/, translate: (m) => `已压缩 ${m[1]} 页，体积从 ${m[2]} MB 变为 ${m[3]} MB（减少 ${m[4]}%）。` },
  { pattern: /^Converted (\d+) HEIC\/HEIF images? to PDF\.$/, translate: (m) => `已将 ${m[1]} 张 HEIC/HEIF 图片转换为 PDF。` },
  // PDF 进度
  { pattern: /^Rendering page (\d+)\/(\d+)$/, translate: (m) => `正在渲染第 ${m[1]}/${m[2]} 页` },
  { pattern: /^Compressing page (\d+)\/(\d+)$/, translate: (m) => `正在压缩第 ${m[1]}/${m[2]} 页` },
  { pattern: /^Extracting page (\d+)\/(\d+)$/, translate: (m) => `正在提取第 ${m[1]}/${m[2]} 页` },
  { pattern: /^Decoding (.+) \((\d+)\/(\d+)\)$/, translate: (m) => `正在解码 ${m[1]}（${m[2]}/${m[3]}）` },
  // 远程检查摘要
  { pattern: /^robots\.txt returned HTTP (\d+)\.$/, translate: (m) => `robots.txt 返回 HTTP ${m[1]}。` },
  { pattern: /^(.+) is allowed to crawl this path\.$/, translate: (m) => `${m[1]} 允许抓取此路径。` },
  { pattern: /^(.+) is blocked from this path\.$/, translate: (m) => `${m[1]} 被禁止抓取此路径。` },
  { pattern: /^The sitemap returned HTTP (\d+)\.$/, translate: (m) => `sitemap 返回 HTTP ${m[1]}。` },
  { pattern: /^([\d,]+) locations found in the (sitemap index|URL set)\.$/, translate: (m) => `在${m[2] === "sitemap index" ? " sitemap 索引" : " URL 集"}中找到 ${m[1]} 个位置。` },
  { pattern: /^The (sitemap index|URL set) contains no <loc> entries\.$/, translate: (m) => `${m[1] === "sitemap index" ? "sitemap 索引" : "URL 集"}中不包含任何 <loc> 条目。` },
  { pattern: /^(\d+) redirects were followed before the final URL\.$/, translate: (m) => `到达最终 URL 前经过了 ${m[1]} 次重定向。` },
  { pattern: /^HTTP (\d+)(?: · (\d+) recommended security headers missing)?\.$/, translate: (m) => `HTTP ${m[1]}${m[2] ? ` · 缺少 ${m[2]} 个推荐安全响应头` : ""}。` },
  { pattern: /^Certificate is valid for (\d+) more days\.$/, translate: (m) => `证书仍然有效 ${m[1]} 天。` },
  { pattern: /^TLS authorization failed: (.+)\.$/, translate: (m) => `TLS 授权失败：${m[1]}。` },
  { pattern: /^TLS connection failed: (.+)$/, translate: (m) => `TLS 连接失败：${m[1]}` },
  { pattern: /^(\d+) public DNS records resolved\.$/, translate: (m) => `已解析到 ${m[1]} 条公开 DNS 记录。` },
];

export function translateToolMessageToZh(message: string): string | null {
  const exact = EXACT_ZH[message];
  if (exact) return exact;
  for (const rule of PATTERN_ZH) {
    const match = rule.pattern.exec(message);
    if (match) return rule.translate(match);
  }
  return null;
}

// 将处理/校验错误转为当前语言文案：英文保持原始异常消息，中文优先翻译已知消息，否则回退到调用方的中文兜底。
export function localizeToolError(locale: Locale, reason: unknown, fallback: string): string {
  if (!(reason instanceof Error) || !reason.message) return fallback;
  const message = reason.message;
  if (locale !== "zh") return message;
  if (CJK_PATTERN.test(message)) return message;
  return translateToolMessageToZh(message) ?? fallback;
}

// 结果摘要（stats）与提示（warnings）在中文页面按已知模式翻译，无法识别时保留原文。
export function localizeToolText(locale: Locale, text: string): string {
  if (locale !== "zh" || CJK_PATTERN.test(text)) return text;
  return translateToolMessageToZh(text) ?? text;
}

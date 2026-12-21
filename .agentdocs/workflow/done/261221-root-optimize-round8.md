# 根站第 8 轮优化巡检与迭代（2026-12-21）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round8`（累积分支，基于第 7 轮候选分支 tip `ab1d697`）。
- 起点：`git fetch origin fix/toolconv-root-optimize-round7` 后 `git reset --hard ab1d697ede15dbe33d7fdf3d53d079ed228d3000`，新建 `fix/toolconv-root-optimize-round8`；当前生产仍为第 6 轮部署 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`。
- 本地环境：Node.js `v24.23.0`；通过 `cp -al` 硬链接复用同锁文件工作区 `../toolconv-root-opt7/node_modules`（`package-lock.json` SHA-256 `9064426eb2e3192871143c91aea8dafd4166b66d233f6cc0c483270593cbf927` 一致，未执行 `npm ci`）；本地生产预览 `127.0.0.1:3199`（3197/3198 被其它工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。
- 范围：仅本地构建、测试与非生产 Preview 候选，未执行 `vercel --prod`，未修改生产 alias/域名/部署配置/`.env`/DNS。审计产物在 `/tmp/toolconv-r8/`，未入库。

## 第 8 轮审计

### 仓库校验与构建基线（改动前）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过；单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：149 项通过。
- 集成测试：`scripts/public-content.integration.ts` 22 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过，无 workspace root 警告与构建告警，`.next` 约 210 MB；`smoke-test.js`（Chrome，`~/.npm/_npx` 缓存 Playwright 1.61.1）：26 项通过 / 0 失败。

### claude-seo 审计（免费/本地脚本，产物在 `/tmp/toolconv-r8/seo/`，未入库）

- `claude-seo doctor --json`：`ready=true`（`mode=manual`，`browser_ready=false`；浏览器实测使用本机 Playwright + Chrome）。按 seo-audit、seo-technical、seo-content、seo-schema、seo-sitemap、seo-images、seo-hreflang、seo-geo、seo-agentic 流程在本会话执行；仅免费/本地脚本，不启用付费 API/密钥扩展。
- 全量路由复核（自写脚本 `full-scan.mjs`，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致（`/zh/` 为 `zh`，其余 `en`）；canonical 均为 `https://toolconv.com<path>`；`hreflang` en/zh/x-default 均含自引用、互返且目标在 sitemap；title/description 无重复、无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex/`__next_error__`；`desc_len>160` 为 0；`title<30` 344 条、`title>60` 4 条（4 个 AU 指南页 61–70 字符）、`desc<70` 200 条（O31）。
- `page_checks.py`（23 条代表路由，`--file` + `--base-url https://toolconv.com` 规避本地 host 假阳性）：仅 `title-too-short`（11 条代表路由）与 `/contact/` `thin-content`（联系页正常），无 `meta-description-too-long`；与第 7 轮一致。
- 结构化数据与 sitemap/robots：`BreadcrumbList` 440、`WebPage` 4、`AboutPage`/`ContactPage` 2、`CollectionPage`/`ItemList` 28、`SoftwareApplication`/`Offer` 318、`HowTo` 296、`FAQPage` 404、`Article` 72、`Organization` 74、`WebSite` 2；无 Critical/High 错误；sitemapindex 7 个子地图 442 条 URL 全部 200；robots.txt 显式放行搜索类爬虫（含 `Claude-SearchBot`/`Claude-User`）、拦截训练类爬虫。
- 图片与内容质量：首页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系），`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B；`content_quality.py` 代表页得分 72–91（首页 91、工具页 76–82、about 72 仅有 `low-density`/`thin-content` 提示，属短说明页预期）；未检出填充词或 AI 模板短语。
- 安全与传输：本地 `curl -sI` 显示 4 个基础安全头（`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`）齐全、无 `X-Powered-By`；HTML `Cache-Control: s-maxage=31536000`，404 `private, no-cache, no-store, max-age=0, must-revalidate` + `<meta name="robots" content="noindex">`。`transport_check.py https://toolconv.com/` 与 `sitemap_discovery.py https://toolconv.com --expand` 受环境代理（127.0.0.1）与 Cloudflare 403/URL 安全策略限制无法由脚本直连（与第 7 轮相同限制），由本地构建与全量扫描复核。
- GEO / agentic：`agentic_check.py` 对 localhost 与生产均因 URL 安全策略/代理限制被拒（与第 7 轮相同）；沿用第 7 轮输出与本地 `robots.txt`、`llms.txt`、`llms-full.txt` 复核：P0 3/3 通过，P1 仅 info（未声明 `Content-Signal`、无 Markdown 对等交付），WebMCP/well-known 多为 NA（O37 本轮评估不启用）。
- SEO Drift：`drift_compare.py` 本会话拒绝 localhost（SSRF 保护），改用改动前后全量 `full-scan.json` 对比：442 路由状态、metadata 长度/重复、JSON-LD 类型计数完全一致，0 issues。

### 五维度巡检与遗留项复测

1. 核心功能与交互：`smoke-test.js` 26 项覆盖页面渲染、搜索建议与键盘、`?q=`、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入、中文本地化、`role=alert`、无效行本地化、非法文件反馈与 320/390px 溢出；442 条路由 200；中英 404 完整全局文档；`/tools/`、`/zh/tools/` 搜索预填正常。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 各 121 条代表路由（共 242 次加载）无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>`=1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 5 条 404 路由各自产生预期的文档 404 console 记录（10 次加载）。
3. 性能与构建健康度：`npm run build` 无告警，`.next` 约 210 MB；工具工作区按类型动态加载（`catalog-payload.integration.ts` 3 项通过）；媒体工具首次运行下载 `/ffmpeg/ffmpeg-core.wasm` 32,129,114 B（gzip 10,195,750 B）+ `ffmpeg-core.umd.js` 114,673 B（gzip 30,351 B），界面未预告（O36）。
4. 代码质量与可维护性：`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；O18 五个存量文件仍 >1000 行（`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661），本轮不执行；`json-to-csv` 内容重复定义（O35）；`DataToolWorkspace` 统一显示「缩进」但多数工具忽略、`json-to-yaml` 统计与实际缩进不一致（新发现 O38）。
5. 基础安全与 SEO：442 路由/robots/安全头/404 缓存策略正常；O14/O17/O19/O20/O21/O22/O23–O27/O28–O30/O32/O33 已完成项保持有效；能力文档全面核对（O34）与 O31/O37 复测见 `OPTIMIZATION_PLAN.md`。

- O16：仍存在。最终构建日志：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0（`NoFallbackError`），用户侧为正确 404 完整全局文档；根因同第 4 轮（Next 16.2.9 response-cache waitUntil 内部日志），维持 `[Blocked]`。
- O18：仍存在（五个文件行数同上），保留待后续。
- O31：仍为 `title<30` 344 条、`title>60` 4 条、`desc<70` 200 条、`desc>160` 0；评估不批量盲改，保留待后续。
- O34/O35/O36：复测确认存在并按本轮执行（见下）。
- O37：可选 info 项；评估暂不启用，保留待后续。
- 新发现：O38（数据工具「缩进」选项对多数工具不生效且 `json-to-yaml` 统计与实际缩进不一致，P2，待后续）。

## 第 8 轮执行（按 P1 → P2，逐项提交）

### O35（P2，提交 `d27bcbc`）移除重复定义的 json-to-csv 并增加内容唯一性测试

- 问题：`data/tool-content.data-video.ts` 与 `data/tool-content.convert.ts` 均定义 `json-to-csv`，合并顺序中 `CONVERT_CONTENT` 在后，前者成为不生效的重复数据。
- 改动：删除 `data/tool-content.data-video.ts` 中被覆盖的 `json-to-csv`，仅保留 `data/tool-content.convert.ts` 权威条目（由 O34 按实际能力重写）；新增 `lib/tool-content.test.ts` 3 项单元测试：11 个内容文件之间无重复 slug、`json-to-csv` 仅在 convert.ts 且 `TOOL_CONTENT` 指向该条目、`TOOL_CONTENT` 覆盖全部 148 个登记工具且键数为 148。
- 验收：`npx tsx --test lib/tool-content.test.ts` 3 项通过；`TOOL_CONTENT` 数量与页面元数据不变（除 O34 重写外）。

### O34（P1，提交 `2947873`、`02ba1c0`，断言用例模块拆分 `32b4d38`）数据与 Web 工具说明、格式元数据与工作区实际能力对齐

- 问题与审计范围：逐条核对 `data/tool-content.web.ts`、`data/tool-content.data-video.ts`、`data/tool-content.convert.ts` 与 `WebToolWorkspace.tsx`、`DataToolWorkspace.tsx`、`lib/web-processing.ts`、`lib/web-remote-checks.ts`、`lib/data-processing.ts`：
  - `web.ts` 14 条中 11 条存在未实现能力声明：UTM Builder（声称小写/警告/解码预览/批量 CSV，实际仅 6 输入框 + Build URL）、Meta Tag Generator（声称 viewport/charset/Twitter/导出文件，实际输出 title/description/canonical/robots/OG）、Robots.txt Tester（声称报告 crawl-delay/sitemap/常见错误，实际仅抓 `/robots.txt` 评估 Allow/Disallow 与命中规则）、Sitemap Validator（声称解压/跟随索引/lastmod/50k 限制，实际仅识别容器并统计 `<loc>`，读取上限 1.2 MB）、Hreflang Generator（声称自动自引用/回链检查/zh-Hans，实际仅校验两条以上、代码格式与绝对 URL）、Redirect Checker（声称 5 跳阈值/循环检测/meta-refresh，实际最多 10 跳、仅 3xx）、SSL Certificate Checker（声称评分/密钥/TLS 版本/链校验，实际仅 TLS 结果 authorized、subject/issuer/有效期/SAN、14 天阈值）、IP/Subnet Calculator（声称 IPv6/通配符/二进制/反推/拆分，实际仅 IPv4 CIDR 九项结果）、JWT Decoder（声称多种算法/nbf/可读时间/十六进制签名，实际仅解码 header/payload 并提示过期 `exp`）、UUID Generator（声称 v7/nil/格式选项/重复检测/批量数千，实际仅 v4、1–100、复制列表）、Hash Generator（声称文件输入/SHA-1/MD5/base64/多算法，实际仅文本 SHA-256/384/512 小写十六进制）；`open-graph-preview` 仅图片 URL 可选性措辞需微调；`http-header-checker`、`dns-lookup` 准确保留。
  - `data-video.ts` 10 条存在偏差：JSON Diff（声称左右编辑器/LCS/按键对齐/开关/HTML 报告，实际以 `---` 分隔两段、按对象键与数组下标比较、输出 `json-diff.txt`）、CSV Viewer（声称虚拟化网格/排序/过滤/拖拽，实际输出 Markdown 表格 `csv-preview.md`）、CSV Split（声称三模式/ZIP，实际仅按「每段行数」输出 `csv-chunks.txt` 分段）、CSV Merge（声称多文件上传/SQL 连接/列并集，实际 `---` 分隔且表头必须一致）、CSV Remove Duplicates（声称列子集/大小写/保留末次/被删行下载，实际仅整行精确去重保留首次）、XML Formatter（声称 DOMParser/CDATA/行列，实际轻量解析器单根/标签匹配、2/4 空格）、YAML Validator（声称 YAML 1.2/锚点/多文档/类型面板，实际轻量 YAML 子集输出 `{valid, normalized}` JSON）、SQL Formatter（声称分词器/方言/大小写/布局选项，实际规则式重写、无方言选择、忽略缩进选项）、Regex Tester（声称高亮/替换预览/标志复选框，实际两段输入输出匹配列表）、Unix Timestamp Converter（声称时区/相对时间/分量拆解，实际输出 `input,iso,unix_seconds,unix_milliseconds` CSV）；`json-formatter-validator`、`video-compress` 准确保留。
  - `convert.ts` 中 `json-to-csv`、`json-to-xml`、`xml-to-json`、`json-to-yaml`、`yaml-to-json` 同样存在未实现能力声明（固定根 `root`、无自定义根/紧凑/CDATA/属性映射；XML→JSON 固定 `@attributes`/`#text`、不做类型转换；JSON→YAML 固定 2 空格、无块标量/YAML 1.2 特性；YAML→JSON 轻量 YAML 子集、无锚点/多文档/压缩输出）；`csv-to-json` 准确保留。
- 改动：按真实控件、解析/处理逻辑、输出文件名与限制重写上述中英 `intro`、`howToSteps`、`useCases`、`features`、`faq`（22 条内容：web 11 + data-video 10 + convert 5，其中 json-to-csv 与 O35 配合）；修正数据工具格式元数据（如 `json-to-xml: json → xml`、`xml-to-json: xml → json`、`json-diff: json → txt`、`csv-viewer: csv, tsv → md`、`csv-split: csv, tsv → txt`、`yaml-validator: yaml, yml → json`、`json-to-yaml: json → yaml`、`yaml-to-json: yaml, yml → json`、`regex-tester: text → txt`、`unix-timestamp-converter: text → csv`），并移除无文件输入工具的 `maxFileSize` 声明。`scripts/public-content.integration.ts` 新增测试「数据与 Web 工具说明及格式元数据与实际本地工作区能力一致」：26 个工具页 × 中英 52 次请求，断言格式元数据、禁止旧能力关键词、要求真实能力关键词。
- 验收：`public-content.integration.ts` 24 项通过（新增 2 项：O34 与 O36）；单元 152 项通过；全量 442 路由 0 issues；浏览器回归无新问题。

### O36（P2，提交 `ede0251`）媒体工具首次运行前预告约 32 MB FFmpeg 引擎下载

- 问题：`public/ffmpeg/ffmpeg-core.wasm`（32,129,114 B，gzip 10,195,750 B）与 `ffmpeg-core.umd.js`（114,673 B，gzip 30,351 B）仅在首次点击运行后显示 `Loading FFmpeg engine...`，未提前告知需下载约 32 MB 引擎。
- 改动：`components/tools/media/MediaToolWorkspace.tsx` 在运行按钮上方新增首屏提示（`!loaded` 时显示）：英文 `First run downloads the FFmpeg WASM engine (about 32 MB) from this site once. The browser caches it for later runs; files are not uploaded.`，中文 `首次运行会从本站下载 FFmpeg WASM 引擎（约 32 MB），浏览器会缓存供之后复用；文件不会上传。`；不修改 `public/ffmpeg/*` 资产、缓存头或预加载策略。`scripts/public-content.integration.ts` 新增测试覆盖 `/tools/audio-convert/`、`/tools/video-compress/`、`/convert/video-to-gif/`、`/tools/video-subtitles/` 中英 8 页的提示首屏可见。
- 验收：`public-content.integration.ts` 24 项通过；构建通过；浏览器回归（音频/视频页）无新 console 或布局问题。

### O31 / O37 / O38（评估与登记，未执行）

- O31：全量 442 路由复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，无重复缺失；现有自动标题与短描述语义准确且唯一，缺少真实流量/CTR 数据，按「不批量盲改」原则本轮不改动，保持待后续。
- O37：沿用第 7 轮 agentic 输出与本地 robots/llms 复核，P0 全通过、P1 仅 info；`Content-Signal` 为社区草案且无已确认消费方，Markdown 对等交付需全站内容等价与 `Vary: Accept`/canonical 约定，WebMCP/well-known 无对应事务场景，故本轮不启用，保持待后续。
- O38（新发现，P2，待后续）：`DataToolWorkspace` 对所有数据工具渲染「缩进」下拉框，但多数工具忽略；`json-to-yaml` 输出固定 2 空格而统计仍显示所选缩进（`lib/data-processing.ts:699-708`）。建议按能力条件渲染选项并让 `json-to-yaml` 遵循缩进或修正统计文案。记入 `OPTIMIZATION_PLAN.md`。

## 第 8 轮回归验证

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：152 项通过（原 149 + `lib/tool-content.test.ts` 3 项）；`scripts/public-content.integration.ts` 新增用例在 `32b4d38` 拆分到 `scripts/capability-cases.ts`（测试文件 885 行，保持 1000 行以内）。
- 集成测试（本地生产构建 `127.0.0.1:3199`）：`public-content` 24 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无告警（最终构建前删除旧 `.next` 重建，约 210 MB）；`git diff --check`：通过。
- 全量 442 路由扫描：0 issues；description >160 为 0；title/description 无重复无缺失；JSON-LD 全部可解析；与改动前计数一致。
- O34/O35/O36 断言：`public-content.integration.ts` 第 23 项（26 个工具页 × 中英）、第 24 项（4 个媒体页 × 中英）通过；`lib/tool-content.test.ts` 3 项通过；`/ffmpeg/*` 大小已核对。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；121 条代表路由 × 2 视口（242 次加载）无横向溢出、无 console 警告/page error/预期外网络失败，仅 404 文档自身 console 记录 10 次。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0，维持 `[Blocked]`；O18 行数未变。

## Preview 候选与验收

- Preview 候选：`dpl_FiEc6vdNfAf89CWBwHrH37RFnuCj`（`https://toolconv-landing-czf4hj933-desges-projects.vercel.app`），通过 `vercel deploy --target=preview --yes --archive=tgz`（Vercel CLI 69.5.0，`--target` 提示已弃用但仍按等价 preview 环境部署）生成；`readyState=READY`、`environment=preview`、`target=null`、`deploymentProtection=vercel_authentication`，构建耗时约 69 秒，源码对应本地提交 `403b012`（其后仅有测试模块拆分提交 `32b4d38`，不改变站点运行代码）。未执行 `vercel --prod`，未修改生产 alias/域名/部署配置；当前生产仍为 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`。
- 本会话环境到 `*.vercel.app` 的 HTTPS 直连仍返回 `curl: (35) LibreSSL SSL_connect: SSL_ERROR_SYSCALL`（`vercel curl --deployment` 同受网络限制，无法显示 Deployment Protection 外访问结果），未能在本会话完成 Preview 线上页面复核；本地生产构建（`127.0.0.1:3199`）已完成全部验收，Preview 待外部网络访问或下一轮 `vercel curl --deployment` 复核。

## 下一轮建议与未完成项

- 未完成项：O16（`[Blocked]`，Next 上游/平台日志核对）、O18（五个 >1000 行存量模块拆分，逐字比对回归）、O31（待真实点击率数据再决定）、O37（可选信号，暂不启用）、O38（数据工具「缩进」选项按能力显示与 `json-to-yaml` 缩进参数/统计修正）。
- 下一轮建议：优先修复 O38（小范围 UI 与统计一致性修复并补 `data-processing.test.ts`）；继续推动 O18 中 `lib/pdf-processing.ts` / `data/tools-registry.ts` 的可拆分部分；对其它类别（如 `calc`/`unit`/`image`/`pdf` 中尚未逐条能力核对的说明）做同类抽检并补充断言；Preview 候选请通过外部网络 `vercel curl --deployment` 核对或由所有者验收后另行授权生产发布。

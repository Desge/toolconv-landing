# 根站第 7 轮优化巡检与迭代（2026-12-21）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round7`。
- 起点：`git fetch origin fix/toolconv-root-optimize-round6` 后 `git reset --hard 3f5c79f3b890d93c9047b77625ab2e0423231651`（第 6 轮生产代码 `597f434`/`7346bf3` 加发布记录提交 `3f5c79f`，对应生产部署 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`）。
- 本地环境：Node.js `v24.23.0`；通过 `cp -al` 硬链接复用同锁文件工作区 `../toolconv-root-opt6/node_modules`（`package-lock.json` SHA-256 `9064426e…`，未执行 `npm ci`）；本地生产预览 `127.0.0.1:3199`（3197/3198 被其它工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。
- 范围：仅本地构建、测试与非生产 Preview 候选，未执行 `vercel --prod`、未修改生产 alias/域名/部署配置/`.env`/DNS。

## 第 7 轮审计

### 仓库校验与构建基线（改动前）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过；单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过。
- 集成测试：`scripts/public-content.integration.ts` 19 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过，无 workspace root 警告与构建告警，`.next` 约 211 MB；`smoke-test.js`（Chrome，`~/.npm/_npx` 缓存 Playwright 1.61.1，`SMOKE_BROWSER_CHANNEL=chrome`）：26 项通过 / 0 失败。

### claude-seo 审计（免费/本地脚本，产物在 `/tmp/toolconv-r7/`，未入库）

- `claude-seo doctor --json`：`ready=true`（`mode=manual`，`browser_ready=false`；浏览器实测使用本机 Playwright + Chrome）。按 `seo-audit`、`seo-technical`、`seo-content`、`seo-schema`、`seo-sitemap`、`seo-images`、`seo-hreflang`、`seo-geo`、`seo-page`、`seo-drift` 流程在本会话执行；仅免费/本地脚本，不启用付费 API/密钥扩展。
- 全量路由复核（自写脚本，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致（`/zh/` 为 `zh`，其余 `en`）；canonical 均为 `https://toolconv.com<path>`；`hreflang`（`hrefLang` 属性）en/zh/x-default 均含自引用、互返且目标在 sitemap；title/description 无重复、无缺失；`<h1>` 均为 1；JSON-LD 均可解析；无 noindex/`__next_error__`。改动前 `desc_len>160` 22 条（20 个英文术语页 298–369、`/about/` 223、`/privacy/` 166），另有 4 个英文对比页在 160 字符处硬截断单词。
- `sitemap_discovery.py --expand`（本地）：`/sitemap.xml` 为合法 sitemapindex，7 个子地图 442 条 URL；robots.txt 声明的 `https://toolconv.com/sitemap.xml` 在本地被安全策略拒绝属预期；`crawl_site.py`（本地 `--max-pages 500 --max-depth 8`）抓取 221 页，`crawl_complete=true`、`errors_count=0`、`robots_status=ok`，无重复/缺失标题与描述；`llms.txt` 159 条、`llms-full.txt` 148 条 `toolconv.com` 链接去重 159 条本地全部 200。
- `page_checks.py`（23 条代表路由）：除本地 host 与正式 canonical 差异造成的 `canonical-points-elsewhere`/`hreflang-missing-self` 假阳性外，真实启发式为 `title-too-short`（344 条，多为 `工具名 | toolconv` 简洁标题）、`meta-description-too-long`（22 条 >160 + 4 条对比页硬截断）、`/contact/` `thin-content`（联系页正常）与 `title>60`（4 个 AU 指南页 61–70 字符，见 O31）。
- 结构化数据：`BreadcrumbList` 436（缺 `/`、`/zh/`、`/privacy/`、`/zh/privacy/`、`/terms/`、`/zh/terms/`）、`Article` 72（Glossary 20×2 + Compare 16×2，无可靠日期源/缺 image）、`HowTo` 296、`FAQPage` 404、`SoftwareApplication` 318、`CollectionPage`/`ItemList` 28、`Organization` 74、`WebSite` 2；无 Critical/High 结构化数据错误。按 `seo-schema` 规则：Google 已停止 HowTo 富结果（2023-09）与 FAQPage 富结果（2026-05-07 全站），现有标记保留无害，不新增、不编造日期/评分。
- 图片与内容质量：首页无内容 `<img>`（内联 SVG 图标体系）；`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B；`content_quality.py` 未检出填充词/AI 模板短语/不可见 Unicode 水印（上轮抽样得分 75–92）。
- 安全与传输：`transport_check.py https://toolconv.com/`：TLS 1.3、证书有效（剩余 58 天、Google Trust Services，SAN 覆盖 `toolconv.com` 与 `*.shots.toolconv.com`，未覆盖 www）；HTTP 头检查受环境代理（127.0.0.1）限制未由脚本取回，本地 curl 实测 4 个基础安全头齐全、无 `X-Powered-By`；本地 404 响应含 `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate` 与 `<meta name="robots" content="noindex">`；静态 SEO 文件与资产 Cache-Control 与上轮一致。
- GEO/agentic：`robots.txt` 已显式放行主流搜索爬虫并拦截训练类/高消耗爬虫；`Claude-SearchBot`/`Claude-User` 改动前仅由 `*` 放行（O32）；`agentic_check.py` P0 3/3 通过，P1 仅 info（未声明 `Content-Signal`、无 Markdown 对等交付），P2/P3 的 webmcp/well-known 多为 NA（O37）。
- 能力文档抽查：O28 复测确认 `data/tool-content.audio.ts`、`video.ts`、`convert.ts`（`video-to-gif`/`gif-to-video`）与 `qr.ts` 大量说明与 `MediaToolWorkspace`/`QrToolWorkspace` 实际控件、输出格式和限制不符，范围较上轮扩大（除 bulk QR、QR scanner 外，Wi-Fi/vCard/Email/SMS/Phone/Calendar/QR-with-logo/Barcode/GS1/Printable labels 同样存在未实现能力描述）；另抽查发现 `data/tool-content.web.ts`/`data/tool-content.data-video.ts` 的 UTM Builder、Meta Tag Generator、JSON to CSV、JSON Diff 等条目存在同类偏差（O34），`json-to-csv` 在两个内容文件重复定义并被覆盖（O35）。
- SEO Drift：改动前对 `/`、`/zh/`、`/tools/percentage-calculator/`、`/learn/what-is-png/` 建立基线；改动后 `/`、`/zh/`、`/tools/percentage-calculator/` 为 17 条规则 0 Critical / 0 Warning / 1 Info（`content_hash_changed`）；`/learn/what-is-png/` 为 0 Critical / 1 Warning（预期内 `meta_description_changed`，O29 按句界精简）+ 1 Info。

### 五维度巡检与遗留项复测

1. 核心功能与交互：`smoke-test.js` 26 项覆盖页面渲染、搜索建议与键盘、`?q=`、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入、中文本地化、`role=alert`、无效行本地化、非法文件反馈与 320/390px 溢出；442 条路由 200；中英 404 完整全局文档；`/tools/`、`/zh/tools/` 搜索预填正常。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 各 121 条代表路由（共 242 次加载）无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>`=1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 5 条 404 路由各自产生预期的文档 404 console 记录（10 次加载）。
3. 性能与构建健康度：`npm run build` 无告警，`.next` 约 211 MB，`.next/static` 中 JS 49 个约 5.95 MB、CSS 1 个约 32 KB；工具工作区按类型动态加载（`catalog-payload.integration.ts` 3 项通过）。发现媒体工具首次运行加载 32 MB FFmpeg WASM（gzip 传输约 10 MB）未在界面预告（O36，待后续）。
4. 代码质量与可维护性：`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；O18 五个存量文件仍 >1000 行（`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661），本轮不执行；发现 `json-to-csv` 内容重复定义（O35，待后续）。
5. 基础安全与 SEO：442 路由/llms.txt 链接/安全头/404 缓存策略正常；O14/O17/O19/O20/O21/O22/O23–O27 已完成项保持有效；新发现 O33–O37 见 `OPTIMIZATION_PLAN.md`。

- O16：仍存在。最终构建日志：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0（`NoFallbackError` 2 条），用户侧为正确 404 完整全局文档；根因同第 4 轮（Next 16.2.9 response-cache waitUntil 内部日志），维持 `[Blocked]`。
- O18：仍存在（五个文件行数同上），保留待后续。
- O28/O29/O30/O32：复测确认仍存在，本轮执行（见下）。
- O31：仍为 title<30 344 条、title>60 4 条、desc<70 200 条，不批量盲改，保留待后续。

## 第 7 轮执行（按 P1 → P2，逐项提交）

### O28（P1，提交 `b01c568`）音频、视频与 QR 工具说明与实际 FFmpeg / QR 工作区能力对齐

- 问题：`MediaToolWorkspace` 基于浏览器内 FFmpeg WASM，仅提供受控参数（起止时间、码率、音量倍数、速度、CRF/720px 降采样、宽高、旋转/翻转、FPS/GIF 宽度、水印文字、SRT 字幕），所有路径为完整 FFmpeg 编码；旧说明大量声称 Web Audio API/OfflineAudioContext 波形与淡入淡出、WebCodecs/硬件解码/remux、帧精确重编码与时间轴、缩放预设/模糊背景、元数据旋转、倒放音频模式、LUFS 归一化、PNG Logo/位置/不透明度/平铺、软字幕与 VTT/ASS 等。`QrToolWorkspace` 实际仅输出 SVG、vCard 4.0 单电话/单邮箱、`sms:`+`?body=`、日历 TZID 本地时间、扫描器仅 QR、批量仅粘贴 URL/`name,url`（100 行上限，SVG+manifest.csv ZIP）、条码 bwip-js 六种码制仅 PNG/SVG、可打印标签仅 5 种码制经浏览器打印（60 行上限）、GS1 仅 5 种标准；旧说明还声称 PNG/JPG、多电话/邮箱、smsto:、UTC、1D/DataMatrix/Aztec/PDF417 扫描、XLSX/列映射、JsBarcode、Avery 模板、GLN/自动识别等。
- 改动：重写 `data/tool-content.audio.ts`（7 条）、`data/tool-content.video.ts`（11 条）、`data/tool-content.convert.ts`（`video-to-gif`/`gif-to-video` 2 条）、`data/tool-content.qr.ts`（12 条，保留准确的 `url-qr-code-generator`），统一 `maxFileSize: "500MB"` 与真实 `inputFormats`/`outputFormats`/`description`；`video-compress` 经核对准确保持；重新生成 `public/llms.txt` 与 `public/llms-full.txt`；`scripts/public-content.integration.ts` 新增第 20 项“媒体与二维码工具说明及格式元数据与实际本地工作区能力一致”（30 个工具页中英 60 次请求，断言格式 + 禁止旧能力关键词 + 必需真实能力关键词）。
- 验收：`npx tsx --test scripts/public-content.integration.ts` 22 项通过；全量 442 路由扫描 description 无 >160；Chrome 121 条代表路由 ×2 视口无新问题；`smoke-test.js` 26 项通过。

### O29（P2，提交 `d9965f3`）与 O33（P2，提交 `d9965f3`）meta description 长度与对比页硬截断

- 问题：22 条 route description >160（20 个英文术语页取完整 `definition.en`、about 223、privacy 166）；14 个英文对比页（如 `/compare/png-vs-jpg/`）meta description 与 `Article` JSON-LD description 在 `slice(0, 160)` 处截断单词（末尾如 `... compression an`）。
- 改动：新增 `lib/meta-description.ts` 的 `clampMetaDescription`（优先完整句子，中文句号后不插空格；首句超长才按词/字符边界加 `…`）；用于 `app/(en)/learn/[term]/page.tsx`、`app/(zh)/[locale]/learn/[term]/page.tsx`、`components/pages/StaticPageContent.tsx`（`getStaticPageDescription`，页面可见正文不变）、`app/(en)/compare/[slug]/page.tsx`、`app/(zh)/[locale]/compare/[slug]/page.tsx`、`components/pages/ComparePageContent.tsx`（Article description）；新增 `lib/meta-description.test.ts` 4 项单元测试与 `public-content.integration.ts` 第 21 项断言（6 条代表路由 × 中英，description ≤160 且以句号/问号/叹号收尾）。
- 验收：全量 442 路由扫描 description >160 为 0、无重复；`page_checks.py` 不再报 `meta-description-too-long`；对比页 description 完整句收尾；单元测试 149 项通过；集成 22 项通过。

### O30（P2，提交 `1037f1d`）隐私政策与条款页结构化数据

- 问题：`/privacy/`、`/terms/`（中英）缺少 `BreadcrumbList` 与 `WebPage`；Glossary/Compare `Article` 无可信日期来源；HowTo 296 / FAQPage 404 按 2026 规则保留评估。
- 改动：`components/seo/JsonLd.tsx` 新增 `webPageSchema`；`components/pages/StaticPageContent.tsx` 为 privacy/terms 输出同语言 `BreadcrumbList` 与 `WebPage`（与可见面包屑一致），About/Contact 保持原有 AboutPage/ContactPage + Organization；不编造 `datePublished`/`dateModified`，HowTo/FAQPage 保持现状；`public-content.integration.ts` 新增第 22 项断言（中英 4 页 BreadcrumbList/WebPage/URL）。
- 验收：全量 442 路由 JSON-LD 均可解析，`BreadcrumbList` 增至 440、`WebPage` 4；集成测试 22 项通过；`verify:seo` 通过。

### O32（P2，提交 `c4552d8`）robots.txt 显式放行 Claude-SearchBot / Claude-User

- 改动：`public/robots.txt` 在搜索类爬虫放行区新增 `User-agent: Claude-SearchBot`、`User-agent: Claude-User` 的 `Allow: /`，注释说明不改变 `ClaudeBot` 训练拦截；`lib/cdn-optimization.test.ts` 将两者加入 `allowedAgents` 并继续断言 `ClaudeBot`/`anthropic-ai` 禁止。
- 验收：`npx tsx --test lib/cdn-optimization.test.ts` 6 项通过；`agentic_check.py` 搜索类爬虫未禁止。

## 第 7 轮回归验证

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：149 项通过（新增 4 项 meta-description 测试）。
- 集成测试（本地生产构建 `127.0.0.1:3199`）：`public-content` 22 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无告警（先删除旧 `.next` 后重建，`.next` 约 211 MB）；`git diff --check`：通过。
- 全量 sitemap 扫描（442 条）：0 issues；description >160 为 0；`llms.txt`/`llms-full.txt` 重新生成且链接有效。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；121 条代表路由 × 2 视口（242 次加载）无溢出、无 console 警告/page error/预期外网络失败，仅 404 文档自身 console 记录 10 次；a11y 基本检查全通过。
- `seo-drift`：`/`、`/zh/`、`/tools/percentage-calculator/` 0 Critical / 0 Warning / 1 Info；`/learn/what-is-png/` 0 Critical / 1 Warning（预期 `meta_description_changed`）+ 1 Info。
- O16：`/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常页 +0（`[Blocked]`）；O18 五个文件行数未变。

## Preview 候选与验收

- Preview 候选：`dpl_GsJA7VtEPHEeDSRfTFp44S4zYfrS`（`https://toolconv-landing-5oaf5jc5z-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz`（Vercel CLI 69.5.0）生成，状态 READY、environment preview、`deploymentProtection: vercel_authentication`，创建时间约 `2026-12-21T10:51Z`，源码对应本地代码提交 `c4552d8`（其后仅文档与记录提交）；未执行 `vercel --prod`，未修改生产 alias/域名/部署配置（当前生产仍为 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`）。
- 本轮环境到 `*.vercel.app` 的 HTTPS 直连返回 `SSL_ERROR_SYSCALL`（`vercel curl --deployment` 同受网络限制），未能在本会话完成 Preview 线上复核；本地生产构建（`127.0.0.1:3199`）已按上表完成全部验收，Preview 待外部网络访问或下一轮复核。

## 下一轮建议与未完成项

- 未完成项：O16（`[Blocked]`，Next 上游/平台日志核对）、O18（五个 >1000 行存量模块拆分，逐字比对回归）、O31（标题/短描述启发式，结合真实点击率数据再决定）、O34（P1：data/web 工具说明与工作区能力对齐，下一轮首位）、O35（删除重复 `json-to-csv` 内容并纳入 O34 重写）、O36（媒体工作区首次 FFmpeg 引擎下载约 32 MB 提示）、O37（agentic 可选 Content-Signal/Markdown/WebMCP 评估）。
- 下一轮建议：优先执行 O34（至少完成 UTM、Meta Tag、JSON to CSV、JSON Diff 四条样板并扩展能力核对测试），同步清理 O35 重复定义；随后处理 O36 首屏下载提示；Preview 候选请通过外部网络重新 `vercel curl --deployment` 核对或由所有者验收后另行授权生产发布。

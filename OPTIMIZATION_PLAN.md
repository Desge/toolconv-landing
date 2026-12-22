# toolconv.com 根站优化清单（Round 1–Round 10）

审计基线：`f90726b`（Round 1 分支 `fix/toolconv-root-optimize-round1`）→ `72e3b6a`（Round 2 基线，分支 `fix/toolconv-root-optimize-round2`，2026-12-18 本地生产预览 `127.0.0.1:3197`）。
执行规则：按 P0 → P1 → P2 顺序，每轮最多执行 5 项；其余项保留在清单中等待后续轮次。

## Round 2 复测与增量巡检结果（2026-12-18，基线 `72e3b6a`）

- 仓库校验：`npm run lint` 通过；单元测试 135 项通过；`scripts/public-content.integration.ts` 13 项、`scripts/html-lang.integration.ts` 4 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment` 通过；`smoke-test.js` 18 项通过 / 0 失败。
- O6–O14 逐项复测：均仍然存在，无「不再存在」项；其中 O7、O11、O12 的现状描述已按复测结果修正，见各条。
- 增量巡检：`next build` 通过，剩余已知 workspace root 警告（O10）；浏览器 Chrome（桌面 1280px + 移动 390px 各 44 条代表路由）无控制台错误/警告、无网络失败、无横向溢出、`<h1>` 均为 1、图片均有 alt、链接/按钮均有可访问名称；`/zh/does-not-exist/` 与 `/zh/tools/unknown-tool/` 服务端仍为 `lang="en"`（O11）。
- 新发现：O15（AU 计算器控件无可访问名称）、O16（未知动态子路径服务端日志打印 `NoFallbackError` 堆栈）、O17（基础安全响应头缺失与 `X-Powered-By` 暴露）。
- 本轮执行：O6、O7、O8、O15、O9（按 P0 → P1 → P2 取前 5 项）；O10–O14、O16–O17 保留待后续。

## Round 3 复测结果（2026-12-18，基线 `3f6ac53`，分支 `fix/toolconv-root-optimize-round3`）

- 仓库校验基线：`npm run lint` 通过；单元测试 136 项通过；`scripts/public-content.integration.ts` 16 项、`scripts/html-lang.integration.ts` 4 项、`scripts/catalog-payload.integration.ts` 3 项通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment` 通过；`smoke-test.js`（Chrome）20 项通过 / 0 失败。
- O10–O13 逐项复测：均仍然存在。O10：`npm run build` 与 `npm run start` 仍输出 `Next.js inferred your workspace root` 警告；O11：`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/` 服务端仍为 `<html lang="en">`，无导航/页脚/搜索入口；O12：`tsc --noEmit --noUnusedLocals --noUnusedParameters` 仍报 12 处未使用项，`components/au/ProductGuide.tsx`、`MiniCalculator.tsx`、`components/calculator/EOFYSavingsCalculator.tsx`、`WFHDeductionCalculator.tsx` 无页面引用，`messages/*.json` 与 `public/messages/*.json` 重复且 6 个语言文件不在 `LOCALES`；O13：`/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/` 共 10 条路由 `application/ld+json` 数量均为 0。
- 本轮执行：O10、O11、O12、O13（按顺序逐项提交与验证）。
- 增量巡检：未发现新增 P0/P1 问题；O14、O16、O17 仍存在并保留待后续（O16 的未知动态子路径 `NoFallbackError` 服务端日志在本次 404 巡检中仍可见）。

## Round 4 复测与增量巡检结果（2026-12-19，基线 `7b2a4e6`，分支 `fix/toolconv-root-optimize-round4`）

- 仓库校验基线：`npm run lint` 与 `tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 136 项通过；`scripts/public-content.integration.ts` 17 项、`scripts/html-lang.integration.ts` 5 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment` 通过；`smoke-test.js`（Chrome）20 项通过 / 0 失败。
- 构建与运行：`npm run build` 通过，无 workspace root 警告、无构建告警；本地预览端口 3197 被其它工作区进程占用，使用 `127.0.0.1:3198` 并通过 `VERIFY_BASE_URL` 指定。
- 浏览器巡检：Chrome 桌面 1280px 与移动 390px 各 46 条代表路由（含工具、目录、对比、术语、AU/US、About/Contact、中英未知 404），除 404 文档本身的预期资源 404 控制台消息外无 console 报错/警告、无网络失败、无横向溢出、`<h1>` 均为 1、图片均有 alt、链接/按钮均有可访问名称、表单控件 0 个未命名；320/360/390px 额外窄屏与菜单展开检查无溢出、菜单未越界。
- 全量 sitemap 扫描：442 条路由全部 200，`lang`、canonical、`<title>`、description、`<h1>`=1、JSON-LD 可解析、无 localhost 泄漏均正常。
- O14、O16、O17 逐项复测：均仍然存在。O16 复现日志与根因定位见该条；O17 基线响应含 `X-Powered-By: Next.js` 且缺少基础安全头。
- 新发现：O18（部分存量源码模块超过 1000 行维护上限）、O19（API 请求体完整读取后才做大小校验）、O20（远程检查限流 IP 提取直接信任 `x-forwarded-for` 首段，待确认托管平台头覆盖行为）。
- 本轮执行：O14、O17（逐项提交并验证）；O16 评估后标 `[Blocked]`；O18–O20 保留待后续。

## Round 5 复测与增量巡检结果（2026-12-19，基线 `46a4751`，分支 `fix/toolconv-root-optimize-round5`）

- 仓库校验基线：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 136 项通过；`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 6 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment` 通过；`smoke-test.js`（Chrome）20 项通过 / 0 失败。
- 构建与运行：基线通过 `cp -al` 复用同锁文件工作区 `toolconv-root-opt4/node_modules`（未执行 `npm ci`）；`npm run build` 通过，无 workspace root 警告与构建告警（`.next` 约 210 MB）；本地预览 `127.0.0.1:3198`（3197 被其它工作区占用）并通过 `VERIFY_BASE_URL` 指定。
- 浏览器巡检：Chrome 桌面 1280px 与移动 390px 各 43 条代表路由（含中英工具、目录、对比、术语、AU/US、About/Contact 与中英 404）无 console 报错/警告、无预期外网络失败、无横向溢出、`<h1>` 均为 1、图片均有 alt、链接/按钮均有可访问名称、表单控件 0 个未命名、404 均为完整服务端外壳；768/1024px 与 320/360/390px 窄屏无溢出，菜单展开位于视口内。
- 全量扫描：442 条 sitemap 路由全部 200，`lang`、canonical、`<title>`、description、`<h1>`=1、JSON-LD 可解析，无 localhost 泄漏（仅 `qr-code-scanner` 文案合法提及 `localhost`）；296 条中英工具页均含 SSR `#tool-workspace`。
- 遗留项复测：O14、O17 已完成项保持有效（页脚三入口可见、4 个安全头存在且无 `X-Powered-By`、`/en/about` 单跳 308、404 缓存策略不变）；O16、O18、O19、O20 均仍然存在。O16 请求 `/tools/unknown-tool/`、`/does-not-exist/` 各使 `NoFallbackError` 计数 +1、正常页 +0；O18 五个存量模块仍超过 1000 行（2379/1247/1075/1165/1661）；O19 两个 API 仍在完整读取请求体后才判断大小；O20 轮换 `x-forwarded-for` 可绕过单 IP 限流（Vercel 文档说明平台会覆盖 X-Forwarded-For 且提供 `x-vercel-forwarded-for`/`x-real-ip`）。
- 新发现：O21（中文工具工作区的处理错误、数据类工具结果摘要与提示仍显示英文）、O22（多数工具工作区的错误提示缺少 `role="alert"` 实时播报语义）。
- 本轮执行：按优先级执行 O21（P1）、O19、O20、O22（P2）；O18 保留待后续。
- 说明：本地 `next start` 在大小写不敏感文件系统上请求大小写变体会写入同一预热缓存路径，复验大写路径需在 Vercel Preview（大小写敏感环境）进行；最终回归前重新构建。

## Round 6 复测与增量巡检结果（2026-12-20，基线 `0916c84`，分支 `fix/toolconv-root-optimize-round6`）

- 仓库校验基线：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 145 项通过；`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment` 通过；`smoke-test.js`（Chrome）22 项通过 / 0 失败（执行时点早于本轮新增断言）。
- 构建与运行：通过 `cp -al` 硬链接复用同锁文件工作区 `toolconv-root-opt5/node_modules`（未执行 `npm ci`）；`npm run build` 通过，无 workspace root 警告与构建告警；本地预览 `127.0.0.1:3198`（3197 仍被其它工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。磁盘紧张，后续构建前先删除本地 `.next` 再重建。
- claude-seo 技能审计（`claude-seo doctor --json` ready；本会话无 seo-* 子代理，按 `seo-audit` + `seo-technical` / `seo-content` / `seo-schema` / `seo-sitemap` / `seo-images` / `seo-hreflang` / `seo-geo` / `seo-page` / `seo-drift` 流程在本会话执行；仅免费/本地脚本，审计产物在 `/tmp/toolconv-r6/`，未入库）：
  - 静态与全量路由：`crawl_site.py` 抓取 221 页（`crawl_complete=true`、`errors_count=0`）；自写全量扫描复核 442 条 sitemap 路由全部 200，`lang` 与路径一致、canonical 自指向、`hreflang` 自引用与 en/zh/x-default 互返、无重复 title/description、JSON-LD 均可解析、`<h1>` 均为 1；`llms.txt` 159 条与 `llms-full.txt` 148 条 `toolconv.com` 链接全部 200；`robots.txt` 允许搜索类爬虫、拦截训练类爬虫；`/sitemap.xml` 索引 7 个子地图 442 条 URL，按设计省略 `lastmod`（`lib/sitemaps.test.ts` 约束）；`transport_check` 确认 TLS1.3 证书有效（剩余 63 天、覆盖 www），基础安全头与 Static Cache-Control 由集成测试巡检保持。
  - `page_checks.py` 代表路由（28 条）：`canonical-points-elsewhere` 与 `hreflang-missing-self` 仅因本地 `127.0.0.1:3198` 与正式域名 canonical 不同产生，按正式域名复核无问题；真实启发式发现为 `title-too-short`（多为 `工具名 | toolconv` 简洁标题）、`meta-description-too-long`（术语页 300–369 字符等）与 `/contact/` 的 `thin-content`（联系页属正常），见 O29/O31。
  - SEO 发现分级（均用本站代码与实测数据复核）：Critical 0；High 2 类（O23 移动端横向溢出、O24/O28 工具说明与真实实现不符，影响可用性与 E-E-A-T）；Medium 4 类（O25 中文无效行错误仍英文、O26 SearchAction 目标未支持 `?q=` 与搜索键盘焦点、O27 非法文件静默无反馈、O29 26 条路由 description >160 字符）；Low 3 类（O30 结构化数据一致性与富结果类型、O31 标题/短描述长度启发式、O32 robots.txt 对 `Claude-SearchBot`/`Claude-User` 仅靠通配符允许未显式列出）。
  - 图片（`seo-images` / `parse_html.py --probe-images`）：站点为内联 SVG 图标体系，唯一 `<img>` 为 Open Graph 预览卡片图，原为 `alt=""` 且跨域加载本站默认 `og-image.png`；O24 改为同源预览并补描述性 alt。`public/og-image.png` 57,770 B（1200×630 PNG）、`favicon.ico` 3,079 B，均小于 200 KB；无内容图片缺 alt。
  - 内容质量（`content_quality.py`）：`/` 91、`/tools/percentage-calculator/` 92、`/au/eofy-work-purchase-guide/` 91、`/tools/` 86、`/compare/png-vs-jpg/` 80、`/learn/what-is-png/` 76、`/zh/` 75（中文按 CJK tokenizer 计分偏低）；未检出填充词、AI 模板短语或不可见 Unicode 水印。
  - GEO / AI 可发现性（`seo-geo`）：robots.txt 显式允许 Googlebot、Bingbot、Applebot、DuckDuckBot、OAI-SearchBot、ChatGPT-User、PerplexityBot，显式拦截 GPTBot、Google-Extended、ClaudeBot、CCBot、Bytespider 等训练/高消耗爬虫；`llms.txt` 与 `llms-full.txt` 存在且链接全有效；关键正文与 JSON-LD 均服务端渲染；`Claude-SearchBot`/`Claude-User` 目前由 `User-agent: *` 放行，见 O32 低优先级细化建议。
  - SEO Drift（`drift_baseline` / `drift_compare --skip-cwv`）：对 `/`、`/zh/`、`/tools/percentage-calculator/`、`/learn/what-is-png/` 在改动前建立基线；改动后比较均为 17 条规则 0 Critical / 0 Warning / 1 Info（仅 `content_hash_changed`，因栅格类名与全局样式变化导致 HTML 哈希变化，title/description/canonical/H1/JSON-LD/状态码均无漂移）。
- 浏览器巡检：Chrome 桌面 1280px 与移动 390px 各 93 条代表路由（工具、目录、分类、对比、术语、AU/US、About/Contact/隐私/条款、中英 404）无预期外 console 报错/警告、无网络失败（仅 404 文档自身 404 响应）、无横向溢出、`<h1>` 均为 1、图片均含 alt、链接/按钮可访问名称完整、表单控件无未命名；93 处 small-target 启发式均为正文内联链接/面包屑/`sr-only` 跳转链接（WCAG 2.2 内联链接豁免）。全量 296 条工具页在 390px 与 320px 视口扫描（等待 250ms）横向溢出 0、console 错误 0；全量 442 条路由在 390px 与 320px（884 次加载）横向溢出 0、console 错误 0。
- 遗留项复测：O16 仍存在，最终构建日志计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，用户侧仍为正确 404 完整全局文档，维持 `[Blocked]`；O18 仍存在，五个存量模块行数为 `PdfToolWorkspace.tsx` 2,433、`ImageToolWorkspace.tsx` 1,250、`QrToolWorkspace.tsx` 1,076、`lib/pdf-processing.ts` 1,165、`data/tools-registry.ts` 1,661，保留待后续；O14/O17/O19/O20/O21/O22 已完成项保持有效（`public-content`、`html-lang`、`root-host` 与浏览器回归通过）。
- 新发现与执行：O23、O24、O25、O26、O27 已按 P1 → P2 执行并逐项提交；O28–O32 已登记待后续。

## Round 7 复测与增量巡检结果（2026-12-21，基线 `3f5c79f`，分支 `fix/toolconv-root-optimize-round7`）

- 基线重置：`git fetch origin fix/toolconv-root-optimize-round6 && git reset --hard 3f5c79f3b890d93c9047b77625ab2e0423231651`（第 6 轮生产部署 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` 对应基线）；新建分支 `fix/toolconv-root-optimize-round7`。工作区通过 `cp -al` 硬链接复用同锁文件工作区 `../toolconv-root-opt6/node_modules`（`package-lock.json` SHA-256 一致 `9064426e…`，未执行 `npm ci`）；本地预览 `127.0.0.1:3199`（3197 被 `toolconv-root-opt2`、3198 被其它工作区占用）。
- 仓库校验基线（改动前）：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 145 项通过；`scripts/public-content.integration.ts` 19 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由）通过；`npm run build` 通过、无构建告警（`.next` 约 211 MB）；`smoke-test.js`（Chrome，`~/.npm/_npx` 缓存 Playwright 1.61.1）26 项通过 / 0 失败。
- claude-seo 审计（`claude-seo doctor --json` ready；本会话无 seo-* 子代理，按 seo-audit / seo-technical / seo-content / seo-schema / seo-sitemap / seo-images / seo-hreflang / seo-geo / seo-page / seo-drift 流程在本会话执行；仅免费/本地脚本，审计产物在 `/tmp/toolconv-r7/`，未入库）：
  - 全量路由复核（自写脚本抓取 442 条 sitemap 路由）：全部 200；`lang` 与路径一致；canonical 自指向；`hreflang` en/zh/x-default 自引用、互返且目标均在 sitemap；无重复或缺失 title/description；`<h1>` 均为 1；JSON-LD 全部可解析且无 noindex/`__next_error__`；改动前 description >160 共 22 条（20 个英文术语页 298–369、about 223、privacy 166），另有 4 个英文对比页在 160 字符处硬截断单词（见 O33）。
  - `crawl_site.py`（本地 `--max-pages 500 --max-depth 8`）抓取 221 页：`crawl_complete=true`、`errors_count=0`、`robots_status=ok`、无重复标题/描述、无缺失标题/描述；`sitemap_discovery.py --expand`：本地 `/sitemap.xml` 为合法 sitemapindex、7 个子地图 442 条 URL（robots.txt 声明的 `https://toolconv.com/sitemap.xml` 在本地被安全策略拒绝，属预期）；`llms.txt` 159 条与 `llms-full.txt` 148 条 `toolconv.com` 链接去重 159 条本地全部 200。
  - `page_checks.py` 代表路由（23 条）：除本地 host 与正式 canonical 不一致造成的 `canonical-points-elsewhere`/`hreflang-missing-self` 假阳性外，真实启发式发现为 `title-too-short`（344 条，多为 `工具名 | toolconv` 自动标题）、`meta-description-too-long`（22 条 >160，另有 4 条对比页硬截断）、`/contact/` `thin-content`（联系页正常）与 `title>60`（4 个 AU 指南页 61–70 字符，见 O31）。
  - 结构化数据全量扫描：`BreadcrumbList` 436（缺 `/`、`/zh/`、`/privacy/`、`/zh/privacy/`、`/terms/`、`/zh/terms/`）、`Article` 72（Glossary 20×2 + Compare 16×2，缺可靠日期来源与 `image`）、`HowTo` 296、`FAQPage` 404、`SoftwareApplication` 318、`CollectionPage`/`ItemList` 28、`Organization` 74、`WebSite` 2；无 Critical/High 结构化数据错误。按 seo-schema 规则：Google 已停止 HowTo 富结果（2023-09）与全站 FAQPage 富结果（2026-05-07），现有标记保留无害，不新增、不编造日期/评分（见 O30）。
  - 内容质量（`content_quality.py`）与图片（`parse_html.py --probe-images`）：首页无内容 `<img>`（内联 SVG 图标体系）；`public/og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B；未检出填充词、AI 模板短语或不可见 Unicode 水印（上轮代表页得分 75–92）。
  - 安全与传输：`transport_check.py https://toolconv.com/` 显示 TLS 1.3、证书有效（剩余 58 天、签发 Google Trust Services、SAN 覆盖 `toolconv.com` 与 `*.shots.toolconv.com`，未覆盖 www）；HTTP 头检查受环境代理（127.0.0.1）限制未由脚本取回，由本地 curl 实测 4 个基础安全头齐全、无 `X-Powered-By`；本地 `/`、`/zh/`、工具页 Cache-Control `s-maxage=31536000`，404 `private, no-cache, no-store, max-age=0, must-revalidate` + `<meta name="robots" content="noindex">`，`/robots.txt`、`/sitemap.xml`、`/llms.txt` 与静态资源缓存规则与上轮一致。
  - GEO / agentic：`robots.txt` 显式放行 Googlebot/Bingbot/Applebot/DuckDuckBot/OAI-SearchBot/ChatGPT-User/PerplexityBot 等，显式拦截训练类与高消耗爬虫；`Claude-SearchBot`/`Claude-User` 改动前仅由通配符放行（O32）；`agentic_check.py` P0 检查 3/3 通过，P1 仅 info（未声明 `Content-Signal`、无 `Accept: text/markdown`/`.md` 对等交付），P2/P3 的 webmcp 与 well-known 多为 NA（见 O37）。
  - 能力文档抽查：复测 O28 确认 `data/tool-content.audio.ts`、`video.ts`、`convert.ts`（`video-to-gif`/`gif-to-video`）与 `qr.ts` 大量说明与 `MediaToolWorkspace` / `QrToolWorkspace` 实际控件、输出格式和限制不符，范围较上轮扩大（除 bulk QR、QR scanner 外，Wi-Fi/vCard/Email/SMS/Phone/Calendar/QR-with-logo/Barcode/GS1/Printable labels 也存在未实现能力描述）；另抽查发现 `data/tool-content.web.ts` 与 `data/tool-content.data-video.ts` 中 UTM Builder、Meta Tag Generator、JSON to CSV、JSON Diff 等条目存在同类偏差（O34），`json-to-csv` 还在两个内容文件重复定义并被覆盖（O35）。
  - SEO Drift：改动前对 `/`、`/zh/`、`/tools/percentage-calculator/`、`/learn/what-is-png/` 建立基线；改动后 `/`、`/zh/`、`/tools/percentage-calculator/` 为 17 条规则 0 Critical / 0 Warning / 1 Info（仅 `content_hash_changed`）；`/learn/what-is-png/` 为 0 Critical / 1 Warning（预期内 `meta_description_changed`，O29 按句界精简 description）+ 1 Info。
- 浏览器巡检：Chrome 桌面 1280px 与移动 390px 各 121 条代表路由（静态/索引、分类、工具、转换、对比、学习、AU/US、中英 404）共 242 次加载：无横向溢出（scrollWidth ≤ viewport）、`<h1>` 均为 1、`lang` 与路径一致、无缺失 alt、无未命名链接/按钮/表单控件、无 console 警告、无 page error、无预期外网络失败；仅 5 条 404 路由各自产生预期的文档 404 console 记录（10 次加载）；small-target 启发式均为正文内联链接/面包屑/`sr-only` 跳转链接（WCAG 2.2 内联链接豁免）。
- 遗留项复测：O16 仍存在，最终构建日志：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0（`NoFallbackError` 2 条），用户侧为正确 404 完整全局文档，维持 `[Blocked]`；O18 仍存在，五个存量模块行数：`PdfToolWorkspace.tsx` 2,433、`ImageToolWorkspace.tsx` 1,250、`QrToolWorkspace.tsx` 1,076、`lib/pdf-processing.ts` 1,165、`data/tools-registry.ts` 1,661，保留待后续；O28/O29/O30/O32 复测确认存在并按本轮执行；O31 复测仍为 title<30 344、title>60 4、desc<70 200，不批量盲改。
- 新发现与执行：O33–O37 已登记；本轮按 P1 → P2 执行 O28、O29、O30、O32、O33（5 项），O34–O37 待后续；O16 维持 `[Blocked]`，O18、O31 保留待后续。

## Round 8 复测与增量巡检结果（2026-12-21，基线 `ab1d697`，分支 `fix/toolconv-root-optimize-round8`）

- 基线重置：`git fetch origin fix/toolconv-root-optimize-round7 && git reset --hard ab1d697ede15dbe33d7fdf3d53d079ed228d3000`（第 7 轮候选分支 tip，含 O28–O33 与更新后的清单；当前生产仍为第 6 轮 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`）；新建累积分支 `fix/toolconv-root-optimize-round8`。工作区通过 `cp -al` 硬链接复用同锁文件工作区 `../toolconv-root-opt7/node_modules`（`package-lock.json` SHA-256 `9064426e…` 一致，未执行 `npm ci`）；Node.js `v24.23.0`；本地生产预览 `127.0.0.1:3199`（3197/3198 被其它工作区占用）。审计产物在 `/tmp/toolconv-r8/`，未入库。
- 仓库校验基线（改动前）：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 149 项通过；`scripts/public-content.integration.ts` 22 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过；`npm run build` 通过、无告警（`.next` 约 210 MB）；`smoke-test.js`（Chrome，Playwright 1.61.1）26 项通过 / 0 失败。
- claude-seo 审计（`claude-seo doctor --json` ready；本会话无 seo-* 子代理，按 seo-audit / seo-technical / seo-content / seo-schema / seo-sitemap / seo-images / seo-hreflang / seo-geo / seo-agentic 流程在本会话执行；仅免费/本地脚本）：
  - 全量路由复核（自写脚本，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致；canonical 均自指向；`hreflang` en/zh/x-default 自引用、互返且目标在 sitemap；title/description 无重复无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex/`__next_error__`；`desc_len>160` 为 0；`title<30` 344 条、`title>60` 4 条（4 个 AU 指南页 61–70 字符）、`desc<70` 200 条（见 O31）。
  - `page_checks.py` 代表路由（23 条，`--base-url https://toolconv.com` 规避本地 host 假阳性）：仅 `title-too-short`（11 条代表路由）与 `/contact/` `thin-content`（联系页正常），无 `meta-description-too-long`；与第 7 轮一致。
  - 结构化数据与 sitemap/robots：`BreadcrumbList` 440、`WebPage` 4、`AboutPage`/`ContactPage` 2、`CollectionPage`/`ItemList` 28、`SoftwareApplication`/`Offer` 318、`HowTo` 296、`FAQPage` 404、`Article` 72、`Organization` 74、`WebSite` 2；无 Critical/High 错误；sitemapindex 7 个子地图 442 条 URL 全部 200；robots.txt 搜索类爬虫显式放行（含 `Claude-SearchBot`/`Claude-User`）、训练类拦截。
  - 图片与内容质量：首页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系），`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B；`content_quality.py` 代表页得分 72–91（首页 91、工具页 76–82、about 72 仅有 `low-density`/`thin-content` 提示，属短说明页预期）；未检出填充词或 AI 模板短语。
  - 安全与传输：本地 `curl -sI` 显示 4 个基础安全头（`X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`）齐全、无 `X-Powered-By`；HTML `Cache-Control: s-maxage=31536000`，404 `private, no-cache, no-store, max-age=0, must-revalidate` + noindex；`transport_check.py https://toolconv.com/` 与 `sitemap_discovery.py` 受环境代理/Cloudflare 403 与 URL 安全策略限制无法由脚本直连（与第 7 轮相同限制），由本地构建与全量扫描复核。
  - GEO / agentic：`agentic_check.py` 对 localhost 与生产均因 URL 安全策略/代理限制被拒（与第 7 轮相同）；沿用第 7 轮结果与本地 robots/llms 文件核对：P0 3/3 通过，P1 仅 info（`Content-Signal`、Markdown 对等交付），WebMCP/well-known 多为 NA（O37）。
  - 能力文档审计：逐条核对 `data/tool-content.web.ts`、`data/tool-content.data-video.ts`、`data/tool-content.convert.ts` 与 `components/tools/web/WebToolWorkspace.tsx`、`components/tools/data/DataToolWorkspace.tsx`、`components/tools/media/MediaToolWorkspace.tsx`、`lib/web-processing.ts`、`lib/data-processing.ts`、`lib/web-remote-checks.ts`：web.ts 14 条中 11 条存在未实现能力声明（UTM 小写/警告/解码预览/批量导出；Meta 标签 viewport/charset/Twitter/导出文件；robots 报告 crawl-delay/sitemap/常见错误；sitemap 解压/跟随索引/lastmod/50k 限制；hreflang 自动自引用/回链检查/zh-Hans；redirect 5 跳阈值/循环检测/meta-refresh；SSL 评分/密钥/协议；IPv6/通配符/反向定径/拆分；JWT 多种算法/nbf/可读时间戳/十六进制签名；UUID v7/nil/格式选项/重复检测；哈希文件输入/SHA-1/MD5/base64/多算法），`open-graph-preview` 仅图片 URL 可选性措辞需微调，`http-header-checker`、`dns-lookup` 已准确；data-video.ts 12 条中 10 条存在偏差（json-diff 左右编辑器/LCS/按键对齐/开关/HTML 报告；csv-viewer 虚拟化网格/排序过滤/拖拽；csv-split 多模式/ZIP；csv-merge 多文件上传/SQL 连接/列并集；csv-remove-duplicates 列子集/大小写/保留末次/被删行下载；xml-formatter DOMParser/CDATA/行列；yaml-validator YAML 1.2/锚点/多文档/类型面板；sql-formatter 分词器/方言/大小写选项；regex-tester 高亮/替换预览/标志复选框；unix-timestamp-converter 时区/相对时间/分量拆解），`json-formatter-validator`、`video-compress` 已准确；convert.ts 中 `json-to-csv`、`json-to-xml`、`xml-to-json`、`json-to-yaml`、`yaml-to-json` 同样存在未实现能力声明，`csv-to-json` 已准确；`json-to-csv` 在 data-video 与 convert 重复定义（O35）；另发现 `DataToolWorkspace` 对所有数据工具统一显示「缩进」下拉框但多数工具忽略，`json-to-yaml` 统计仍显示所选缩进值（O38）。
- 浏览器巡检（Chrome，桌面 1280px + 移动 390px，各 121 条代表路由共 242 次加载）：无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>` 均为 1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 5 条 404 路由各自产生预期的 404 console 记录（10 次加载）。
- 遗留项复测：O16 仍存在（最终构建日志：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，用户侧仍为正确 404 完整全局文档，维持 `[Blocked]`）；O18 仍存在（`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661）；O31 复测仍为 `title<30` 344、`title>60` 4、`desc<70` 200，本轮评估不批量盲改；O34/O35/O36 确认并按本轮执行；O37 复测为可选 info 项，本轮评估不启用。
- 新发现与执行：O38 已登记待后续；本轮执行 O34（P1）、O35（P2，先清理重复条目作为 O34 重写前提）、O36（P2）；O31/O37 完成评估保留待后续；O16 维持 `[Blocked]`，O18、O38 保留待后续。

## Round 9 复测与增量巡检结果（2026-12-21，基线 `935c175`，分支 `fix/toolconv-root-optimize-round9`）

- 基线重置：`git fetch origin fix/toolconv-root-optimize-round8 && git reset --hard 935c1759edc8f5f82d16eccbe3a204285dcf36aa`（第 8 轮候选分支 tip，含 O28–O36 与更新后的清单；当前生产仍为第 6 轮 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`）；新建累积分支 `fix/toolconv-root-optimize-round9`。工作区通过 `cp -al` 硬链接复用 `../toolconv-root-opt8/node_modules`（`package-lock.json` SHA-256 `9064426eb2e3192871143c91aea8dafd4166b66d233f6cc0c483270593cbf927` 一致，未执行 `npm ci`）；Node.js `v24.23.0`；本地生产预览 `127.0.0.1:3200`（3197/3198/3199 被其它工作区占用）。审计产物在 `/tmp/toolconv-r9/`，未入库。
- 仓库校验基线（改动前）：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 152 项通过；`scripts/public-content.integration.ts` 24 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过；`npm run build` 通过、无告警（`.next` 约 210 MB）；`smoke-test.js`（Chrome）26 项通过 / 0 失败。
- claude-seo 审计（`claude-seo doctor --json` ready；按 seo-audit / seo-technical / seo-content / seo-schema / seo-sitemap / seo-images / seo-hreflang / seo-geo / seo-agentic 流程在本会话执行；仅免费/本地脚本）：
  - 全量路由复核（自写脚本，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致；canonical 自指向；`hreflang` en/zh/x-default 自引用、互返且目标在 sitemap；title/description 无重复无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex/`__next_error__`；`desc_len>160` 为 0；`title<30` 344、`title>60` 4、`desc<70` 200（O31 同第 8 轮）。改动前另发现 `/compare/heic-vs-jpg/` 英文描述在 160 字符处以词边界截断为 `the…`（且含 `Apple's` 转义后 161 字符，O40）。
  - `page_checks.py`（23 条代表路由，`--file` + `--base-url https://toolconv.com` 规避本地 host 假阳性）：仅 `title-too-short`（11 条代表路由）与 `/contact/` `thin-content`（联系页正常），无 `meta-description-too-long`；`/convert/json-to-yaml/`、`/tools/sql-formatter/` 仅 `title-too-short`；`/compare/heic-vs-jpg/` 仅 `thin-content`。
  - 结构化数据与 sitemap/robots：`BreadcrumbList` 440、`WebPage` 4、`AboutPage`/`ContactPage` 2、`CollectionPage`/`ItemList` 28、`SoftwareApplication` 318、`HowTo` 296、`FAQPage` 404、`Article` 72、`Organization` 6、`WebSite` 2；无 Critical/High 错误；sitemapindex 7 个子地图 442 条 URL 全部 200；robots.txt 搜索类爬虫显式放行（含 `Claude-SearchBot`/`Claude-User`）、训练类拦截。
  - 图片与内容质量：首页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系）；`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B、`/ffmpeg/ffmpeg-core.wasm` 32,129,114 B（gzip 10,195,750 B）、`ffmpeg-core.umd.js` 114,673 B；`content_quality.py` 代表页 72–91，改动后 `/convert/json-to-yaml/` 79（英文）/ 75（中文，`low-density` 提示）、`/compare/heic-vs-jpg/` 84（`thin-content` 提示）、`/tools/sql-formatter/` 78，无填充词或 AI 模板短语。
  - 安全与传输：本地 `curl` 确认 4 个基础安全头齐全、无 `X-Powered-By`；HTML `Cache-Control: s-maxage=31536000`，404 `private, no-cache, no-store, max-age=0, must-revalidate` + noindex；`transport_check.py https://toolconv.com/` 读到 TLS 证书（`verified=true`、签发 Google Trust Services WE6、有效期至 2027-02-18），HTTP 头检查因环境代理 127.0.0.1 被 url_safety 拒绝（`headers-not-checked`，Info）；`agentic_check.py` 对生产与 localhost 均受 URL 安全策略/代理限制失败，沿用本地 `robots.txt`、`llms.txt`、`llms-full.txt` 复核（P0 通过、P1 仅 info，同第 7/8 轮）；`sitemap_discovery.py`/`crawl_site.py` 对 localhost 被 url_safety 拒绝，由自写全量扫描与本地集成测试复核。
  - SEO Drift：以改动前 `/tmp/toolconv-r9/seo/full-scan-baseline.json` 与改动后全量扫描逐条对比：442 条状态/`lang`/title/JSON-LD 类型计数完全一致，唯一内容变化为 `/compare/heic-vs-jpg/` 的 description（O40 预期内），0 issues。
  - 内容能力抽检（未核对类别 calculator / unit / Excel / image / pdf）：对比 `data/tool-content.{calc,unit,convert,image,pdf}.ts` 与 `CalcToolWorkspace.tsx`、`lib/calc-processing.ts`、`UnitConverterTool.tsx`、`lib/unit-conversions.ts`、`ExcelDataToolWorkspace.tsx`、`lib/excel-processing.ts`、`lib/image-processing.ts`、拆分后的 PDF 工具实现，发现大量与工作区能力不符的声明（新发现 O39，P1，下一轮首位执行）：
    - calc（9 条偏差）：`amortization-calculator` 声称完整摊还表/复制导出/额外还款，实际仅月供与首月拆分摘要；`date-difference-calculator` 声称“包含结束日期”开关与工作日/周末计数，实际无开关；`business-days-calculator` 声称“仅工作日”开关，实际固定排除周末；`add-subtract-days-calculator` 声称可选天/周/月/年单位、负偏移与工作日模式，实际仅加减选择与日历天数；`hours-calculator` 声称 12/24 小时切换与 AM/PM 输入，实际仅十进制小时字段；`discount-calculator` 声称叠加两次折扣、有效折扣与销售税开关，实际仅单个折扣 + 税率数值；`compound-interest-calculator` 声称可选定期追加投入并拆分本金/追加/利息，实际无 contributions 字段；`tdee-calculator` 声称目标预设，实际仅活动水平选择与固定 ±300 kcal 行；`running-pace-calculator` 声称比赛预设与 km/mi 单位切换，实际仅 distanceKm 输入。
    - unit（普遍偏差）：多条声称“点击结果复制/一键复制/可调小数精度”，`UnitConverterTool.tsx` 结果不可点击且无精度控件；`area-converter` 声称含中国亩、日本坪、韩国平，实际仅 m2/km2/cm2/ft2/yd2/acre/ha；`volume-converter` 声称含英制（UK）液量与 tbsp/tsp，实际仅 L/mL/m3 与美制 gallon/quart/pint/cup/fl oz；`data-storage-converter` 声称可切换 bit/byte 输出，实际仅 byte 前缀；`pressure-converter` 声称含 kgf/cm² 与 mmH₂O，实际仅 Pa/kPa/MPa/bar/psi/atm/mmHg。
    - convert 中 Excel 4 条：`excel-to-csv`/`excel-to-json` 声称支持 `.xls`、多工作表选择/导出 ZIP、公式缓存值、日期格式、UTF-8 BOM、分隔符与 50MB 上限，实际仅 `.xlsx` 第一张工作表（`lib/excel-processing.ts` 仅内联字符串单元格），无 BOM/分隔符/多表；`csv-to-excel` 声称自动检测分隔符/多表/样式，实际固定逗号单表；`json-to-excel` 声称扁平化+三种数组模式/样式，实际固定 `flattenRecord` 单表。
    - image：`image-crop` 声称拖拽裁剪手柄、方向键微调、九种预设与批量裁剪，实际仅数值 x/y/width/height 输入；`image-watermark` 声称九位置预设、批量模式、实时预览与 Logo 图片水印，实际仅 5 个位置、无图片水印与批量；`image-rotate` 声称任意角度滑块、EXIF 归一与批量旋转，实际仅 90/180/270 与水平/垂直翻转；`image-color-palette` 声称 k-means 聚类、HSL/CSS `:root` 导出，实际颜色分桶统计、仅 hex/rgb；`favicon-generator` 声称 192/512 PNG、多分辨率 `.ico`、manifest 与 ZIP，实际仅 `FAVICON_SIZES` PNG 列表；`screenshot-beautify` 声称 2× 导出与批量模式，实际单张、无 2× 开关。
    - pdf：`split-pdf` 声称缩略图条、拆分方案预览、多范围 ZIP 与页面选择器，实际仅模式按钮 + 文本范围/页码输入；`organize-pdf` 声称拖拽缩略图、多选、逐页旋转/复制、书签重写，实际仅页码序列文本与奇偶/倒序预设；`edit-pdf` 声称形状/高亮/自由绘制/白块/永久涂黑，实际仅文字批注；其余条目需下一轮逐条核对。
    - 以上仅做抽检登记，未在本轮重写（需逐条核对并同步中英说明、格式元数据与断言，按 O28/O34 单项闭环方式下一轮首位执行）。
- 浏览器巡检（Chrome，桌面 1280px + 移动 390px，149 条代表路由 + 5 条 404 共 308 次加载）：无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>` 均为 1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 404 路由产生预期 404 console 记录。
- 遗留项复测：O16 仍存在（最终构建日志：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，用户侧仍为正确 404 完整全局文档，维持 `[Blocked]`）；O18 仍存在（五个模块行数同上），本轮全部拆分完成；O31 复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，不批量盲改；O34/O35/O36 已完成项回归保持有效；O37 评估暂不启用；O38 确认并执行。
- 本轮执行：O38 → O18（五个模块逐项提交）→ O40（新发现小修）；O39 新登记 P1 待下一轮；O31/O37 评估后保留待后续；O16 维持 `[Blocked]`。

## Round 10 复测与增量巡检结果（2026-12-22，基线 `92c4ecb`，分支 `fix/toolconv-root-optimize-round10`）

- 基线重置：`git fetch origin && git reset --hard 92c4ecb`（第 9 轮生产部署 `dpl_JE4tdKrGwF3MuK93cpM7V989M4SC` 源码 tip，O28–O40 已进入生产），新建候选分支 `fix/toolconv-root-optimize-round10`。工作区通过 `cp -al ../toolconv-root-opt9/node_modules ./node_modules` 复用同锁文件依赖（未执行 `npm ci`）；Node.js `v24.23.0`；本地生产预览 `127.0.0.1:3200`（3197–3199 被其他工作区占用）。审计产物在 `/tmp/toolconv-r10/`，未入库；未执行 `vercel --prod`，未修改生产 alias/域名/部署配置。
- 仓库校验基线（改动前）：`npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；单元测试 154 项通过；`scripts/public-content.integration.ts` 25 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项通过；`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过；`npm run build` 通过、无构建告警（`.next` 约 207 MB）；`smoke-test.js`（Chrome）26 项通过 / 0 失败；`git diff --check` 通过。
- claude-seo 审计（`doctor --json`：`ready=true`、`mode=manual`、`browser_ready=false`；按 seo-audit / seo-technical / seo-content / seo-schema / seo-sitemap / seo-images / seo-hreflang / seo-geo / seo-page / seo-drift 流程执行；仅免费/本地脚本）：
  - 全量路由扫描（自写脚本 `full-scan.mjs`，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致；canonical 均为 `https://toolconv.com<path>`；hreflang en/zh/x-default 自引用、互返且在 sitemap；title/description 无重复无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex、无 `__next_error__`；`title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0、非句尾 0；结构数据计数与第 9 轮一致。
  - `page_checks.py`（23 条代表路由，`--file` + 精确页面 `--base-url`）：仅 `title-too-short`（Medium，自动短标题）与 `/contact/` `thin-content`（Medium，联系页正常），无 Critical/High；`/tools/json-to-yaml/` 为 308 到 `/convert/json-to-yaml/` 的别称，改以最终路由复核。
  - 结构化数据、sitemap、robots 与图片：根页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系），`WebSite` + `Organization`；`sitemap.xml` 7 个子地图 442 条 URL 全部 200；robots 显式放行 `Claude-SearchBot`/`Claude-User`，训练类 `ClaudeBot` 仍 `Disallow: /`；`llms.txt`、`llms-full.txt` 正常；`/og-image.png` 57,770 B、`/favicon.ico` 3,079 B；代表页 `content_quality.py` 根页 91，改写工具页 77–92，无 flags。
  - 安全与传输：本地响应 4 个基础安全头齐全、无 `X-Powered-By`；HTML `Cache-Control: s-maxage=31536000`；`transport_check.py https://toolconv.com/`：TLS `verified=true`、签发 `WE6`（HTTP 头检查因环境代理返回 `headers-not-checked` Info）；`agentic_check.py` 设置 `NO_PROXY=*` 后对生产 P0 3/3 通过、P1 3 pass + 2 info（`Content-Signal`、Markdown 对等交付）、P2 仅 `webmcp` info/NA；本地 URL 仍被脚本拒绝（target must be public），改用本地 `robots.txt`/`llms.txt` 复核。
  - SEO Drift：最终全量扫描与基线逐条对比 442 条状态/`lang`/title/description/canonical/`h1`/JSON-LD 0 差异，0 issues。
  - 内容能力审计：确认 O39 仍存在且范围比第 9 轮抽检更广——除 `calc` 23 条、`unit` 9 条、Excel 4 条、`image` 11 条、`pdf` 10 条外，`convert.ts` 中 10 条 PDF/Office 转换（`pdf-to-jpg`、`jpg-to-pdf`、`pdf-to-png`、`pdf-to-image`、`pdf-to-text`、`word-to-pdf`、`excel-to-pdf`、`pdf-to-ppt`、`pdf-to-excel`、`heic-to-pdf`）也声明了未实现的 DPI/页码范围/多模式/libheif/jsPDF/表格识别/样式保留等能力，本轮一并纳入 O39。
  - 新发现（P2）：O41 `favicon-generator` 复制的 head 片段引用不存在的 `/site.webmanifest`；O42 `image-crop` 比例按钮在横向/纵向不匹配画幅下破坏目标比例。
- 五维度巡检：核心路由/搜索/上传/计算器/Excel/PDF/图片交互通过；桌面 1280px 与移动 390px 149 条代表路由 + 5 条 404（308 次加载）无 console 警告、page error、预期外网络失败、横向溢出、未命名控件问题，`<h1>` 均为 1、`lang` 正确；构建无告警、工作区按类型动态加载；`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过，所有源码文件 <1000 行（最大 `scripts/capability-cases.ts` 960 行、`public-content.integration.ts` 912 行）；442 路由/robots/安全头/404 缓存策略正常。
- 遗留项复测：O16 仍存在（最终构建日志 `NoFallbackError` 计数 56→57→58→58：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，用户侧仍为完整 404 文档，维持 `[Blocked]`）；O31 复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，无重复缺失，无真实流量/CTR 数据，维持不批量盲改；O37 见上，维持暂不启用可选信号；O34/O35/O36/O38/O18/O40 等已完成项回归保持有效。
- 本轮执行：O39（P1，67 个工具页内容能力对齐与断言，提交 `fd07dea`）→ O41（P2，favicon head 片段修复，提交 `68f037b`）→ O42（P2，图片裁剪比例按钮修复，提交 `3412117`）。新增登记项 O41、O42 已同轮完成；O16 维持 `[Blocked]`；O31、O37 评估后保留待后续。

## 审计基线结果

- `npm run lint`（`tsc --noEmit`）：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：135 项通过。
- 集成测试 `scripts/public-content.integration.ts` 12 项、`scripts/html-lang.integration.ts` 3 项、`scripts/catalog-payload.integration.ts` 2 项：通过。
- `npm run verify:seo`（20 个英文工具页、5 个中文工具页、分类抽样）：通过；`npm run verify:links`（442 条 sitemap 路由、334 条抽样内链）：通过；`npm run verify:internal-links`：通过；`npm run verify:deployment`：通过（318 条预期内容路由、442 条 sitemap 路由）。
- `smoke-test.js`（系统 Chrome channel）：16 项通过，0 项失败，控制台错误 0。
- 构建日志：仅一条 `Next.js inferred your workspace root` 警告（检测到 `/Users/wubin/package-lock.json`）。
- 浏览器巡检：52 条路由（桌面 1280px）无控制台错误（404 文档本身的 404 资源日志除外）、无横向溢出、`<h1>` 数量均为 1；442 条 sitemap 路由扫描仅 6 条静态页缺少独立 description；全站 442 条内部链接均可 200 直达；JSON-LD 均可解析。移动端 390px 巡检（22 条路由）无横向溢出，但发现导航下拉面板越界、404 语言声明等问题。
- 说明：本机磁盘仅余约 0.9 GB，工作区依赖通过硬链接复用同基线工作区 `node_modules`，未执行 `npm ci` 重装；构建产物与基线一致。

## 优化项

### O1（P0，本轮执行）未知动态子路径返回 Next 错误壳，SSR 404 内容缺失

- 现状与根因：`app/(en)/tools/[slug]/page.tsx`、`app/(en)/convert/[slug]/page.tsx`、`app/(en)/categories/[category]/page.tsx`、`app/(en)/compare/[slug]/page.tsx`、`app/(en)/learn/[term]/page.tsx` 都声明了 `generateStaticParams`，但没有声明 `export const dynamicParams = false`。请求未登记 slug（如 `/tools/unknown-tool/`、`/convert/unknown-slug/`、`/categories/unknown/`、`/compare/unknown/`、`/learn/unknown/`）时，Next 在请求期流式渲染并触发 `notFound()`，服务端只能返回 `<html id="__next_error__">` 错误壳（没有 `lang`、`<title>` 为全站默认标题、正文无 404 内容），依靠客户端 hydration 后才显示“Page Not Found”。对比 `/au/unknown/`、`/us/unknown/` 因已声明 `dynamicParams = false`，服务端直接输出完整全局 404 HTML（`lang="en"`、`<title>404 - toolconv</title>`）。
- 复现：`curl -s http://127.0.0.1:3197/tools/unknown-tool/ | grep -o '<html[^>]*>'` → `<html id="__next_error__">`；禁用 JS 访问时看不到 404 页面内容。
- 优化方案与验收标准：在以上 5 个英文动态路由页补充 `export const dynamicParams = false;`；在 `scripts/public-content.integration.ts` 或 `scripts/html-lang.integration.ts` 增加断言：未知动态子路径返回 404、服务端 HTML 含 `lang="en"`、`<title>404 - toolconv</title>` 与 `Page Not Found`，且不包含 `__next_error__`。不改路由、canonical、sitemap 与可见内容。
- 状态：[x] 已完成（2026-12-18）

### O2（P1，本轮执行）导航下拉菜单交互、状态与移动端定位缺陷

- 现状与根因：`components/layout/Navbar.tsx:12-13` 仅用 `toolsOpen` / `langOpen` 本地状态切换，没有点击外部关闭、没有 Escape 关闭、没有路由切换重置；按钮缺少 `aria-expanded` / `aria-controls`。在中文路由组中 `SiteFrame` 位于布局层，`Navbar` 跨路由常驻：`/zh/` 打开“工具”菜单后点击“澳洲税务”跳转到 `/zh/au/`，菜单仍保持展开（`onClick` 未重置）。移动端 390px 下“工具”菜单 `absolute right-0 w-72`（`Navbar.tsx:38`）以按钮右边缘为锚点，实测面板左边界 `x=-35.75px`，标题与分类图标被裁切出视口。语言切换菜单同样不响应外部点击与 Escape。
- 复现：桌面 `/` 点击 Tools → 点击页面空白或按 Escape，菜单仍显示；390px 视口点击 Tools，截图显示面板左侧越界；`/zh/` 打开工具菜单点击 AU Tax，跳转后菜单仍展开。
- 优化方案与验收标准：为两个菜单容器增加外部指针事件监听、Escape 关闭并归还焦点、`usePathname` 变化关闭、AU Tax 链接点击关闭；按钮输出 `aria-expanded` 与 `aria-controls`，面板设置对应 `id`；移动端工具面板改为视口内固定宽度（左右留白 16px，可滚动），`sm:` 及以上保持原右对齐浮层。验收：桌面/移动端上述场景全部关闭或完整显示，控制台无错误，现有样式与文案不变。
- 状态：[x] 已完成（2026-12-18）

### O3（P1，本轮执行）工具搜索下拉在外部点击与空结果时无法关闭

- 现状与根因：`components/tools/ToolSearch.tsx:49-65` 的 `onKeyDown` 先执行 `if (!hasResults) return;`，导致无结果时 Escape 分支永远不执行（输入 `zzzzzz` 后按 Escape，输入值不清空、列表仍显示“No matching tools found”）；`components/tools/ToolSearch.tsx:76` 只由 `hasQuery` 控制显示，没有外部点击关闭逻辑（点击页面空白后 `role="listbox"` 仍可见，输入值保留）。按钮/输入框的 `aria-expanded` 与实际展开状态将无法保持一致。
- 复现：`/tools/` 搜索 `pdf` 后点击页面空白，建议列表仍覆盖页面；搜索 `zzzzzz` 后按 Escape，输入值仍为 `zzzzzz`。
- 优化方案与验收标准：引入显式 `open` 状态包裹输入聚焦（有查询时重新打开）、外部点击关闭、Escape 始终清空并关闭（放在 `hasResults` 判断之前）、选中项/回车导航后关闭；补充 `aria-haspopup="listbox"`，并让 `aria-expanded` / `aria-controls` / `aria-activedescendant` 与实际展开状态一致。验收：上述场景下拉关闭、Escape 生效、键盘上下键 + Enter 跳转仍正常，无控制台错误。
- 状态：[x] 已完成（2026-12-18）

### O4（P1，本轮执行）工具详情页首屏加载全部工具工作区代码（约 1.48 MB JS）

- 现状与根因：`components/tools/ToolWorkspace.tsx:14-23` 静态导入全部 10 个工作区组件（PDF、图片、媒体、数据、二维码、网页、计算器、单位换算、SVG 编辑器）。任意工具页（如 `/tools/percentage-calculator/`）都会加载全部工作区及其依赖：实测 `/tools/percentage-calculator/` 传输 JS 约 1,480 KB（目录页约 541 KB），其中含 `pdf-lib` 379 KB chunk、`docx`/`ffmpeg`/`data-processing`/`web-processing` 等与当前工具无关的代码；目录页无此问题（`lib/tool-search-index.ts` 已做过载荷裁剪）。
- 复现：Playwright 统计 `/tools/percentage-calculator/` 脚本资源（14 个 chunk，总计 1,480 KB）；`/tools/` 为 541 KB。
- 优化方案与验收标准：服务端 `ToolWorkspace` 负责判定工作区类型（保持现有 `isMigrated*` 判定逻辑），将类型、slug、分类、legacy 外链地址与语言传给新的客户端分发组件；客户端使用 `next/dynamic`（`ssr: true`）按类型懒加载对应工作区，每个类型独立 chunk。验收：页面初始 SSR HTML 仍包含完整 `id="tool-workspace"` 与当前工具控件（现有 public-content 集成断言全部通过）；百分比计算器页实际加载的脚本不含 `pdf-lib` / FFmpeg / 二维码等无关工作区代码；总 JS 体积明显下降（目标接近目录页 + 单工作区），浏览器交互回归通过。
- 状态：[x] 已完成（2026-12-18；实测工具页脚本载荷：百分比计算器 1,480 KB → 589 KB，二维码 1,480 KB → 621 KB，CSV 转 JSON 1,480 KB → 575 KB，合并 PDF 1,480 KB → 1,076 KB；SSR `#tool-workspace` 内容完整保留，新增 `catalog-payload.integration.ts` 拆包回归断言）

### O5（P1，本轮执行）静态页缺少独立 description，全站缺少 Open Graph / Twitter 卡片元数据

- 现状与根因：
  - `app/(en)/contact/page.tsx:6-11`、`app/(en)/privacy/page.tsx:6-11`、`app/(en)/terms/page.tsx:6-11` 及对应的 `app/(zh)/[locale]/{contact,privacy,terms}/page.tsx` 只导出 `title`，继承根布局的全站通用 description（实测 6 条 sitemap 路由的 `<meta name="description">` 为全站默认文案）。
  - 全站 442 条路由均没有 `og:*` / `twitter:*` 标签（`curl -s / | grep 'property="og:'` 计数为 0），但 `public/og-image.png`（1200×630）已存在且仅在 JSON-LD 中引用；根布局 `app/(en)/layout.tsx:7-13` 与 `app/(zh)/[locale]/layout.tsx:22-38` 未声明 `openGraph` / `twitter`。
- 复现：`curl -s http://127.0.0.1:3197/contact/ | grep -E 'name="description"|property="og:'`。
- 优化方案与验收标准：为 6 个静态页补 `description: getStaticPageDescription(...)`；在两个根布局 metadata 中增加共享 `openGraph`（`type: "website"`、`siteName: "toolconv"`、`images: [{ url: "/og-image.png", width: 1200, height: 630, alt: ... }]`、`locale`）与 `twitter` 配置，不写死 `title`/`description`，由 Next.js 从当页 metadata 继承；在 `scripts/html-lang.integration.ts` 或 `scripts/public-content.integration.ts` 增加代表路由的 `og:title` / `og:description` / `og:image` / `twitter:card` 断言。验收：6 个静态页输出独立 description；代表页面（首页、工具详情、分类、对比、术语、AU/US、静态页）均输出与当前页匹配的 OG/Twitter 标题与描述、绝对地址 OG 图片；canonical/hreflang/lang 不变。
- 状态：[x] 已完成（2026-12-18；6 个静态页补齐独立 description，根布局输出共享 Open Graph / Twitter 基线并由当页标题描述继承；442 条 sitemap 路由 description 扫描 0 异常，新增 html-lang 集成断言）

### O6（P1，本轮执行）隐私政策文案与实际实现不一致

- 现状与根因：`components/pages/StaticPageContent.tsx:84`（英文）称“使用第一方 locale cookie 记住语言偏好，并用浏览器本地存储记住主题选择”。代码中 `lib/i18n.tsx:36-49` 的 `setLocale` 与 `lib/i18n.tsx:62-80` 的 `useTheme` 均无 UI 调用；全站唯一的 `document.cookie` 写入就在未使用的 `setLocale` 中，`localStorage` 只在未使用的 `useTheme` 中；语言切换实际只改变 URL。中文文案存在同样描述。
- 优化方案与验收标准：二选一：修正英中隐私政策文案为“根据 URL 路径显示语言，不设置语言/主题 Cookie 或本地存储”，或真正接入主题/语言偏好记忆后再保留描述；需同步更新对应测试断言（如 public-content 检查）。
- 复测（2026-12-18）：存在。`StaticPageContent.tsx:82-85` 英中文案仍称使用第一方 locale cookie 与本地存储保存主题；代码中 `lib/i18n.tsx` 的 `setLocale` / `useTheme` 无调用方，全站不写入语言/主题 cookie 或 localStorage（语言仅由 URL 路径决定）。另核实：客户端监控会向 `/api/monitoring/` 上报页面路径、locale、toolSlug、Web Vitals 与错误摘要（服务端记录 UA 与 referer），OCR 运行时会从 jsDelivr 加载 tesseract 语言/核心文件；「第三方服务」章节以 FFmpeg 为 CDN 示例不准确（FFmpeg 实际自托管于 `/ffmpeg/`）。
- 状态：[x] 已完成（2026-12-18：英中隐私政策的 Cookie/本地存储、性能与错误诊断、第三方服务章节与实现对齐；新增 public-content 隐私文案断言，14 项集成测试通过）

### O7（P1，本轮执行）AU 指南页内容单薄且英中不一致

- 现状与根因：`app/(en)/au/[slug]/page.tsx:33-53` 的 `GuideSection` 对所有 6 个产品抵扣指南复用同一组三条“Key rules”，且 `eofy-work-purchase-guide` 也走通用分支；中文版 `app/(zh)/[locale]/au/[slug]/page.tsx:39-79` 为 `eofy-work-purchase-guide` 单独维护了更完整内容与计算器入口。旧组件 `components/au/ProductGuide.tsx` 未被任何路由引用（`grep ProductGuide app` 无结果），仍使用旧 `brand-*` 配色与原生 `<a>` 内链。
- 优化方案与验收标准：为 EN `eofy-work-purchase-guide` 补齐与中文对等的详细内容与计算器链接；为 6 个产品指南按各自产品补充差异化要点（或复用并本地化现有 `ProductGuide` 数据），不提与工具真实行为不符的文案；同步修改 `scripts/public-content.integration.ts` 的 AU 内容断言。验收：20 个 AU 子页内容不再共用同一组产品规则、英中结构对齐、内部链接测试通过。
- 复测（2026-12-18）：存在。EN `app/(en)/au/[slug]/page.tsx:33-53` 的 `GuideSection` 对 `eofy-work-purchase-guide` 与 6 个 product 指南全部输出同一组三条 Key rules，且带“Use the EOFY Tax Savings Calculator”链接；ZH `app/(zh)/[locale]/au/[slug]/page.tsx:39-79` 为 `eofy-work-purchase-guide` 维护了独立的“可以抵扣的项目 / 关键规则”两段内容（同样没有计算器链接，原清单“含计算器入口”的描述已修正），6 个 product 指南与 EN 一样共用通用四条规则；`components/au/ProductGuide.tsx`、`MiniCalculator.tsx` 仍无引用。
- 状态：[x] 已完成（2026-12-18：新增 `data/au-guides.ts` 与 `components/au/AUGuideContent.tsx`，`eofy-work-purchase-guide` 与 6 个产品指南按产品差异化并英中结构对齐，统一带 EOFY 计算器入口；新增 public-content 断言，15 项集成测试与内部链接校验通过）

### O8（P1，本轮执行）文件上传组件无法通过键盘聚焦

- 现状与根因：`components/tools/FileDropzone.tsx:31-38` 的文件输入框使用 `className="hidden"`（`display: none`），键盘 Tab 无法聚焦，也无法用 Enter/空格唤起文件选择器；标签本身也不可聚焦，缺少 `focus-within` 可见焦点提示。影响所有使用该组件的上传型工具。
- 优化方案与验收标准：把输入框改为 `sr-only`（或用按钮代理触发），为外层 label 增加 `focus-within:ring-2 focus-within:ring-teal-500` 等可见焦点样式；在浏览器用键盘 Tab/Enter 验证可选文件，并补充静态/浏览器检查。
- 复测（2026-12-18）：存在。`components/tools/FileDropzone.tsx:31` 的 `<input type="file" className="hidden">` 计算样式为 `display: none`；在 `/tools/compress-pdf/` 连续 Tab 时焦点跳过上传区直接到达质量按钮，外层 `<label>` 无 `focus-within` 可见焦点样式。
- 状态：[x] 已完成（2026-12-18：`FileDropzone` 输入改为 `sr-only` 并增加 `focus-within` 焦点环；同步修复 `ImageToolWorkspace`（主上传与拼贴）、`SvgEditorWorkspace`、`ExcelDataToolWorkspace` 的隐藏文件输入；`smoke-test.js` 新增 Tab 聚焦 + 焦点环 + Enter 选择文件断言，19 项通过）

### O9（P2，本轮执行）普通计算器空输入被静默当作 0

- 现状与根因：`lib/calc-processing.ts:429-433` 的 `numberValue` 使用 `Number(values[key])`，空字符串或纯空格会被转成 `0`；普通计算器字段没有 `required`，实测 `/tools/percentage-calculator/` 清空两个输入后点击 Calculate 输出 `0` / `0%`，没有错误提示。材料类计算器（瓷砖/地板）已通过 `materialInputMessage` 单独处理。
- 优化方案与验收标准：在 `numberValue` 中拒绝空字符串/纯空白（`trim() === ""` 抛 `CalcProcessingError("Enter a valid number.", key)`），并确认 `CalcToolWorkspace` 对所有 calculator 显示 `role="alert"` 错误提示；补充 `lib/calc-processing.test.ts` 空输入用例。注意不要影响材料类计算器的独立规则与既有默认值行为。
- 复测（2026-12-18）：存在。`lib/calc-processing.ts:429-433` `numberValue` 直接 `Number(values[key])`；浏览器实测 `/tools/percentage-calculator/` 清空两个数值输入后点击 Calculate，输出 `Result 0` / `0%`，`role="alert"` 为空。
- 状态：[x] 已完成（2026-12-18：`numberValue` 拒绝空串与纯空白并抛 `CalcProcessingError`，材料类损耗字段维持空串按 0 的既有规则；`CalcToolWorkspace` 所有计算器错误提示使用 `role="alert"` 并补充中文空值提示；新增单元测试与 smoke-test 断言，20 项冒烟通过）

### O10（P2，Round 3 执行）构建与启动提示 workspace root 推断警告

- 现状与根因：`next.config.ts` 未配置 `turbopack.root` / `outputFileTracingRoot`；由于主目录存在 `/Users/wubin/package-lock.json`，`next build` 与 `next start` 均输出 `Next.js inferred your workspace root, but it may not be correct` 警告，并额外扫描无关目录。
- 优化方案与验收标准：在 `next.config.ts` 显式设置 `turbopack.root` 与 `outputFileTracingRoot` 为项目根目录（`path.resolve(__dirname)` 或 `import.meta.dirname` 兼容形式）；验收：`npm run build` 与 `next start` 不再出现该警告，路由、构建产物与部署检查均无变化。
- 复测（2026-12-18）：存在。`npm run start` 与 `npm run build` 仍输出 `Next.js inferred your workspace root` 警告，提示检测到 `/Users/wubin/package-lock.json` 与项目 `package-lock.json` 两个锁文件。
- 状态：[x] 已完成（2026-12-18：`next.config.ts` 显式设置 `turbopack.root` 与 `outputFileTracingRoot`，构建与启动不再输出警告，444 条预渲染页面与路由清单不变）

### O11（P2，Round 3 执行）中文 404 的服务端 `<html lang>` 与页面外壳缺失

- 现状与根因：`app/global-not-found.tsx:6-14` 固定输出 `<html lang="en">`、英文 `<title>404 - toolconv</title>`，`app/(zh)/[locale]/not-found.tsx` 位于动态路由组内，无法拦截未匹配的 `/zh/*` 路径（由 `global-not-found` 处理）。`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 服务端 HTML 为 `lang="en"`，`NotFoundContent` 仅在客户端 `useEffect` 中切换中文文案；且全局 404 不含导航栏、页脚与站内搜索入口。受多根布局 + `experimental.globalNotFound` 架构限制，修复需评估新增 catch-all 路由或中间件方案。
- 优化方案与验收标准：如需修复，优先评估 `/zh/[...missing]` 与 `/[...missing]` 的显式 404 路由（必须保证 HTTP 404、`<html lang>` 服务端正确、不劫持既有路由与重定向）；至少为 404 页面补全站导航/搜索入口与 `noindex`。验收：`/zh/does-not-exist/` 服务端 HTML 含 `lang="zh"` 与中文 404 内容，未知 `en` 路径保持 `lang="en"`，现有 442 条路由与 308 规则不受影响。
- 复测（2026-12-18）：存在。`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 服务端 HTML 仍为 `<html lang="en">`，`<h1>` 中文由客户端 `useEffect` 切换；`<meta name="robots" content="noindex">` 已由 404 文档输出（原清单需补 noindex 的表述已修正），但无导航栏、页脚与搜索入口。
- 状态：[x] 已完成（2026-12-18：改用 `proxy.ts` 仅为 `/zh`、`/zh/:path*` 注入 `x-site-locale: zh` 请求头，`global-not-found` 动态读取后服务端输出 `lang="zh"`、中文 404 文案、导航/页脚/站内搜索外壳与 `noindex`；英文未知路径保持 `lang="en"`。评估记录：显式 `/[...missing]` 与 `/zh/[...missing]` 动态 catch-all 路由在请求期调用 `notFound()` 会流式返回 `__next_error__` 错误壳，故此方案弃用；已回滚试验文件。`html-lang.integration.ts` 新增 404 语言/外壳断言（5 项通过），442 条路由、308 规则、部署与链接校验全部通过）

### O12（P2，Round 3 执行）死代码、重复资产与未使用导出清理

- 现状与根因：
  - `components/au/ProductGuide.tsx` 与 `components/au/MiniCalculator.tsx` 未被任何路由引用，且使用旧 `brand-*` 配色、原生 `<a href="/...">`（违反全站统一 `AppLink` 约定）。
  - `lib/i18n.tsx:36-49` 的 `setLocale`、`lib/i18n.tsx:62-80` 的 `useTheme` 无调用方（见 O6）。
  - 根目录 `messages/*.json` 与 `public/messages/*.json` 内容重复；`de/es/fr/ja/ko/pt` 六个语言文件不在 `LOCALES` 中，`public/messages` 仅被未使用的 `setLocale` 请求。
  - `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` 报告未使用项：`components/au/*`、`components/calculator/*` 中的 `b` 解构，`components/tools/image/SvgEditorWorkspace.tsx:86` `escapeText`，`scripts/generate-llms-txt.ts:24` `CATEGORY_BY_KEY`，`scripts/monitor-geo-seo.ts` 多个未使用导入。
- 优化方案与验收标准：删除无引用组件与死 hook（保留被引用的 i18n `t` 能力）；统一或删除重复的 `public/messages` 及未启用语言文件前，先确认 `cdn-optimization.test.ts` 对 `/messages/:path*` 缓存头的断言；清理未使用变量与导入。验收：`tsc --noEmit`、`--noUnusedLocals --noUnusedParameters` 无输出，所有测试与构建通过，页面可见内容不变。
- 复测（2026-12-18）：存在。`tsc --noEmit --noUnusedLocals --noUnusedParameters` 仍报 11 处未使用项（`components/au/EOFYSavingsContent.tsx`、`WFHDeductionContent.tsx`、`components/au/MiniCalculator.tsx`、`components/calculator/*` 的 `b`，`SvgEditorWorkspace.tsx` 的 `escapeText`，`scripts/generate-llms-txt.ts` 的 `CATEGORY_BY_KEY`，`scripts/monitor-geo-seo.ts` 的 5 处）；`components/au/ProductGuide.tsx` 仅引用 `MiniCalculator`，两者均未被路由引用；另确认 `components/calculator/EOFYSavingsCalculator.tsx`、`WFHDeductionCalculator.tsx` 也未被任何页面引用；`messages/{en,zh}.json` 与 `public/messages/` 同名文件内容一致，其余 6 个语言文件不在 `LOCALES`。
- 状态：[x] 已完成（2026-12-18：删除无引用的 `ProductGuide.tsx`、`MiniCalculator.tsx`、`components/calculator/EOFYSavingsCalculator.tsx`、`WFHDeductionCalculator.tsx`；移除 `lib/i18n.tsx` 中无调用的 `setLocale`/主题 hook 并精简 Provider；删除根目录 6 个未启用语言文件与重复的 `public/messages/`，同步移除 `/messages/:path*` 缓存规则及 `cdn-optimization.test.ts` 断言；清理 5 处未使用变量/函数/导入。`tsc --noEmit --noUnusedLocals --noUnusedParameters` 无输出，136 项单元测试、全部集成与校验脚本、20 项冒烟通过；16 条代表路由可见文本逐字一致）

### O13（P2，Round 3 执行）目录与专区页缺少结构化数据

- 现状与根因：实测 `/tools/`、`/au/`、`/us/`、`/about/`、`/contact/` 没有 `application/ld+json` 输出；分类页已有 `CollectionPage + ItemList + BreadcrumbList`，对比/术语索引页也有对应结构化数据。首页有 `WebSite + Organization`。
- 优化方案与验收标准：为 `/tools/` 增加 `CollectionPage + ItemList + BreadcrumbList`，为 `/au/`、`/us/` 增加 `CollectionPage + ItemList + BreadcrumbList`，为 About/Contact 增加 `Organization`/`ContactPage` 等与可见内容一致的结构化数据；复用 `components/seo/JsonLd.tsx` 现有 helper，保持 URL 为同语言绝对地址。验收：JSON-LD 解析通过并与页面可见条目一致。
- 复测（2026-12-18）：存在。实测 `/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/` 共 10 条路由 `application/ld+json` 数量均为 0。
- 状态：[x] 已完成（2026-12-18：`/tools/`（含 `/zh/tools/`）输出 `CollectionPage + ItemList（148 项，与页面卡片一致）+ BreadcrumbList`；`/au/`、`/us/`（含中文）输出 `CollectionPage + ItemList（各 10 个子页）+ BreadcrumbList`；`/about/`、`/contact/`（含中文）输出 `AboutPage`/`ContactPage`、`Organization` 与 `BreadcrumbList`，全部使用同语言绝对地址；`Organization` 支持 locale 参数并同步中文首页。新增 public-content 集成断言（17 项通过），10 条路由 JSON-LD 解析正常）

### O14（P2，Round 4 执行）全站主导航未暴露对比 / 术语 / 美国金融入口

- 现状与根因：`components/layout/Navbar.tsx:20-105` 只有“工具（分类）/ 澳洲税务 / 语言切换”入口，`Footer.tsx` 只有分类与关于类链接；`/compare/`、`/learn/`、`/us/` 只能从首页正文或相关页进入。首页虽然已有入口，但全站任意深层页面缺少直达路径。
- 优化方案与验收标准：在 Navbar 或 Footer 中补充 Compare、Learn、US 入口（中英对照、`AppLink`）；验收：普通页面可直接导航到三处索引，现有移动端导航宽度不溢出，所有内链检查通过。需注意不要破坏现有测试对首页入口顺序的断言。
- 复测（2026-12-18）：存在。`components/layout/Navbar.tsx` 仅含工具分类菜单、AU Tax 与语言切换；`Footer.tsx` 仅含分类与关于类链接；全站无直达 `/compare/`、`/learn/`、`/us/` 的全局入口。
- 复测（2026-12-19）：仍存在，本轮在页脚修复：`components/layout/Footer.tsx` 新增「探索 / Explore」列，使用 `AppLink` 与 `localizedPath` 输出同语言 `Compare/对比`、`Learn/学习`、`US Finance/美国金融` 三个入口；栅格调整为 `grid-cols-2 md:grid-cols-3 lg:grid-cols-5`。
- 测试与验收：`scripts/public-content.integration.ts` 中将首页正文入口断言限定在 `<main>` 内（保留首页原有入口顺序与唯一性断言），新增「全站页脚在深度页面提供对比、术语百科与美国金融专区的同语言入口」测试；18 项集成测试通过；浏览器验证 `/zh/tools/image-compress/` 等深层页面在 320/390/1280px 下三个入口可见、无横向溢出且点击直达 `/zh/compare/`；`verify:internal-links` 通过（抽样内链 334 → 337）。
- 状态：[x] 已完成（2026-12-19，提交 `96373c8`）

### O15（P1，本轮执行）AU 计算器表单控件缺少可访问名称与 label 关联

- 现状与根因：`components/au/EOFYSavingsContent.tsx:143-265` 与 `components/au/WFHDeductionContent.tsx:30-70` 中 `<label>` 未设置 `htmlFor`，对应 `<select>` / `<input type="number">` / `<input type="range">` 也没有 `id` 或 `aria-label`。浏览器扫描实测 `/au/eofy-tax-savings-calculator/`、`/zh/au/eofy-tax-savings-calculator/` 各有 6 个未命名控件（2 个 select、3 个 number、1 个 range）；`/au/work-from-home-deduction-calculator/` 同样存在。US 专区计算器（如 `components/us/CompoundGrowthCalculator.tsx:42-99`）已使用 `htmlFor` + `id`，仅 AU 两个计算器缺失；`ChecklistContent.tsx` 使用包裹式 label 已满足。
- 复现：`/au/eofy-tax-savings-calculator/` 在浏览器中统计无 label 关联/无 aria-label 的 `input:not([type=hidden]), select, textarea` 为 6 个；读屏时所有控件只播报“编辑框/滑块/组合框”无名称。
- 优化方案与验收标准：为 AU 两个计算器每个控件分配唯一 `id` 并由 label `htmlFor` 关联（或补充 `aria-label`），保留现有文案与交互；在 `scripts/public-content.integration.ts` 增加 AU 两张计算器页 HTML 断言（控件均有 `id` 且存在对应 `for` 或 `aria-label`）。验收：桌面与移动端浏览器扫描 0 个未命名控件，交互与现有测试通过。
- 状态：[x] 已完成（2026-12-18：`EOFYSavingsContent` 与 `WFHDeductionContent` 共 12 个 select/input/range 补齐 id 与 label `htmlFor`；新增 public-content 断言，16 项集成测试通过；桌面与移动端浏览器扫描未命名控件 0 个）

### O16（P2，Round 4 评估）未登记动态子路径请求时服务端日志输出 `NoFallbackError` 堆栈

- 现状与根因：本地生产预览（`next start`）中每次请求未登记的英文动态子路径（如 `/tools/unknown-tool/`）都会在服务端 stderr 打印 `Error: Internal: NoFallbackError` 堆栈（每次请求新增一条）。用户侧响应正确（HTTP 404 + 完整全局 404 文档 + `lang="en"`）。疑似与 `dynamicParams = false` 命中 `generateStaticParams` 之外的路径时 Next 内部走 fallback 拒绝流程有关，可能污染日志与告警。
- 复现：统计服务日志中 `NoFallbackError` 行数 → `curl -s -o /dev/null http://127.0.0.1:3197/tools/unknown-tool/` → 行数 +1；请求正常页面不增加。
- 优化方案与验收标准：定位触发条件，评估用显式 catch-all 404 路由或调整 `dynamicParams`/`globalNotFound` 配置消除内部异常日志，同时保持未知路径返回服务端渲染的 404 文档、既有 308 与 442 条路由不变。验收：复现请求后服务端日志无 `NoFallbackError` 堆栈，`public-content.integration.ts` 未知路径断言继续通过。
- Round 4 复测与根因（2026-12-19）：仍存在。日志计数实测：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常页面 `/tools/percentage-calculator/` +0（详见任务文档）。用户侧仍为正确的 404 完整全局文档。根因位于 Next.js 16.2.9 内部：`dynamicParams = false` 的预渲染动态路由（`/tools/[slug]` 等，以及根级中文 `[locale]` 分段）遇到未登记参数时，app-page 路由模板抛出 `NoFallbackError`；`node_modules/next/dist/server/response-cache/index.js:175` 在 `get()` 中把同一个会 reject 的 `handleGet` promise 传给 `waitUntil(promise)`，而 `next-server.js` 的内部 `AwaiterMulti` 以 `onError: console.error` 监听该 promise 的拒绝，于是虽然调用方已捕获并交给全局 404，服务端仍打印一条 `Error: Internal: NoFallbackError` 堆栈。本地 `next start` 使用内部 waitUntil 因而必现；Vercel 函数 minimal 模式是否沿用平台 waitUntil 需在真实 Preview/生产日志核对。
- 仍待方案：应用层可选的规避都需要较大风险改动：移除 `dynamicParams = false` 会回退 O1（未知动态路径变为 `__next_error__` 壳）；在 `proxy.ts`/rewrites 中复制完整公开路由清单拦截未知路径会与数据源重复且难保证 404 状态与语义；直接改 Next 运行时属于依赖补丁。建议跟踪 Next.js 升级/上游修复，或在日志告警侧过滤该条；在未验证平台运行时日志前不在本轮引入路由或依赖改动。
- Round 5 复测（2026-12-19）：仍存在。基线日志中 `NoFallbackError` 计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0；用户侧响应仍为正确的 404 完整全局文档。维持 `[Blocked]`。
- Round 6 复测（2026-12-20）：仍存在。最终构建日志计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0；用户侧仍为 404 完整全局文档。维持 `[Blocked]`。
- Round 8 复测（2026-12-21）：仍存在。最终构建日志计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0；用户侧仍为 404 完整全局文档。维持 `[Blocked]`。
- Round 9 复测（2026-12-21）：仍存在。最终构建日志计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0；用户侧仍为 404 完整全局文档。维持 `[Blocked]`。
- Round 10 复测（2026-12-22）：仍存在。最终构建日志计数 56→57→58→58：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0；用户侧仍为 404 完整全局文档。维持 `[Blocked]`。
- 状态：[Blocked] 待后续（2026-12-19：根因已定位到 Next.js response-cache/waitUntil 内部日志；需要上游修复、Next 版本升级或另写路由拦截方案后再验收）

### O17（P2，Round 4 执行）基础安全响应头缺失与 `X-Powered-By` 暴露

- 现状与根因：`curl -sI http://127.0.0.1:3197/` 的响应只有 Next.js 默认头，缺少 `X-Content-Type-Options: nosniff`、`Referrer-Policy`、`Permissions-Policy`、`X-Frame-Options`（或 frame-ancestors）等基础安全头，并暴露 `X-Powered-By: Next.js`。`next.config.ts:13-16` 的 `headers()` 只返回 `staticAssetHeaders()`，未覆盖全站 HTML；也未设置 `poweredByHeader: false`。
- 复现：`curl -sI http://127.0.0.1:3197/ | grep -i 'x-powered-by\|x-content-type\|referrer-policy\|permissions-policy\|x-frame-options'` 可看到 `X-Powered-By: Next.js` 存在而其余安全头缺失。
- 优化方案与验收标准：在 `next.config.ts` 设置 `poweredByHeader: false`，并在 `headers()` 追加全站基础安全头（不引入可能阻断现有内联脚本/样式的严格 CSP，或先以 `Content-Security-Policy-Report-Only` 观察）；保持 `/api/*`、308、404 与静态资源 Cache-Control 不受影响。验收：代表路由 HTTP 响应包含上述基础头、不再返回 `X-Powered-By`，全部集成测试、构建与浏览器回归通过。
- 复测（2026-12-19）：仍存在。`curl -sI` 显示 HTML、404、API 含 `X-Powered-By: Next.js` 且缺少基础安全头；`/robots.txt`、`/sitemap.xml`、`/og-image.png` 的 Cache-Control 由 `staticAssetHeaders()` 输出。
- 本轮实现与验收（2026-12-19）：新增 `lib/security-headers.ts`，通过 `next.config.ts` 的 `headers()` 与 `staticAssetHeaders()` 并列输出全站 `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`；设置 `poweredByHeader: false`。已核对站点未使用摄像头/麦克风/定位能力（仅使用剪贴板写入与 `target="_blank" rel="noopener noreferrer"`），`X-Frame-Options: DENY` 无内嵌 iframe 场景冲突。保留评估：严格 CSP 会阻断 Next.js 内联脚本，Report-Only 会引入噪声，本轮不加；HSTS 属域名/托管层策略，未设置 `includeSubDomains`/preload 避免影响子域，暂不应用；`cross-origin-*` 头暂无需求不引入。验收证据：代表 HTML（`/`、`/zh/`、`/tools/image-compress/`）、404、`/api/monitoring`、静态资源均带 4 个安全头且无 `X-Powered-By`；静态资源 Cache-Control 保持原值；`/en/about` 仍为 308 `/about/`；404 仍为 `private, no-cache, no-store, max-age=0, must-revalidate`。`scripts/html-lang.integration.ts` 新增安全头与缓存头断言（6 项通过）；`root-host.integration.ts` 4 项通过；lint、build、浏览器回归通过。
- 状态：[x] 已完成（2026-12-19，提交 `542a0f9`）

### O18（P2，Round 9 执行）部分存量源码模块超过 1000 行维护上限

- 现状与根因：`components/tools/pdf/PdfToolWorkspace.tsx` 2379 行、`components/tools/image/ImageToolWorkspace.tsx` 1247 行、`components/tools/qr/QrToolWorkspace.tsx` 1075 行、`lib/pdf-processing.ts` 1165 行、`data/tools-registry.ts` 1661 行。项目约定新增代码文件不超过 1000 行，这些文件均为存量功能模块且职责集中，未发现功能缺陷，但单文件阅读与增量修改成本高。
- 优化方案与验收标准：按独立流程拆分子组件与工具函数（如 PDF 的合并/拆分/压缩/OCR 子面板、图片工具的画布/格式转换阶段），保持导出接口与现有行为不变；拆分后每个新文件控制在 1000 行以内，相关单元测试与 `catalog-payload.integration.ts` 通过。拆分需大范围回归，本轮不执行。
- 复测（2026-12-19）：仍存在。行数：`PdfToolWorkspace.tsx` 2379、`ImageToolWorkspace.tsx` 1247、`QrToolWorkspace.tsx` 1075、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661；未发现其他超过 1000 行的源码文件。
- 复测（2026-12-20）：仍存在。行数：`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661（本轮 O23/O27 少量增量修改使其略增）；仍保留待后续。
- 复测（2026-12-21，Round 9）：仍存在。行数：`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661；本轮全部拆分完成（见下）。
- 本轮实现与验收（2026-12-21，逐模块独立提交，纯重构行为等价）：
  - 提交 `1e109ce` 拆分 `data/tools-registry.ts`：按分类拆为 `data/tools-registry.{image,pdf,calc,audio,data,qr,video,web,unit}.ts` 条目文件与 `data/tools-registry.types.ts`，`tools-registry.ts` 保留合并与查询/内链计算（1661 → 164 行；最大条目文件 305 行）。等价证据：改动前后导入 `ALL_TOOLS`、`getRelatedTools`、`getToolsByCategory`、`getToolUrl`、`getLegacyToolUrl` 全量快照 JSON 逐字节一致（148 条、每工具 16 字段），原 ALL_TOOLS 各分类条目块在条目文件中逐字保留。
  - 提交 `163af30` 拆分 `QrToolWorkspace.tsx`：共享常量/组件移至 `qr-shared.tsx`，生成器/批量/扫描器/条码标签/GS1 拆为 `QrGeneratorTool.tsx`、`BulkQrTool.tsx`、`ScannerTool.tsx`、`BarcodeTool.tsx`、`Gs1Tool.tsx`，工作区仅保留分发（1076 → 22 行；最大 301 行）。等价证据：原文件所有函数块在新文件中逐字存在，QR 生成/GS1/条码浏览器交互通过。
  - 提交 `eb151ad` 拆分 `lib/pdf-processing.ts`：共享类型与错误类移至 `lib/pdf-types.ts`，按职责拆为 `pdf-core-processing.ts`、`pdf-text-processing.ts`、`pdf-annotation-processing.ts`、`pdf-conversion-processing.ts`、`pdf-protection-processing.ts`，`pdf-processing.ts` 仅统一导出（1165 → 57 行；最大 270 行）。等价证据：运行时导出符号集合与原模块完全一致（25 个函数/类），原文件声明块逐字保留，`lib/pdf-processing.test.ts` 15 项通过。
  - 提交 `b297f5d` 拆分 `PdfToolWorkspace.tsx`：共享常量/展示组件移至 `pdf-shared.tsx`，工具按职责分组为 `pdf-organize-tools.tsx`、`pdf-convert-tools.tsx`、`pdf-edit-tools.tsx`、`pdf-document-tools.tsx`，工作区仅保留分发（2433 → 64 行；最大 794 行）。等价证据：原文件全部函数块与分发器逐字保留，合并/旋转/文本提取/水印/签名/HTML 转 PDF 浏览器交互通过。
  - 提交 `ebb6b5d` 拆分 `ImageToolWorkspace.tsx`：共享常量/纯辅助函数移至 `image-helpers.ts`，图片拼贴工具独立为 `ImageCollageTool.tsx`（独立维护自身状态与 hooks，工作区按 `toolSlug` 分发），其余栅格图片工具保留在 `ImageToolWorkspace.tsx`（1250 → 951 行；`ImageCollageTool.tsx` 259 行、`image-helpers.ts` 80 行）。等价证据：原文件常量/辅助函数、拼贴状态与回调、拼贴分支与主渲染 JSX 块逐字保留，压缩/调尺寸/水印/拼贴浏览器交互通过。
  - 全部拆分后五个原超限模块均 <1000 行；拆分后 `npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters`、单元测试 154 项、`npm run build`、集成测试 39 项、`verify:links`/`internal-links`、全量 442 路由扫描、`smoke-test.js` 26 项、浏览器 308 次加载与 39 项交互回归全部通过。
- 状态：[x] 已完成（2026-12-21，提交 `1e109ce`、`163af30`、`eb151ad`、`b297f5d`、`ebb6b5d`）

### O19（P2，Round 5 执行）API 请求体在完整读取后才做大小校验

- 现状与根因：`app/api/monitoring/route.ts:105-107` 与 `app/api/check/[slug]/route.ts:15-16` 都先 `await request.text()` 把请求体完整读入内存，再用 `Buffer.byteLength` 比较 `MAX_BODY_BYTES`（16 KB / 8 KB）。超大请求在读取阶段无法提前拒绝；本地 Node 部署下可被用于放大内存占用，Vercel 平台虽会限制函数请求体，但应用层缺少一致的提前拒绝。
- 优化方案与验收标准：在读取前检查 `Content-Length`（明显超限直接返回 413），并用流式/增量读取在累计字节数超过上限时中止；补充超出上限集成断言（返回 413 且不解析 JSON）。验收：正常小载荷行为不变，超大载荷在读取上限处及时返回 413。
- 复测（2026-12-19）：仍存在。`app/api/monitoring/route.ts:105-107` 与 `app/api/check/[slug]/route.ts:15-16` 仍先 `await request.text()` 后比较 `Buffer.byteLength`；实测超限请求最终返回 413，但请求体已完整读入。
- 状态：[x] 已完成（2026-12-19：新增 `lib/request-body.ts`，先校验 `Content-Length`（超限直接取消请求流并拒绝），再按流式增量读取、累计字节超限即取消并抛 `RequestBodyTooLargeError`；`app/api/monitoring/route.ts` 与 `app/api/check/[slug]/route.ts` 统一改用该 helper，原有 413 文案与状态码保持不变；新增 `lib/request-body.test.ts` 3 项单元测试与 `html-lang.integration.ts` API 限流集成断言（7 项通过），小载荷 200/400 行为不变）

### O20（P2，Round 5 执行）远程检查限流 IP 提取直接信任 `x-forwarded-for` 首段

- 现状与根因：`lib/web-remote-checks.ts:67-72` 的 `getClientIp()` 优先取 `x-forwarded-for` 的首段作为限流键，只有缺失时才回退 `x-real-ip`；若部署平台保留客户端传入的 `x-forwarded-for`，攻击者可轮换伪造值绕过每分钟 30 次的单 IP 限流并扩充内存桶。需先确认 Vercel 边缘对 `x-forwarded-for` 的覆盖/追加行为再决定修复方式。
- 优化方案与验收标准：核对 Vercel 请求头文档与线上行为后，优先使用平台可信的客户端 IP 头（如 `x-real-ip` 或受信代理链末段），并给 `singleCheckBuckets` 增加容量上限/过期清理；补充伪造头不改变限流结果的单元或集成测试。验收：同一真实客户端伪造 `x-forwarded-for` 仍受同一限流桶约束，正常请求不受影响。
- 复测（2026-12-19）：仍存在。`lib/web-remote-checks.ts:67-72` 仍优先取 `x-forwarded-for` 首段；实测同一 `x-forwarded-for` 第 31 次请求返回 429，轮换 `x-forwarded-for` 后各值独立计数可绕过限流；`singleCheckBuckets` 无容量上限。Vercel 文档（Request headers）说明平台会覆盖 `X-Forwarded-For` 且不转发外部 IP，并提供 `x-vercel-forwarded-for` 与 `x-real-ip`（与 XFF 相同，但前者在 Vercel 前置代理场景下不被覆盖）。
- 状态：[x] 已完成（2026-12-19：`getClientIp` 改为优先 `x-vercel-forwarded-for`，其次 `x-real-ip`，最后才回退 `x-forwarded-for` 首段，并限制限流键长度 64；`singleCheckBuckets` 引入 `RATE_LIMIT_MAX_BUCKETS = 10_000` 容量上限，新增桶时先清理过期项，仍满则淘汰最早插入的桶；补 3 项单元测试验证伪造 `x-forwarded-for` 轮换不改变受信 IP 限流桶、429 重试元数据与容量淘汰；全部单元测试通过）

### O21（P1，Round 5 执行）中文工具工作区仍显示英文处理错误、结果摘要与提示

- 现状与根因：中文页面在输入异常或处理失败时直接把 `lib/` 抛出的英文消息显示给用户。实测（`/zh/tools/...`）：`/zh/tools/percentage-change-calculator/` 原值填 0 显示 "Old value cannot be zero."；`/zh/tools/date-difference-calculator/` 结束日期早于开始日期显示 "End date must be after start date."；`/zh/tools/json-formatter-validator/` 空输入显示 "Add data before processing."；`/zh/tools/csv-to-json/` 未闭合引号显示 "CSV contains an unclosed quoted field."；`/zh/tools/jwt-decoder/` 输入 `abc` 显示 "A JWT must contain three segments."。代码根因：`components/tools/calc/CalcToolWorkspace.tsx:65-70` 仅翻译 "Enter a valid number."；`DataToolWorkspace.tsx:98`、`ExcelDataToolWorkspace.tsx:72`、`PdfToolWorkspace.tsx:361` 等 20+ catch、`QrToolWorkspace.tsx:300/741/970`、`WebToolWorkspace.tsx:180` 等 9 处、`MediaToolWorkspace.tsx:110/120/383` 均直接展示 `reason.message`；`SvgEditorWorkspace.tsx:208-210` 输出英文 "Empty SVG"/"Invalid SVG markup"；`DataToolWorkspace.tsx:163/195` 与 `ExcelDataToolWorkspace.tsx:130` 直接展示英文 `stats`/`warnings`（如 "rows"/"columns"、"Arrays are emitted as repeated XML elements."）。
- 优化方案与验收标准：新增集中式 `en → zh` 反馈本地化模块（精确消息表 + 动态模式：序号、页码范围、语言代码、限流秒数等），提供 `localizeToolError(locale, reason, fallback)` 与数据/Excel 摘要、警告转换；各工作区错误 catch 与展示统一走该模块，未命中翻译的异常回退到既有中文兜底文案，英文页面行为不变；补单元测试与 `smoke-test.js` 中文错误断言。验收：上述中文页面错误与摘要/警告均为中文，英文页面消息保持原样，未知错误回退中文兜底，全部单元/集成/冒烟测试通过。
- 状态：[x] 已完成（2026-12-19：新增 `lib/tool-feedback.ts` 集中本地化处理错误、PDF/QR 进度与结果消息、数据/Excel 统计与提示、远程检查标题与摘要；计算器、数据、Excel、PDF、QR、Web、媒体、SVG 工作区统一走 `localizeToolError`/`localizeToolText`；补 `lib/tool-feedback.test.ts` 3 项单元测试与 `smoke-test.js` 中文本地化断言；139 项单元测试与 21 项冒烟通过）

### O22（P2，Round 5 执行）多数工具工作区错误提示缺少 `role="alert"` 实时播报语义

- 现状与根因：`grep role="alert"` 全仓仅 `CalcToolWorkspace.tsx:146` 与 `ToolErrorBoundary.tsx:41` 两处；`DataToolWorkspace.tsx:162`、`ExcelDataToolWorkspace.tsx:117`、`PdfToolWorkspace.tsx:384` 等 20+ 处、`QrToolWorkspace.tsx:357` 等、`WebToolWorkspace.tsx:128`（`ErrorMessage`）、`MediaToolWorkspace.tsx:572-573`、`ImageToolWorkspace.tsx:598/1034` 等错误提示均为普通 `<p>`，提交失败后屏幕阅读器不会主动播报。
- 优化方案与验收标准：为工作区用户可见的处理/校验错误容器统一补充 `role="alert"`，保持现有样式、布局与文案不变；在 `smoke-test.js` 或浏览器回归中触发代表工具错误并断言 `role="alert"` 可定位。验收：代表工具页（计算器、JSON 格式化、CSV、Excel、PDF、QR、Web、媒体）触发错误后错误提示均可由 `role="alert"` 定位，英文/中文页面一致，全部测试通过。
- 状态：[x] 已完成（2026-12-19：为 `WebToolWorkspace` 的 `ErrorMessage`、`PdfToolWorkspace` 22 处错误提示、`DataToolWorkspace`、`ExcelDataToolWorkspace`、`ImageToolWorkspace`（2 处）、`MediaToolWorkspace`（加载/处理错误）、`SvgEditorWorkspace`、`QrToolWorkspace`（字段错误、载荷错误、条码/GS1 错误、预览与扫码状态）补充 `role="alert"`；`smoke-test.js` 增加数据工具错误与 Web/QR 错误的 `role=alert` 断言；22 项冒烟通过、类型检查通过）

### O23（P1，Round 6 执行）工具页在 320/390px 窄屏下横向溢出

- 现状与根因：全量 296 条工具页在 390px 与 320px 实测发现 42 条路由出现横向滚动（中英各 21 条，共 48 个路由×视口组合），其中 `/tools/svg-editor/`（`scrollWidth=518`，390/320px）、`/tools/barcode-generator/`（840）、`/tools/qr-code-with-logo/`（413）、`/tools/sitemap-validator/`、`/tools/wifi-qr-code-generator/`、`/convert/word-to-pdf/`（383）、`/convert/excel-to-pdf/`、`/tools/{bmr,body-fat,calorie,flooring,hours,paint,running-pace,tdee,tile,time-card}-calculator/`、`/tools/uuid-generator/`、`/tools/open-graph-preview/`、`/tools/meta-tag-generator/`、`/tools/ssl-certificate-checker/` 等。根因有三：`components/pages/ToolDetailPageContent.tsx:81` 及各工作区大量 `grid gap-* lg:/md:/sm:grid-cols-*` 容器在基础断点未声明列模板，隐式单列 `auto` 轨道按子项 min-content 撑宽（SVG 400px、canvas 714px、textarea 等）；外层详情栅格同步被撑开；`/tools/wifi-qr-code-generator/` 与 `/tools/sitemap-validator/` 的正文段落含无空格长 token（如 `WIFI:T:WPA;S:...`），无折行机会。
- 优化方案与验收标准：为所有缺少基础列定义的 `grid` 容器补充 `grid-cols-1`（Tailwind `minmax(0, 1fr)`），在 `app/globals.css` 为 `main p` / `main li` 设置 `overflow-wrap: anywhere`；不改视觉风格与内容。验收：320/390px 下全部 296 条工具页与 442 条路由无横向溢出，原页面布局与功能不变。
- 本轮实现：通过 14 个组件的静态类名批量补充 `grid-cols-1`（详情页、目录/首页、计算器、数据、Excel、图片、SVG、媒体、PDF、QR、单位、Web 工作区），`app/globals.css` 增加正文折行规则；`smoke-test.js` 新增 320/390px 代表工具页无横向溢出断言（含 SVG 编辑器、条码生成器、QR logo、Wi-Fi QR、sitemap 验证器、Word/Excel 转 PDF 等）。
- 验收证据：重新构建后全量 296 条工具页（390/320px）扫描 overflows=0、consoleErrors=0；全量 442 条路由（390/320px）扫描无溢出；桌面/移动 93 条代表路由巡检无溢出错位；`smoke-test.js` 26 项通过。提交 `f97fd14`。
- 状态：[x] 已完成（2026-12-20，提交 `f97fd14`）

### O24（P1，Round 6 执行）Open Graph 预览、HTML/Markdown 转 PDF 与 OCR PDF 说明与实际工作区不符

- 现状与根因：`data/tool-content.web.ts:79-113` 的 `open-graph-preview` 声称服务端抓取用户输入的 URL、解析标签、渲染 5 平台并排预览、跟随 10 次重定向与检测 og:image 尺寸，并标注 `privacyMode: "server"`；实际 `components/tools/web/WebToolWorkspace.tsx:295-370` 的 `OpenGraphPreviewTool` 只在客户端根据用户填写的标题/描述/URL/图片/站点名渲染一张 1.91:1 卡片并拼装 meta/OG 标签，不发起任何页面抓取，且默认预览图 `https://toolconv.com/og-image.png` 在本地/Preview 域名下会跨域加载失败。`data/tool-content.convert.ts` 的 `html-to-pdf` 声称读取 URL、保留 CSS 打印样式/@page/页眉页脚/可点击链接，实际 `lib/pdf-processing.ts:461-533` 的 `textDocumentToPdf` 只是剥离 script/style 与标签、转为纯文本并按 A4/Letter 与三档边距分页（不支持 URL 与 CSS 布局）；`markdown-to-pdf` 声称 CommonMark 渲染、语法高亮、表格、图片、深浅主题与智能分页，实际 `markdownToPlainText` 仅把 Markdown 化简为文本行并生成纯文本 PDF；`data/tool-content.pdf.ts` 的 `ocr-pdf` 声称输出带不可见文字层的可搜索 PDF、接受 JPG/PNG、三档质量模式、纠偏去噪与多语言并发，实际 `components/tools/pdf/PdfToolWorkspace.tsx:2087-2170` 与 `lib/pdf-rendering.ts:283-326` 仅接受 PDF、固定三组语言（`eng` / `chi_sim+eng` / `jpn+eng`）、逐页识别后输出带 `--- Page N ---` 的纯文本 TXT，不修改原 PDF。
- 优化方案与验收标准：以根站工作区真实输入/输出/限制为准重写以上 4 条内容的 intro、步骤、功能、FAQ、`privacyMode`、`inputFormats` 与 `outputFormats`（中英同步），移除未实现或与实现相反的描述；Open Graph 预览改用同源相对路径加载本站默认预览图并补描述性 alt；补充 `public-content.integration.ts` 断言隐私模式、格式元数据与关键文案，确保后续不再漂移。
- 本轮实现与验收：重写 4 条内容（OG 预览 `privacyMode: "local"`；HTML 转 PDF 输入 `html, htm`；OCR PDF 输入 `pdf` → 输出 `txt`），`WebToolWorkspace.tsx` 对 `https://toolconv.com/...` 图片使用同源路径预览并设置 `alt="Social card image preview" / "社交卡片图片预览"`；`public-content.integration.ts` 新增第 19 项断言（中英各 4 条工具页）。浏览器实测 `/tools/open-graph-preview/` 预览图 `src=/og-image.png` 加载成功（1200×630）、无失败请求、生成标签含 `og:title` 不含 `twitter:*`、侧栏显示本地隐私模式；`/convert/html-to-pdf/`、`/convert/markdown-to-pdf/` 可生成并下载 PDF 结果；集成测试 19 项通过。提交 `3d578a2`。
- 状态：[x] 已完成（2026-12-20，提交 `3d578a2`；同类问题在 O28 继续跟进其余工具）

### O25（P1，Round 6 执行）中文批量二维码与条码标签的无效行错误仍显示英文

- 现状与根因：O21 已统一接入 `lib/tool-feedback.ts`，但 `components/tools/qr/QrToolWorkspace.tsx:486`（批量 QR 无效行）与 `:920`（可打印条码标签无效行）仍直接输出 `row.error`。实测 `/zh/tools/printable-barcode-labels/` 选择 EAN-13 并输入 `Bad Name,12345` 显示 `第 1 行: GTIN-13 / EAN-13 requires 12 digits to calculate or 13 digits to validate.`；批量 QR 输入 `not-a-url` 显示 `Enter a complete URL.`。`lib/tool-feedback.ts` 缺少 `Enter a complete URL.`、`Invalid CSV row.` 与 `Batch limit is N rows.` 的翻译规则。
- 优化方案与验收标准：两处无效行错误经 `localizeToolText(locale, row.error ?? "")` 输出；补齐上述精确/动态翻译规则；英文页面保持原消息；补单元测试与中文浏览器断言。
- 本轮实现与验收：修改两处渲染与 `lib/tool-feedback.ts`；`lib/tool-feedback.test.ts` 增补 5 条翻译断言；`smoke-test.js` 新增中文批量 QR 与条码标签无效行断言（26 项冒烟通过），实测中文输出 `请输入完整 URL。` 与 `GTIN-13 / EAN-13 需要 12 位数字才能计算，或 13 位数字才能校验。`。提交 `dd7c710`。
- 状态：[x] 已完成（2026-12-20，提交 `dd7c710`）

### O26（P2，Round 6 执行）工具搜索的键盘焦点行为缺陷与 WebSite SearchAction `?q=` 目标未实现

- 现状与根因：`components/tools/ToolSearch.tsx` 的建议项为普通 `<a>` 会进入 Tab 顺序；按 Tab 后焦点进入 `role="option"` 链接，建议列表保持展开，此时按 Escape 无效（Escape 监听仅在输入框），用户需逐个 Tab 穿过最多 12 个选项才能离开。另 `components/seo/JsonLd.tsx:13-26` 的 `websiteSchema` 声明 `SearchAction` 目标为 `https://toolconv.com/tools/?q={search_term_string}`（中文为 `/zh/tools/?q=`），但 `/tools/` 与 `ToolSearch` 从未读取 `q` 查询参数，schema 指向的搜索入口无搜索效果。
- 优化方案与验收标准：建议项设置 `tabIndex={-1}`；容器级 Escape 关闭建议并把焦点归还输入框；焦点移出容器时自动收起；`ToolSearch` 挂载时读取 `window.location.search` 的 `q` 参数预填并展开建议。验收：Tab 离开即收起且不聚焦 option；方向键+Enter 可跳转；`/tools/?q=PDF` 与 `/zh/tools/?q=PDF` 预填并显示建议，Escape 清空收起。
- 本轮实现与验收：`ToolSearch.tsx` 增加 `inputRef`、容器 `onKeyDown`/`onBlur`、选项 `tabIndex={-1}` 与 `q` 参数初始化；`smoke-test.js` 第 9 项扩展 Tab/方向键断言，新增第 9b 项中英 `?q=` 预填断言（26 项全部通过）；SEO Drift 对首页与目录页比较无 Critical/Warning。提交 `b1886e5`。
- 状态：[x] 已完成（2026-12-20，提交 `b1886e5`）

### O27（P2，Round 6 执行）图片与 PDF 工具选择不支持的文件类型时静默无反馈

- 现状与根因：`components/tools/image/ImageToolWorkspace.tsx` 的 `handleFile` 在 `loadImageFromFile` 失败时调用 `setError(...)`，但错误提示 `<p role="alert">` 只在 `file && source` 成功分支内渲染（原 :1034），未加载到文件时错误不可见；拼贴工具的 `handleCollageFiles` 过滤掉非图片文件后直接 `return`，错误同样只在 `collageFiles.length > 0` 分支内渲染。`components/tools/pdf/PdfToolWorkspace.tsx` 中合并工具的 `addFiles` 静默过滤非 PDF，20 处单文件 `chooseFile`（原 :406/:647/...）与签名图片、Office、HTML/Markdown 选择器均在 `!selected` 时静默返回。
- 优化方案与验收标准：把图片工作区的错误提示移出成功条件块，拼贴与各 PDF 选择器在无可匹配文件时设置本地化错误（`Choose a PDF file.` / `请选择 PDF 文件。`、`Choose JPG, PNG, or WebP images.` / `请选择 JPG、PNG 或 WebP 图片。` 等），避免影响有效文件与成功流程；错误容器保持 `role="alert"`。
- 本轮实现与验收：`ImageToolWorkspace.tsx` 调整错误渲染位置并补拼贴无图片提示；`PdfToolWorkspace.tsx` 为合并与全部单文件/签名/Office/HTML/Markdown 选择器补充无匹配文件的错误提示并更新 `locale` 依赖；`smoke-test.js` 新增第 15 项中文图片压缩、合并 PDF、压缩 PDF 非法文件类型 `role=alert` 断言（26 项通过）。提交 `597f434`。
- 状态：[x] 已完成（2026-12-20，提交 `597f434`）

### O28（P1，Round 7 执行）音频、视频与 QR 工具说明与实际 FFmpeg / QR 工作区能力不符

- 现状与根因：第 6 轮抽查已确认音频、视频与部分 QR 条目描述未实现能力，本轮完整复测确认范围扩大：`components/tools/media/MediaToolWorkspace.tsx` 与 `lib/media-processing.ts` 仅提供浏览器内 FFmpeg WASM 参数（单/多文件、起止时间、码率、音量倍数、速度、CRF/720px 降采样、宽高、旋转/翻转、FPS/GIF 宽度、水印文字、SRT 字幕），所有路径均为完整 FFmpeg 编码；`data/tool-content.audio.ts` 仍声称 Web Audio API / OfflineAudioContext、波形与拖动手柄、自动淡入淡出、交叉淡入淡出、单声道下混、归一化/软限制、保持音高开关、0.25×–4×、`<video>` + Web Audio 提取等；`data/tool-content.video.ts` 与 `data/tool-content.convert.ts`（`video-to-gif`/`gif-to-video`）仍声称 WebCodecs/硬件解码、自动 remux、帧精确重编码与时间轴拖拽/波形、1080p/720p/480p 预设与模糊背景/双三次缩放/码率上限、元数据旋转、0.25×–4× 与音高校正/复制帧、三种倒放音频模式、LUFS 归一化、PNG Logo/九种位置/不透明度/平铺、软字幕与 VTT/ASS/字体样式/粘贴文本等。QR 侧 `components/tools/qr/QrToolWorkspace.tsx` 与 `lib/qr-processing.ts` 实际仅输出 SVG（生成器含颜色/码点/静区/纠错控制，默认 M 级；Logo 固定居中白底 20% 宽高并强制 H 级纠错）、vCard 4.0 单电话/单邮箱、`sms:` + `?body=`、日历按 TZID 本地时间（非 UTC）、扫描器仅二维码（zxing `BrowserQRCodeReader`，结果仅复制与打开 http/https 链接）、批量仅粘贴 URL 或 `name,url`（上限 100 行，ZIP 内为 SVG + `manifest.csv`）、条码使用 bwip-js 六种码制仅 PNG/SVG、可打印标签仅 5 种码制并通过浏览器打印（上限 60 行、A4/Letter 2/3 列）、GS1 仅 GTIN-8/12/13/14 与 SSCC-18 且需手选标准；`data/tool-content.qr.ts` 仍声称 PNG/JPG 导出、多电话/多邮箱标签、smsto:、UTC 存储、1D/Data Matrix/Aztec/PDF417 扫描与一键联网/添加联系人、CSV/TXT/XLSX 上传与列映射/PNG、JsBarcode/JPG、Avery 模板/热转印 PDF、GLN/自动识别/逐步计算等。
- 优化方案与验收标准：按 `MediaToolWorkspace` 与 `QrToolWorkspace` 实际控件、输出格式、限制逐条重写上述内容的 intro/howToSteps/useCases/features/FAQ 与 `inputFormats`/`outputFormats`/`maxFileSize`/`description`（中英同步），移除未实现能力；在 `scripts/public-content.integration.ts` 为每个媒体/QR 工具补充“格式元数据 + 禁止旧能力关键词 + 必需真实能力关键词”断言，避免再次漂移。验收：说明不含未实现控件/输出格式，用户可按文案完成实际操作，集成测试与冒烟通过。
- 本轮实现与验收：重写 `data/tool-content.audio.ts`（7 条）、`data/tool-content.video.ts`（11 条）、`data/tool-content.convert.ts`（`video-to-gif`/`gif-to-video` 2 条）与 `data/tool-content.qr.ts`（12 条，保留已准确的 `url-qr-code-generator`）；媒体工具统一 `maxFileSize: "500MB"`（与工作区推荐上限一致）并修正格式元数据；`data/tool-content.data-video.ts` 的 `video-compress` 经核对准确保持。`npm run build` 重新生成 `public/llms.txt` 与 `public/llms-full.txt`（同步新描述）；`scripts/public-content.integration.ts` 新增第 20 项能力对齐断言（30 个媒体/QR 工具页中英 60 次请求，含格式与禁止/必需文案），22 项集成测试全部通过；`lib/media-processing.test.ts` 等既有测试与浏览器回归通过。提交 `b01c568`。
- 状态：[x] 已完成（2026-12-21，提交 `b01c568`）

### O29（P2，Round 7 执行）多条路由 meta description 超过 160 字符

- 现状与根因：全量 442 路由扫描 `desc_len>160` 共 22 条：`/learn/what-is-*` 20 个英文术语页（298–369 字符，直接取 `entry.definition.en` 整段作为 description，见 `app/(en)/learn/[term]/page.tsx:26`）、`/about/`（223）、`/privacy/`（166）；中文术语页与列表页描述多为 46–69 字符未超限。另发现 4 个英文对比页 `slice(0,160)` 硬截断单词，单列为 O33。启发式阈值并非搜索引擎硬限制，但过长会令搜索结果摘要被截断。
- 优化方案与验收标准：新增按句界截断的 meta description 整理函数（优先保留完整句子，首句超长时才按词/字符边界加省略号），术语页与 About/Privacy 等静态页 metadata 统一使用，保持页面可见定义段/正文不变；同步覆盖 Compare 页面（见 O33）。验收：442 条路由 description 均 ≤160 且唯一、非简单重复 title；`page_checks.py` 不再报 `meta-description-too-long`；页面可见内容不变。
- 本轮实现与验收：新增 `lib/meta-description.ts` 的 `clampMetaDescription`（中文句号后不插空格，英文按句/词边界），应用于 `app/(en)/learn/[term]/page.tsx`、`app/(zh)/[locale]/learn/[term]/page.tsx` 与 `components/pages/StaticPageContent.tsx` 的 `getStaticPageDescription`（About/Privacy/Terms/Contact metadata，页面可见正文不变）；新增 `lib/meta-description.test.ts` 4 项单元测试与 `public-content.integration.ts` 第 21 项长描述页面断言；全量 442 路由扫描 description 均 ≤160、无重复；`page_checks.py` 不再报 `meta-description-too-long`。与 O33 合并提交 `d9965f3`。
- 状态：[x] 已完成（2026-12-21，提交 `d9965f3`）

### O30（P2，Round 7 执行）结构化数据富结果类型与低覆盖路由一致性

- 现状与根因：全量扫描 JSON-LD：`BreadcrumbList` 436（缺 `/`、`/zh/`、`/privacy/`、`/zh/privacy/`、`/terms/`、`/zh/terms/`，首页缺省属正常）、`Article` 72（Glossary 20×2 与 Compare 16×2，缺少可靠日期来源与 `image`；Compare Article description 被硬截断归入 O33）、`HowTo` 296 与 `FAQPage` 404 较多；站点无 Critical/High 结构化数据错误，所有 JSON-LD 可解析。按 seo-schema 规则，Google 已停止 HowTo 富结果（2023-09）与 FAQPage 富结果（2026-05-07 全站），现有标记保留无害可继续服务 GEO，不新增 HowTo、不编造日期/评分。
- 优化方案与验收标准：为 `/privacy/`、`/terms/`（中英）补 `BreadcrumbList` 与 `WebPage`（与可见面包屑一致）；Glossary/Compare `Article` 评估后保留现有真实字段，无可靠日期源时不添加 `datePublished`/`dateModified`；HowTo/FAQPage 维持现状并记录评估结果。验收：JSON-LD 可解析、地址同语言绝对、与可见内容一致，集成测试与 `verify:seo` 通过。
- 本轮实现与验收：`components/seo/JsonLd.tsx` 新增 `webPageSchema`；`components/pages/StaticPageContent.tsx` 为 privacy/terms（中英 4 页）输出同语言 `BreadcrumbList` 与 `WebPage`（About/Contact 保持 AboutPage/ContactPage + Organization）；`public-content.integration.ts` 新增第 22 项断言；全量 442 路由 JSON-LD 可解析，`BreadcrumbList` 增至 440、`WebPage` 4；Glossary/Compare `Article` 不编造日期，HowTo/FAQPage 按评估保留。提交 `1037f1d`。
- 状态：[x] 已完成（2026-12-21，提交 `1037f1d`）

### O31（P2，待后续）标题与短描述长度启发式（不批量盲改）

- 现状与根因：全量扫描 `title<30` 344 条（多为 `PDF to Word | toolconv`、`What is PNG? | toolconv`、分类/联系/隐私页等简洁自动标题）、`title>60` 4 条（4 个 AU 产品指南页 61–70 字符）、`desc<70` 200 条（多为中文自动描述 46–69 字符）。均为显示截断启发式，现有标题与描述均唯一、无缺失，绝大多数符合页面意图。
- 优化方案与验收标准：仅对确有流量或展示需要的高价值工具/分类页补充更具体的描述性 title（保持 ≤60 字符且不与现有 title 重复）；中文短描述按字符宽度评估，不因启发式阈值批量改写；如需执行先以真实点击率数据筛选，验收用 `page_checks.py` 与全量重复检查确认无回归。
- Round 8 评估（2026-12-21）：全量 442 路由复测 `title<30` 344、`title>60` 4（4 个 AU 产品指南页）、`desc<70` 200、`desc>160` 0，title/description 无重复无缺失；`page_checks.py` 代表路由仅 `title-too-short` 与联系页 `thin-content`。现有自动标题与短描述语义准确且唯一，缺少真实 SERP/CTR 数据支撑，按「不批量盲改」原则本轮不改动；后续应以流量与点击数据筛选少量高价值页再执行。
- Round 9 评估（2026-12-21）：全量 442 路由复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，title/description 无重复无缺失；无新增流量/CTR 数据，维持不批量盲改。
- Round 10 评估（2026-12-22）：全量 442 路由复测 `title<30` 344、`title>60` 4（4 个 AU 产品指南页）、`desc<70` 200、`desc>160` 0，title/description 无重复无缺失；代表路由 `page_checks.py` 仅 `title-too-short` 与联系页 `thin-content`；无新增流量/CTR 数据，维持不批量盲改。
- 状态：[ ] 待后续

### O32（P2，Round 7 执行）robots.txt 显式列出 Claude-SearchBot / Claude-User 放行

- 现状与根因：`public/robots.txt` 已显式放行 `OAI-SearchBot`、`ChatGPT-User`、`PerplexityBot` 等搜索类爬虫，训练类爬虫 `ClaudeBot`/`anthropic-ai` 被 `Disallow: /`；`Claude-SearchBot` 与 `Claude-User` 目前仅由 `User-agent: *` 的 `Allow: /` 覆盖，未被显式列出。按 `seo-geo` 区分，`Claude-SearchBot` 决定 Claude 搜索引用（与训练爬虫 `ClaudeBot` 不同），显式放行可减少爬虫实现差异与维护歧义。
- 优化方案与验收标准：在 robots.txt 的搜索类爬虫放行区增加 `User-agent: Claude-SearchBot` 与 `User-agent: Claude-User` 的 `Allow: /`（中英注释说明只放行搜索/用户触发抓取，不改变 `ClaudeBot` 拦截）；不改动现有 Sitemap 行与其它指令。验收：robots 解析与 `seo-geo` 核对显示两类爬虫允许、`ClaudeBot` 仍禁止；测试与构建不受影响。
- 本轮实现与验收：`public/robots.txt` 在搜索类爬虫放行区新增两条 `Allow: /` 并更新注释；`lib/cdn-optimization.test.ts` 将两者加入 `allowedAgents` 并继续断言 `ClaudeBot`/`anthropic-ai` 禁止（6 项测试通过）；`agentic_check.py` 仍确认搜索类爬虫未被禁止。提交 `c4552d8`。
- 状态：[x] 已完成（2026-12-21，提交 `c4552d8`）

### O33（P2，Round 7 执行）英文对比页 meta description 与 Article description 在 160 字符处硬截断单词

- 现状与根因：全量 442 路由扫描发现 14 个英文对比页（如 `/compare/png-vs-jpg/`、`/compare/webp-vs-png/`、`/compare/pdf-vs-word/`）的 `<meta name="description">` 长度恰为 160 字符但末尾截在单词中间（`/compare/png-vs-jpg/` 为 `... PNG uses lossless compression an`）；根因为 `app/(en)/compare/[slug]/page.tsx:30`、`app/(zh)/[locale]/compare/[slug]/page.tsx:41` 与 `components/pages/ComparePageContent.tsx:42` 直接 `pair.intro[locale].slice(0, 160)`，同样截断进入 `Article` JSON-LD `description`；中文对比页 intro 多为 89–143 字符未触顶但也走硬截断逻辑。
- 优化方案与验收标准：统一改用 O29 的 `clampMetaDescription`（按句界截断），对比页 metadata 与 Article description 均完整句收尾且 ≤160 字符、与继承的 `og:description` 一致；中文短 intro 保持原文；补充集成断言。
- 本轮实现与验收：三处 `.slice(0, 160)` 改为 `clampMetaDescription(pair.intro[locale])`；全量扫描确认 14 个英文对比页 description 均以完整句收尾且 ≤160、无重复，Article description 同步；`public-content.integration.ts` 第 21 项覆盖 `/compare/png-vs-jpg/`、`/compare/pdf-vs-word/` 中英 4 页；提交 `d9965f3`（与 O29 合并）。
- 状态：[x] 已完成（2026-12-21，提交 `d9965f3`）

### O34（P1，待后续）数据与 Web 工具说明仍存在与工作区能力不符的声明

- 现状与根因：本轮内容审计抽查 `data/tool-content.web.ts` 与 `data/tool-content.data-video.ts` 发现与 O28 同根因的能力偏差：`utm-builder` 声称值默认小写、校验空格/非 ASCII 与混用参数、实时解码预览与批量 CSV 导出，而 `components/tools/web/WebToolWorkspace.tsx` 的 `UtmTool` 仅 6 个输入框 + Build URL；`meta-tag-generator` 声称输出 viewport/charset/Twitter Card 并可导出片段，实际 `lib/web-processing.ts:144-174` 仅输出 title/description/canonical/robots/OG（可选 `og:site_name`/`og:image`）；`json-to-csv` 声称可选 UTF-8 BOM、数组拼接/延展开关，实际 `lib/data-processing.ts:190-208` 固定按点号展平、数组以 JSON 字符串写入并警告，仅有分隔符选项；`json-diff` 声称数组对齐方式/忽略键序与空白选项及 HTML 输出，实际 `lib/data-processing.ts:362-373` 仅输出文本差异。
- 优化方案与验收标准：沿用 O28 方法逐条核对 `data/tool-content.{data-video,web,...}.ts` 与对应工作区组件/`lib/*-processing.ts`，按真实控件、输出与限制重写中英内容及格式元数据，并为各类别补充能力关键词核对断言；先以 UTM、Meta Tag、JSON to CSV、JSON Diff 四条为起点建立样板。验收：说明不再出现未实现选项/导出，集成测试与浏览器回归通过。
- 复测与状态：Round 7 新发现（P1，需较大范围双语内容重写；本轮 O28 已占同类内容重写容量，按单项闭环不拆半成品，下一轮首位执行）。Round 8 首位执行。
- 本轮实现与验收（2026-12-21，提交 `2947873`、`02ba1c0`）：按实际工作区与 `lib/web-processing.ts`、`lib/web-remote-checks.ts`、`lib/data-processing.ts` 重写并补充能力对齐说明——`data/tool-content.web.ts` 重写 11 条（`utm-builder`、`meta-tag-generator`、`robots-txt-tester`、`sitemap-validator`、`hreflang-generator`、`redirect-checker`、`ssl-certificate-checker`、`ip-subnet-calculator`、`jwt-decoder`、`uuid-generator`、`hash-generator`）并微调 `open-graph-preview` 图片 URL 可选性措辞，保留已准确的 `http-header-checker`、`dns-lookup`；`data/tool-content.data-video.ts` 重写 10 条（`json-diff`、`csv-viewer`、`csv-split`、`csv-merge`、`csv-remove-duplicates`、`xml-formatter`、`yaml-validator`、`sql-formatter`、`regex-tester`、`unix-timestamp-converter`），保留已准确的 `json-formatter-validator`、`video-compress`；`data/tool-content.convert.ts` 重写 `json-to-csv`（与 O35 去重配合）、`json-to-xml`、`xml-to-json`、`json-to-yaml`、`yaml-to-json`，保留已准确的 `csv-to-json`；修正文本型数据工具的 `inputFormats`/`outputFormats`（如 `json → txt`、`csv, tsv → md`、`yaml, yml → json`）并移除无文件输入工具的 `maxFileSize` 声明。`scripts/public-content.integration.ts` 新增「数据与 Web 工具说明及格式元数据与实际本地工作区能力一致」断言：覆盖 26 个工具页 × 中英 52 次请求，逐页校验格式元数据、禁止旧能力关键词、要求真实能力关键词。验收：集成 24 项通过（新增 2 项：O34 与 O36）、单元测试 152 项通过、全量 442 路由 0 issues、浏览器回归无新问题。
- 状态：[x] 已完成（2026-12-21，提交 `2947873`、`02ba1c0`）

### O35（P2，待后续）tool-content 中存在重复定义且被覆盖的 json-to-csv 条目

- 现状与根因：`data/tool-content.data-video.ts` 与 `data/tool-content.convert.ts` 均定义 `json-to-csv`；`data/tool-content.ts` 的 `TOOL_CONTENT` 合并顺序中 `CONVERT_CONTENT` 在后，前者被后者整体覆盖，成为不生效的重复数据；两份内容还各自包含与工作区不符的描述（见 O34），增加维护与漂移风险。
- 优化方案与验收标准：删除 `data/tool-content.data-video.ts` 中重复的 `json-to-csv`（保留并重写单一权威条目），确认 `TOOL_CONTENT` 键数量不减少；可增加测试检查各 `tool-content.*.ts` 键不重复。验收：工具页内容与元数据不变（除 O34 重写外），测试通过。
- 本轮实现与验收（2026-12-21，提交 `d27bcbc`）：删除 `data/tool-content.data-video.ts` 中被覆盖的 `json-to-csv`，仅保留 `data/tool-content.convert.ts` 的权威条目（该条目由 O34 按实际能力重写）；新增 `lib/tool-content.test.ts` 3 项单元测试（11 个内容文件无重复 slug、`json-to-csv` 仅在 convert.ts 且 `TOOL_CONTENT` 指向该条目、`TOOL_CONTENT` 覆盖全部 148 个登记工具且键数为 148）。验收：单元测试 152 项通过，`TOOL_CONTENT` 数量与页面元数据不变（除 O34 重写外）。
- 状态：[x] 已完成（2026-12-21，提交 `d27bcbc`）

### O36（P2，待后续）媒体工具首次运行下载约 32 MB FFmpeg 引擎未在界面预告

- 现状与根因：`public/ffmpeg/ffmpeg-core.wasm` 为 32,129,114 B（本地 gzip 传输 10,255,565 B），`public/ffmpeg/ffmpeg-core.umd.js` 114,673 B；`components/tools/media/MediaToolWorkspace.tsx:76` 仅在首次点击运行后显示 `Loading FFmpeg engine...` 进度条，未提前告知需下载约 32 MB（gzip 约 10 MB）引擎；弱网或移动网络下用户可能误以为卡死并重复点击。
- 优化方案与验收标准：在媒体工作区文件选择区/说明中提前提示首次运行会加载约 32 MB 的本地 FFmpeg 引擎、之后由浏览器缓存；保持不预加载（避免所有页面承担体积）与现有缓存头；如要优化可进一步评估压缩与缓存策略。验收：中英文案与实际 `/ffmpeg/*` 响应大小一致，工作区提示首屏可见，测试与构建通过。
- 本轮实现与验收（2026-12-21，提交 `ede0251`）：在 `components/tools/media/MediaToolWorkspace.tsx` 运行按钮上方新增首屏提示（`!loaded` 时显示，保留现有加载进度与缓存行为）：英文 `First run downloads the FFmpeg WASM engine (about 32 MB) from this site once. The browser caches it for later runs; files are not uploaded.`，中文 `首次运行会从本站下载 FFmpeg WASM 引擎（约 32 MB），浏览器会缓存供之后复用；文件不会上传。`；不改变 `public/ffmpeg/*` 资产与预加载策略（`/ffmpeg/ffmpeg-core.wasm` 32,129,114 B、gzip 10,195,750 B；`/ffmpeg/ffmpeg-core.umd.js` 114,673 B、gzip 30,351 B）。`scripts/public-content.integration.ts` 新增断言覆盖 `/tools/audio-convert/`、`/tools/video-compress/`、`/convert/video-to-gif/`、`/tools/video-subtitles/` 中英 8 页的首屏提示。验收：集成 24 项通过、构建通过、浏览器回归无新问题。
- 状态：[x] 已完成（2026-12-21，提交 `ede0251`）

### O37（P2，待后续）Agent 可发现性可选信号（Content-Signal / Markdown 交付 / WebMCP）

- 现状与根因：`agentic_check.py` 对本地构建输出：P0 3/3 通过；P1 仅 info 项——robots.txt 未声明 `Content-Signal`，站点未提供 `Accept: text/markdown` 或 `.md` 对等页面；P2 `webmcp-tools` info 与若干 well-known 项 NA（`api-catalog`、`oauth-*`、`agent-card.json` 等仅适用于对应服务）。当前 `llms.txt`、`llms-full.txt`、服务端渲染与 robots 显式 AI 组已满足核心可发现性。
- 优化方案与验收标准：评估是否在各 robots 分组补充 `Content-Signal: search=yes, ai-input=yes, ai-train=no`（社区草案，非强制；Google 不据此执行）；如决定提供 Markdown 对等交付，需为静态/工具页建立内容等价与 `Vary: Accept` 约定；WebMCP/well-known 按业务需要再启用，不盲目添加。验收：变更需有明确产品决策并与现有 SEO/缓存/安全测试一致；未启用前保持现状并记录为评估项。
- 复测与状态：Round 7 新发现（seo-agentic info，非缺陷；无消费者确认请求 Markdown 或 WebMCP，暂不改造）。
- Round 8 评估（2026-12-21）：`agentic_check.py` 本会话仍受 URL 安全策略/代理限制无法直连（与第 7 轮相同）；结合第 7 轮输出与本地 `robots.txt`、`llms.txt`、`llms-full.txt` 复核，P0 项全通过，P1 仅 info。评估结论：暂不添加 `Content-Signal`（社区草案，无已确认的消费方，Google 不据此执行）；暂不提供 Markdown 对等交付（无消费者确认请求，且需为全部静态/工具页建立内容等价、`Vary: Accept` 与 canonical 约定，并与现有 SEO/缓存/安全测试保持一致后方可启用）；WebMCP 与 well-known 资源对本站无对应 API/表单事务场景，不盲目添加。保持现有 SSR、`llms.txt`/`llms-full.txt` 与 robots 显式 AI 分组。
- Round 9 评估（2026-12-21）：`agentic_check.py` 生产与本地仍受代理/URL 安全策略限制；本地 `robots.txt`、`llms.txt`、`llms-full.txt` 复核与第 8 轮一致（P0 通过，P1 仅 info）。维持暂不启用 `Content-Signal`、Markdown 对等交付与 WebMCP。
- Round 10 评估（2026-12-22）：`agentic_check.py` 设置 `NO_PROXY=*` 后对生产执行成功：P0 3/3 通过，P1 仅 `Content-Signal` 与 Markdown 两项 info，P2 仅 `webmcp` info/NA；本地 URL 仍被脚本拒绝，本地 `robots.txt`/`llms.txt` 复核一致。仍无消费方确认请求 Markdown/WebMCP，Google 不据此执行 `Content-Signal`，维持暂不启用可选信号。
- 状态：[ ] 待后续

### O38（P2，Round 9 执行）数据工具工作区统一显示「缩进」选项但多数工具不生效

- 现状与根因：`components/tools/data/DataToolWorkspace.tsx:203-216` 对所有数据工具无条件渲染「缩进」下拉框（2/4 空格），但仅 `json-formatter-validator`、`json-to-xml`、`xml-to-json`、`csv-to-json`、`yaml-to-json`、`yaml-validator`、`xml-formatter` 等会读取 `options.indent`；`json-diff`、`csv-viewer`、`csv-split`、`csv-merge`、`csv-remove-duplicates`、`regex-tester`、`unix-timestamp-converter` 忽略该选项；`sql-formatter`（`lib/data-processing.ts:626`）为规则重写不接受缩进参数；`json-to-yaml`（`lib/data-processing.ts:699-708`）调用 `toYaml(value, 0)` 固定 2 空格，但 `stats` 仍输出 `${options.indent} space indent`，选择 4 空格时统计文案与实际输出不一致。
- 复现：在 `/tools/sql-formatter/` 或 `/tools/json-to-yaml/` 把侧栏「缩进」改为 4 个空格并运行，输出缩进不变；`json-to-yaml` 结果摘要显示 `4 space indent` 而实际 YAML 为 2 空格。
- 优化方案与验收标准：按工具能力条件渲染「缩进」下拉框（仅对实际使用缩进的工具显示），并让 `json-to-yaml` 遵循 `options.indent` 或修正其统计文案（与 O34 文案「输出固定 2 空格」保持一致，推荐实现缩进参数支持）；补充 `lib/data-processing.test.ts` 覆盖 4 空格 YAML 缩进与摘要一致；验收：不生效工具不再显示缩进控件，现有数据工具测试与浏览器回归通过。
- 本轮实现与验收（2026-12-21，提交 `b5dec67`）：
  - `lib/data-processing.ts` 新增 `DATA_TOOL_CONTROLS` / `dataToolHasControl(slug, control)` 能力表：仅 `json-formatter-validator`、`json-to-xml`、`xml-to-json`、`csv-to-json`、`json-to-yaml`、`yaml-to-json`、`xml-formatter`、`yaml-validator` 声明 `indent`；分隔符、首行表头、类型推断、键排序、压缩、分段行数、时间戳单位分别对应实际生效工具。
  - `components/tools/data/DataToolWorkspace.tsx` 按能力表条件渲染侧栏控件（缩进控件增加 `data-tool-option="indent"` 断言钩子），不再对 `sql-formatter`、`json-diff`、`csv-*` 等不读取缩进的工具显示「缩进」。
  - `lib/data-processing.ts` 的 `toYaml` 增加步长参数并在 `jsonToYaml` 传入 `options.indent`，输出与 `stats`（`N space indent` / 中文「缩进 N 个空格」）一致；`data/tool-content.convert.ts` 更新 `json-to-yaml` 中英 intro/howToSteps/features/faq，说明侧栏可在 2/4 空格间选择且不再声称固定 2 空格；`scripts/capability-cases.ts` 更新该页 forbid/require 关键词并新增缩进能力分组 `DATA_TOOL_INDENT_SLUGS` / `DATA_TOOL_NO_INDENT_SLUGS`。
  - 测试：`lib/data-processing.test.ts` 新增 2 项（4 空格 YAML 输出与统计一致、能力表与实际读取选项一致）；`scripts/public-content.integration.ts` 新增「数据工具侧栏仅对实际生效的工具显示缩进控件」（17 个工具 × 中英 34 次请求），文件 899 行仍在 1000 行内。验收：集成 25 项、单元 154 项通过；浏览器验证 4 空格输出与统计一致（中英）、不生效工具隐藏缩进控件、原有效工具保留控件，无 console 错误。
- 状态：[x] 已完成（2026-12-21，提交 `b5dec67`）

### O39（P1，Round 10 执行）计算器、单位换算、Excel、图片与 PDF 工具说明仍存在与工作区能力不符的声明

- 现状与根因：第 9 轮对尚未做同类能力核对的类别抽检（详见 Round 9 审计），发现 `data/tool-content.calc.ts` 9 条、`data/tool-content.unit.ts` 多条、`data/tool-content.convert.ts` 中 Excel 4 条、`data/tool-content.image.ts` 多条与 `data/tool-content.pdf.ts` 多条声明了工作区未实现的控件、算法、导出或选项（如摊还表/额外还款、日期差开关、12/24 小时切换、折扣叠加、比赛预设、点击复制/小数精度、亩/坪/英制液量、bit/byte 切换、kgf/cm²、多工作表/`.xls`/ZIP/BOM、裁剪手柄/批量水印/任意角度旋转/k-means/CSS 导出/多分辨率 ico、PDF 缩略图拖拽/多选/涂黑等）。根因与 O28/O34 相同：说明内容沿用子域或设想功能，未随根站工作区实现核对。
- 优化方案与验收标准：沿用 O28/O34 方法，逐条核对 `data/tool-content.{calc,unit,convert,image,pdf}.ts` 与 `components/tools/calc/CalcToolWorkspace.tsx`、`lib/calc-processing.ts`、`components/tools/unit-converter/UnitConverterTool.tsx`、`lib/unit-conversions.ts`、`components/tools/data/ExcelDataToolWorkspace.tsx`、`lib/excel-processing.ts`、`lib/image-processing.ts` 及 PDF 工具实现，按真实控件、处理逻辑、输出文件名与限制重写中英 `intro`/`howToSteps`/`useCases`/`features`/`faq`，并同步修正 `inputFormats`/`outputFormats`/`privacyMode`/`maxFileSize`；在 `scripts/capability-cases.ts` 增补能力关键词断言（保持 `scripts/public-content.integration.ts` <1000 行）。验收：中英说明只描述真实能力，集成断言与浏览器回归通过。
- 复测与状态：Round 9 新发现（P1，需较大范围双语内容重写，按单项闭环不拆半成品，下一轮首位执行）。
- Round 10 实现与验收（2026-12-22，提交 `fd07dea`）：按实际工作区与处理模块逐项重写 `data/tool-content.calc.ts` 23 条（`age`、`date-difference`、`add-subtract-days`、`business-days`、`hours`、`loan`、`mortgage`、`compound-interest`、`simple-interest`、`savings`、`investment-return`、`time-card`、`discount`、`monthly-payment`、`amortization`、`bmi`、`bmr`、`tdee`、`calorie`、`body-fat`、`running-pace`、`concrete`、`paint`；保留已准确的 `tile-calculator`/`flooring-calculator`）、`data/tool-content.unit.ts` 9 条（保留 `length-converter`）、`data/tool-content.convert.ts` 中 Excel 4 条与 PDF/Office 转换 10 条（`pdf-to-jpg`、`jpg-to-pdf`、`pdf-to-png`、`pdf-to-image`、`pdf-to-text`、`word-to-pdf`、`excel-to-pdf`、`pdf-to-ppt`、`pdf-to-excel`、`heic-to-pdf`；保留已准确的 `pdf-to-word`/`html-to-pdf`/`markdown-to-pdf` 等）、`data/tool-content.image.ts` 11 条（保留 `image-compress`/`image-resize`）、`data/tool-content.pdf.ts` 10 条（保留 `compress-pdf`/`merge-pdf`/`ocr-pdf`）；同步修正 `inputFormats`/`outputFormats`/`maxFileSize`（Excel 仅 `.xlsx`、文本输入 Excel 与 SVG 编辑器移除虚假上传限制、PDF 工具统一 100 MB 建议、图片与格式元数据对齐真实输出）。`scripts/capability-cases.ts` 新增 `O39_CAPABILITY_CASES` 覆盖 67 个工具页 × 中英 134 次请求的关键词与格式断言；`scripts/public-content.integration.ts` 新增同名测试（912 行，`capability-cases.ts` 960 行，均 <1000 行）。验收：集成 26 项、单元 156 项通过；全量 442 路由 0 issues、SEO Drift 0；改写代表页 `content_quality.py` 77–92 无 flags；浏览器 smoke 26/0、308 次代表路由加载 0 issues、定向交互（`age-calculator`、`csv-to-excel`）通过。
- 状态：[x] 已完成（2026-12-22，提交 `fd07dea`）

### O40（P2，Round 9 执行）HEIC 对比页英文描述以词边界截断并带省略号，转义后超过 160 字符

- 现状与根因：全量 442 路由扫描发现 `/compare/heic-vs-jpg/` 英文 meta description 以 `... JPG at the` 后接 `…` 截断，且 `Apple's` 经 HTML 属性转义为 `Apple&#x27;s` 后长度 161；根因是 `data/compare-pairs.ts:532` 英文 intro 首句 168 字符，超过 `clampMetaDescription` 160 上限后走词边界截断回退（同样进入 Article description）。
- 优化方案与验收标准：缩短该页英文 intro 首句，使按句界截断后以完整句收尾且 HTML 转义后 ≤160 字符；在 `scripts/public-content.integration.ts`「长描述页面输出最多 160 字符且在句界完整收尾」路由列表加入 `/compare/heic-vs-jpg/`。验收：全量扫描 `desc>160` 0、非句尾 0，集成测试通过。
- 本轮实现与验收（2026-12-21，提交 `887c978`、`81004a3`）：英文 intro 首句改为 `HEIC (High Efficiency Image Container) is Apple's modern default for photos, storing images at roughly half the size of JPG at the same quality.`（原始 144 字符、转义后 149 字符）；集成断言路由加入 `/compare/heic-vs-jpg/`。验收：集成 25 项通过；全量 442 路由 `desc>160` 0、非句尾 0，仅该页 description 相对基线变化（SEO Drift 预期内）。
- 状态：[x] 已完成（2026-12-21，提交 `887c978`、`81004a3`）

### O41（P2，Round 10 执行）Favicon 生成器复制的 head 片段引用不存在的 `site.webmanifest`

- 现状与根因：`components/tools/image/ImageToolWorkspace.tsx` 的 `faviconHtmlSnippet` 包含 `<link rel="manifest" href="/site.webmanifest">`，但工作区只生成 10 个 PNG 尺寸，既未生成清单文件，站点与 `public/` 也不存在 `/site.webmanifest`；用户复制 head 片段后会引入指向 404 的 manifest 链接。
- 优化方案与验收标准：head 片段只保留实际生成且命名匹配的 16/32/180 PNG 图标链接；抽离可测试的 `FAVICON_HEAD_SNIPPET` 常量并从组件引用；同步更新 `data/tool-content.image.ts` 中英说明与 FAQ、`scripts/capability-cases.ts` 断言并补单元测试。验收：片段不含 `/site.webmanifest`，包含三条正确 PNG 链接；生成 10 个 PNG 的浏览器交互与测试通过。
- 本轮实现与验收（2026-12-22，提交 `68f037b`）：`lib/image-processing.ts` 新增 `FAVICON_HEAD_SNIPPET`（32×32、16×16、180×180 三条 `<link>`，移除 manifest 引用），组件 `faviconHtmlSnippet` 改为引用该常量；新增 `lib/image-processing.test.ts` 单元测试；`data/tool-content.image.ts` 的 favicon 说明和 FAQ 不再声称附带 manifest；`scripts/capability-cases.ts` 更新 favicon 关键词断言。验收：定向浏览器实测生成 10 个 PNG、head 片段仅含三条 PNG 链接且无 `site.webmanifest`、无 console 错误；最终单元 156 项、集成 26 项通过。
- 状态：[x] 已完成（2026-12-22，提交 `68f037b`）

### O42（P2，Round 10 执行）图片裁剪比例按钮在画幅不匹配时破坏目标比例

- 现状与根因：`components/tools/image/ImageToolWorkspace.tsx` 的 `1:1`、`4:3`、`16:9`、`9:16` 快捷按钮以源图完整宽度为起点并仅把高度截到图片高度；例如 2000×1000 横向图点击 `9:16` 实际得到 2000×1000（2:1），按钮标签与裁剪框比例不符，且左上角起点未居中取景。
- 优化方案与验收标准：在 `lib/image-processing.ts` 新增 `ratioCropBox`，在图片范围内计算居中、精确保持目标比例的最大整数像素裁剪框（宽度或高度受边界约束时按比例回缩另一维）；组件复用；补单元测试；同步更新中英说明与断言。验收：200×100 横向图点 `9:16` 得居中 `56×100`（9:16），`1:1` 在 800×600 图得 `600×600` 居中，不越界；浏览器交互无 console 错误。
- 本轮实现与验收（2026-12-22，提交 `3412117`）：`lib/image-processing.ts` 新增 `ratioCropBox` 并在 `ImageToolWorkspace.tsx` 四个比例按钮中复用；`lib/image-processing.test.ts` 增加裁剪比例断言（共 2 项）；`data/tool-content.image.ts` 更新 `image-crop` 中英 intro/steps/features/FAQ 描述居中精确比例；`scripts/capability-cases.ts` 增加比例断言。验收：定向浏览器实测 200×100 点 `9:16` 得 `x=72,y=0,w=56,h=100`（0.5625），无 console 错误；最终单元 156 项、集成 26 项通过。
- 状态：[x] 已完成（2026-12-22，提交 `3412117`）

## 本轮执行顺序与边界

Round 1：O1 → O2 → O3 → O4 → O5，每项独立提交，提交后分别运行对应验证命令。
Round 2：O6 → O7 → O8 → O15 → O9，每项独立提交并按影响范围运行集成测试与浏览器回归。
Round 3：O10 → O11 → O12 → O13，每项独立提交并按影响范围运行集成测试与浏览器回归。
Round 4：O14 → O17（逐项独立提交与验证）；O16 评估后标 `[Blocked]`，O18–O20 保留待后续。
Round 5：O21 → O19 → O20 → O22（逐项独立提交与验证）；O18 保留待后续。
Round 6：O23 → O24 → O25 → O26 → O27（逐项独立提交与验证）；O28–O32 待后续，O16 维持 `[Blocked]`，O18 保留待后续。
Round 7：O28 → O29 → O30 → O32 → O33（按项独立提交与验证）；O34–O37 待后续，O16 维持 `[Blocked]`，O18、O31 保留待后续。
Round 8：O35 → O34 → O36（先移除重复 `json-to-csv` 作为重写前提，再对齐数据与 Web 工具说明/格式元数据并建立 26 页能力断言；O34 含 `convert.ts` 补充提交）；O31、O37 评估后保留待后续，O16 维持 `[Blocked]`，O18 保留待后续，新登记 O38。
Round 9：O38 → O18（五个超限模块逐项拆分并分别提交）→ O40（HEIC 对比页描述）；新登记 O39（P1，计算器/单位/Excel/图片/PDF 内容能力对齐，下一轮首位）；O31、O37 评估后保留待后续，O16 维持 `[Blocked]`。
Round 10：O39（计算器/单位/Excel/图片/PDF 及 convert.ts PDF/Office 内容能力对齐 + 67 页断言）→ O41（favicon head 片段移除未提供的 manifest 引用）→ O42（图片裁剪比例按钮保持精确比例）；O31、O37 评估后保留待后续，O16 维持 `[Blocked]`。
每项完成后更新本清单状态为 `[x]`；如两次修复仍失败则回滚该项并标记 `[Blocked]`。
不发布生产，不修改 `.env`、生产配置、域名与部署脚本。

## 本轮最终回归验证（2026-12-18）

- `npm run lint`（`tsc --noEmit`）：通过。
- 单元测试：135 项通过。
- 集成测试：`public-content.integration.ts` 13 项、`html-lang.integration.ts` 4 项、`catalog-payload.integration.ts` 3 项全部通过。
- `npm run verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`npm run verify:links`（442 条 sitemap 路由、334 条抽样内链）、`npm run verify:internal-links`、`npm run verify:deployment` 全部通过。
- `npm run build` 通过，仅剩已知的 workspace root 推断警告（列入 O10）；`git diff --check` 通过。
- 浏览器（Chrome）回归：`smoke-test.js` 18 项通过 / 0 失败；桌面 52 条路由无控制台错误（404 文档资源日志除外）、无横向溢出、`<h1>` 均为 1；移动端 390px 22 条路由无横向溢出，导航下拉面板完全位于视口内（工具菜单 `x=16, width=358`）；工具搜索、导航菜单、百分比计算器、单位换算、二维码、CSV 转 JSON、图片压缩与合并 PDF 工作区 hydration 与交互正常。
- 全量 sitemap 扫描：442 条路由 0 条 description / canonical / lang / h1 异常；全站 442 条内部链接均可 200 直达，无 localhost 链接泄漏。
- 工具页客户端脚本：百分比计算器 1,480 KB → 589 KB，二维码 1,480 KB → 621 KB，CSV 转 JSON 1,480 KB → 575 KB，合并 PDF 1,480 KB → 1,076 KB；目录类页面（约 541–546 KB）与 HTML 体积阈值保持不变。
- 本轮未执行 `vercel --prod` 或任何生产部署/域名操作；Preview 状态见任务汇报。

## Round 2 最终回归验证（2026-12-18）

- `npm run lint`（`tsc --noEmit`）：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：136 项通过。
- 集成测试：`public-content.integration.ts` 16 项、`html-lang.integration.ts` 4 项、`catalog-payload.integration.ts` 3 项、`root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）全部通过。
- `npm run build` 通过，仅剩已知 workspace root 警告（O10）；`git diff --check` 通过。
- 浏览器（Chrome）回归：`smoke-test.js` 20 项通过 / 0 失败（含新增上传键盘可达性与普通计算器空输入断言）；桌面 1280px 与移动 390px 各 44 条代表路由扫描均无控制台错误/警告、无网络失败、无横向溢出、`<h1>` 均为 1、图片均有 alt、链接/按钮均有可访问名称、未命名表单控件 0 个；未知路径 404 行为不变（`/zh/*` 的 `lang="en"` 属 O11 待后续项）。
- 本轮未执行 `vercel --prod`、生产 alias/域名或部署配置变更；Preview 候选状态见任务汇报。

## Round 3 最终回归验证（2026-12-18）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：均无输出、通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：136 项通过。
- 集成测试：`public-content.integration.ts` 17 项、`html-lang.integration.ts` 5 项、`catalog-payload.integration.ts` 3 项、`root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment`（444 条静态生成页、318 条内容路由、442 条 sitemap 路由）全部通过。
- `npm run build` 通过，无 workspace root 推断警告、无构建告警；`git diff --check` 通过。
- 浏览器（Chrome）回归：`smoke-test.js` 20 项通过 / 0 失败；桌面 1280px 与移动 390px 共 90 次页面检查（45 条路由，含 38 条原页面与 7 条中英未知 404）全部满足预期状态码、`<h1>` 为 1、`lang` 正确、无横向溢出、图片均有 alt、无 console 报错/警告；404 页导航/页脚/搜索建议可用；工具目录、AU/US 专区与 About/Contact 的 JSON-LD 类型在浏览器中均可解析；移动端工具菜单位于视口内并支持 Escape 关闭；工具搜索建议正常。
- 页面可见内容：O12 前后 16 条代表路由的可见文本逐字一致；O13 的 JSON-LD 10 条路由均解析通过并与可见条目一致。
- 本轮未执行 `vercel --prod`、生产 alias/域名或部署脚本变更；Preview 候选见下方累计摘要。

## Round 4 最终回归验证（2026-12-19）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：136 项通过。
- 集成测试：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 6 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`（无孤儿页、入链/出链阈值通过）、`verify:deployment`（318 条内容路由、442 条 sitemap 路由、历史重定向）全部通过。
- `npm run build` 通过，无构建告警；`git diff --check` 通过。
- 浏览器（Chrome）回归：`smoke-test.js` 20 项通过 / 0 失败；桌面 1280px 与移动 390px 各 46 条代表路由（含中英 404）除 404 文档预期资源 404 控制台消息外无 console 报错/警告、无网络失败、无横向溢出、`<h1>` 均为 1、图片 alt 完整、链接/按钮/表单控件均有可访问名称；320/360/390px 窄屏与工具/语言菜单展开全部位于视口内；页脚「探索 / Explore」三入口在桌面/移动端可见且点击导航正确。
- O17 响应头实测：`/`、`/zh/`、`/tools/image-compress/`、404、`/api/monitoring` 与静态资源均输出 4 个基础安全头且不再返回 `X-Powered-By`；`/robots.txt`、`/sitemap.xml`、`/og-image.png` 的 Cache-Control 保持 `lib/static-headers.ts` 原值；`/en/about` 仍为单跳 308。
- O16 日志实测：本地 `next start` 请求 `/tools/unknown-tool/` 与 `/does-not-exist/` 各使 `NoFallbackError` 计数 +1，正常工具页 +0；响应仍为 404 完整全局文档；根因与待方案见 O16（标 `[Blocked]`）。
- 本阶段未执行 `vercel --prod`、生产 alias/域名/部署配置变更；Preview 候选 `dpl_A6VehKhNr9V4nKpbnNQh3v31mTHR`（`https://toolconv-landing-abl8pam8y-desges-projects.vercel.app`）已生成并通过 `vercel curl --deployment` 核对，详情见累计摘要。
- Preview 候选核对（2026-12-19）：`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/us/`、`/zh/us/`、`/zh/tools/image-compress/` 返回 200 且 `lang` 正确；`/tools/unknown-tool/`、`/does-not-exist/` 返回 404 `lang="en"`、无 `__next_error__`；`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 返回 404 `lang="zh"`、无 `__next_error__`；`/en/tools/image-compress/` 返回 308 `/tools/image-compress/`；上述响应与 `/robots.txt`、`/sitemap.xml`、`/og-image.png`、`/api/monitoring` 均带 4 个基础安全头且无 `X-Powered-By`；静态资源 Cache-Control 原值保持不变；`/zh/tools/image-compress/` 页脚含 `/zh/compare/`「对比」入口。
- 生产发布与验收（2026-12-19）：已按所有者授权执行生产部署，详见下方累计摘要。

## Round 5 最终回归验证（2026-12-19）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过（新增 `lib/tool-feedback.test.ts` 3 项、`lib/request-body.test.ts` 3 项、`lib/web-remote-checks.test.ts` 3 项）。
- 集成测试：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）全部通过。
- `npm run build`：通过、无 workspace root 警告与构建告警；`git diff --check`：通过。
- 浏览器（Chrome）回归：`smoke-test.js` 22 项通过 / 0 失败（新增中文本地化与 `role=alert` 断言）；桌面 1280px 与移动 390px 各 43 条代表路由除 404 文档预期响应外无 console 报错/警告、无网络失败、无横向溢出、`<h1>`=1、图片 alt/链接/按钮/表单控件可访问名称完整；320/360/390px 与 768/1024px 无溢出、菜单展开位于视口内；442 条 sitemap 路由扫描与 296 条工具页 SSR `#tool-workspace` 检查通过。
- O19 实测：`/api/monitoring/` 与 `/api/check/robots/` 超大载荷（含无 Content-Length 的分块流）均返回 413 且不进入 JSON 解析；小载荷 200 / 400 行为不变；`scripts/html-lang.integration.ts` 7 项通过。
- O20 实测：固定 `x-vercel-forwarded-for` 并轮换 `x-forwarded-for` 时第 31 次请求起返回 429；单元测试覆盖容量淘汰与回退顺序。
- O21/O22 实测：中文计算器、数据、QR 等错误与结果摘要为中文，英文页面保持原消息；Data/Web/QR 错误提示可由 `role=alert` 定位。
- O16 日志实测：最终构建请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，维持 `[Blocked]`。
- 本轮未执行 `vercel --prod`、生产 alias/域名/部署配置或 `.env` 变更。

## Round 6 最终回归验证（2026-12-20）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过（`lib/tool-feedback.test.ts` 增补 5 条四类翻译断言，测试总数保持 145 项文件级统计口径）。
- 集成测试（本地生产构建 `127.0.0.1:3198`，通过 `VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 19 项（新增重点工具隐私模式/格式/文案断言）、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）全部通过。
- `npm run build`：通过、无 workspace root 警告与构建告警（先删除旧 `.next` 后重建，`.next` 约 211 MB）；`git diff --check`：通过。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败（含 Tab 离开搜索收起、方向键选择、`/tools/?q=` 与 `/zh/tools/?q=` 预填、中文无效行错误、非法文件类型 `role=alert`、320/390px 横向溢出断言）；桌面 1280px 与移动 390px 各 93 条代表路由无预期外 console 报错/警告、无网络失败（仅 404 文档自身响应）、无横向溢出、`<h1>`=1、图片 alt/链接/按钮/表单控件可访问名称完整；全量 296 条工具页（390/320px，592 次加载）overflows=0、consoleErrors=0；全量 442 条路由（390/320px，884 次加载）overflows=0、consoleErrors=0。
- 全量 sitemap 审计（442 条）：全部 200，`lang`/canonical/`hreflang` 自引用与互返、无重复 title/description、`<h1>`=1、JSON-LD 可解析均正常；`llms.txt`（159 链接）与 `llms-full.txt`（148 链接）全部 200；`content_quality.py` 抽样得分 75–92；`seo-drift` 改动前后比较 0 Critical / 0 Warning / 1 Info（仅 HTML 哈希）。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0，维持 `[Blocked]`。
- O18 行数实测：`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661，仍待后续。
- 本轮未执行 `vercel --prod`，未修改生产 alias/域名/部署配置、`.env` 或 DNS；仅生成本地验收与（如已记录）非生产 Preview 候选。

## Round 7 最终回归验证（2026-12-21）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：149 项通过（新增 `lib/meta-description.test.ts` 4 项）。
- 集成测试（本地生产构建 `127.0.0.1:3199`，通过 `VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 22 项（新增媒体/QR 能力对齐、长描述句界、隐私/条款结构化数据断言）、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `npm run build`：通过、无 workspace root 警告与构建告警（先删除旧 `.next` 后重建，`.next` 约 211 MB）；重新生成 `public/llms.txt`、`public/llms-full.txt`；`git diff --check`：通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）全部通过。
- 全量路由扫描（442 条 sitemap 路由）：全部 200、`lang`/canonical/`hreflang`/JSON-LD/`<h1>` 无异常、无重复或缺失 title/description；description >160 数量 0（改动前 22 条 + 4 个硬截断对比页）；`page_checks.py` 不再报 `meta-description-too-long`，其余真实启发式仍为 `title-too-short`（344）、`title>60`（4）、`/contact/ thin-content`。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；桌面 1280px 与移动 390px 各 121 条代表路由（242 次加载）无横向溢出、`<h1>`=1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件、无 console 警告、无 page error、无预期外网络失败（仅 5 条 404 路由自身的文档 404 console 记录，共 10 次加载）；small-target 启发式均为内联链接/面包屑/`sr-only` 跳转链接。
- `seo-drift`（`drift_compare --skip-cwv`）：`/`、`/zh/`、`/tools/percentage-calculator/` 为 0 Critical / 0 Warning / 1 Info（`content_hash_changed`）；`/learn/what-is-png/` 为 0 Critical / 1 Warning（预期内 `meta_description_changed`，由 O29 按句界精简）+ 1 Info。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0（`NoFallbackError` 2 条），维持 `[Blocked]`。
- O18 行数实测：`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661，仍待后续。
- 本轮未执行 `vercel --prod`，未修改生产 alias/域名/部署配置、`.env` 或 DNS；仅本地构建验收并生成非生产 Preview 候选：`dpl_GsJA7VtEPHEeDSRfTFp44S4zYfrS`（`https://toolconv-landing-5oaf5jc5z-desges-projects.vercel.app`，`vercel deploy --target=preview --yes --archive=tgz`，Vercel CLI 69.5.0，状态 READY、environment preview、`deploymentProtection: vercel_authentication`）。本轮环境到 `*.vercel.app` 的 HTTPS 直连返回 `SSL_ERROR_SYSCALL`，未能用 `vercel curl --deployment` 做 Preview 线上复核；本地生产构建验收与上表全部通过，Preview 待外部访问或下一轮复核。

## Round 8 最终回归验证（2026-12-21）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：152 项通过（新增 `lib/tool-content.test.ts` 3 项）。
- 集成测试（本地生产构建 `127.0.0.1:3199`）：`public-content` 24 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无告警（`.next` 约 210 MB）；`git diff --check`：通过。
- 全量 442 路由扫描：0 issues；description >160 为 0；title/description 无重复无缺失；JSON-LD 全部可解析；title/description/结构化数据计数与改动前一致。
- O34 能力核对：`public-content.integration.ts` 第 23 项覆盖 26 个数据/Web 工具页 × 中英 52 次请求，校验格式元数据（`json → csv`、`json → txt`、`csv, tsv → md`、`xml → json`、`yaml, yml → json` 等）、禁止旧能力关键词、要求真实能力关键词；`csv-to-json`、`json-formatter-validator`、`http-header-checker`、`dns-lookup`、`video-compress` 等准确条目保持原说明（`open-graph-preview` 仅微调图片 URL 可选性措辞）。
- O35：`lib/tool-content.test.ts` 3 项通过（11 个内容文件无重复 slug、`json-to-csv` 仅保留在 convert.ts、`TOOL_CONTENT` 覆盖全部 148 个工具且键数 148）。
- O36：`public-content.integration.ts` 第 24 项覆盖 `/tools/audio-convert/`、`/tools/video-compress/`、`/convert/video-to-gif/`、`/tools/video-subtitles/` 中英 8 次请求的首屏 FFmpeg 引擎下载预告；`/ffmpeg/ffmpeg-core.wasm` 32,129,114 B（gzip 10,195,750 B）、`/ffmpeg/ffmpeg-core.umd.js` 114,673 B（gzip 30,351 B）。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；121 条代表路由 × 2 视口（242 次加载）无横向溢出、无 console 警告/page error/预期外网络失败、无 a11y 基础缺陷，仅 404 文档自身 console 记录 10 次。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0，维持 `[Blocked]`。
- O18 行数实测：`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661，仍待后续。

## Round 9 最终回归验证（2026-12-21）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：154 项通过（原 152 + `lib/data-processing.test.ts` 2 项）。
- 集成测试（本地生产构建 `127.0.0.1:3200`）：`public-content` 25 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项，共 39 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无告警（`.next` 约 210 MB）；`git diff --check`：通过。
- 全量 442 路由扫描：442 条 200，0 issues；`desc>160` 0、非句尾 0；`title<30` 344、`title>60` 4、`desc<70` 200（与基线一致）；title/description 无重复无缺失；JSON-LD 类型计数与基线一致（`BreadcrumbList` 440、`Article` 72、`HowTo` 296、`FAQPage` 404、`SoftwareApplication` 318、`CollectionPage`/`ItemList` 28、`Organization` 6、`WebSite` 2、`WebPage` 4、`AboutPage`/`ContactPage` 2）。
- SEO Drift 对比（改动前后全量扫描）：442 条状态/`lang`/title/JSON-LD 计数一致，仅 `/compare/heic-vs-jpg/` description 变更（O40 预期），0 issues。
- O38：`public-content.integration.ts` 新增缩进控件断言（17 工具 × 中英）通过；`lib/data-processing.test.ts` 新增 2 项通过；浏览器验证 4 空格 YAML 输出/统计（中英一致）及控件按能力显隐。
- O18：五个模块均拆至 <1000 行（`tools-registry.ts` 164 + 9 个分类条目文件与类型文件 45–305 行；`QrToolWorkspace.tsx` 22 + 6 个子模块 91–301 行；`pdf-processing.ts` 57 + `pdf-types.ts` 200 及 5 个职责模块 38–295 行；`PdfToolWorkspace.tsx` 64 + 5 个共享/分组文件 173–794 行；`ImageToolWorkspace.tsx` 951 + `ImageCollageTool.tsx` 259 + `image-helpers.ts` 80）；逐字代码保留校验与运行时导出快照（148 工具全字段/相关工具/URL；pdf 25 个运行时导出）全部一致。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；149 条代表路由 + 5 条 404 × 桌面 1280px / 移动 390px 共 308 次加载，0 issues（无 console 警告/page error/预期外网络失败/横向溢出，`<h1>`=1、`lang` 正确、无缺失 alt 与未命名控件）；39 项交互回归全部通过（O38 数据工具链路 + O18 拆分后的 QR/GS1/条码、合并/旋转/文本提取/水印/签名/HTML 转 PDF、图片压缩/调尺寸/水印/拼贴）。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0，维持 `[Blocked]`。

## 累计待验收摘要（Round 1–Round 10）

- 分支：`fix/toolconv-root-optimize-round1`（首轮，提交基线 `f90726b`，首轮候选 `72e3b6a`）；Round 2 分支 `fix/toolconv-root-optimize-round2`（待验收，基于 `72e3b6a`，提交范围 `72e3b6a..fix/toolconv-root-optimize-round2`）；Round 3 分支 `fix/toolconv-root-optimize-round3`（已验收并发布生产，基于 `3f6ac53`，提交范围 `3f6ac53..fix/toolconv-root-optimize-round3`，代码提交 `4941acd`、`485626c`、`f7c7a76`、`50ecf5f`）。
- 已完成项：Round 1 = O1–O5；Round 2 = O6、O7、O8、O15、O9；Round 3 = O10、O11、O12、O13。
- 待后续项：O16（`[Blocked]`）、O18、O19、O20。
- Round 4 分支：`fix/toolconv-root-optimize-round4`（已验收并发布生产，基于生产基线 `7b2a4e6`，代码提交 `96373c8`（O14）、`542a0f9`（O17），文档提交 `d40b67f`、`a722196`；提交范围 `7b2a4e6..fix/toolconv-root-optimize-round4`）。
- Round 4 已完成项：O14、O17；O16 评估后标 `[Blocked]`；O18–O20 待后续。
- Preview 候选（Round 4）：`dpl_A6VehKhNr9V4nKpbnNQh3v31mTHR`（`https://toolconv-landing-abl8pam8y-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成，状态 READY，target preview，源码等于推送分支 `fix/toolconv-root-optimize-round4` 的 `d40b67f`（其后仅追加 Preview 记录）。已通过 `vercel curl --deployment` 核对 10 条代表页面返回 200、`lang` 正确，中英 4 条未知路径返回 404 且完整服务端 404 外壳（无 `__next_error__`），`/en/tools/image-compress/` 单跳 308，所有核对响应均含 4 个基础安全头且无 `X-Powered-By`，`/robots.txt`、`/sitemap.xml`、`/og-image.png` Cache-Control 保持原值，`/zh/tools/image-compress/` 页脚对比入口生效。
- 说明：所有者已验收并授权发布生产（2026-12-18）；本次仅将 Round 3 分支发布到生产，未合并 main，未改域名、DNS、生产配置与 `.env`。
- 生产发布（2026-12-18）：`dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`（`https://toolconv-landing-6quptndmv-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`，源码提交 `2314352`（代码最新 `50ecf5f`）；回退目标 `dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg`；Vercel 来源与 Cloudflare 公网入口验收全部通过，详情见 `workflow/done/261218-root-optimize-round3.md`。
- 生产发布（Round 4，2026-12-19）：`dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`（`https://toolconv-landing-bv90i2ume-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`，源码提交 `a722196`（代码最新 `542a0f9`）；回退目标 `dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`；发布前门禁（lint、build、单元 136 项、关键集成 18/6/3/4 项、`verify:deployment`）全部通过；Vercel 来源 113/113 项通过；Cloudflare 公网入口 108/113 项通过（5 项差异为发布前已缓存静态资源仍返回旧响应头，缺 4 个基础安全头，Cache-Control 与旧部署一致）、www 主机 6/6 项通过；未触发回退，详情见 `workflow/done/261219-root-optimize-round4.md`。
- Preview 候选（Round 3）：`dpl_GZPVR8eNVJz2dRDrUzjGrtJ1DEXH`（`https://toolconv-landing-h06gz0xr7-desges-projects.vercel.app`），`vercel deploy --target=preview` 生成，状态 READY，源码等于推送分支 `fix/toolconv-root-optimize-round3` 的 `50ecf5f`（其后仅追加本清单与发布文档记录）。已通过 `vercel curl --deployment` 核对 `/`、`/zh/`、`/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/` 返回 200 且对应语言 JSON-LD 正常；`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 返回 404 且服务端 `lang="zh"`、中文标题与完整外壳；`/tools/unknown-tool/`、`/does-not-exist/` 返回 404 且 `lang="en"`；`/en/tools/image-compress/` 返回 308 单跳。
- Preview 候选（Round 2）：`dpl_CYc4nthGfiiGr66opYLMDWywiSTH`（`https://toolconv-landing-3cdhgvde3-desges-projects.vercel.app`），target preview、environment preview、状态 Ready；部署源码等于推送分支 `fix/toolconv-root-optimize-round2` 的 `725c118`（其后仅追加本清单的 Preview 记录）。通过 `vercel curl` 绕过 Deployment Protection 核对 `/`、`/zh/`、`/privacy/`、`/zh/privacy/`、`/au/eofy-work-purchase-guide/`、`/zh/au/eofy-work-purchase-guide/`、`/au/macbook-tax-deduction-australia/`、`/au/work-from-home-deduction-calculator/`、`/tools/percentage-calculator/`、`/tools/image-compress/` 均返回 200，未知 `/tools/unknown-tool/` 返回 404 且无 `__next_error__`，本轮隐私文案、AU 指南差异化内容、表单 label 关联、上传 `sr-only` 均已在 Preview 生效。
- Round 5 分支：`fix/toolconv-root-optimize-round5`（基于第 4 轮生产基线 `46a4751`，代码提交 `1a62c5f`（O21）、`8282dd3`（O19）、`979ed58`（O20）、`14a9fb5`（O22），文档提交 `d4eff20`、`83d626f` 及 Preview 记录提交；提交范围 `46a4751..fix/toolconv-root-optimize-round5`）。
- Round 5 已完成项：O21、O19、O20、O22；待后续项：O16（`[Blocked]`）、O18。Round 5 已验收并发布生产。
- Preview 候选（Round 5）：`dpl_4btymCiAMGCA9e3bhtfsvV6r3fKb`（`https://toolconv-landing-evesu48it-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成（Vercel CLI 69.5.0），状态 READY、target preview，源码等于推送分支 `fix/toolconv-root-optimize-round5` 的 `83d626f`。已通过 `vercel curl --deployment` 核对：
  - 24 条代表页面（`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/zh/learn/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/`、`/privacy/`、`/zh/privacy/`、`/tools/image-compress/`、`/zh/tools/image-compress/`、`/tools/percentage-calculator/`、`/zh/tools/percentage-calculator/`、`/au/eofy-tax-savings-calculator/`、`/us/roth-ira-compound-growth/`）返回 200、`lang` 与路径一致、4 个基础安全头齐全且无 `X-Powered-By`；`/robots.txt`、`/sitemap.xml`、`/og-image.png` 的 Cache-Control 保持原值。
  - 5 条未知路径（`/tools/unknown-tool/`、`/does-not-exist/`、`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/`）返回 404 完整全局文档、`lang` 正确、无 `__next_error__`，响应头含 `x-robots-tag: noindex`。
  - `/en/tools/image-compress/`、`/en/about`、`/tools/image-compress` 返回 308 到规范路径。
  - 大小写测试（Preview 为大小写敏感环境）：`/Tools/`、`/tools/Image-Compress/`、`/zh/tools/Image-Compress/`、`/tools/IMAGE-COMPRESS/`、`/zh/tools/IMAGE-COMPRESS/`、`/tools/Percentage-Calculator/`、`/zh/tools/Percentage-Calculator/`、`/categories/PDF/`、`/zh/categories/PDF/`、`/zh/tools/PDF-TO-WORD/`、`/tools/Url-Qr-Code-Generator/`、`/zh/tools/Url-Qr-Code-Generator/`、`/zh/convert/PDF-TO-JPG/`、`/convert/PDF-TO-JPG/`、`/learn/What-Is-PNG/`、`/zh/learn/What-Is-PNG/`、`/compare/PNG-VS-JPG/`、`/zh/compare/PNG-VS-JPG/` 均返回 404 完整全局文档（无 canonical、无 `__next_error__`、`lang` 对应路径），确认本地 macOS 大小写不敏感缓存现象不在 Vercel 复现。
  - O19 Preview 实测：`/api/monitoring/` 20 KB JSON 返回 413 `{"error":"Monitoring payload is too large."}`，`/api/check/robots/` 大载荷返回 413 `{"error":"Request body is too large."}`。
  - O20 Preview 说明：受 Vercel 函数无状态/多实例行为影响，Preview 连续 34 次请求未在同一实例累积触发 429；本地生产构建 HTTP 实测（固定 `x-vercel-forwarded-for` + 轮换 `x-forwarded-for`，第 31 次起 429）与单元测试确认受信头优先、轮换 XFF 不改变限流桶键及 10,000 桶容量淘汰。
  - 未执行 `vercel --prod`，未修改生产 alias/域名/部署配置。
- 生产发布（Round 5，2026-12-19）：`dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp`（`https://toolconv-landing-flat360x1-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`，源码提交 `1919195`（代码最新 `14a9fb5`，Preview 源码 `83d626f`）；回退目标 `dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`；发布前门禁（lint、build、单元 145 项、集成 18/7/3/4 项、`verify:seo`/`verify:links`/`verify:internal-links`、`verify:deployment`、`git diff --check`）全部通过；Vercel 来源与公网浏览器 UA 验收通过（公网默认 curl 403、Cloudflare 旧缓存 SEO 文件缺安全头与 404 缺 `x-robots-tag` 为已知边缘差异）；未触发回退，详情见 `workflow/done/261219-root-optimize-round5.md`。

- Round 6 分支：`fix/toolconv-root-optimize-round6`（已验收并发布生产，基于第 5 轮生产发布记录基线 `0916c84`，代码提交 `3d578a2`（O24）、`f97fd14`（O23）、`dd7c710`（O25）、`b1886e5`（O26）、`597f434`（O27），文档提交 `9ba4ffa`、`6340a5b`、`7346bf3` 及本次发布记录提交；提交范围 `0916c84..fix/toolconv-root-optimize-round6`）。
- Round 6 已完成项：O23、O24、O25、O26、O27；待后续项：O16（`[Blocked]`）、O18、O28–O32。Round 6 已验收并发布生产（2026-12-20）。
- Round 6 Preview 记录：Preview 候选（Round 6）：`dpl_DNsC4TLuJmg2KbQj4TeZFgTFvrRv`（`https://toolconv-landing-6eg99xdu4-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成（Vercel CLI 69.5.0），状态 READY、target preview，创建时间 2026-12-20T19:15:08+08:00，源码对应本地代码提交 `597f434`（其后仅文档与 Preview 记录提交）。通过 `vercel curl --deployment` 核对：/、/zh/、/tools/、/zh/tools/、/compare/、/learn/、/au/、/us/、/about/、/contact/、/privacy/ 及中英工具页/专区代表页共 32 条正例返回 200、`lang` 与路径一致、4 个基础安全头齐全且无 `X-Powered-By`；5 条未知路径返回 404 完整全局文档、`lang` 正确、无 `__next_error__`、含 `x-robots-tag: noindex`；`/en/about`、`/en/tools/image-compress/`、`/tools/image-compress`、`/zh`、`/tools/percentage-calculator`、`/en/tools/csv-to-json` 返回 308 到规范目标；`/robots.txt`、`/sitemap.xml`、`/og-image.png`、`/favicon.ico` 返回 200 且 Cache-Control 与既有规则一致；`/tools/open-graph-preview/` 隐私模式显示 `Input is processed in your browser`、预览图为 `src="/og-image.png"` 并带描述性 alt，`/convert/html-to-pdf/` 格式显示 `html, htm → pdf`，`/tools/ocr-pdf/` 显示 `pdf → txt`，`/tools/svg-editor/` 输出含 `grid-cols-1`。Preview 平台对响应附加 `x-robots-tag: noindex` 属预览环境保护；未执行 `vercel --prod`，未修改生产 alias/域名/部署配置。
- 生产发布（Round 6，2026-12-20）：`dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`（`https://toolconv-landing-7yzmp52k9-desges-projects.vercel.app`，READY，target production，createdAt `2026-12-20T11:53:43.603Z`），aliases 含 `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`，源码提交 `7346bf3`（代码提交 `3d578a2`（O24）、`f97fd14`（O23）、`dd7c710`（O25）、`b1886e5`（O26）、`597f434`（O27））；回退目标 `dpl_D7ks6jcvT4yZy9ZnyjHEZMtFdzBp`（第 5 轮），回退命令 `npx vercel rollback dpl_D7ks6jcvT4yZy9ZnyjHEZMtFdzBp --yes`；发布前门禁（lint、单元 145 项、集成 19/7/3/4 项、`verify:seo`/`verify:links`/`verify:internal-links`、`build`、`verify:deployment`、`git diff --check`）全部通过；Vercel 来源 460/460 项、Cloudflare 公网入口 295/295 项与 Playwright 公网交互 18/18 项通过（公网默认 curl 403、公网 404 无 `x-robots-tag`、Cloudflare 边缘旧 HTML/静态缓存与安全头差异照实记录）；未触发回退，详情见 `workflow/261220-root-optimize-round6.md`。

- Round 7 分支：`fix/toolconv-root-optimize-round7`（候选分支，基于第 6 轮生产基线 `3f5c79f`，代码提交 `b01c568`（O28）、`d9965f3`（O29/O33）、`1037f1d`（O30）、`c4552d8`（O32）及文档/Preview 记录提交；未合并 main、未发布生产，未改 DNS/域名/生产配置）。
- Round 8 分支：`fix/toolconv-root-optimize-round8`（候选分支，基于第 7 轮候选分支 tip `ab1d697`，代码提交 `d27bcbc`（O35）、`2947873`（O34 web/data 内容与断言）、`ede0251`（O36）、`02ba1c0`（O34 convert.ts 数据工具补充）、`32b4d38`（断言用例模块拆分至 `scripts/capability-cases.ts`）及文档/Preview 记录提交；未合并 main、未发布生产，未改 DNS/域名/生产配置；当前生产仍为第 6 轮 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`）。
- Round 8 Preview 候选：`dpl_FiEc6vdNfAf89CWBwHrH37RFnuCj`（`https://toolconv-landing-czf4hj933-desges-projects.vercel.app`，`vercel deploy --target=preview --yes --archive=tgz`，READY / environment=preview / target=null / `vercel_authentication`；源码提交 `403b012`）；本会话到 `*.vercel.app` 直连与 `vercel curl --deployment` 均受 `SSL_ERROR_SYSCALL` 网络限制，Preview 线上复核待外部网络或下一轮完成；本地生产构建已完成全部验收。
- Round 8 已完成项：O34（P1，数据与 Web 工具说明/格式元数据与工作区能力对齐，26 个工具页中英断言）、O35（P2，删除重复 `json-to-csv` 并新增内容唯一性测试）、O36（P2，媒体工作区首次运行约 32 MB FFmpeg 引擎预告）；已评估待后续项：O31（不批量盲改）、O37（可选信号暂不启用）；待后续项：O16（`[Blocked]`）、O18、O31、O37、O38。
- Round 7 已完成项：O28（P1，媒体与 QR 内容能力对齐）、O29（P2，description 长度）、O30（P2，隐私/条款 BreadcrumbList + WebPage）、O32（P2，robots 显式 Claude 搜索类爬虫）、O33（P2，对比页描述按句界截断）；待后续项：O16（`[Blocked]`）、O18、O31、O34、O35、O36、O37。
- Round 7 Preview 候选：`dpl_GsJA7VtEPHEeDSRfTFp44S4zYfrS`（`https://toolconv-landing-5oaf5jc5z-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成（Vercel CLI 69.5.0），状态 READY、environment preview，源码对应本地代码提交 `c4552d8`（其后仅文档与记录提交）；本轮环境到 `*.vercel.app` 的 HTTPS 直连失败（`SSL_ERROR_SYSCALL`），Preview 线上复核待通过外部网络或下一轮补充；本地 `127.0.0.1:3199` 生产构建全部验收通过，未执行 `vercel --prod`、未修改生产 alias/域名/部署配置。

- Round 9 分支：`fix/toolconv-root-optimize-round9`（已验收并发布生产，基于第 8 轮候选分支 tip `935c175`，代码提交 `b5dec67`（O38）、`1e109ce`、`163af30`、`eb151ad`、`b297f5d`、`ebb6b5d`（O18 五个模块拆分）、`887c978`、`81004a3`（O40）及文档/Preview/发布记录提交；未合并 main、未改 DNS/域名/生产配置；新生产部署 `dpl_JE4tdKrGwF3MuK93cpM7V989M4SC` @ `92c4ecb`）。
- 生产发布（Round 9，2026-12-21）：`dpl_JE4tdKrGwF3MuK93cpM7V989M4SC`（`https://toolconv-landing-auffvidyu-desges-projects.vercel.app`，READY，target production，createdAt `2026-12-21T13:59:17.853Z`），aliases `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`，源码提交 `92c4ecb8075a79f184efbdc4494087dde61e552a`（分支 `fix/toolconv-root-optimize-round9` tip，累积第 7–9 轮 O18/O28–O38/O40）；回退目标 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`（第 6 轮，`3f5c79f`），回退命令 `npx vercel rollback dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL --yes`；发布前门禁（lint、单元 154 项、集成 25/7/3/4 项、`verify:seo`/`verify:links`/`verify:internal-links`/`verify:deployment`、`build`、`git diff --check`）全部通过；公网入口自动验收 1231 项断言通过 / 0 失败、有头 Chrome 交互 37/39 通过（唯一失败项 `/convert/pdf-to-text/` 为 Cloudflare 对 `/pdf.worker.min.mjs` 的人机挑战，文件与第 6 轮生产逐字节一致、本地同提交交互 39/39 通过，判定非发布回归）；Vercel 来源本环境 HTTP 000 不可达，以只读 API + 公网入口替代；未触发回退，详情见 `workflow/done/261221-root-optimize-round9.md`。
- Round 9 已完成项：O38（P2，数据工具侧栏缩进控件按能力显隐、`json-to-yaml` 支持 2/4 空格并同步统计与中英说明）、O18（P2，五个超 1000 行模块全部完成纯重构拆分并逐字/行为等价回归）；新登记待后续项：O39（P1，计算器/单位/Excel/图片/PDF 内容能力对齐）；评估后待后续：O31、O37；O16（`[Blocked]`）。
- Round 9 Preview 候选：`dpl_oUdj7GFAwKY5hWXrD3Mx2eqnHn5n`（`https://toolconv-landing-25igu9t91-desges-projects.vercel.app`，`vercel deploy --environment preview --yes --archive=tgz`，READY / target=preview / environment=preview / `vercel_authentication`；源码对应本地提交 `34d5c2e`，代码最新 `81004a3`）；本会话到 `*.vercel.app` 直连与 `vercel curl --deployment` 返回 HTTP 000（SSL/代理受限），Preview 线上复核待外部网络或下一轮完成；本地生产构建已完成全部验收。
- Round 10 分支：`fix/toolconv-root-optimize-round10`（已验收并发布生产，基于第 9 轮生产基线 `92c4ecb`，代码提交 `fd07dea`（O39）、`68f037b`（O41）、`3412117`（O42）及文档/Preview/发布记录提交；未合并 main、未改 DNS/域名/生产配置；新生产部署 `dpl_BEyHSPF4RS2GwVdzTmAyjdjCVnGm` @ `d1a8b3b`）。
- Round 10 已完成项：O39（P1，计算器 23 条 / 单位换算 9 条 / Excel 4 条 / 图片 11 条 / PDF 10 条 / convert.ts PDF 与 Office 转换 10 条说明按真实能力重写，67 个工具页中英能力断言）、O41（P2，favicon head 片段移除未提供的 `site.webmanifest` 引用并补单测）、O42（P2，图片裁剪比例按钮在任意画幅下保持精确比例并补单测）；新登记项 O41/O42 已同轮完成；O31、O37 评估后保留待后续；O16（`[Blocked]`）。
- Round 10 Preview 候选：`dpl_BW4UQJsdmDaADC5inGgUEUqU12gx`（`https://toolconv-landing-dfd3xr4h3-desges-projects.vercel.app`，`npx vercel deploy --environment preview --yes --archive=tgz`，target=preview / readyState=READY，源码对应本地代码提交 `3412117`）；本会话直连与 `vercel curl` 仍返回 `SSL_ERROR_SYSCALL`（HTTP 000），未能完成 Preview 线上复核；本地生产构建已完成全部验收。
- 生产发布（Round 10，2026-12-22）：`dpl_BEyHSPF4RS2GwVdzTmAyjdjCVnGm`（`https://toolconv-landing-iqfq6b7nu-desges-projects.vercel.app`，READY，target production，createdAt `2026-12-22T11:41:07.227Z`），aliases `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`（只读 API 确认全部指向新部署），源码对应分支 `fix/toolconv-root-optimize-round10` tip `d1a8b3b`（本地 CLI 部署，API 未附 `gitCommitSha`；代码最新 `3412117`，累积第 10 轮 O39/O41/O42）；回退目标 `dpl_JE4tdKrGwF3MuK93cpM7V989M4SC`（第 9 轮，`92c4ecb`），回退命令 `npx vercel rollback dpl_JE4tdKrGwF3MuK93cpM7V989M4SC --yes`；发布前门禁（lint、单元 156 项、集成 26/7/3/4 项、`verify:seo`/`verify:links`/`verify:internal-links`/`verify:deployment`、`build`、`git diff --check`）全部通过；公网验收（Playwright Chrome，因默认请求受 Cloudflare 挑战改以真实浏览器导航）26/26 代表页 200 且 4 安全头齐全无 `X-Powered-By`、2/2 404 完整文档、6/6 308 重定向、5/5 资源可达、15/15 内容核对（含 `image-crop` 9:16 与 `favicon-generator` head 片段客户端交互）通过；已知差异：默认 curl/原始请求 403 `cf-mitigated: challenge`、`*.vercel.app` 直连与 `vercel curl` 返回 HTTP 000、公网 404 无 `x-robots-tag`；任务清单中的 `/ru/` 非本站路由返回 404（实际专区 `/us/`、`/au/` 均 200），`/tools/csv-to-excel/` 308 到 `/convert/csv-to-excel/`；未触发回退，详情见 `workflow/done/261222-root-optimize-round10.md`。

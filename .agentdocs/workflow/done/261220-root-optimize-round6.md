# 根站第 6 轮优化巡检与迭代（2026-12-20）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round6`。
- 起点：`git fetch origin fix/toolconv-root-optimize-round5` 后重置到 `0916c84`（第 5 轮生产发布记录基线，代码等同生产提交 `14a9fb5`）。
- 本地验证环境：Node.js `v24.23.0`；工作区通过 `cp -al` 硬链接复用同锁文件工作区 `toolconv-root-opt5/node_modules`（未执行 `npm ci`）；本地预览 `127.0.0.1:3198`（3197 被其它工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。磁盘仅余约 0.5 GB，重建前先删除 `.next` 释放约 211 MB。
- 范围：仅本地构建、测试与 Preview 候选，未执行 `vercel --prod`、未改生产 alias/域名/部署配置/`.env`。

## 第 6 轮审计

### 仓库校验与构建基线（改动前）

- `npm run lint`（`tsc --noEmit`）：通过；`npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过。
- 集成测试基线：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本基线：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过，无 workspace root 警告与构建告警；`smoke-test.js`（Chrome，环境无项目内 playwright，使用 `~/.npm/_npx` 中已缓存模块与系统 Chrome channel）：22 项通过 / 0 失败。

### claude-seo 审计（免费/本地脚本，产物在 `/tmp/toolconv-r6/`，未入库）

- `claude-seo doctor --json`：`ready=true`（`mode=manual`，`browser_ready=false`；浏览器实测使用本机 Playwright + Chrome）。本会话没有 seo-* 子代理，直接按 `seo-audit`、`seo-technical`、`seo-content`、`seo-schema`、`seo-sitemap`、`seo-images`、`seo-hreflang`、`seo-geo`、`seo-page`、`seo-drift` 流程取证；仅使用本地服务与公开站 TLS/HTTP 只读检查，不启用付费 API/密钥扩展。
- `sitemap_discovery.py`：robots.txt 声明 `https://toolconv.com/sitemap.xml`（跨主机在本地被安全策略拒绝，属预期）；本地 `/sitemap.xml` 为合法 sitemapindex，7 个子地图 442 条 URL。
- `crawl_site.py`（本地 `127.0.0.1:3198`，`--max-pages 500 --max-depth 8`）：抓取 221 页，`crawl_complete=true`、`errors_count=0`、`robots_status=ok`、无重复标题/描述、无缺失标题/描述、无重定向链/断链、无 AI 指令页。
- 全量路由复核（自写脚本，442 条 sitemap 路由）：全部 HTTP 200；`lang`（`/zh/` 为 zh，其余 en）与路径一致；canonical 与 `https://toolconv.com<path>` 一致；`hreflang`（en/zh/x-default）每条均含自引用且互相指回、目标均在 sitemap 中；title/description 无重复、无缺失；`<h1>` 均为 1；JSON-LD 均可解析。
- `page_checks.py`（28 条代表路由）：除本地 host 与正式 canonical 不一致造成的 `canonical-points-elsewhere`/`hreflang-missing-self` 假阳性外，提示 `title-too-short`（多为 `工具名 | toolconv`）、`meta-description-too-long`（术语页 300–369 字符、about 223、privacy 166、部分 compare 165）、`/contact/` `thin-content`（联系页正常）。
- `transport_check.py https://toolconv.com/`：TLS 1.3、证书有效（剩余 63 天、覆盖 `toolconv.com` 与 `*.toolconv.com`）；HTTP 头检查受环境代理（`127.0.0.1`）限制未通过脚本取回，由本地集成测试与 curl 核对 4 个基础安全头与无 `X-Powered-By`。
- `parse_html.py --probe-images` / `content_quality.py`：站点仅 1 张 `<img>`（Open Graph 预览卡片图），原 `alt=""`、默认加载跨域 `https://toolconv.com/og-image.png`；`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B；抽样内容质量得分 75–92，无填充词/AI 模板短语/不可见 Unicode 水印。
- `seo-geo` 核对：robots.txt 显式放行 Googlebot、Bingbot、Applebot、DuckDuckBot、OAI-SearchBot、ChatGPT-User、PerplexityBot，拦截 GPTBot、Google-Extended、ClaudeBot、anthropic-ai、CCBot、Bytespider 等；`llms.txt` 159 条、`llms-full.txt` 148 条链接全部 200；正文与 JSON-LD 服务端渲染；`Claude-SearchBot`/`Claude-User` 由通配符放行但未显式列出（O32）。
- SEO Drift：改动前对 `/`、`/zh/`、`/tools/percentage-calculator/`、`/learn/what-is-png/` 建立基线；改动后 `drift_compare --skip-cwv` 全部 17 规则 0 Critical / 0 Warning / 1 Info（仅 HTML 哈希变化，title/description/canonical/H1/JSON-LD/状态码无漂移）。
- 发现分级（均复核实测）：Critical 0；High：O23（移动端横向溢出）、O24/O28（工具说明与真实工作区不符）；Medium：O25（中文无效行错误）、O26（SearchAction `?q=` 未实现与搜索键盘焦点）、O27（非法文件静默）、O29（26 条 description >160 字符）；Low：O30（结构化数据一致性/富结果类型）、O31（标题与短描述长度启发式）、O32（robots 显式列出 Claude-SearchBot/Claude-User）。

### 五维度巡检

1. 核心功能与交互：`smoke-test.js` 覆盖页面渲染、搜索建议、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入、中文本地化、`role=alert`、无效行本地化、非法文件反馈与移动端溢出；442 条路由 200；中英 404 服务端完整外壳；`/tools/?q=` 新支持；中英 `hreflang`/canonical/JSON-LD 正常。
2. UI/UX 与响应式：桌面 1280px 与移动 390px 各 93 条代表路由无 console 错误/警告、无网络失败（除 404 文档自身响应）、无横向溢出、`<h1>`=1、图片 alt/链接按钮名称/表单标签完整；全量 296 条工具页 390/320px 与 442 条路由 390/320px 均无横向溢出、无 console 错误。
3. 性能与构建健康度：`npm run build` 无告警；`.next` 约 211 MB；初始共享 JS 约 580 KB（解码后），工具工作区按类型动态加载（PDF 合并约 +568 KB、条码工具约 +990 KB 解码）；`catalog-payload.integration.ts` 3 项通过。
4. 代码质量与可维护性：未使用符号检查通过；O18 五个存量文件仍 >1000 行（`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661），本轮不执行。
5. 基础安全与 SEO：O14/O17/O19/O20/O21/O22 完成项保持有效；全量 442 路由/llms.txt 链接/安全头/404 缓存策略正常；新发现 O23–O32 见 `OPTIMIZATION_PLAN.md`。

### 遗留项复测

- O16：仍存在。最终构建日志中请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常工具页 +0，用户侧为正确 404 全局文档；根因同第 4 轮（Next 16.2.9 response-cache waitUntil 内部日志），维持 `[Blocked]`。
- O18：仍存在（五个文件行数同上），保留待后续。

## 第 6 轮执行（按 P1 → P2，逐项提交）

### O23（P1，提交 `f97fd14`）工具页 320/390px 横向溢出

- 问题：42 条路由（中英各 21 条）在 320/390px 出现横向滚动（48 个路由×视口组合），最严重 `/tools/svg-editor/` 518px、`/tools/barcode-generator/` 840px、`/tools/qr-code-with-logo/` 413px、`/convert/word-to-pdf/` 383px；根因为基础断点未声明的 grid 隐式 `auto` 轨道按 min-content 撑宽，以及正文中 `WIFI:...` 等无空格 token 不折行。
- 改动：14 个组件中缺少基础列定义的 `grid` 容器补充 `grid-cols-1`；`app/globals.css` 为 `main p, main li` 设置 `overflow-wrap: anywhere`；`smoke-test.js` 新增 320/390px 代表路由无溢出断言。
- 验收：全量 296 条工具页 390/320（592 次加载）overflows=0、console=0；全量 442 条路由 390/320（884 次加载）overflows=0、console=0；smoke 26 项通过。

### O24（P1，提交 `3d578a2`）Open Graph 预览、HTML/Markdown 转 PDF 与 OCR PDF 说明与实际实现一致

- 问题：`open-graph-preview` 内容声称服务端抓取 URL/五平台预览并标记 `privacyMode: "server"`，实际为本地字段驱动的单卡片预览与标签生成；`html-to-pdf`/`markdown-to-pdf` 声称 CSS 渲染/CommonMark/主题/高亮，实际为纯文本提取式生成；`ocr-pdf` 声称写出可搜索 PDF 并可识别 JPG/PNG/多语言/纠偏去噪，实际仅接受 PDF、三组语言并输出 TXT。
- 改动：重写上述 4 条 `tool-content` 的中英 intro/步骤/场景/特性/FAQ 与 `privacyMode`/`inputFormats`/`outputFormats`；`OpenGraphPreviewTool` 对 `https://toolconv.com/...` 预览图改用同源相对路径并补描述性 alt；`public-content.integration.ts` 新增第 19 项断言（中英各 4 页隐私模式、格式元数据与关键文案）。
- 验收：lint、集成 19 项、浏览器实测 OG 预览图加载成功（1200×630）且无失败请求、HTML/Markdown 转 PDF 可生成下载、OCR 页仅提示 PDF→TXT；smoke 26 项通过。

### O25（P1，提交 `dd7c710`）中文批量二维码与条码标签无效行错误本地化

- 问题：两处 `invalidRows` 列表直接输出 `row.error`，中文页显示 `GTIN-13 / EAN-13 requires 12 digits...`、`Enter a complete URL.` 等英文；`tool-feedback` 缺 3 类消息翻译。
- 改动：两处改用 `localizeToolText(locale, row.error ?? "")`；`lib/tool-feedback.ts` 增加 `Enter a complete URL.`、`Invalid CSV row.` 精确翻译与 `Batch limit is N rows.` 动态规则；`lib/tool-feedback.test.ts` 增补 5 条断言；`smoke-test.js` 新增中文批量 QR/条码标签无效行断言。
- 验收：单元测试通过；smoke 26 项通过；浏览器实测中文输出中文提示且不含英文原句。

### O26（P2，提交 `b1886e5`）搜索键盘焦点与 `?q=` 查询参数

- 问题：Tab 会进入 `role="option"` 的链接导致建议列表残留、Escape 在选项上无效；`websiteSchema` 的 SearchAction 指向 `/tools/?q=`（及 `/zh/tools/?q=`），但页面从未读取 `q`。
- 改动：`ToolSearch` 选项 `tabIndex={-1}`，容器级 Escape 关闭并聚焦输入框，焦点移出容器自动收起；挂载时读取 `window.location.search` 的 `q` 预填并展开建议；smoke 扩展 Tab/方向键断言并新增中英 `?q=` 断言。
- 验收：smoke 26 项通过；SEO Drift 首页/目录无 Critical/Warning。

### O27（P2，提交 `597f434`）图片与 PDF 非法文件类型反馈

- 问题：图片工作区错误提示仅在 `file && source` 时渲染导致加载失败不可见；拼贴过滤非图片后静默返回；PDF 合并与约 20 个单文件/签名/Office/HTML/Markdown 选择器在无匹配文件时静默返回。
- 改动：图片工作区把 `role="alert"` 错误提示移出成功分支并对拼贴无图片给提示；PDF 工具各选择器在无匹配文件时设置本地化错误（`请选择 PDF 文件。` 等）并补齐 `locale` 依赖；smoke 新增中文图片压缩/合并 PDF/压缩 PDF 非法文件类型断言。
- 验收：lint、smoke 26 项通过；中文页面错误可见且为中文。

## 第 6 轮回归验证

- `npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过。
- 集成测试：`public-content` 19 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项全部通过。
- `verify:seo`、`verify:links`（442 条 sitemap、337 条抽样内链）、`verify:internal-links`、`verify:deployment`：通过。
- `npm run build`：通过、无告警；`git diff --check`：通过。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；93 条代表路由 × 2 视口无预期外 console/网络问题/溢出；全量 296 条工具页 390/320 溢出 0、console 0；全量 442 条路由 390/320 溢出 0、console 0。
- `seo-drift`：0 Critical / 0 Warning / 1 Info（HTML 哈希）。
- O16 日志计数：`/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常页 +0（`[Blocked]`）。
- 本轮未执行 `vercel --prod`、未修改生产 alias/域名/部署配置或 `.env`。

## Preview 候选与验收

- Preview 候选：`dpl_DNsC4TLuJmg2KbQj4TeZFgTFvrRv`（`https://toolconv-landing-6eg99xdu4-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz`（Vercel CLI 69.5.0）生成，状态 READY、target preview，创建时间 `2026-12-20T19:15:08+08:00`，源码对应本地代码提交 `597f434`（文档提交仅为记录）。
- 已通过 `vercel curl --deployment` 核对：
  - 代表正例页面（`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/zh/learn/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/`、`/privacy/`、`/zh/privacy/`、`/tools/image-compress/`、`/zh/tools/image-compress/`、`/tools/percentage-calculator/`、`/zh/tools/percentage-calculator/`、`/au/eofy-tax-savings-calculator/`、`/us/roth-ira-compound-growth/`、`/tools/open-graph-preview/`、`/zh/tools/open-graph-preview/`、`/convert/html-to-pdf/`、`/zh/convert/html-to-pdf/`、`/convert/markdown-to-pdf/`、`/tools/ocr-pdf/`、`/zh/tools/ocr-pdf/`、`/tools/svg-editor/`、`/tools/barcode-generator/`、`/zh/tools/printable-barcode-labels/`）返回 200、`lang` 与路径一致、4 个基础安全头齐全且无 `X-Powered-By`。
  - 5 条未知路径（`/tools/unknown-tool/`、`/does-not-exist/`、`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/`）返回 404 完整全局文档、`lang` 正确、无 `__next_error__`、响应头含 `x-robots-tag: noindex`。
  - `/en/about`、`/en/tools/image-compress/`、`/tools/image-compress`、`/zh`、`/tools/percentage-calculator`、`/en/tools/csv-to-json` 返回 308 到规范路径。
  - `/robots.txt`、`/sitemap.xml`、`/og-image.png`、`/favicon.ico` 返回 200，Cache-Control 与既有静态规则一致（robots/sitemap 为 `public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400`；og-image 为 `public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400`；favicon 为 `public, max-age=0, must-revalidate`）。
  - 本轮修复生效核对：`/tools/open-graph-preview/` 含 `Input is processed in your browser` 且不含远程检查隐私文案，预览 `<img src="/og-image.png" alt="Social card image preview">`；`/convert/html-to-pdf/` 格式显示 `html, htm → pdf`；`/tools/ocr-pdf/` 显示 `pdf → txt`；`/tools/svg-editor/` 响应 HTML 含 `grid-cols-1`。
  - Preview 平台对全部响应附加 `x-robots-tag: noindex` 属预览环境保护；未执行 `vercel --prod`，未修改生产 alias/域名/部署配置。回退不适用（未发布生产，当前生产仍为 `dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp`）。

## 生产发布与验收（2026-12-20）

### 发布基线与部署

- 授权：事项 154 所有者已明确选择「验收 Preview 后发布生产」，授权将第 6 轮候选发布至生产；未改 DNS、域名绑定、环境变量、生产配置或其它项目。
- 生产项目：`toolconv-landing`（`prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，团队 `desges-projects` / `team_sVOlUtVuZ8YxP3gE8MpweyYi`）。
- 发布前确认当前生产为 `dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp`（第 5 轮，READY，target production，aliases `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`），记为回退目标；发布前生产未被改动。
- 新生产部署：`dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`
  - 状态：READY，target production，createdAt `2026-12-20T11:53:43.603Z`（`1797767623603`）。
  - URL：`https://toolconv-landing-7yzmp52k9-desges-projects.vercel.app`；生产入口 `https://toolconv.com`。
  - aliases：`toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`；发布后通过 Vercel 只读 API（`/v13/deployments/:id` 与 `/v4/aliases`）逐条确认 4 个别名均指向新部署。
  - 源码元数据：`gitCommitSha` `7346bf3ca70fe7a2fbb5eab825f139ed385107d0`（`gitCommitRef` 为工作分支 `Desge/toolconv-root-release6`，提交信息「同步清单中已归档任务文档路径」）；包含第 6 轮全部代码提交 `3d578a2`（O24）、`f97fd14`（O23）、`dd7c710`（O25）、`b1886e5`（O26）、`597f434`（O27）及文档提交 `9ba4ffa`、`6340a5b`、`7346bf3`。
- 部署方式：将第 6 轮工作区 `toolconv-root-opt6` 已链接的 `.vercel/project.json`（忽略文件）复制到本 worktree；Vercel CLI `69.5.0` 执行 `vercel --prod --yes --archive=tgz`。依赖通过 `cp -al` 硬链接复用同锁文件工作区 `toolconv-root-opt6/node_modules`（`package-lock.json` SHA-256 一致 `9064426e…`），未执行 `npm ci`、未做全局安装；未改 `.env`/密钥，未 push main，未改其它项目。

### 发布前本地复验（2026-12-20，Node.js `v24.23.0`）

- `git fetch origin fix/toolconv-root-optimize-round6 && git reset --hard FETCH_HEAD` 后工作区干净，`HEAD`=`7346bf3`；逐项确认 `3d578a2`、`f97fd14`、`dd7c710`、`b1886e5`、`597f434`、`9ba4ffa`、`6340a5b`、`7346bf3` 均为 HEAD 祖先。
- `npm run lint`（`tsc --noEmit`）：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过。
- 集成测试（本地生产构建 `127.0.0.1:3199`，通过 `VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 19 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `npm run verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`npm run verify:links`（442 条 sitemap 路由、337 条抽样内链）、`npm run verify:internal-links`：通过。
- `npm run build`：通过，`.next` 约 211 MB。
- `npm run verify:deployment`：通过（318 条预期内容路由、442 条 sitemap 路由、已知历史重定向）。
- `git diff --check`：通过；发布前 `git status --short` 为空。

### Vercel 来源线上验收（`vercel curl --deployment dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`）

- 共 460 项断言通过 / 0 失败：
  - 38 条代表页面（`/`、`/zh/`、`/about/`、`/zh/about/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/zh/learn/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/contact/`、`/zh/contact/`、`/privacy/`、`/zh/privacy/`、`/tools/percentage-calculator/`、`/zh/tools/percentage-calculator/`、`/tools/image-compress/`、`/zh/tools/image-compress/`、`/convert/pdf-to-word/`、`/zh/convert/pdf-to-word/`、`/convert/word-to-pdf/`、`/zh/convert/word-to-pdf/`、`/tools/svg-editor/`、`/zh/tools/svg-editor/`、`/tools/barcode-generator/`、`/zh/tools/barcode-generator/`、`/tools/open-graph-preview/`、`/zh/tools/open-graph-preview/`、`/convert/html-to-pdf/`、`/zh/convert/html-to-pdf/`、`/convert/markdown-to-pdf/`、`/zh/convert/markdown-to-pdf/`、`/tools/ocr-pdf/`、`/zh/tools/ocr-pdf/`）返回 200，`lang` 与路径一致，canonical 与 `https://toolconv.com<path>` 一致，4 个基础安全头齐全（`x-content-type-options: nosniff`、`referrer-policy: strict-origin-when-cross-origin`、`x-frame-options: DENY`、`permissions-policy: camera=(), microphone=(), geolocation=()`）且无 `X-Powered-By`。
  - 5 条未知路径（`/tools/unknown-tool/`、`/does-not-exist/`、`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/`）返回 404 完整全局文档（`<nav>`、`<footer>`、对应语言 404 文案）、无 `__next_error__`、`lang` 正确、含 `x-robots-tag: noindex` 与 4 个安全头。
  - `/en/about` → 308 `/about/`、`/tools/percentage-calculator` → 308 `/tools/percentage-calculator/`、`/convert/pdf-to-word` → 308 `/convert/pdf-to-word/`、`/en/tools/csv-to-json` → 308 `/convert/csv-to-json/`、`/en/tools/image-compress/` → 308 `/tools/image-compress/`、`/zh` → 308 `/zh/`、`/zh/about` → 308 `/zh/about/`；目标均 200。
  - `/sitemap.xml`（`application/xml`，619B）、`/robots.txt`、`/llms.txt`、`/favicon.ico`、`/og-image.png` 均 200，4 个安全头齐全且无 `X-Powered-By`。
  - 第 6 轮修复内容已上线：`/tools/open-graph-preview/` 含 `Input is processed in your browser`、不含旧远程抓取文案且预览图为 `<img src="/og-image.png" alt="Social card image preview">`，中文页含「不抓取页面」与「当前工具在浏览器本地处理输入，不会上传到服务器。」；`/convert/html-to-pdf/` 格式显示 `html, htm → pdf`；`/tools/ocr-pdf/` 显示 `pdf → txt`；`/tools/svg-editor/` HTML 含 `grid-cols-1`。
- API（`vercel curl --deployment`）：
  - `/api/monitoring/` 合法 `web-vital` 事件 → 200 `{"ok":true}`；`curl/8.0` UA → 202 `{"ok":true,"ignored":true}`；20 KB 超限载荷 → 413 `{"error":"Monitoring payload is too large."}`。
  - `/api/check/robots/` 超限载荷 → 413 `{"error":"Request body is too large."}`；空对象 → 400 `{"error":"Enter a public website URL."}`；非法 JSON → 400 `{"error":"Send a JSON body with a URL."}`；`ftp://` URL → 400 `{"error":"Only HTTP and HTTPS URLs are supported."}`；`/api/check/unknown/` → 404 `{"error":"Unknown website check."}`；`https://example.com/` 返回 200 检查结果 `{"key":"robots","title":"Robots.txt","status":"warning",...}`。
- 静态资源 Cache-Control 与旧部署 `dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp` 逐项一致：`/` 为 `public, max-age=0, must-revalidate`；`/robots.txt`、`/sitemap.xml`、`/llms.txt` 为 `public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400`；`/og-image.png` 为 `public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400`；`/favicon.ico` 为 `public, max-age=0, must-revalidate`；`/_next/static` CSS/JS（新 CSS `2u0s-sgm717t5.css`，JS 如 `0paxexg6-m0de.js`、`2tlb80chx-93f.js`）为 `public,max-age=31536000,immutable`（旧部署 CSS `1wi-1veqnc9hw.css` 和同名 JS 同值）。
- `vercel curl --deployment` 绕过保护时平台对全部响应附加 `x-robots-tag: noindex`（旧生产同样如此）；任务要求的 404 `x-robots-tag: noindex` 已满足。

### Cloudflare 公网入口验收（浏览器 UA，未改 DNS/规则）

- 普通 `curl`（curl UA）访问 `https://toolconv.com/` 与 `https://www.toolconv.com/` 均返回 Cloudflare 403 挑战，未尝试绕过；使用浏览器 UA 的 `curl` 与 Playwright Chrome 正常访问。
- 公网入口 295 项断言通过 / 0 失败（浏览器 UA `curl`）：
  - 28 条代表页面 200、`lang`/canonical 正确、4 个基础安全头齐全且无 `X-Powered-By`；5 条未知路径 404 完整全局文档、无 `__next_error__`、`lang` 正确（公网响应不含 `x-robots-tag`，与第 4/5 轮记录相同的 Cloudflare 转发差异，HTML 亦无 robots meta）；7 条历史 308 与目标 200 全部通过；`/sitemap.xml`、`/robots.txt`、`/llms.txt`、`/favicon.ico`、`/og-image.png` 200 且 Cache-Control 与旧部署一致；`www.toolconv.com` 的 `/`、`/zh/`、`/tools/percentage-calculator/` 308 到 `https://toolconv.com` 对应路径，`www` `/sitemap.xml` 200，`www` `/?from=guide` 308 且保留查询串。
  - API：`/api/monitoring/` 合法事件 200 `{"ok":true}`、超限 413 `{"error":"Monitoring payload is too large."}`；`/api/check/robots/` 超限 413 `{"error":"Request body is too large."}`、空 URL 400 `{"error":"Enter a public website URL."}`、非法 JSON 400 `{"error":"Send a JSON body with a URL."}`、`ftp://` 400 `{"error":"Only HTTP and HTTPS URLs are supported."}`、`/api/check/unknown/` 404 `{"error":"Unknown website check."}`；`curl/8.0` UA 的监控请求在公网被 Cloudflare 返回 403（应用 202 `ignored` 行为已在 Vercel 来源验证）。
- Playwright（Chrome，公网；对可能被边缘旧缓存命中的页面在 URL 追加 `?check=r6…` 获取新部署动态响应）18 项交互断言全部通过：
  - 320/390px 窄屏 `/tools/svg-editor/`、`/zh/tools/svg-editor/`、`/tools/barcode-generator/`、`/zh/tools/barcode-generator/`、`/tools/qr-code-with-logo/`、`/convert/word-to-pdf/` 代表组合 `scrollWidth == viewport`（无横向溢出），页面引用新构建 CSS `2u0s-sgm717t5.css`；对照 `/tools/svg-editor/` 规范地址（sfo1 边缘 `cf-cache-status: HIT`）验收时也已为新 CSS 且 390px 无溢出（scrollWidth=390）。
  - `/tools/open-graph-preview/?check=r6`：页面含 `Input is processed in your browser` 与「processes input locally in your browser without server upload」，不含旧远程抓取文案；预览 `<img src="/og-image.png" alt="Social card image preview">` 加载成功（natural 1200×630，`currentSrc` 同源 `https://toolconv.com`），console error、pageerror、失败请求均为 0；`/zh/tools/open-graph-preview/?check=r6` 含「在浏览器内运行——不抓取页面、不请求服务器、不上传内容」与中文隐私文案。
  - `/zh/tools/bulk-qr-code-generator/?check=r6` 输入 `not-a-url` 显示「请输入完整 URL。」且不含 `Enter a complete URL.`；`/zh/tools/printable-barcode-labels/?check=r6` 选择 `ean13` 输入 `无效,12345` 显示「GTIN-13 / EAN-13 需要 12 位数字…」且不含 `requires 12 digits`。
  - `/tools/?check=r6&q=pdf` 与 `/zh/tools/?check=r6&q=pdf`：搜索框预填 `pdf`、建议列表展开且选项 > 0、`aria-expanded="true"`；英文页 Escape 后收起并清空输入。
  - `/zh/tools/image-compress/?check=r6` 选择 `bad.txt` 显示 `role="alert"` 错误「图片读取失败…」；`/zh/tools/merge-pdf/?check=r6` 与 `/zh/tools/compress-pdf/?check=r6` 选择 `bad.txt` 显示「请选择 PDF 文件。」。
- Cloudflare 边缘缓存已知差异（如实记录，未修改 Cloudflare 配置、未清缓存）：
  - 验收初期 pdx1 边缘对 `/sitemap.xml`、`/robots.txt`、`/favicon.ico` 返回发布前缓存（`cf-cache-status: HIT/REVALIDATED`，缺 4 个基础安全头，Cache-Control 仍与旧部署一致）；随后 sfo1 边缘已刷新，`/robots.txt`、`/sitemap.xml`、`/llms.txt` 经 `MISS` 回源新部署，静态文件已带齐 4 个安全头。
  - sfo1 边缘上 `/` 规范地址仍为旧 HTML 缓存（`cf-cache-status: HIT`，`age` 约 2.9 小时，引用第 5 轮 CSS `1wi-1veqnc9hw.css`）；`/?check=r6final` 动态回源返回新部署（CSS `2u0s-sgm717t5.css`）；`/zh/`、`/tools/open-graph-preview/` 等已为新部署内容与新 CSS（OG 页在验收初期部分边缘曾命中旧 HTML 缓存，随后刷新为新文案与同源预览图）。
  - 公网 404 不含 `x-robots-tag` 与 robots meta（同第 4/5 轮）；默认 curl UA 被 Cloudflare 403。
- 上述边缘缓存差异不影响新部署产物正确性：Vercel 来源 460/460 与公网动态回源（`?check=`）交互检查全部通过；待边缘 TTL 过期后公网规范入口返回新内容。

### 回退目标与步骤

- 回退目标：`dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp`（第 5 轮生产部署，READY，target production，aliases 含 `toolconv.com`、`www.toolconv.com`）。
- 本次验收未触发回退。
- 如需回退：在本 worktree（已含忽略的 `.vercel/project.json`，指向 `toolconv-landing`）执行 `npx vercel rollback dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp --yes`，仅通过 Vercel rollback/alias 机制切换生产 alias；回退后通过只读 API 或 `vercel inspect` 确认 `toolconv.com`、`www.toolconv.com` 重新指向该部署。不改 DNS、域名绑定与生产配置。

## 下一轮建议与未完成项

- 未完成项：O16（`[Blocked]`，需 Next 上游或平台日志核对）、O18（五个 >1000 行存量模块拆分，需逐字比对回归）、O28（音频/视频/bulk QR/QR scanner 文案按实际工作区重写，P1，建议优先）、O29（26 条 >160 字符 meta description）、O30（结构化数据一致性与富结果类型）、O31（标题/短描述启发式）、O32（robots 显式 Claude-SearchBot/Claude-User）。
- 下一轮建议：优先执行 O28 的音频/视频/QR 内容对齐并补充“能力关键词 vs 工作区控件/输出”的核对用例；随后处理 O29 元描述；发布前仍需所有者验收并另行授权生产发布。

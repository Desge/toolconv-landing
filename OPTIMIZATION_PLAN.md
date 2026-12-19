# toolconv.com 根站优化清单（Round 1–Round 5）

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
- 状态：[Blocked] 待后续（2026-12-19：根因已定位到 Next.js response-cache/waitUntil 内部日志；需要上游修复、Next 版本升级或另写路由拦截方案后再验收）

### O17（P2，Round 4 执行）基础安全响应头缺失与 `X-Powered-By` 暴露

- 现状与根因：`curl -sI http://127.0.0.1:3197/` 的响应只有 Next.js 默认头，缺少 `X-Content-Type-Options: nosniff`、`Referrer-Policy`、`Permissions-Policy`、`X-Frame-Options`（或 frame-ancestors）等基础安全头，并暴露 `X-Powered-By: Next.js`。`next.config.ts:13-16` 的 `headers()` 只返回 `staticAssetHeaders()`，未覆盖全站 HTML；也未设置 `poweredByHeader: false`。
- 复现：`curl -sI http://127.0.0.1:3197/ | grep -i 'x-powered-by\|x-content-type\|referrer-policy\|permissions-policy\|x-frame-options'` 可看到 `X-Powered-By: Next.js` 存在而其余安全头缺失。
- 优化方案与验收标准：在 `next.config.ts` 设置 `poweredByHeader: false`，并在 `headers()` 追加全站基础安全头（不引入可能阻断现有内联脚本/样式的严格 CSP，或先以 `Content-Security-Policy-Report-Only` 观察）；保持 `/api/*`、308、404 与静态资源 Cache-Control 不受影响。验收：代表路由 HTTP 响应包含上述基础头、不再返回 `X-Powered-By`，全部集成测试、构建与浏览器回归通过。
- 复测（2026-12-19）：仍存在。`curl -sI` 显示 HTML、404、API 含 `X-Powered-By: Next.js` 且缺少基础安全头；`/robots.txt`、`/sitemap.xml`、`/og-image.png` 的 Cache-Control 由 `staticAssetHeaders()` 输出。
- 本轮实现与验收（2026-12-19）：新增 `lib/security-headers.ts`，通过 `next.config.ts` 的 `headers()` 与 `staticAssetHeaders()` 并列输出全站 `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`；设置 `poweredByHeader: false`。已核对站点未使用摄像头/麦克风/定位能力（仅使用剪贴板写入与 `target="_blank" rel="noopener noreferrer"`），`X-Frame-Options: DENY` 无内嵌 iframe 场景冲突。保留评估：严格 CSP 会阻断 Next.js 内联脚本，Report-Only 会引入噪声，本轮不加；HSTS 属域名/托管层策略，未设置 `includeSubDomains`/preload 避免影响子域，暂不应用；`cross-origin-*` 头暂无需求不引入。验收证据：代表 HTML（`/`、`/zh/`、`/tools/image-compress/`）、404、`/api/monitoring`、静态资源均带 4 个安全头且无 `X-Powered-By`；静态资源 Cache-Control 保持原值；`/en/about` 仍为 308 `/about/`；404 仍为 `private, no-cache, no-store, max-age=0, must-revalidate`。`scripts/html-lang.integration.ts` 新增安全头与缓存头断言（6 项通过）；`root-host.integration.ts` 4 项通过；lint、build、浏览器回归通过。
- 状态：[x] 已完成（2026-12-19，提交 `542a0f9`）

### O18（P2，待后续）部分存量源码模块超过 1000 行维护上限

- 现状与根因：`components/tools/pdf/PdfToolWorkspace.tsx` 2379 行、`components/tools/image/ImageToolWorkspace.tsx` 1247 行、`components/tools/qr/QrToolWorkspace.tsx` 1075 行、`lib/pdf-processing.ts` 1165 行、`data/tools-registry.ts` 1661 行。项目约定新增代码文件不超过 1000 行，这些文件均为存量功能模块且职责集中，未发现功能缺陷，但单文件阅读与增量修改成本高。
- 优化方案与验收标准：按独立流程拆分子组件与工具函数（如 PDF 的合并/拆分/压缩/OCR 子面板、图片工具的画布/格式转换阶段），保持导出接口与现有行为不变；拆分后每个新文件控制在 1000 行以内，相关单元测试与 `catalog-payload.integration.ts` 通过。拆分需大范围回归，本轮不执行。
- 复测（2026-12-19）：仍存在。行数：`PdfToolWorkspace.tsx` 2379、`ImageToolWorkspace.tsx` 1247、`QrToolWorkspace.tsx` 1075、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661；未发现其他超过 1000 行的源码文件。
- 状态：[ ] 待后续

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

## 本轮执行顺序与边界

Round 1：O1 → O2 → O3 → O4 → O5，每项独立提交，提交后分别运行对应验证命令。
Round 2：O6 → O7 → O8 → O15 → O9，每项独立提交并按影响范围运行集成测试与浏览器回归。
Round 3：O10 → O11 → O12 → O13，每项独立提交并按影响范围运行集成测试与浏览器回归。
Round 4：O14 → O17（逐项独立提交与验证）；O16 评估后标 `[Blocked]`，O18–O20 保留待后续。
Round 5：O21 → O19 → O20 → O22（逐项独立提交与验证）；O18 保留待后续。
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

## 累计待验收摘要（Round 1–Round 5）

- 分支：`fix/toolconv-root-optimize-round1`（首轮，提交基线 `f90726b`，首轮候选 `72e3b6a`）；Round 2 分支 `fix/toolconv-root-optimize-round2`（待验收，基于 `72e3b6a`，提交范围 `72e3b6a..fix/toolconv-root-optimize-round2`）；Round 3 分支 `fix/toolconv-root-optimize-round3`（已验收并发布生产，基于 `3f6ac53`，提交范围 `3f6ac53..fix/toolconv-root-optimize-round3`，代码提交 `4941acd`、`485626c`、`f7c7a76`、`50ecf5f`）。
- 已完成项：Round 1 = O1–O5；Round 2 = O6、O7、O8、O15、O9；Round 3 = O10、O11、O12、O13。
- 待后续项：O16（`[Blocked]`）、O18、O19、O20。
- Round 4 分支：`fix/toolconv-root-optimize-round4`（已验收并发布生产，基于生产基线 `7b2a4e6`，代码提交 `96373c8`（O14）、`542a0f9`（O17），文档提交 `d40b67f`、`a722196`；提交范围 `7b2a4e6..fix/toolconv-root-optimize-round4`）。
- Round 4 已完成项：O14、O17；O16 评估后标 `[Blocked]`；O18–O20 待后续。
- Preview 候选（Round 4）：`dpl_A6VehKhNr9V4nKpbnNQh3v31mTHR`（`https://toolconv-landing-abl8pam8y-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成，状态 READY，target preview，源码等于推送分支 `fix/toolconv-root-optimize-round4` 的 `d40b67f`（其后仅追加 Preview 记录）。已通过 `vercel curl --deployment` 核对 10 条代表页面返回 200、`lang` 正确，中英 4 条未知路径返回 404 且完整服务端 404 外壳（无 `__next_error__`），`/en/tools/image-compress/` 单跳 308，所有核对响应均含 4 个基础安全头且无 `X-Powered-By`，`/robots.txt`、`/sitemap.xml`、`/og-image.png` Cache-Control 保持原值，`/zh/tools/image-compress/` 页脚对比入口生效。
- 说明：所有者已验收并授权发布生产（2026-12-18）；本次仅将 Round 3 分支发布到生产，未合并 main，未改域名、DNS、生产配置与 `.env`。
- 生产发布（2026-12-18）：`dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`（`https://toolconv-landing-6quptndmv-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`，源码提交 `2314352`（代码最新 `50ecf5f`）；回退目标 `dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg`；Vercel 来源与 Cloudflare 公网入口验收全部通过，详情见 `workflow/261218-root-optimize-round3.md`。
- 生产发布（Round 4，2026-12-19）：`dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`（`https://toolconv-landing-bv90i2ume-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`，源码提交 `a722196`（代码最新 `542a0f9`）；回退目标 `dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`；发布前门禁（lint、build、单元 136 项、关键集成 18/6/3/4 项、`verify:deployment`）全部通过；Vercel 来源 113/113 项通过；Cloudflare 公网入口 108/113 项通过（5 项差异为发布前已缓存静态资源仍返回旧响应头，缺 4 个基础安全头，Cache-Control 与旧部署一致）、www 主机 6/6 项通过；未触发回退，详情见 `workflow/261219-root-optimize-round4.md`。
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
- 生产发布（Round 5，2026-12-19）：`dpl_D7ks6jcvT4yZy9ZnyjHEZmtFdzBp`（`https://toolconv-landing-flat360x1-desges-projects.vercel.app`，READY，target production），aliases 含 `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`，源码提交 `1919195`（代码最新 `14a9fb5`，Preview 源码 `83d626f`）；回退目标 `dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`；发布前门禁（lint、build、单元 145 项、集成 18/7/3/4 项、`verify:seo`/`verify:links`/`verify:internal-links`、`verify:deployment`、`git diff --check`）全部通过；Vercel 来源与公网浏览器 UA 验收通过（公网默认 curl 403、Cloudflare 旧缓存 SEO 文件缺安全头与 404 缺 `x-robots-tag` 为已知边缘差异）；未触发回退，详情见 `workflow/261219-root-optimize-round5.md`。

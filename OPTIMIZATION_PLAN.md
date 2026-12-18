# toolconv.com 根站优化清单（Round 1）

审计基线：`f90726b`（分支 `fix/toolconv-root-optimize-round1`，2026-12-18 本地生产预览 `127.0.0.1:3197`）。
本轮执行规则：按 P0 → P1 → P2 顺序，最多执行 5 项；其余项保留在清单中等待后续轮次。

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

### O6（P1，待后续）隐私政策文案与实际实现不一致

- 现状与根因：`components/pages/StaticPageContent.tsx:84`（英文）称“使用第一方 locale cookie 记住语言偏好，并用浏览器本地存储记住主题选择”。代码中 `lib/i18n.tsx:36-49` 的 `setLocale` 与 `lib/i18n.tsx:62-80` 的 `useTheme` 均无 UI 调用；全站唯一的 `document.cookie` 写入就在未使用的 `setLocale` 中，`localStorage` 只在未使用的 `useTheme` 中；语言切换实际只改变 URL。中文文案存在同样描述。
- 优化方案与验收标准：二选一：修正英中隐私政策文案为“根据 URL 路径显示语言，不设置语言/主题 Cookie 或本地存储”，或真正接入主题/语言偏好记忆后再保留描述；需同步更新对应测试断言（如 public-content 检查）。
- 状态：[ ] 待后续

### O7（P1，待后续）AU 指南页内容单薄且英中不一致

- 现状与根因：`app/(en)/au/[slug]/page.tsx:33-53` 的 `GuideSection` 对所有 6 个产品抵扣指南复用同一组三条“Key rules”，且 `eofy-work-purchase-guide` 也走通用分支；中文版 `app/(zh)/[locale]/au/[slug]/page.tsx:39-79` 为 `eofy-work-purchase-guide` 单独维护了更完整内容与计算器入口。旧组件 `components/au/ProductGuide.tsx` 未被任何路由引用（`grep ProductGuide app` 无结果），仍使用旧 `brand-*` 配色与原生 `<a>` 内链。
- 优化方案与验收标准：为 EN `eofy-work-purchase-guide` 补齐与中文对等的详细内容与计算器链接；为 6 个产品指南按各自产品补充差异化要点（或复用并本地化现有 `ProductGuide` 数据），不提与工具真实行为不符的文案；同步修改 `scripts/public-content.integration.ts` 的 AU 内容断言。验收：20 个 AU 子页内容不再共用同一组产品规则、英中结构对齐、内部链接测试通过。
- 状态：[ ] 待后续

### O8（P1，待后续）文件上传组件无法通过键盘聚焦

- 现状与根因：`components/tools/FileDropzone.tsx:31-38` 的文件输入框使用 `className="hidden"`（`display: none`），键盘 Tab 无法聚焦，也无法用 Enter/空格唤起文件选择器；标签本身也不可聚焦，缺少 `focus-within` 可见焦点提示。影响所有使用该组件的上传型工具。
- 优化方案与验收标准：把输入框改为 `sr-only`（或用按钮代理触发），为外层 label 增加 `focus-within:ring-2 focus-within:ring-teal-500` 等可见焦点样式；在浏览器用键盘 Tab/Enter 验证可选文件，并补充静态/浏览器检查。
- 状态：[ ] 待后续

### O9（P2，待后续）普通计算器空输入被静默当作 0

- 现状与根因：`lib/calc-processing.ts:429-433` 的 `numberValue` 使用 `Number(values[key])`，空字符串或纯空格会被转成 `0`；普通计算器字段没有 `required`，实测 `/tools/percentage-calculator/` 清空两个输入后点击 Calculate 输出 `0` / `0%`，没有错误提示。材料类计算器（瓷砖/地板）已通过 `materialInputMessage` 单独处理。
- 优化方案与验收标准：在 `numberValue` 中拒绝空字符串/纯空白（`trim() === ""` 抛 `CalcProcessingError("Enter a valid number.", key)`），并确认 `CalcToolWorkspace` 对所有 calculator 显示 `role="alert"` 错误提示；补充 `lib/calc-processing.test.ts` 空输入用例。注意不要影响材料类计算器的独立规则与既有默认值行为。
- 状态：[ ] 待后续

### O10（P2，待后续）构建与启动提示 workspace root 推断警告

- 现状与根因：`next.config.ts` 未配置 `turbopack.root` / `outputFileTracingRoot`；由于主目录存在 `/Users/wubin/package-lock.json`，`next build` 与 `next start` 均输出 `Next.js inferred your workspace root, but it may not be correct` 警告，并额外扫描无关目录。
- 优化方案与验收标准：在 `next.config.ts` 显式设置 `turbopack.root` 与 `outputFileTracingRoot` 为项目根目录（`path.resolve(__dirname)` 或 `import.meta.dirname` 兼容形式）；验收：`npm run build` 与 `next start` 不再出现该警告，路由、构建产物与部署检查均无变化。
- 状态：[ ] 待后续

### O11（P2，待后续）中文 404 的服务端 `<html lang>` 与页面外壳缺失

- 现状与根因：`app/global-not-found.tsx:6-14` 固定输出 `<html lang="en">`、英文 `<title>404 - toolconv</title>`，`app/(zh)/[locale]/not-found.tsx` 位于动态路由组内，无法拦截未匹配的 `/zh/*` 路径（由 `global-not-found` 处理）。`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 服务端 HTML 为 `lang="en"`，`NotFoundContent` 仅在客户端 `useEffect` 中切换中文文案；且全局 404 不含导航栏、页脚与站内搜索入口。受多根布局 + `experimental.globalNotFound` 架构限制，修复需评估新增 catch-all 路由或中间件方案。
- 优化方案与验收标准：如需修复，优先评估 `/zh/[...missing]` 与 `/[...missing]` 的显式 404 路由（必须保证 HTTP 404、`<html lang>` 服务端正确、不劫持既有路由与重定向）；至少为 404 页面补全站导航/搜索入口与 `noindex`。验收：`/zh/does-not-exist/` 服务端 HTML 含 `lang="zh"` 与中文 404 内容，未知 `en` 路径保持 `lang="en"`，现有 442 条路由与 308 规则不受影响。
- 状态：[ ] 待后续

### O12（P2，待后续）死代码、重复资产与未使用导出清理

- 现状与根因：
  - `components/au/ProductGuide.tsx` 与 `components/au/MiniCalculator.tsx` 未被任何路由引用，且使用旧 `brand-*` 配色、原生 `<a href="/...">`（违反全站统一 `AppLink` 约定）。
  - `lib/i18n.tsx:36-49` 的 `setLocale`、`lib/i18n.tsx:62-80` 的 `useTheme` 无调用方（见 O6）。
  - 根目录 `messages/*.json` 与 `public/messages/*.json` 内容重复；`de/es/fr/ja/ko/pt` 六个语言文件不在 `LOCALES` 中，`public/messages` 仅被未使用的 `setLocale` 请求。
  - `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` 报告未使用项：`components/au/*`、`components/calculator/*` 中的 `b` 解构，`components/tools/image/SvgEditorWorkspace.tsx:86` `escapeText`，`scripts/generate-llms-txt.ts:24` `CATEGORY_BY_KEY`，`scripts/monitor-geo-seo.ts` 多个未使用导入。
- 优化方案与验收标准：删除无引用组件与死 hook（保留被引用的 i18n `t` 能力）；统一或删除重复的 `public/messages` 及未启用语言文件前，先确认 `cdn-optimization.test.ts` 对 `/messages/:path*` 缓存头的断言；清理未使用变量与导入。验收：`tsc --noEmit`、`--noUnusedLocals --noUnusedParameters` 无输出，所有测试与构建通过，页面可见内容不变。
- 状态：[ ] 待后续

### O13（P2，待后续）目录与专区页缺少结构化数据

- 现状与根因：实测 `/tools/`、`/au/`、`/us/`、`/about/`、`/contact/` 没有 `application/ld+json` 输出；分类页已有 `CollectionPage + ItemList + BreadcrumbList`，对比/术语索引页也有对应结构化数据。首页有 `WebSite + Organization`。
- 优化方案与验收标准：为 `/tools/` 增加 `CollectionPage + ItemList + BreadcrumbList`，为 `/au/`、`/us/` 增加 `CollectionPage + ItemList + BreadcrumbList`，为 About/Contact 增加 `Organization`/`ContactPage` 等与可见内容一致的结构化数据；复用 `components/seo/JsonLd.tsx` 现有 helper，保持 URL 为同语言绝对地址。验收：JSON-LD 解析通过并与页面可见条目一致。
- 状态：[ ] 待后续

### O14（P2，待后续）全站主导航未暴露对比 / 术语 / 美国金融入口

- 现状与根因：`components/layout/Navbar.tsx:20-105` 只有“工具（分类）/ 澳洲税务 / 语言切换”入口，`Footer.tsx` 只有分类与关于类链接；`/compare/`、`/learn/`、`/us/` 只能从首页正文或相关页进入。首页虽然已有入口，但全站任意深层页面缺少直达路径。
- 优化方案与验收标准：在 Navbar 或 Footer 中补充 Compare、Learn、US 入口（中英对照、`AppLink`）；验收：普通页面可直接导航到三处索引，现有移动端导航宽度不溢出，所有内链检查通过。需注意不要破坏现有测试对首页入口顺序的断言。
- 状态：[ ] 待后续

## 本轮执行顺序与边界

1. O1 → O2 → O3 → O4 → O5，每项独立提交，提交后分别运行对应验证命令。
2. 每项完成后更新本清单状态为 `[x]`；如两次修复仍失败则回滚该项并标记 `[Blocked]`。
3. 不发布生产，不修改 `.env`、生产配置、域名与部署脚本。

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

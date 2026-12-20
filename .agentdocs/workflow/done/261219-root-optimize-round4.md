# 根站第 4 轮优化巡检与迭代（2026-12-19）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round4`。
- 起点：`git fetch origin fix/toolconv-root-optimize-round3` 后重置到 `7b2a4e6`（第 3 轮生产发布记录基线，代码同 `2314352` / `50ecf5f`，生产部署 `dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`）。
- 本地验证环境：Node.js `v24.23.0`；工作区通过 `cp -al` 硬链接复用同基线 `toolconv-root-opt3/node_modules`，未重新安装依赖；本地预览端口 3197 被其它工作区占用，使用 `127.0.0.1:3198` 并设置 `VERIFY_BASE_URL`。
- 范围：仅本地构建与 Preview 候选，未执行 `vercel --prod`、未改生产 alias/域名/部署配置，未改 `.env`。

## 第 4 轮审计（阶段一）

### 仓库校验与构建

- `npm run lint`（`tsc --noEmit`）：通过。
- `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：`npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts` 136 项通过。
- 集成测试基线：`scripts/public-content.integration.ts` 17 项、`scripts/html-lang.integration.ts` 5 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本基线：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、334 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `smoke-test.js`（Chrome channel）：20 项通过 / 0 失败。
- `npm run build`：通过，无 workspace root 警告、无构建告警；`.next` 约 208 MB。

### 五维度巡检

1. 核心功能与交互：`smoke-test.js` 覆盖 10 个代表页面、搜索建议、工具卡片、联系页外链、QR 工具、CSV 转换示例、中文百分比计算、导航下拉外部点击/Escape/路由切换、搜索空结果 Escape、上传键盘聚焦、计算器空输入错误提示，均通过；404 未知动态/顶层路径返回完整服务端 404 文档与对应语言；历史 308 重定向正常。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 各 46 条代表路由，无横向溢出、`<h1>`=1、图片 alt 完整、链接/按钮可访问名称完整、表单控件 0 个未命名；320/360/390px 窄屏与工具/语言菜单展开无越界；页脚新增入口在三种视口下可见可用。
3. 性能与构建健康度：构建通过且无告警；工具页按工作区拆包（Round 3 已验收）；sitemap 442 条路由扫描均返回 200，`lang`、canonical、`<title>`、description、`<h1>`=1、JSON-LD 可解析、无 localhost 泄漏。
4. 代码质量与可维护性：未使用符号检查通过；新发现部分存量文件超过 1000 行约定（O18）。
5. 基础安全与 SEO：HTML/404/API 缺少基础安全响应头且暴露 `X-Powered-By`（O17，本轮修复）；API 请求体读取后才校验大小（O19，待后续）；远程检查限流 IP 提取信任 `x-forwarded-for` 首段（O20，待后续）；SEO 元数据与结构化数据抽样/全量扫描正常。

### 待办项复测

- O14：仍存在（`Footer.tsx` 无 Compare/Learn/US 全站入口）。
- O16：仍存在。本地 `next start` 请求 `/tools/unknown-tool/` 与 `/does-not-exist/` 各使 `NoFallbackError` 日志计数 +1，正常页面 +0；用户侧响应为 404 完整全局文档。
  - 根因：Next.js 16.2.9 内部 `app-page` 模板对 `dynamicParams = false` 的未登记参数抛出 `NoFallbackError`；`node_modules/next/dist/server/response-cache/index.js:175` 将同一个会 reject 的 `handleGet` promise 注册到 `waitUntil(promise)`；`next-server.js` 的内部 `AwaiterMulti` 用 `onError: console.error` 监听该 promise 拒绝，从而在响应已正确回退 404 的同时打印错误堆栈。根级中文 `[locale]` 动态分段（`dynamicParams = false`）也会让任意未知单段路径触发同样日志。
  - 结论：应用层安全解法缺失（移除 `dynamicParams=false` 会回退 O1；复制路由表到 proxy/rewrites 风险高；改 Next 运行时属依赖补丁），本轮标 `[Blocked]`，待上游修复/Next 升级/平台运行时日志核对后再处理。
- O17：仍存在（`curl -sI` 可见 `X-Powered-By: Next.js`，安全头缺失）。

### 新发现

- O18（P2）：存量源码文件超过 1000 行：`PdfToolWorkspace.tsx` 2379、`ImageToolWorkspace.tsx` 1247、`QrToolWorkspace.tsx` 1075、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661 行。
- O19（P2）：`app/api/monitoring/route.ts:105-107`、`app/api/check/[slug]/route.ts:15-16` 先完整 `request.text()` 后校验大小。
- O20（P2）：`lib/web-remote-checks.ts:67-72` 限流键直接取 `x-forwarded-for` 首段，需核对平台是否覆盖。

## 第 4 轮执行（阶段三）

### O14（已完成，提交 `96373c8`）

- 改动：`components/layout/Footer.tsx` 新增「探索 / Explore」列，使用 `AppLink` + `localizedPath` 输出 `Compare/对比`、`Learn/学习`、`US Finance/美国金融`；栅格 `grid-cols-2 md:grid-cols-3 lg:grid-cols-5`。
- 测试：`scripts/public-content.integration.ts` 将首页正文入口断言限定在 `<main>`（保留原有顺序与唯一性断言），新增页脚入口测试；集成 18 项通过。
- 验收：320/390/1280px 无横向溢出；`/zh/tools/image-compress/` 点击页脚「对比」直达 `/zh/compare/`；`verify:internal-links` 通过。

### O16（[Blocked]）

- 未改代码；根因与日志证据见上，待 Next.js 升级/上游修复或另行评估路由拦截方案。

### O17（已完成，提交 `542a0f9`）

- 改动：新增 `lib/security-headers.ts`；`next.config.ts` 设置 `poweredByHeader: false`，`headers()` 合并 `staticAssetHeaders()` 与 `securityHeaders()`。
- 输出头：`X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`。
- 评估记录：严格 CSP 会阻断 Next 内联脚本、Report-Only 产生噪声，暂不引入；HSTS 属域名/托管层策略，暂不引入；站点无摄像头/麦克风/定位与 iframe 内嵌场景。
- 测试：`scripts/html-lang.integration.ts` 新增安全头/无 `X-Powered-By`/静态资源 Cache-Control/404 缓存策略/308 跳转断言（6 项通过）。

## 第 4 轮回归验证（阶段四）

- `npm run lint`、`tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 136 项通过。
- 集成测试：`public-content.integration.ts` 18 项、`html-lang.integration.ts` 6 项、`catalog-payload.integration.ts` 3 项、`root-host.integration.ts` 4 项全部通过。
- `verify:seo`、`verify:links`（442 条路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`：通过。
- `npm run build`：通过、无告警；`git diff --check`：通过。
- 浏览器：`smoke-test.js` 20/0；46 条路由 × 桌面 1280 + 移动 390 无新增 console 报错/警告/网络失败/横向溢出；404 仅预期文档 404 控制台消息；320/360/390px 窄屏无溢出；页脚入口可用。
- O17 响应头实测：HTML、404、`/api/monitoring`、静态资源均带 4 个安全头且无 `X-Powered-By`；`/robots.txt`、`/sitemap.xml`、`/og-image.png` Cache-Control 原值保留；`/en/about` 仍 308 单跳。
- O16 日志实测：`/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0。
- 推送分支：`git push -u origin fix/toolconv-root-optimize-round4` 成功（未 push main / 更早轮次分支，未合并）。
- Preview 候选：`dpl_A6VehKhNr9V4nKpbnNQh3v31mTHR`（`https://toolconv-landing-abl8pam8y-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成，状态 READY、target preview，源码等于 `d40b67f`（部署前 `git status --short` 干净，`.vercel` 为忽略的本地链接）。通过 `vercel curl --deployment` 绕过 Deployment Protection 核对：`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/us/`、`/zh/us/`、`/zh/tools/image-compress/` 返回 200 且 `lang` 正确；`/tools/unknown-tool/`、`/does-not-exist/` 返回 404 `lang="en"`、含 `Page Not Found` 且无 `__next_error__`；`/zh/does-not-exist/`、`/zh/tools/unknown-tool/` 返回 404 `lang="zh"`、含中文 404 且无 `__next_error__`；`/en/tools/image-compress/` 返回 308 到 `/tools/image-compress/`；全部核对响应（含静态资源与 `/api/monitoring`）含 4 个基础安全头且无 `X-Powered-By`；`/robots.txt`、`/sitemap.xml`、`/og-image.png` Cache-Control 保持原值；`/zh/tools/image-compress/` 页脚含 `/zh/compare/` 与「对比」。未执行 `vercel --prod`、未修改生产 alias/域名/部署配置。

## 生产发布与验收（2026-12-19）

### 发布基线与部署

- 生产项目：`toolconv-landing`（`prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，团队 `desges-projects` / `team_sVOlUtVuZ8YxP3gE8MpweyYi`）。
- 发布前通过 Vercel API 确认当前生产部署为 `dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`（READY，target production，aliases `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`，源码提交 `2314352`，分支 `fix/toolconv-root-release3`），记为回退目标；确认时生产未被他人改动。
- 新生产部署：`dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`
  - 状态：READY，target production，createdAt `2026-12-19T15:00:25.658+08:00`（`2026-12-19T07:00:25.658Z`）。
  - URL：`https://toolconv-landing-bv90i2ume-desges-projects.vercel.app`
  - 生产入口：`https://toolconv.com`
  - aliases：`toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`（与发布前域名绑定一致；未改 DNS、域名绑定、生产配置或 `.env`）。
  - 源码元数据：`gitCommitSha` `a722196c620ac5701c463e20082c9f8138ad7c25`（`gitCommitRef` 为工作分支 `Desge/toolconv-root-release4`），即 `fix/toolconv-root-optimize-round4` 的 `a722196`，代码最新提交 `542a0f9`。
- 部署方式：复制 Round 3 工作区已链接的 `.vercel/project.json`（忽略文件，未改 `.gitignore`）到本 worktree，执行 `vercel --prod --yes --archive=tgz`；未生成 `.env.local`。磁盘剩余约 2.3 GB，未执行 `npm ci`，通过 `cp -al` 硬链接复用同锁文件工作区 `toolconv-root-opt3/node_modules`（558 MB，`package-lock.json` 一致）。

### 发布前门禁（2026-12-19）

- Node.js `v24.23.0`。
- `npm run lint`（`tsc --noEmit`）：通过。
- `git diff --check`：通过。
- `npm run build`：通过。
- 单元测试：`npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts` 136 项通过。
- 集成测试（本地生产构建，`127.0.0.1:3197` 被其它工作区占用，另起 `127.0.0.1:3198` 并通过 `VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 6 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `npm run verify:deployment`：通过（318 条预期内容路由、442 条 sitemap 路由、已知历史路径重定向）。

### 验收入口与方式

- Vercel 来源：部署直连 URL `https://toolconv-landing-bv90i2ume-desges-projects.vercel.app`，携带项目 protection bypass 头绕过 Deployment Protection，113 项检查全部通过。
- Cloudflare 公网入口：`https://toolconv.com`（普通浏览器 UA）113 项检查中 108 项通过、5 项差异见下文；`https://www.toolconv.com` 主机 6 项全部通过。
- 合计 232 项检查：227 项通过、5 项差异（均为 Cloudflare 边缘缓存中发布前静态资源的旧响应头）。

### 页面 200 与元数据

以下 12 条路由在两条入口均返回 200，`<html lang>` 正确（`/zh/` 前缀为 `zh`，其余为 `en`），canonical 与 `https://toolconv.com<path>` 一致，`<title>` 与 description 非空且页面化，OG（`og:title` / `og:description` 与标题描述一致、`og:type=website`、`og:site_name=toolconv`、`og:locale` 为 `en_US` / `zh_CN`、`og:image=https://toolconv.com/og-image.png`）与 Twitter（`twitter:card=summary_large_image`、标题/描述/图片）元数据正确：

`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/`。

### O14 页脚入口

两条入口一致：

- `/` 页脚含 `Explore` 列及 `Compare` → `/compare/`、`Learn` → `/learn/`、`US Finance` → `/us/`；`/zh/` 页脚含 `探索` 列及 `对比` → `/zh/compare/`、`学习` → `/zh/learn/`、`美国金融` → `/zh/us/`。
- 6 个链接目标（含 `/zh/compare/`、`/zh/learn/`、`/zh/us/`）在两条入口均返回 200。
- 工具页抽查：`/tools/percentage-calculator/` 页脚含 `Compare` → `/compare/`，`/zh/tools/image-compress/` 页脚含 `对比` → `/zh/compare/`。

### O17 响应头与 X-Powered-By

- Vercel 来源：12 条页面、`/tools/unknown-tool/`、`/zh/does-not-exist/`、`/messages/en.json`、`/favicon.ico`、`/og-image.png`、`/robots.txt`、`/sitemap.xml`、`/llms.txt`、`/api/monitoring` 以及 `_next/static` CSS/JS 全部返回 `X-Content-Type-Options: nosniff`、`Referrer-Policy: strict-origin-when-cross-origin`、`X-Frame-Options: DENY`、`Permissions-Policy: camera=(), microphone=(), geolocation=()`，且均无 `X-Powered-By`。
- Cloudflare 公网入口：12 条页面、两条 404、`/messages/en.json`、`/api/monitoring`、`/og-image.png` 与未命中旧缓存的新静态资源均带 4 个安全头且无 `X-Powered-By`；以下发布前已进入 Cloudflare 缓存的资源仍返回旧响应头（缺 4 个安全头，均无 `X-Powered-By`）：
  - `/robots.txt`、`/sitemap.xml`、`/llms.txt`：`cf-cache-status: HIT`，`x-vercel-id` 指向发布前，`s-maxage=86400` 未过期。
  - `/favicon.ico`：`cf-cache-status: REVALIDATED`，保留发布前响应头。
  - 首页 16 个 `_next/static` 资源中 6 个哈希未变化的旧 chunk（`05-c3ty_6dwfk.js`、`0gum_mv_3h3dz.js`、`1lv45obtolikt.js`、`1r-r2cjwl9gux.js`、`1wi-1veqnc9hw.css`、`2tlb80chx-93f.js`）为 `HIT/REVALIDATED` 旧缓存；其余新 chunk 均带 4 个安全头。
  - 归因：Cloudflare 边缘缓存保留发布前响应头，需等待 TTL 过期（`robots.txt` / `sitemap.xml` / `llms.txt` 24 小时）或在 Cloudflare 侧清理缓存；本次未修改 DNS/域名/生产配置，未执行缓存清理。该项不构成回退条件。
- 静态资源 Cache-Control 与发布前对比（旧部署 `dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG` vs 新部署 `dpl_8CVLHbZH6423BjjDsvGq3MLNdDwe`，Vercel 来源）：全部一致——
  - `/robots.txt`、`/sitemap.xml`、`/llms.txt`：`public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400`
  - `/og-image.png`：`public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400`
  - `/favicon.ico`、`/` HTML：`public, max-age=0, must-revalidate`
  - `_next/static` CSS/JS：`public,max-age=31536000,immutable`

### 404 行为

两条入口结果一致：

- `/tools/unknown-tool/`：404，`lang="en"`，无 `__next_error__`，服务端 HTML 为完整 404（导航、页脚、搜索外壳与 `Page Not Found` 文案齐全）。
- `/zh/does-not-exist/`：404，`lang="zh"`，无 `__next_error__`，含中文 404 文案（「页面未找到」「返回首页」「搜索」）与完整导航/页脚/搜索外壳。
- `www` 主机 `/tools/unknown-tool/`：Cloudflare 入口返回 404 真实 SSR。

### 结构化数据

两条入口 JSON-LD 均存在且可解析：

- `/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`：各 3 段，类型为 `BreadcrumbList`、`CollectionPage`、`ItemList`。
- `/about/`、`/zh/about/`：各 3 段，类型为 `BreadcrumbList`、`AboutPage`、`Organization`。
- `/contact/`、`/zh/contact/`：各 3 段，类型为 `BreadcrumbList`、`ContactPage`、`Organization`。

### 旧资产、重定向、SEO 文件与代表性工具页

- `/messages/en.json`：两条入口均 404（`content-type: text/html`，走 404 页）。
- `/favicon.ico`：两条入口均 200，`content-type: image/vnd.microsoft.icon`。
- 历史路径重定向（两条入口均 308）：`/en/tools/csv-to-json` → `/convert/csv-to-json/`、`/convert/pdf-to-word` → `/convert/pdf-to-word/`、`/en/about` → `/about/`、`/tools/percentage-calculator` → `/tools/percentage-calculator/`；重定向目标 `/convert/csv-to-json/`、`/convert/pdf-to-word/` 返回 200；`/convert/` 本身返回 404，与上一生产一致。
- `www` 主机（Cloudflare 公网入口）：`/` → 308 `https://toolconv.com/`、`/zh/` → 308 `https://toolconv.com/zh/`、`/tools/percentage-calculator/` → 308 同路径根域、`/en/about?from=guide` → 308 `https://toolconv.com/about/?from=guide`（查询串保留）；`www` 下 `/sitemap.xml` 返回 200。Vercel 部署直连 URL 覆盖 `Host: www.toolconv.com` 返回 421（既有行为），`www` 绑定由 aliases 列表确认。
- `/sitemap.xml` 200 `application/xml`、`/robots.txt` 200 `text/plain`（含 `Sitemap:`）、`/llms.txt` 200 `text/plain`。
- 代表性工具页 `/tools/percentage-calculator/`、`/tools/merge-pdf/`：两条入口均 200，`lang="en"`，canonical 正确。

### 双入口行为汇总

| 检查项 | Vercel 来源（部署直连） | Cloudflare 公网入口 |
| --- | --- | --- |
| 页面 12 条 200 与 lang / canonical / OG / Twitter | 全部通过 | 全部通过 |
| 页脚 Explore / 探索 6 个入口及目标 200 | 全部通过 | 全部通过 |
| 4 个安全头且无 `X-Powered-By` | 全部检查通过 | 页面、404、API、`/og-image.png`、新静态资源通过；旧缓存静态资源 5 项缺安全头 |
| 未知动态路径 404 完整 SSR | 中英均通过 | 中英均通过 |
| JSON-LD 10 条路由 | 全部可解析且类型正确 | 全部可解析且类型正确 |
| 历史重定向 4 条 / 目标 2 条 | 308 / 200 通过 | 308 / 200 通过 |
| `www` 主机 4 条跳转 | 不适用（421 既有行为，aliases 已确认） | 308 目标正确，query 保留 |
| `/messages/en.json` / `/favicon.ico` | 404 / 200 | 404 / 200 |
| `/sitemap.xml` / `/robots.txt` / `/llms.txt` | 200 | 200 |
| 静态资源 Cache-Control 与旧部署一致 | 全部一致 | 返回缓存原值，与旧部署一致 |

### 回退目标与步骤

- 回退目标：`dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`（上一生产部署，READY，源码 `2314352`，分支 `fix/toolconv-root-release3`）。
- 本次验收未触发回退。
- 如需回退：在已链接 `toolconv-landing` 的项目目录执行 `npx vercel rollback dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG --yes`（等价 `npx vercel promote dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG --yes`），仅通过 Vercel rollback/alias 机制切换生产 alias，不改 DNS、域名绑定与生产配置；回退后确认 `toolconv.com` 与 `www.toolconv.com` 重新指向该部署。

## TODO

- [x] 阶段一：全面巡检（基线校验、构建、桌面/移动浏览器、全量 sitemap、五维度）
- [x] 阶段二：更新 `OPTIMIZATION_PLAN.md`（Round 4 记录与 O18–O20）
- [x] 阶段三：执行 O14（提交 `96373c8`）
- [x] 阶段三：执行 O16 评估并标 `[Blocked]`
- [x] 阶段三：执行 O17（提交 `542a0f9`）
- [x] 阶段四：本地最终回归验证
- [x] 阶段四：提交候选分支并推送 `fix/toolconv-root-optimize-round4`
- [x] 阶段四：尝试生成非生产 Preview 并记录验证结果
- [x] 阶段四：通过 worker_done 中文汇报
- [x] 阶段五：生产发布并确认双域名 aliases
- [x] 阶段五：Vercel 来源与 Cloudflare 公网入口线上验收
- [x] 阶段五：记录发布与验收、提交并推送 `fix/toolconv-root-optimize-round4`

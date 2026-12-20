# 根站第 3 轮优化生产发布与验收

## 生产发布（2026-12-18）

- 分支：`fix/toolconv-root-optimize-round3`
- 源码提交：`23143527b91dcc6a972f2a755613ceca3511e444`（`2314352`；代码最新提交 `50ecf5f`，其后 `2314352` 仅文档/清单）
- 生产项目：`toolconv-landing`（`prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，团队 `desges-projects` / `team_sVOlUtVuZ8YxP3gE8MpweyYi`）
- 发布前生产基线：`dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg`（READY，aliases 含 `toolconv.com`、`www.toolconv.com`；执行前两次通过 Vercel API 确认生产仍为该部署且未被改动）
- 新生产部署：`dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG`
  - 状态：READY，target production，createdAt `2026-12-18T15:08:44.566Z`
  - URL：`https://toolconv-landing-6quptndmv-desges-projects.vercel.app`
  - 生产入口：`https://toolconv.com`
  - aliases：`toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`（与发布前域名绑定一致，未改 DNS、域名绑定、生产配置或 `.env`）
- 部署方式：在 worktree 中用 `vercel link --yes --project toolconv-landing --scope desges-projects` 建立本地 `.vercel` 链接（已回退 CLI 对 `.gitignore` 的追加改动并删除生成的 `.env.local`），再执行 `vercel --prod --yes --archive=tgz`。

## 发布前门禁（2026-12-18）

- Node.js `v24.23.0`；`npm ci` 安装锁定依赖通过。
- `npm run lint`（`tsc --noEmit`）：通过。
- `git diff --check`：通过。
- `npm run build`：通过，无 workspace root 警告与构建告警。
- 单元测试：`npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts` 136 项通过。
- 集成测试（本地生产构建；3197 端口被其它工作区进程占用，另起 `127.0.0.1:3198` 并通过 `VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 17 项、`scripts/html-lang.integration.ts` 5 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项，共 29 项全部通过。
- `npm run verify:deployment`：通过（318 条预期内容路由、442 条 sitemap 路由、已知历史路径重定向）。

## 生产发布与验收（2026-12-18）

### 验收入口与方式

- Vercel 来源：`vercel curl <path> --deployment dpl_EAZtgu8Ea5BnuZ6qktZbCtVvxmjG` 绕过 Deployment Protection，共 36 项检查全部通过。
- Cloudflare 公网入口：`https://toolconv.com`（普通浏览器 UA，`www` 主机检查使用 `https://www.toolconv.com`），共 40 项检查全部通过；200 响应带 `server: cloudflare`、`x-vercel-cache: PRERENDER`，308/404 同样到达应用层。
- Vercel 部署直连 URL 覆盖 `Host: www.toolconv.com` 返回 421，故 `www` 主机 308 在公网入口核对；Vercel 侧通过生产认证的 aliases 列表确认 `www.toolconv.com` 与 `toolconv.com` 均绑定到新部署。

### 页面 200 与元数据

以下 12 条路由在两条入口均返回 200，`<html lang>` 符合预期（`/zh/` 前缀为 `zh`，其余为 `en`），canonical 与 `https://toolconv.com<path>` 一致，`<title>` 与 description 非空且页面化，OG（`og:title` / `og:description` 与标题描述一致、`og:type=website`、`og:site_name=toolconv`、`og:locale` 为 `en_US` / `zh_CN`、`og:image=https://toolconv.com/og-image.png`）与 Twitter（`twitter:card=summary_large_image`、标题/描述/图片）元数据正确：

`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/`。

### 404 行为

两条入口结果一致：

- `/tools/unknown-tool/`：404，`lang="en"`，非 `__next_error__`，服务端 HTML 为完整 404（导航、页脚、搜索外壳与 Not Found 文案齐全）。
- `/zh/does-not-exist/`：404，`lang="zh"`，非 `__next_error__`，含中文 404 文案（「页面未找到」「返回首页」「搜索」）与完整导航/页脚/站内搜索外壳。
- `/zh/tools/unknown-tool/`：404，`lang="zh"`，非 `__next_error__`，中文 404 外壳与上条一致。

### 结构化数据（O13）

两条入口 JSON-LD 均存在且可解析：

- `/tools/`、`/zh/tools/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`：各 3 段，类型为 `BreadcrumbList`、`CollectionPage`、`ItemList`。
- `/about/`、`/zh/about/`：各 3 段，类型为 `BreadcrumbList`、`AboutPage`、`Organization`。
- `/contact/`、`/zh/contact/`：各 3 段，类型为 `BreadcrumbList`、`ContactPage`、`Organization`。

### 旧资产（O12）与重定向 / SEO 文件

- `/messages/en.json`：两条入口均返回 404（`content-type: text/html`，走 404 页）。
- `/favicon.ico`：两条入口均返回 200，`content-type: image/vnd.microsoft.icon`，2,949 字节。
- 历史路径重定向（两条入口均为 308）：`/en/tools/csv-to-json` → `/convert/csv-to-json/`、`/convert/pdf-to-word` → `/convert/pdf-to-word/`、`/en/about` → `/about/`、`/tools/percentage-calculator` → `/tools/percentage-calculator/`。`/convert/` 本身返回 404，与上一生产 `dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg` 一致，属既有行为。
- `www` 主机（Cloudflare 公网入口）：`/` → 308 `https://toolconv.com/`、`/zh/` → 308 `https://toolconv.com/zh/`、`/tools/percentage-calculator/` → 308 同路径根域、`/en/about?from=guide` → 308 `https://toolconv.com/about/?from=guide`（查询串保留）。
- `/sitemap.xml` 200 `application/xml`（sitemap index 指向 `https://toolconv.com/sitemap-*.xml`）、`/robots.txt` 200 `text/plain` 含 Sitemap 声明、`/llms.txt` 200 `text/plain`（27,092 字节）。
- 代表性工具页 `/tools/percentage-calculator/`、`/tools/merge-pdf/`：200，`lang="en"`，canonical 正确。

### 双入口行为汇总

| 检查项 | Vercel 来源（部署直连） | Cloudflare 公网入口 |
| --- | --- | --- |
| 已知页面 12 条 | 200，lang / canonical / OG / Twitter 全部通过 | 200，同一组全部通过 |
| 未知动态路径 3 条 | 404，语言与完整 404 外壳正确，无 `__next_error__` | 同左 |
| 历史重定向 4 条 | 308，Location 目标正确 | 308，Location 目标正确 |
| `www` 主机 4 条 | 不适用（部署 URL 覆盖 Host 返回 421；由 aliases 绑定确认） | 308 `https://toolconv.com/...`，query 保留 |
| `/messages/en.json` / `/favicon.ico` | 404 / 200 | 404 / 200 |

### 回退目标与步骤

- 回退目标：`dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg`（上一生产部署，READY，源码 `e48856ae9eca2482c9f0683d3bd96124494e462c`，分支 `fix/toolconv-favicon`）。
- 本次验收未触发回退。
- 如需回退：在已链接 `toolconv-landing` 的项目目录执行 `npx vercel rollback dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg --yes`（等价使用 `npx vercel promote dpl_DsuhDb9kMGkrydVXk7jNT4MZqGBg --yes`），仅通过 Vercel 的 rollback/alias 机制切换生产 alias，不改 DNS、域名绑定与生产配置；回退后确认 `toolconv.com` 与 `www.toolconv.com` 重新指向该部署。

## TODO

- [x] 本地门禁（lint、build、diff 检查、单元与关键集成测试、verify:deployment）
- [x] 生产部署并确认双域名 aliases
- [x] Vercel 来源与 Cloudflare 公网入口线上验收
- [x] 发布与验收记录提交并推送 `fix/toolconv-root-optimize-round3`

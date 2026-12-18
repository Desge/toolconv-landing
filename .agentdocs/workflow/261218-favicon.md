# 根站 favicon 补齐

## 现状与根因

- 2026-12-18 的 Cloudflare 流量日志显示，近 7 天 Googlebot 对 `https://toolconv.com/favicon.ico` 的 2 次请求均返回 404；线上页面 HTML 未声明 `<link rel="icon">`。
- 生产基线为 `8fed69df6b1a37cc7c9980c02743862c16e8f58a`（部署 `dpl_Dq7HZhwq2jFejuyy7TAi2pqGyGeZ`），工作分支 `fix/toolconv-favicon` 从该提交建立。

## 方案

- 新增 `public/favicon.ico`：16/32/48 三种尺寸，teal-700（`#0f766e`）圆角方块 + 白色 `TC`，沿用页头文本标志；另加 `public/icon.svg`。
- 新增 `lib/site-icons.ts` 共享 `SITE_ICONS`，英语 `app/(en)/layout.tsx` 的 `metadata` 与中文 `app/(zh)/[locale]/layout.tsx` 的 `generateMetadata` 都输出 `/favicon.ico` 与 `/icon.svg` 两条 `<link rel="icon">`。
- `app/global-not-found.tsx` 的 `<head>` 同步声明图标，覆盖未匹配路由的全局 404。
- 未新增页面，不改 URL、canonical、hreflang、robots.txt、sitemap、可见内容与链接。

## 测试

- `lib/site-icons.test.ts`：解析 `public/favicon.ico` 目录项，断言 16/32/48 三帧及数据边界、`public/icon.svg` 的 teal-700 背景与白色 `TC`、`SITE_ICONS` 引用两者。
- `scripts/html-lang.integration.ts`：新增断言 `/favicon.ico` 返回 200 且为 ICO 资源、`/icon.svg` 返回 200、英语与中文代表页面及全局 404 的 `<head>` 含 `rel="icon"` 声明。

## 验证记录（2026-12-18）

- `npm run lint`、`git diff --check`、`npm run build` 全部通过。
- 单元测试 135 项通过（原 134 项，新增 `lib/site-icons.test.ts` 1 项）。
- 集成测试：`html-lang.integration.ts` 3 项、`public-content.integration.ts` 12 项、`catalog-payload.integration.ts` 2 项、`root-host.integration.ts` 4 项，共 21 项全部通过。
- `npm run verify:seo`、`npm run verify:links`（442 条路由 / 334 条抽样内链）、`npm run verify:deployment`（318 条预期内容路由、442 条 sitemap 路由）全部通过。
- 构建产物 `public/sitemap*.xml` 与基线一致：442 条规范网址、0 个 `<lastmod>`；可见内容与链接未改动。
- HTML 体积（未压缩字节）：

| 页面 | 基线 `8fed69d` | 改动后 | 增量 |
| --- | ---: | ---: | ---: |
| `/` | 135,405 | 135,901 | +496 |
| `/zh/` | 133,761 | 134,257 | +496 |
| `/tools/` | 181,401 | 181,897 | +496 |
| `/zh/tools/` | 177,758 | 178,254 | +496 |

  四页均低于 350 KB 防回归阈值，增量全部来自两条 `<link rel="icon">` 标签。
- Vercel Preview：`dpl_BjkL66huEZ1L2mNqHBUKtMpWb4Hw`（`https://toolconv-landing-9smkli2uq-desges-projects.vercel.app`），环境 preview，状态 READY，源码提交 `e48856ae9eca2482c9f0683d3bd96124494e462c`（分支 `fix/toolconv-favicon`）。
- Preview 实测（通过 `vercel curl` 绕过 Deployment Protection）：`/favicon.ico` 返回 200，`content-type: image/vnd.microsoft.icon`，3,079 字节，ICO 头 `00 00 01 00 03 00`（3 帧）；四页均返回 200 且字节数与上表一致，`<head>` 均含两条 `rel="icon"` 声明；`/` 与 `/tools/` 为 `lang="en"`、`/zh/` 与 `/zh/tools/` 为 `lang="zh"`，canonical 不变；`/missing-toolconv-favicon-audit/` 返回 404 且 head 含图标声明。
- 本地生产预览 `/favicon.ico` 返回 `200 image/x-icon`。
- 回退基线保持 `8fed69d` / `dpl_Dq7HZhwq2jFejuyy7TAi2pqGyGeZ`；本轮未发布生产。

## TODO

- [x] 生成图标资产与根布局 metadata
- [x] 单元/集成测试与全部门禁
- [x] Vercel Preview 部署与核验
- [ ] 协调者验收后决定是否发布生产（本轮不发布）

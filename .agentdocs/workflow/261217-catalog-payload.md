# 根站目录类页面初始 HTML 体积缩减

## 现状与根因

- 生产基线 `de69557`（部署 `dpl_8GWaVKpJ9ApZvo5NBdmqjgztsqLm`）的 `/`、`/zh/`、`/tools/`、`/zh/tools/` 未压缩 HTML 约 1.10–1.29 MB。
- 首页、全部工具页与分类页把完整 `ALL_TOOLS`（含双语标题/描述、FAQ、步骤、正文等）作为 props 传给客户端组件 `ToolSearch`，单个 RSC flight 段约 748 KB。
- 目录卡片由服务端组件 `ToolCard` 树化，148 张卡片的 React 树还会在 RSC 载荷中重复约 160 KB。
- 客户端组件从 `data/tools-registry.ts` 引入 `toolRoutePath`，导致整份注册表被打入初始 JS chunk（约 947 KB）。

## 方案

- 新增 `lib/tool-search-index.ts`：`getToolSearchItems(locale)` 只保留当前语言的 `slug`、`category`、`title`、`description`、`keywords`，`ToolSearch` 只接收该精简数组。
- 新增 `lib/tool-routes.ts`：`isConvertSlug` 与 `toolRoutePath` 改为纯函数模块；注册表继续重导出以兼容既有引用，客户端组件改从纯模块引入。
- 新增客户端组件 `components/tools/ToolCatalog.tsx`：复用 `ToolSearch` 同一份精简数组按分类渲染 `ToolCard`，避免服务端卡片树进入 RSC 载荷；初始 SSR HTML 与可见文本不变。
- 仅影响客户端边界与数据形态，不改路由、设计、文案、canonical、hreflang、robots 或 sitemap。

## 测试

- `lib/catalog-payload.test.ts`：搜索条目仅含当前语言短字段且体积受限；首页/全部工具/分类页传给客户端的是精简数组；纯路由函数与注册表导出一致。
- `scripts/catalog-payload.integration.ts`：`/`、`/zh/`、`/tools/`、`/zh/tools/` 预渲染 HTML ≤ 350 KB（目标 ≤ 300 KB），单个 RSC 段 ≤ 100 KB；`/tools/` 与 `/zh/tools/` 保持 123 个工具链接与 9 个分类入口。

## 验证记录（2026-12-17）

| 页面 | 基线 HTML 字节 | 改动后 HTML 字节 | 基线最大 RSC 段 | 改动后最大 RSC 段 | 工具链接 |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/` | 1,099,468 | 135,405 | 974,939 | 39,235 | — |
| `/zh/` | 1,100,376 | 133,761 | 974,374 | 35,756 | — |
| `/tools/` | 1,289,019 | 181,401 | 974,141 | 38,437 | 123 |
| `/zh/tools/` | 1,286,150 | 177,758 | 973,601 | 34,983 | 123 |

- 剥离 `<script>` 后与基线逐行对比：四页 HTML 仅脚本预加载 chunk 哈希不同，可见文本、链接与 JSON-LD 完全一致。
- `npm run lint`、134 项单元测试、12 项 public-content、4 项 html-lang、4 项 root-host、2 项 catalog-payload 集成测试、`verify:seo`、`verify:links`（442 路由 / 334 内链）、`verify:deployment` 全部通过。
- Playwright 浏览器验证：`/tools/` 搜索 `compress` 出现 4 条建议，方向键 + Enter 打开 `/tools/compress-pdf/`；导航 Tools 菜单进入 `/categories/pdf/`；语言切换进入 `/zh/tools/`；中文搜索 `压缩` 打开 `/zh/tools/image-compress/`；工具卡片点击进入 `/zh/tools/length-converter/`。
- Vercel Preview：`dpl_H9PpHexDPn6UunUJeeD45VX3N8MY`（`https://toolconv-landing-8sehbskay-desges-projects.vercel.app`），target preview，状态 Ready，源码提交 `56cb71b`。通过 Vercel Deployment Protection 绕过核对四页 HTML：字节数、最大 RSC 段、123 个工具链接、canonical 与 en/zh/x-default hreflang 均与本地构建一致。

## TODO

- [x] 精简客户端搜索/目录载荷与纯路由模块
- [x] 单元测试与构建产物集成回归测试
- [x] 本地 lint、测试、校验与浏览器验收
- [x] Vercel Preview 部署与核验
- [ ] 协调者验收后决定是否发布生产（本轮不发布）

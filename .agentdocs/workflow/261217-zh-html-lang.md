# 中文路由 `<html lang>` 声明修正

## 现状与根因

- 生产基线 `a25302a`（部署 `dpl_B4NcQdrv23X8tQpn4S3eMrfd4HFn`）只有一个根布局 `app/layout.tsx`，固定输出 `<html lang="en">`。中文页依靠客户端组件 `HtmlLangSync` 在 hydration 后改写 `document.documentElement.lang`，SSR 初始 HTML 仍为 `en`。
- Next.js 16 的 `rootParams` 只收集根布局自身路径上的动态段；本项目根布局位于 `app/layout.tsx`，`[locale]` 在其下方，因此无法通过根布局读取 locale。

## 方案

- 将路由拆为两个路由组，各自提供根布局：`app/(en)/*` 为英语无前缀路由，`app/(zh)/[locale]/*` 为中文路由。两者共用 `components/layout/RootDocument.tsx` 输出 `<html lang>`，语言在服务端渲染时确定。
- `app/(zh)/[locale]/layout.tsx` 保留 `dynamicParams = false` 与非法 locale 的 `notFound()`，未知语言前缀仍返回真实 404。
- 删除只能在客户端修正的 `components/layout/HtmlLangSync.tsx`。
- 多根布局下 Next.js 内置全局 404 不带 `lang`；开启 `experimental.globalNotFound` 并新增 `app/global-not-found.tsx`，使未匹配路由返回 404 且声明 `lang="en"`、`noindex`。
- 路由组不改变 URL、canonical、hreflang、robots 与 sitemap；生成的 8 个 sitemap 文件与生产逐字节一致。

## 测试

- `scripts/html-lang.integration.ts`
  - 14 条代表路由 × 中英（覆盖首页、工具索引/详情、分类、对比、指南、AU、US、关于、隐私、条款、联系）：请求本地生产服务，断言 `<html lang>`、canonical、hreflang。
  - 构建产物：解析 `public/sitemap.xml` 及 7 个分片（16/18/296/28/40/22/22，无 `<lastmod>`），断言共 442 条规范网址，且预渲染 HTML 的 `lang` 与 `/zh/` 前缀一致。

## 验证记录（2026-12-17）

- `npm run lint`、单元测试 131 项、集成测试 18 项、`verify:seo`、`verify:links`（442 路由）、`verify:internal-links`、`verify:deployment` 全部通过。
- Preview 部署与核验结果待回填。

## TODO

- [x] 路由组根布局与全局 404
- [x] 自动化测试
- [ ] Vercel Preview 部署与核验
- [ ] 协调者验收后发布生产并确认回退基线

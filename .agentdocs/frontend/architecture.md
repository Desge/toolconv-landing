# 根站前端架构

- 路由按 `app/(en)` 与 `app/(zh)/[locale]` 两个路由组组织，各自拥有根布局并通过 `components/layout/RootDocument.tsx` 输出 `<html lang>`：英语路由为 `en`，中文路由为 `zh`。新增页面必须放入对应路由组，`<html lang>` 不得依赖客户端脚本修正。未匹配路由由 `app/global-not-found.tsx`（`experimental.globalNotFound`）返回 404 并声明 `en`。
站点图标由 `lib/site-icons.ts` 的 `SITE_ICONS` 统一声明，两个根布局的 metadata 与 `app/global-not-found.tsx` 的 head 都输出 `/favicon.ico` 与 `/icon.svg`，资产位于 `public/`；`scripts/html-lang.integration.ts` 校验两者的可访问性与 `rel="icon"` 声明。
- 根站使用 Next.js App Router、React、TypeScript 与 Tailwind CSS。英语使用无前缀路径，简体中文使用 `/zh/`，通过 `lib/locale.ts` 生成本地化路径与 canonical。`lib/root-redirects.ts` 与 sitemap 共用公开页面清单，为已知 `/en/` 入口、迁移后的旧转换工具地址和缺少尾斜线的规范页提供单跳 308。新页面若需兼容别名，先登记等价路径。未知地址返回 404。
- `lib/sitemaps.ts` 按公开页面清单生成根站地图。只有来自页面实质更新或子地图 XML 更新的可靠日期才可输出对应的 `lastmod`。缺少这种来源时省略字段。
- Vercel 的边缘规则默认忽略大小写。根站重定向的路径前缀和 slug 均通过正则分组关闭该选项。修改规则时用带 `i` 标志的生成表达式运行回归测试，并在使用生产配置的 Vercel 候选上核对大写路径的 404。
- `www.toolconv.com` 复用同一页面和别名清单，直接返回指向 `SITE_URL` 的绝对地址 308。Vercel 构建器会提前根级补尾斜线规则，因此相对跳转显式排除 www。SEO 文件、静态资源和 API（应用接口）各自走原路径。
- `data/tools-registry.ts` 是目录与路由的数据源。`components/tools/ToolWorkspace.tsx` 按工具标识加载已有工作区，计算和转换行为以对应的 `lib/` 模块为准。
- 客户端组件不得接收完整 `ALL_TOOLS`：搜索与目录统一通过 `lib/tool-search-index.ts` 的 `getToolSearchItems(locale)` 传入当前语言短字段（slug/category/title/description/keywords），目录卡片由 `components/tools/ToolCatalog.tsx` 按分类渲染，避免 FAQ/正文与另一语言文案进入初始 HTML 的 RSC 载荷。`scripts/catalog-payload.integration.ts` 守住四个目录类页面体积、RSC 段与 123 个工具链接。
- 客户端组件引用 `toolRoutePath` / `isConvertSlug` 时从 `lib/tool-routes.ts` 引入（注册表重导出仅服务端用），避免把整份注册表数据打进客户端 JS。
- 瓷砖和地板的数值字段接受小数。`lib/material-count.ts` 使用输入的原始十进制计算整片和整箱数量，`CalcToolWorkspace` 在这两种工具的输入发生变更时撤下结果及复制入口，等待手动重新计算。
- `data/compare-pairs.ts` 的对比页工具入口先核对工具注册，再用注册表生成同语言地址。同一个工具覆盖两种转换方向时，用一个入口并在正文说明输入与输出。两种方向分别使用不同工具时，按方向列出两个工具的登记名称和链接。英中首页通过普通链接进入同语言的 `/compare/` 和 `/learn/` 索引。
- `/tools/[slug]/` 与 `/convert/[slug]/` 复用 `components/pages/ToolDetailPageContent.tsx`。工具专属说明按类别维护在 `data/tool-content.*.ts`，使用现有的引言、步骤、场景、公式及 FAQ 字段。核对同一工具是否在多个内容文件中定义，`data/tool-content.ts` 后合并的条目优先。
- 大多数文件和计算工具在浏览器运行。公开网页远程检查通过 `app/api/check/[slug]/route.ts` 发起，说明中须明确发送的目标地址与检查范围。
- 所有站内链接统一使用 `components/common/AppLink.tsx`（默认 `prefetch={false}`），禁止在 `app/` 或 `components/` 直接引入 `next/link`，避免视口自动 RSC 预取风暴。
- 监控上报（`components/monitoring/client-monitoring.ts`、`app/api/monitoring/route.ts`）共用 `lib/monitoring-bot.ts` 拦截爬虫与无头浏览器；Web Vitals 按 10% 采样并在页面隐藏/离开时合并为单次 `web-vital-batch`。`lib/static-headers.ts` 仅为 `public/` 下的 SEO 文件与静态资源配置 `Cache-Control`，不覆盖 HTML、`/api/*`、308 与 404。

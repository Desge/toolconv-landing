# 根站前端架构

- 路由按 `app/(en)` 与 `app/(zh)/[locale]` 两个路由组组织，各自拥有根布局并通过 `components/layout/RootDocument.tsx` 输出 `<html lang>`：英语路由为 `en`，中文路由为 `zh`。新增页面必须放入对应路由组，`<html lang>` 不得依赖客户端脚本修正。未匹配路由由 `app/global-not-found.tsx`（`experimental.globalNotFound`）返回 404：`proxy.ts` 仅对 `/zh`、`/zh/:path*` 请求注入 `x-site-locale: zh` 请求头，全局 404 在服务端据此输出 `lang="zh"`、中文文案以及带导航、页脚与站内搜索的完整站点外壳（其余路径保持 `lang="en"`）。全局 404 读取请求头保持动态渲染，新增或调整 404 行为时同步更新 `scripts/html-lang.integration.ts` 断言。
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
- 全站基础安全响应头由 `lib/security-headers.ts` 通过 `next.config.ts` 的 `headers()` 与 `lib/static-headers.ts` 的静态资源 Cache-Control 规则并列输出；`poweredByHeader: false` 关闭 `X-Powered-By`。不引入严格 CSP（会阻断 Next.js 内联脚本），静态资源缓存头、404 缓存策略与 308 跳转由 `scripts/html-lang.integration.ts` 与 `scripts/root-host.integration.ts` 共同约束。
- 服务端路由读取请求体统一使用 `lib/request-body.ts` 的 `readLimitedRequestBody`：先按 `Content-Length` 提前拒绝（取消请求流并抛 `RequestBodyTooLargeError`），再流式累计字节超限即中止；`/api/check/[slug]` 与 `/api/monitoring` 分别使用 8 KB / 16 KB 上限，超限返回 413。`lib/web-remote-checks.ts` 的限流键由 `getClientIp` 按 `x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for` 顺序取首段（截断 64 字符），`singleCheckBuckets` 上限 `RATE_LIMIT_MAX_BUCKETS = 10_000`，满时先清过期再淘汰最早桶。
- 英语路由组中带 `generateStaticParams` 的动态页（工具、转换、分类、对比、术语）必须声明 `export const dynamicParams = false`，让未登记子路径由服务端直接输出全局 404 文档；否则请求期 `notFound()` 只会返回依赖 hydration 的 `__next_error__` 壳。`scripts/public-content.integration.ts` 校验未知动态子路径的 404 HTML。
- 工具工作区按类型拆分客户端 chunk：`components/tools/ToolWorkspace.tsx` 在服务端判定工作区类型并只传最小字段，`components/tools/ToolWorkspaceClient.tsx` 用 `next/dynamic({ ssr: true })` 懒加载对应工作区，保证 `#tool-workspace` 仍在初始 SSR HTML 中。新增工作区须同时登记服务端类型判定与客户端动态导入；`scripts/catalog-payload.integration.ts` 守住工具页不预加载无关重型库。
- 根布局通过 `lib/site-metadata.ts` 输出共享的 Open Graph / Twitter 基线（只配置站点、语言与 `/og-image.png`，不写死标题描述），由 Next.js 从当页 `title` / `description` 继承；每个公开页面须提供页面级 `description`，`scripts/html-lang.integration.ts` 校验代表路由的社交卡片元数据。
- 全站页脚（`components/layout/Footer.tsx`）的「探索 / Explore」列提供同语言的 Compare（`/compare/`）、Learn（`/learn/`）、US Finance（`/us/`）入口，使用 `AppLink` 与 `localizedPath`；`scripts/public-content.integration.ts` 的首页正文入口断言限定在 `<main>` 内，修改页脚或首页入口时保持该断言与移动端栅格不溢出。
- 澳洲税务专区的指南与产品抵扣页（`eofy-work-purchase-guide` 与 6 个产品指南）通过 `data/au-guides.ts` 维护英中一一对应的差异化正文，由 `components/au/AUGuideContent.tsx` 统一渲染并链接 EOFY 计算器；计算器与清单页仍使用各自内容组件，新增指南页时同步补充该数据与 `scripts/public-content.integration.ts` 断言。
- 文件上传控件必须可通过键盘聚焦：优先使用 `components/tools/FileDropzone.tsx`；其他上传按钮把 `<input type="file">` 设为 `sr-only` 放在 `<label>` 内并为 label 添加 `focus-within` 焦点环，禁止用 `hidden`（`display: none`）隐藏输入。
- 普通计算器的数值字段通过 `lib/calc-processing.ts` 的 `numberValue` 读取，空串或纯空白抛出 `CalcProcessingError`；仅瓷砖与地板计算器的 `wastePercent` 保留“留空按 0”规则。`CalcToolWorkspace` 的错误提示统一使用 `role="alert"`。
- 工具工作区的处理错误、结果摘要、警告、进度与远程检查摘要统一通过 `lib/tool-feedback.ts` 的 `localizeToolError` / `localizeToolText` 转为当前语言：`lib/` 保持英文消息便于测试，中文页面未命中翻译时回退到调用方的中文兜底文案；不要在组件中直接展示 `reason.message` 或英文 `stats`/`warnings`。工具工作区的用户可见错误提示容器统一带 `role="alert"`（计算器、数据、Excel、PDF、QR、Web、媒体、图片、SVG 与错误边界）。
- 目录与专区页（`/tools/`、`/au/`、`/us/` 及 `/zh/` 对应路由）通过 `components/seo/JsonLd.tsx` 输出同语言绝对地址的 `CollectionPage + ItemList + BreadcrumbList`，`ItemList` 条目与页面可见卡片一致；About / Contact 输出 `AboutPage` / `ContactPage`、`Organization` 与 `BreadcrumbList`。新增目录、专区或静态说明页时按此模式补充并同步 `scripts/public-content.integration.ts` 断言。
- 界面语言仅由 URL 路径决定，翻译文案来自根目录 `messages/{en,zh}.json` 并由 `SiteFrame` 注入 `I18nProvider`；不提供运行时切换语言/主题的客户端 hook，也不维护 `public/messages/` 公共资源。
- 隐私政策（`components/pages/StaticPageContent.tsx`）关于 Cookie/本地存储、性能与错误诊断、第三方请求的描述须与实现一致：语言由 URL 路径决定而非 cookie/localStorage；匿名 Web Vitals 与错误摘要上报至 `/api/monitoring/`；OCR 语言与引擎文件从 jsDelivr 获取。修改相关实现时同步更新文案与 `public-content.integration.ts` 断言。

# 根站第 5 轮优化巡检与迭代（2026-12-19）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round5`。
- 起点：`git fetch origin fix/toolconv-root-optimize-round4` 后重置到 `46a4751`（第 4 轮生产发布记录基线，代码等同生产提交 `a722196`）。
- 本地验证环境：Node.js `v24.23.0`；工作区通过 `cp -al` 硬链接复用同锁文件工作区 `toolconv-root-opt4/node_modules`，未执行 `npm ci`；本地预览 `127.0.0.1:3198`（3197 被其它工作区占用），通过 `VERIFY_BASE_URL` 指定。
- 范围：仅本地构建、测试与 Preview 候选，未执行 `vercel --prod`、未改生产 alias/域名/部署配置/`.env`。

## 第 5 轮审计

### 仓库校验与构建基线

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：136 项通过。
- 集成测试基线：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 6 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本基线：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过，无 workspace root 警告与构建告警；`.next` 约 210 MB；`smoke-test.js`（Chrome）20 项通过 / 0 失败。

### 五维度巡检

1. 核心功能与交互：`smoke-test.js` 覆盖页面渲染、搜索建议、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入；296 条中英工具页 SSR 均含 `#tool-workspace`；404 未知路径（中英）均为完整服务端文档与正确 lang；`/zh`、`/tools`、`/en/about` 等 308 单跳正常；O14 页脚三入口与 O17 安全头保持有效。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 各 43 条代表路由（工具、目录、对比、术语、AU/US、About/Contact 与中英 404）无 console 报错/警告、无预期外网络失败、无横向溢出、`<h1>`=1、图片 alt 完整、链接/按钮可访问名称完整、表单控件 0 个未命名；768/1024px 与 320/360/390px 窄屏无溢出，菜单展开位于视口内。
3. 性能与构建健康度：`npm run build` 无告警；`catalog-payload.integration.ts` 3 项通过；442 条 sitemap 路由全量扫描 200、lang/canonical/title/description/h1/JSON-LD 正常（仅 `qr-code-scanner` 文案合法提及 `localhost`）。
4. 代码质量与可维护性：未使用符号检查通过；O18 五个存量文件仍超过 1000 行（`PdfToolWorkspace.tsx` 2379、`ImageToolWorkspace.tsx` 1247、`QrToolWorkspace.tsx` 1075、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661），本轮不执行。
5. 基础安全与 SEO：O17 基础安全头与无 `X-Powered-By` 保持；复测 O19、O20 仍存在（见下）；新发现 O21、O22（见执行）。

### 遗留项复测

- O16：仍存在。本地 `next start` 请求 `/tools/unknown-tool/` 与 `/does-not-exist/` 各使 `NoFallbackError` 计数 +1，正常工具页 +0；用户侧为正确 404 全局文档；根因同第 4 轮（Next 内部 waitUntil 日志），维持 `[Blocked]`。
- O18：仍存在（文件行数同上），保留待后续。
- O19：仍存在。`app/api/monitoring/route.ts` 与 `app/api/check/[slug]/route.ts` 先 `await request.text()` 后判断字节数；超限最终 413，但已完整读入。
- O20：仍存在。`getClientIp()` 优先 `x-forwarded-for` 首段，轮换可绕过单 IP 30 次/分钟限流；`singleCheckBuckets` 无容量上限。Vercel Request headers 文档说明：平台会覆盖 `X-Forwarded-For` 且不转发外部 IP，并提供 `x-vercel-forwarded-for`（与 XFF 相同，但 XFF 在 Vercel 前置代理时可能被覆盖）与 `x-real-ip`（与 XFF 相同）。

### 新发现

- O21（P1）：中文工具工作区仍显示英文处理错误、结果摘要与提示（计算器、数据、Excel、PDF、QR、Web、媒体、SVG），详见 `OPTIMIZATION_PLAN.md` O21。
- O22（P2）：多数工具工作区错误提示缺少 `role="alert"`，屏幕阅读器不主动播报。

### 本地验证注意

- 本地 `next start` 运行在大小写不敏感文件系统上，请求大小写变体（如 `/tools/Image-Compress/`）会命中同一 `.next` 预热缓存路径并可能在后台回填 `__next_error__` 结果，污染后续大小写正确路径的缓存；复验大写路径须在 Vercel Preview（大小写敏感环境）进行，且本地验证后需重新构建 `.next`。本轮最终回归前已重建。

## 第 5 轮执行

### O21（P1，已完成，提交 `1a62c5f`）

- 改动：新增 `lib/tool-feedback.ts`（精确消息表 + 动态模式），提供 `localizeToolError(locale, reason, fallback)` 与 `localizeToolText(locale, text)`；覆盖计算器、数据、Excel、PDF、QR/条码、Web、远程检查、媒体、SVG 的错误/结果摘要/警告/进度/标题/摘要；`CalcToolWorkspace`、`DataToolWorkspace`、`ExcelDataToolWorkspace`、`PdfToolWorkspace`（25 处 catch + 结果消息 + 7 处进度）、`QrToolWorkspace`、`WebToolWorkspace`、`MediaToolWorkspace`、`SvgEditorWorkspace` 统一接入；`DataToolWorkspace` 两处缩进选项与 `localizeToolText` 同步中文化。
- 测试：新增 `lib/tool-feedback.test.ts` 3 项；`smoke-test.js` 新增中文计算器错误、CSV 结果摘要/空输入错误断言；实测中文页原 "Old value cannot be zero."/"Add data before processing."/"CSV contains an unclosed quoted field."/"JWT 必须..." 等均变为中文，英文页面保持原消息，未知英文异常回退中文兜底。
- 验收：单元 139 项通过（本轮该提交时）、集成 18/6/3/4 通过、冒烟 21 项通过。

### O19（P2，已完成，提交 `8282dd3`）

- 改动：新增 `lib/request-body.ts`：先校验 `Content-Length`（超限直接取消请求流并抛 `RequestBodyTooLargeError`），再以 `ReadableStream` 增量读取并在累计字节超过上限时取消并抛出；多 chunk UTF-8 正确合并解码。`app/api/check/[slug]/route.ts` 与 `app/api/monitoring/route.ts` 统一使用，413 状态与文案不变。
- 测试：新增 `lib/request-body.test.ts` 3 项（Content-Length 提前拒绝不读流、流式超限中止、精确上限与拆分 UTF-8）；`scripts/html-lang.integration.ts` 新增 1 项集成断言（监控大 JSON 413、无 Content-Length 分块流 413、check API 大载荷 413、小载荷 200/400 不变）。
- 验收：`http-lang` 7 项通过；新构建后 curl chunked 20 KB 返回 413 与预期 JSON；lint/单元通过。

### O20（P2，已完成，提交 `979ed58`）

- 改动：`lib/web-remote-checks.ts` 的 `getClientIp` 改为 `x-vercel-forwarded-for` → `x-real-ip` → `x-forwarded-for` 首段顺序，取首段并限制 64 字符；导出 `getClientIp` 与 `RATE_LIMIT_MAX_BUCKETS = 10_000`；`singleCheckBuckets` 新建桶前若达到上限先清理过期项，仍满则淘汰最早插入的桶；清理定时器复用 `pruneExpiredBuckets`。
- 测试：`lib/web-remote-checks.test.ts` 新增 3 项（平台头优先级/回退/长度；固定受信 IP + 轮换 XFF 第 31 次 429 且 retryAfter 有效；容量淘汰后旧桶释放）；HTTP 实测固定 `x-vercel-forwarded-for` + 轮换 `x-forwarded-for` 第 31 次起 429。
- 验收：单元 145 项通过。

### O22（P2，已完成，提交 `14a9fb5`）

- 改动：`WebToolWorkspace` `ErrorMessage`、`PdfToolWorkspace` 22 处错误提示、`DataToolWorkspace`、`ExcelDataToolWorkspace`、`ImageToolWorkspace`（2 处）、`MediaToolWorkspace`（加载/处理）、`SvgEditorWorkspace`、`QrToolWorkspace`（字段错误、载荷错误、条码/GS1 错误、预览/扫码状态）补充 `role="alert"`；样式与布局不变。
- 测试：`smoke-test.js` 增加数据工具错误 `role=alert` 与 Web/QR 错误 `role=alert` 断言；冒烟 22 项通过。
- 验收：`grep` 检查剩余错误容器已覆盖；类型检查与浏览器验证通过。

## 第 5 轮回归验证

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：145 项通过。
- 集成测试：`scripts/public-content.integration.ts` 18 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`：通过。
- `npm run build`：通过、无告警；`git diff --check`：通过。
- 浏览器（Chrome）：`smoke-test.js` 22 项通过 / 0 失败；桌面 1280px 与移动 390px 各 43 条代表路由除 404 文档预期外无 console 报错/警告、无网络失败、无横向溢出；320/360/390px 与 768/1024px 无溢出、菜单在视口内；442 条 sitemap 与 296 条工具页扫描通过。
- O16 日志实测：最终构建请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、正常页 +0。
- 本轮未执行 `vercel --prod`、未改生产 alias/域名/部署配置或 `.env`。

## Preview 候选与验收（2026-12-19）

- Preview 候选（Round 5）：`dpl_4btymCiAMGCA9e3bhtfsvV6r3fKb`（`https://toolconv-landing-evesu48it-desges-projects.vercel.app`），`vercel deploy --target=preview --yes --archive=tgz` 生成（Vercel CLI 69.5.0），状态 READY、target preview，源码等于推送分支 `fix/toolconv-root-optimize-round5` 的 `83d626f`。已通过 `vercel curl --deployment` 核对：
- 24 条代表页面（`/`、`/zh/`、`/tools/`、`/zh/tools/`、`/compare/`、`/zh/compare/`、`/learn/`、`/zh/learn/`、`/au/`、`/zh/au/`、`/us/`、`/zh/us/`、`/about/`、`/zh/about/`、`/contact/`、`/zh/contact/`、`/privacy/`、`/zh/privacy/`、`/tools/image-compress/`、`/zh/tools/image-compress/`、`/tools/percentage-calculator/`、`/zh/tools/percentage-calculator/`、`/au/eofy-tax-savings-calculator/`、`/us/roth-ira-compound-growth/`）返回 200、`lang` 与路径一致、4 个基础安全头齐全且无 `X-Powered-By`；`/robots.txt`、`/sitemap.xml`、`/og-image.png` 的 Cache-Control 保持原值。
- 5 条未知路径（`/tools/unknown-tool/`、`/does-not-exist/`、`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/`）返回 404 完整全局文档、`lang` 正确、无 `__next_error__`，响应头含 `x-robots-tag: noindex`。
- `/en/tools/image-compress/`、`/en/about`、`/tools/image-compress` 返回 308 到规范路径。
- 大小写测试（Preview 为大小写敏感环境）：`/Tools/`、`/tools/Image-Compress/`、`/zh/tools/Image-Compress/`、`/tools/IMAGE-COMPRESS/`、`/zh/tools/IMAGE-COMPRESS/`、`/tools/Percentage-Calculator/`、`/zh/tools/Percentage-Calculator/`、`/categories/PDF/`、`/zh/categories/PDF/`、`/zh/tools/PDF-TO-WORD/`、`/tools/Url-Qr-Code-Generator/`、`/zh/tools/Url-Qr-Code-Generator/`、`/zh/convert/PDF-TO-JPG/`、`/convert/PDF-TO-JPG/`、`/learn/What-Is-PNG/`、`/zh/learn/What-Is-PNG/`、`/compare/PNG-VS-JPG/`、`/zh/compare/PNG-VS-JPG/` 均返回 404 完整全局文档（无 canonical、无 `__next_error__`、`lang` 对应路径），确认本地 macOS 大小写不敏感缓存现象不在 Vercel 复现。
- O19 Preview 实测：`/api/monitoring/` 20 KB JSON 返回 413 `{"error":"Monitoring payload is too large."}`，`/api/check/robots/` 大载荷返回 413 `{"error":"Request body is too large."}`。
- O20 Preview 说明：受 Vercel 函数无状态/多实例行为影响，Preview 连续 34 次请求未在同一实例累积触发 429；本地生产构建 HTTP 实测（固定 `x-vercel-forwarded-for` + 轮换 `x-forwarded-for`，第 31 次起 429）与单元测试确认受信头优先、轮换 XFF 不改变限流桶键及 10,000 桶容量淘汰。
- 未执行 `vercel --prod`，未修改生产 alias/域名/部署配置。
- Vercel Preview 404 的 noindex 由响应头 `x-robots-tag: noindex` 输出（本地 `next start` 同时输出 `<meta name="robots" content="noindex"/>`）。
- 大小写验证结论：本地 `next start` 在 APFS 大小写不敏感文件系统上的混合大小写路径缓存异常属本地环境现象；Vercel Preview（Linux 大小写敏感）18 条大小写变体全部返回 404 完整全局文档且无 `__next_error__`。

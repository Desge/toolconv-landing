# 根站第 9 轮优化巡检与迭代（2026-12-21）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round9`（累积分支，基于第 8 轮候选分支 tip `935c175`）。
- 起点：`git fetch origin fix/toolconv-root-optimize-round8` 后 `git reset --hard 935c1759edc8f5f82d16eccbe3a204285dcf36aa`，新建 `fix/toolconv-root-optimize-round9`；当前生产仍为第 6 轮部署 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`。
- 本地环境：Node.js `v24.23.0`；通过 `cp -al` 硬链接复用同锁文件工作区 `../toolconv-root-opt8/node_modules`（`package-lock.json` SHA-256 `9064426eb2e3192871143c91aea8dafd4166b66d233f6cc0c483270593cbf927` 一致，未执行 `npm ci`）；本地生产预览 `127.0.0.1:3200`（3197/3198/3199 被其它工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。
- 范围：仅本地构建、测试与非生产 Preview 候选，未执行 `vercel --prod`，未修改生产 alias/域名/部署配置/`.env`/DNS。审计产物在 `/tmp/toolconv-r9/`，未入库。

## 第 9 轮审计

### 仓库校验与构建基线（改动前）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过；单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：152 项通过。
- 集成测试：`scripts/public-content.integration.ts` 24 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过，无 workspace root 警告与构建告警，`.next` 约 210 MB；`smoke-test.js`（Chrome）26 项通过 / 0 失败。

### claude-seo 审计（免费/本地脚本，产物在 `/tmp/toolconv-r9/seo/`，未入库）

- `claude-seo doctor --json`：`ready=true`（`mode=manual`，`browser_ready=false`；浏览器实测使用本机 Playwright + Chrome）。按 seo-audit、seo-technical、seo-content、seo-schema、seo-sitemap、seo-images、seo-hreflang、seo-geo、seo-agentic 流程在本会话执行；仅免费/本地脚本，不启用付费 API/密钥扩展。
- 全量路由复核（自写脚本 `full-scan.mjs`，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致；canonical 均为 `https://toolconv.com<path>`；hreflang en/zh/x-default 均含自引用、互返且在 sitemap；title/description 无重复、无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex/`__next_error__`；`desc_len>160` 为 0；`title<30` 344、`title>60` 4、`desc<70` 200。改动前发现 `/compare/heic-vs-jpg/` 英文描述以 `the…` 截断且 HTML 转义后 161 字符（O40）。
- `page_checks.py`（23 条代表路由，`--file` + `--base-url https://toolconv.com` 规避本地 host 假阳性）：仅 `title-too-short`（11 条代表路由）与 `/contact/` `thin-content`（联系页正常），无 `meta-description-too-long`；与第 8 轮一致。
- 结构化数据与 sitemap/robots：`BreadcrumbList` 440、`WebPage` 4、`AboutPage`/`ContactPage` 2、`CollectionPage`/`ItemList` 28、`SoftwareApplication` 318、`HowTo` 296、`FAQPage` 404、`Article` 72、`Organization` 6、`WebSite` 2；无 Critical/High 错误；sitemapindex 7 个子地图 442 条 URL 全部 200；robots.txt 显式放行搜索类爬虫（含 `Claude-SearchBot`/`Claude-User`）、拦截训练类爬虫。
- 图片与内容质量：首页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系）；`og-image.png` 57,770 B（1200×630）、`favicon.ico` 3,079 B、`/ffmpeg/ffmpeg-core.wasm` 32,129,114 B（gzip 10,195,750 B）、`ffmpeg-core.umd.js` 114,673 B；`content_quality.py` 代表页 72–91（首页 91、工具/关于页 72–84），无填充词或 AI 模板短语。
- 安全与传输：本地 `curl` 确认 4 个基础安全头齐全、无 `X-Powered-By`；HTML `Cache-Control: s-maxage=31536000`，404 `private, no-cache, no-store, max-age=0, must-revalidate` + `noindex`；`transport_check.py https://toolconv.com/` 读到 TLS 证书（`verified=true`、签发 Google Trust Services WE6、有效期至 2027-02-18），HTTP 头检查因环境代理 127.0.0.1 被 url_safety 拒绝（`headers-not-checked`，Info）；`agentic_check.py` 对生产与 localhost 均受代理/URL 安全策略限制失败，沿用本地 `robots.txt`、`llms.txt`、`llms-full.txt` 复核（P0 通过、P1 仅 info，同第 7/8 轮）；`sitemap_discovery.py`/`crawl_site.py` 对 localhost 被 url_safety 拒绝，由自写全量扫描与本地集成测试复核。
- SEO Drift：改动前后全量扫描逐条对比，442 条状态/`lang`/title/JSON-LD 类型计数完全一致，最终唯一差异为 `/compare/heic-vs-jpg/` description（O40 预期内），0 issues。

### 五维度巡检与遗留项复测

1. 核心功能与交互：`smoke-test.js` 26 项覆盖页面渲染、搜索建议与键盘、`?q=`、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入、中文本地化、`role=alert`、无效行本地化、非法文件反馈与 320/390px 溢出；442 条路由 200；中英 404 完整全局文档。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 各 149 条代表路由 + 5 条 404（共 308 次加载）无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>`=1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 404 路由产生预期 404 console 记录。
3. 性能与构建健康度：`npm run build` 无告警，`.next` 约 210 MB；工作区按类型动态加载；FFmpeg 引擎大小与第 8 轮一致，首屏预告保持有效。
4. 代码质量与可维护性：`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；O18 五个超 1000 行模块（`PdfToolWorkspace.tsx` 2433、`ImageToolWorkspace.tsx` 1250、`QrToolWorkspace.tsx` 1076、`lib/pdf-processing.ts` 1165、`data/tools-registry.ts` 1661）本轮全部拆分完成；`scripts/public-content.integration.ts` 由 885 行增至 899 行（仍 <1000）；新发现 O39（内容能力偏差）与 O40（对比页描述截断）。
5. 基础安全与 SEO：442 路由/robots/安全头/404 缓存策略正常；既有完成项保持有效；O16 仍存在（`[Blocked]`）；O31 不批量盲改；O37 评估暂不启用；O38 确认并执行。

- O16：仍存在。最终构建日志计数：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0（`NoFallbackError`，`before=56 → 57 → 58 → 58`），用户侧仍为正确 404 完整全局文档；维持 `[Blocked]`。
- O18：仍存在（五个文件行数同上），本轮全部完成纯重构拆分（见下）。
- O31：仍为 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0；无新增流量/CTR 数据，维持不批量盲改。
- O34/O35/O36：已完成项回归保持有效。
- O37：本地 robots/llms 复核正常，P1 仅 info；维持暂不启用。
- O38：确认存在并按本轮执行。
- 内容能力抽检（新发现 O39，P1，下一轮首位）：对尚未做过同类核对的计算器、单位换算、Excel、图片与 PDF 类别抽检，发现大量说明与工作区能力不符（逐条样本见 `OPTIMIZATION_PLAN.md` O39 与 Round 9 审计）：
  - `data/tool-content.calc.ts` 9 条偏差（`amortization-calculator` 完整摊还表/额外还款/导出、`date-difference-calculator` 含端点开关/工作日周末、`business-days-calculator` 仅工作日开关、`add-subtract-days-calculator` 单位选择/负偏移/工作日模式、`hours-calculator` 12/24 小时切换、`discount-calculator` 折扣叠加/税开关、`compound-interest-calculator` 追加投入拆分、`tdee-calculator` 目标预设、`running-pace-calculator` 比赛预设/km-mi 切换）。
  - `data/tool-content.unit.ts`：多条声称点击结果复制/一键复制/可调小数精度而 `UnitConverterTool.tsx` 均无；`area-converter` 亩/坪/平与精度、`volume-converter` 英制液量与 tbsp/tsp、`data-storage-converter` bit/byte 切换、`pressure-converter` kgf/cm²/mmH₂O 均未在 `lib/unit-conversions.ts` 实现。
  - `data/tool-content.convert.ts` Excel 4 条：`.xls`、多工作表、ZIP、公式/日期、UTF-8 BOM、分隔符/自动检测、数组模式/样式等未实现（`ExcelDataToolWorkspace.tsx` 仅 `.xlsx` 第一张表）。
  - `data/tool-content.image.ts`：裁剪手柄/方向键/九预设/批量、九位置+图片水印+批量、任意角度滑块/EXIF 归一/批量旋转、k-means/HSL/CSS 导出、192/512 PNG + .ico + manifest + ZIP、2× 导出与批量截图美化等未实现。
  - `data/tool-content.pdf.ts`：`split-pdf` 缩略图条/方案预览/页面选择器、`organize-pdf` 拖拽缩略图/多选/逐页旋转复制、`edit-pdf` 形状/高亮/自由绘制/白块/永久涂黑等未实现（实际为文本范围/页码序列/文字批注等）。
  - 以上仅抽检登记，未在本轮重写；需下一轮按 O28/O34 方法逐条核对中英说明并补能力断言。
- 新发现 O40（P2）：`/compare/heic-vs-jpg/` 英文描述首句 168 字符，经 `clampMetaDescription` 回退为词边界截断并带 `…`，且 `Apple's` HTML 转义后长度 161；本轮已修复（见下）。

## 第 9 轮执行（按 P2，逐项提交）

### O38（P2，提交 `b5dec67`）数据工具缩进选项按真实能力显示，`json-to-yaml` 支持缩进参数

- 问题：`DataToolWorkspace` 对所有数据工具统一渲染「缩进」下拉框，但多数工具忽略；`json-to-yaml` 输出固定 2 空格而统计仍显示所选缩进（`lib/data-processing.ts:699-708`）。
- 改动：
  - `lib/data-processing.ts` 新增 `DataToolControl`、`DATA_TOOL_CONTROLS` 与 `dataToolHasControl(slug, control)` 能力表（缩进对应 `json-formatter-validator`、`json-to-xml`、`xml-to-json`、`csv-to-json`、`json-to-yaml`、`yaml-to-json`、`xml-formatter`、`yaml-validator`；分隔符/表头/类型推断/排序/压缩/分段行数/时间戳单位分别对应实际读取工具）。
  - `toYaml(value, indent, step)` 增加步长参数并在 `jsonToYaml` 传入 `options.indent`，使 2/4 空格输出与 `stats`（`N space indent`，中文经 `localizeToolText` 为“缩进 N 个空格”）一致。
  - `components/tools/data/DataToolWorkspace.tsx` 按能力表条件渲染侧栏控件（缩进 label 带 `data-tool-option="indent"` 断言钩子），不生效工具不再显示缩进控件。
  - `data/tool-content.convert.ts` 更新 `json-to-yaml` 中英 intro/howToSteps/features/faq，说明侧栏「缩进」可选 2 或 4 个空格并移除“固定 2 空格”旧声明；`scripts/capability-cases.ts` 更新 forbid/require 关键词并新增 `DATA_TOOL_INDENT_SLUGS` / `DATA_TOOL_NO_INDENT_SLUGS`。
  - 测试：`lib/data-processing.test.ts` 新增 2 项（4 空格 YAML 输出与 stats 一致、能力表与实际读取选项一致）；`scripts/public-content.integration.ts` 新增「数据工具侧栏仅对实际生效的工具显示缩进控件」（17 个工具 × 中英 34 次请求）。
- 验收：`lib/data-processing.test.ts` 15 项通过；`public-content.integration.ts` 25 项通过；浏览器验证 `/convert/json-to-yaml/` 与 `/zh/convert/json-to-yaml/` 选 4 空格后输出 4 空格缩进且统计显示 `4 space indent` / `缩进 4 个空格`；`/tools/sql-formatter/`、`/tools/csv-viewer/` 无缩进控件，`/tools/json-formatter-validator/` 保留控件；无 console 错误。

### O18（P2，提交 `1e109ce`、`163af30`、`eb151ad`、`b297f5d`、`ebb6b5d`）五个超 1000 行模块纯重构拆分

按职责逐模块拆分，保持原有导出接口与行为不变；每个原文件代码块在新文件中逐字保留（校验脚本 `/tmp/toolconv-r9/split-equivalence.txt` 全部 `FOUND`）：

1. `data/tools-registry.ts`（1661 → 164 行，提交 `1e109ce`）：`data/tools-registry.types.ts`（45 行）+ 9 个分类条目文件 `data/tools-registry.{image,pdf,calc,audio,data,qr,video,web,unit}.ts`（75–305 行），`tools-registry.ts` 合并 `ALL_TOOLS` 并保留查询/相关工具/环状内链逻辑。等价证据：改动前后 `ALL_TOOLS`（148 条 × 16 字段）、`getRelatedTools`、`getToolsByCategory`、`getToolUrl`、`getLegacyToolUrl` 全量 JSON 快照逐字节一致。
2. `components/tools/qr/QrToolWorkspace.tsx`（1076 → 22 行，提交 `163af30`）：`qr-shared.tsx`（91 行）+ `QrGeneratorTool.tsx`（301）+ `BulkQrTool.tsx`（145）+ `ScannerTool.tsx`（186）+ `BarcodeTool.tsx`（274）+ `Gs1Tool.tsx`（118）；工作区只保留分发。等价证据：原文件全部函数块逐字保留；QR 生成/GS1/条码浏览器交互通过。
3. `lib/pdf-processing.ts`（1165 → 57 行，提交 `eb151ad`）：`lib/pdf-types.ts`（200 行，类型/接口/`PdfProcessingError`）+ `pdf-core-processing.ts`（270）+ `pdf-text-processing.ts`（295）+ `pdf-annotation-processing.ts`（247）+ `pdf-conversion-processing.ts`（173）+ `pdf-protection-processing.ts`（38）；入口仅统一导出。等价证据：运行时导出符号集合与原模块一致（25 个函数/类，无缺失/多余）；`lib/pdf-processing.test.ts` 15 项通过；`pdf-rendering.ts`、`PdfToolWorkspace` 原有导入不变。
4. `components/tools/pdf/PdfToolWorkspace.tsx`（2433 → 64 行，提交 `b297f5d`）：`pdf-shared.tsx`（436 行）+ `pdf-organize-tools.tsx`（794）+ `pdf-convert-tools.tsx`（457）+ `pdf-edit-tools.tsx`（688）+ `pdf-document-tools.tsx`（231）；工作区只保留 `PdfWorkspaceFrame` 分发。等价证据：原文件全部工具函数/共享组件/分发器逐字保留；合并/旋转/文本提取/水印/签名/HTML 转 PDF 浏览器交互通过。
5. `components/tools/image/ImageToolWorkspace.tsx`（1250 → 951 行，提交 `ebb6b5d`）：`image-helpers.ts`（80 行，类型/常量/纯辅助函数）+ `ImageCollageTool.tsx`（259 行，独立拼贴工具状态与 hooks），`ImageToolWorkspace.tsx` 保留栅格图片工具并按 `toolSlug` 分发拼贴组件。等价证据：原文件常量/辅助函数/拼贴状态回调/拼贴 JSX/主 JSX 块逐字保留；压缩/调尺寸/水印/拼贴浏览器交互通过。

### O40（P2，提交 `887c978`、`81004a3`）HEIC 对比页英文描述截断修复

- 问题：`data/compare-pairs.ts` `heic-vs-jpg` 英文 intro 首句 168 字符，`clampMetaDescription` 回退词边界截断并在 160 字符处加 `…`，且 `Apple's` HTML 转义后 161 字符，违反“完整句收尾且 ≤160”。
- 改动：英文 intro 首句改为 `HEIC (High Efficiency Image Container) is Apple's modern default for photos, storing images at roughly half the size of JPG at the same quality.`（原始 144 字符、转义后 149 字符）；`scripts/public-content.integration.ts` 描述长度断言路由列表加入 `/compare/heic-vs-jpg/`。首次尝试（`887c978`）转义后 161 字符未通过集成断言，第二次缩短首句后通过（`81004a3`）。
- 验收：`public-content.integration.ts` 25 项通过；全量 442 路由 `desc>160` 0、非句尾 0；该页 meta description 与 `Article` description 均以完整句收尾；SEO Drift 仅该页 description 变化。

### O39 / O31 / O37（评估与登记，未执行）

- O39：本轮抽检发现，P1，需独立一轮逐条重写中英说明并补能力断言，下一轮首位执行；记入 `OPTIMIZATION_PLAN.md`。
- O31：全量 442 路由复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，无重复缺失；无新增流量/CTR 数据，维持不批量盲改。
- O37：本地 robots/llms 复核与第 8 轮一致（P0 通过、P1 仅 info），维持暂不启用 `Content-Signal`、Markdown 对等交付与 WebMCP。

## 第 9 轮回归验证

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：154 项通过（原 152 + `lib/data-processing.test.ts` 2 项）。
- 集成测试（本地生产构建 `127.0.0.1:3200`）：`public-content` 25 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项，共 39 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无告警（最终构建前删除旧 `.next` 重建，约 210 MB）；`git diff --check`：通过。
- 全量 442 路由扫描：442 条 200、0 issues；`desc>160` 0、非句尾 0；`title<30` 344、`title>60` 4、`desc<70` 200；title/description 无重复无缺失；JSON-LD 类型计数与改动前一致（与基线逐项相同）。
- O18 等价性：逐字代码保留校验全部通过；`ALL_TOOLS` 全量快照与基线逐字节一致；`pdf-processing` 运行时导出 25 项与基线一致；拆分后单元测试 154 项、集成 39 项、全量扫描、`smoke-test.js` 26 项与 39 项交互回归全部通过。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；149 条代表路由 + 5 条 404 × 2 视口（308 次加载）0 issues；交互回归 39 项全部通过（O38 缩进/隐藏/4 空格输出与中英统计；O18 QR 预览、GS1、条码、PDF 合并/旋转/文本提取/水印/签名/HTML 转 PDF、图片压缩/调尺寸/水印/拼贴）。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0，维持 `[Blocked]`。

## Preview 候选与验收

- Preview 候选：`dpl_oUdj7GFAwKY5hWXrD3Mx2eqnHn5n`（`https://toolconv-landing-25igu9t91-desges-projects.vercel.app`），通过 `vercel deploy --environment preview --yes --archive=tgz`（Vercel CLI 69.5.0，`--environment preview` 等价于 `--target=preview`；工作区先复制 `../toolconv-root-opt8/.vercel/project.json` 连接既有项目 `prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，未新建项目）生成；`inspect` 显示 `readyState=READY`、`target=preview`、`environment=preview`、`productionUrl=null`、`deploymentProtection=vercel_authentication`，构建耗时约 63 秒，源码对应本地提交 `34d5c2e`（代码最新提交 `81004a3`，其后仅文档与记录提交）。未执行 `vercel --prod`，未修改生产 alias/域名/部署配置；当前生产仍为 `dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL` @ `3f5c79f`。
- 本会话到 `*.vercel.app` 的 HTTPS 直连与 `vercel curl --deployment dpl_oUdj7GFAwKY5hWXrD3Mx2eqnHn5n`（对 `/`、`/zh/`、`/convert/json-to-yaml/`、`/compare/heic-vs-jpg/`、`/tools/sql-formatter/`、中英未知路径与 `/en/about/`）均返回 `HTTP 000`（SSL/代理网络受限），未能在本会话完成 Preview 线上页面复核；本地生产构建（`127.0.0.1:3200`）已完成全部验收，Preview 待外部网络或下一轮 `vercel curl --deployment` 复核。

## 生产发布与线上验收（2026-12-21）

### 发布基线与部署

- 授权：事项 164 所有者已明确选择「验收 Preview 后发布生产」，授权将第 7–9 轮累积分支候选发布至生产；未改 DNS、域名绑定、环境变量、生产配置、Cloudflare 设置或其它项目。
- 发布源码：`git fetch origin fix/toolconv-root-optimize-round9 && git reset --hard 92c4ecb8075a79f184efbdc4494087dde61e552a`；分支 `fix/toolconv-root-optimize-round9` tip `92c4ecb`（累积第 7 轮 O28–O33、第 8 轮 O34–O36、第 9 轮 O18/O38/O40）。
- 生产项目：`toolconv-landing`（`prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，团队 `desges-projects` / `team_sVOlUtVuZ8YxP3gE8MpweyYi`）。
- 发布前生产：`dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`（第 6 轮，`3f5c79f`，READY，target production，aliases `toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`），记为回退目标；发布前生产未被改动。
- Preview 候选确认：`dpl_oUdj7GFAwKY5hWXrD3Mx2eqnHn5n`（READY，target preview，`vercel inspect` 只读确认，未重新生成）。
- 新生产部署：`dpl_JE4tdKrGwF3MuK93cpM7V989M4SC`
  - 状态：READY，target production，createdAt `2026-12-21T13:59:17.853Z`（`1797861557853`）。
  - URL：`https://toolconv-landing-auffvidyu-desges-projects.vercel.app`；生产入口 `https://toolconv.com`。
  - aliases：`toolconv.com`、`www.toolconv.com`、`toolconv-landing.vercel.app`、`toolconv-landing-desges-projects.vercel.app`；发布后通过 Vercel 只读 API（`/v13/deployments/:id` 与 `/v4/aliases`）逐条确认 4 个别名均指向新部署。
  - 源码元数据：`gitCommitSha` `92c4ecb8075a79f184efbdc4494087dde61e552a`（`gitCommitRef` `Desge/toolconv-root-release9`，提交信息「记录第 9 轮非生产 Preview 候选与网络复核限制」）。
- 部署方式：复制 `../toolconv-root-opt9/.vercel/project.json`（忽略文件）连接既有项目；`cp -al` 硬链接复用 `../toolconv-root-opt9/node_modules`（`package-lock.json` SHA-256 `9064426e…` 一致，未执行 `npm ci`）；Vercel CLI `69.6.1` 执行 `npx vercel --prod --yes --archive=tgz`。未 push main、未合并分支、未改 `.env`/密钥或其它项目。

### 发布前门禁（2026-12-21，Node.js `v24.23.0`）

- `npm run lint`（`tsc --noEmit`）：通过。
- 单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：154 项通过。
- 集成测试（本地生产构建 `127.0.0.1:3200`，`VERIFY_BASE_URL` 指定）：`scripts/public-content.integration.ts` 25 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项（共 39 项）全部通过。
- `npm run verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`npm run verify:links`（442 条 sitemap 路由、337 条抽样内链）、`npm run verify:internal-links`、`npm run verify:deployment`（318 条预期内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过；`git diff --check`：通过。

### Vercel 来源与公网入口验收

- Vercel 来源：本环境到 `*.vercel.app` 直连与 `npx vercel curl --deployment dpl_JE4tdKrGwF3MuK93cpM7V989M4SC` 均返回 HTTP 000（TLS 握手 `SSL_ERROR_SYSCALL`，同第 7–9 轮记录），未能在本会话直接读取 Vercel 来源响应；改用 Vercel 只读 API 确认新部署 READY、target=production、`gitCommitSha` 与 4 个别名指向。
- 公网入口（Cloudflare → Vercel，浏览器 UA 的 Node fetch；规范地址）：自动验收 1231 项断言通过 / 0 失败。
  - 76 条代表页面（46 条中英主干/工具/转换/对比页 + 30 条 O18 拆分涉及的 PDF/QR/图片工具页）返回 200，`<html lang>` 与路径一致（en/zh），canonical 为 `https://toolconv.com<path>`，hreflang `en`/`zh`/`x-default` 完整且含自引用，JSON-LD 均可解析且有 `@type`，4 个基础安全头齐全（`x-content-type-options: nosniff`、`referrer-policy: strict-origin-when-cross-origin`、`x-frame-options: DENY`、`permissions-policy: camera=(), microphone=(), geolocation=()`）且无 `X-Powered-By`。
  - 5 条未知路径（`/tools/unknown-tool/`、`/does-not-exist/`、`/zh/does-not-exist/`、`/zh/tools/unknown-tool/`、`/zh/deep/unknown/path/`）返回 404 完整全局文档（`<nav>`、`<footer>`）、无 `__next_error__`、`lang` 正确、`Cache-Control` 为私有禁缓存；公网 404 缺 `x-robots-tag` 为已知 Cloudflare 边缘差异（同第 4–6 轮）。
  - 7 条历史 308（`/en/about` → `/about/`、`/tools/percentage-calculator` → `/tools/percentage-calculator/`、`/convert/pdf-to-word` → `/convert/pdf-to-word/`、`/en/tools/csv-to-json` → `/convert/csv-to-json/`、`/en/tools/image-compress/` → `/tools/image-compress/`、`/zh` → `/zh/`、`/zh/about` → `/zh/about/`）单跳且目标 200；`/tools/json-to-yaml/`、`/tools/html-to-pdf/` 亦 308 到 `/convert/…`。
  - `/sitemap.xml`（7 个子地图）、`/robots.txt`、`/llms.txt`、`/llms-full.txt`、`/favicon.ico`、`/og-image.png` 均 200；robots 显式放行 `Claude-SearchBot`/`Claude-User`，`ClaudeBot` 训练类保持 `Disallow: /`。
  - API：`/api/monitoring/` 合法 `web-vital` → 200 `{"ok":true}`、超限 → 413 `{"error":"Monitoring payload is too large."}`、未知类型 → 400 `{"error":"Unknown monitoring event type."}`；`/api/check/robots/` 超限 → 413 `{"error":"Request body is too large."}`、空 URL → 400 `{"error":"Enter a public website URL."}`、非法 JSON → 400 `{"error":"Send a JSON body with a URL."}`、`ftp://` → 400 `{"error":"Only HTTP and HTTPS URLs are supported."}`；`/api/check/unknown/` → 404 `{"error":"Unknown website check."}`。
  - `www.toolconv.com` 的 `/`、`/zh/`、`/tools/percentage-calculator/` 308 到 `https://toolconv.com` 对应路径。
- 本轮修复上线抽查（公网 HTTP）：
  - `/compare/heic-vs-jpg/` meta description 144 字符（转义后 149），完整句「HEIC (High Efficiency Image Container) is Apple's modern default for photos, storing images at roughly half the size of JPG at the same quality.」；中文页 124 字符完整句收尾；均无省略号。
  - `/convert/json-to-yaml/` 与 `/zh/convert/json-to-yaml/` 含缩进控件 `data-tool-option="indent"` 且文案改为“2 或 4 个空格”；`/convert/json-to-csv/` 及中文页隐藏缩进控件；不再出现“固定使用 2 空格缩进/always uses two-space indentation”。
  - 拆分后工具页 `/tools/merge-pdf/`、`/tools/rotate-pdf/`、`/convert/pdf-to-text/`、`/tools/watermark-pdf/`、`/tools/sign-pdf/`、`/convert/html-to-pdf/`、`/tools/url-qr-code-generator/`、`/tools/image-collage/`、`/tools/compress-pdf/`、`/tools/image-compress/` 均 200 且包含 `#tool-workspace`。
  - 隐私/条款中英文四页均输出 `BreadcrumbList` 与 `WebPage` JSON-LD；4 个媒体工具路由中英文首屏均含 FFmpeg WASM 引擎约 32 MB 首次运行提示。
- 浏览器交互验收（有头 Chrome，公网 `toolconv.com`，逐页限速与挑战退避重试）：
  - 37/39 项断言通过：O38 `json-to-yaml` 中英 4 空格输出与统计一致、缩进控件按能力显隐、QR 生成预览、GS1 校验、条码渲染、PDF 合并/旋转/水印/签名/HTML 转 PDF、图片压缩/调尺寸/水印/拼贴均成功且无 console 错误。
  - 唯一失败项为 `/convert/pdf-to-text/`：页内 pdfjs 的 `/pdf.worker.min.mjs` 请求收到 Cloudflare `403 cf-mitigated: challenge`（`Setting up fake worker failed`），浏览器内反复重试仍被挑战；同路径普通请求可取得 200 且与本地 `public/pdf.worker.min.mjs` 逐字节一致（SHA-256 `2ab9e096…`、1,255,067 B），该文件与第 6 轮生产（`3f5c79f`）逐字节一致、本轮未改 Cloudflare 设置；本地同一提交（`92c4ecb`）生产构建的完整交互回归 39/39 通过（含 pdf-to-text 提取文本）。判定为本次高频公网验收触发 Cloudflare 人机挑战的环境因素，非本轮发布回归；公网 pdf-to-text 浏览器提取待换网络或挑战冷却后复测。
- 已知差异：Vercel 来源本环境不可达（HTTP 000）；公网 404 缺 `x-robots-tag`（Cloudflare 边缘，同第 4–6 轮）；验收时段 `sitemap.xml`（`cf-cache-status: HIT`，`age=443`）与 `favicon.ico`（`HIT`，`age=7948`）沿用 Cloudflare 边缘旧缓存响应，缺 4 个基础安全头，其余 SEO 文件经回源带齐；高频请求期间 Cloudflare 对部分请求返回 `403 cf-mitigated: challenge`，退避重试后通过；未修改 Cloudflare 配置、未清缓存。

### 回退目标与步骤

- 回退目标：`dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL`（第 6 轮生产部署，READY，target production，aliases 含 `toolconv.com`、`www.toolconv.com`）。
- 本次验收未触发回退。
- 如需回退：在本 worktree（已含忽略的 `.vercel/project.json`，指向 `toolconv-landing`）执行 `npx vercel rollback dpl_4N4eqqTxD1x6HwDQGvse5WezTwuL --yes`，仅通过 Vercel rollback/alias 机制切换生产 alias；回退后通过只读 API 或 `vercel inspect` 确认 `toolconv.com`、`www.toolconv.com` 重新指向该部署。不改 DNS、域名绑定与生产配置。

## 下一轮建议与未完成项

- 未完成项：O16（`[Blocked]`，Next 上游/平台日志核对）、O31（待真实点击率数据再决定）、O37（评估项，可选信号暂不启用）、O39（P1，计算器/单位换算/Excel/图片/PDF 内容能力对齐与断言）。
- 下一轮建议：首位执行 O39（先建立能力核对清单与断言用例，按类别逐条重写中英说明与格式元数据，避免继续堆入 `public-content.integration.ts`）；继续 O31 仅在获得真实 SERP/CTR 数据后精选高价值页执行；生产已发布（`dpl_JE4tdKrGwF3MuK93cpM7V989M4SC` @ `92c4ecb`），后续可从外部网络复核 Vercel 来源与公网 pdf-to-text 浏览器提取。

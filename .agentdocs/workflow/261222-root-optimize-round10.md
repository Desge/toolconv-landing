# 根站第 10 轮优化巡检与迭代（2026-12-22）

## 基线

- 仓库：`Desge/toolconv-landing`，工作分支 `fix/toolconv-root-optimize-round10`（基于第 9 轮生产基线 `92c4ecb`，对应生产部署 `dpl_JE4tdKrGwF3MuK93cpM7V989M4SC`）。
- 起点：`git fetch origin && git reset --hard 92c4ecb`，新建 `fix/toolconv-root-optimize-round10`；不依赖 round9 候选分支的额外提交。
- 本地环境：Node.js `v24.23.0`；通过 `cp -al ../toolconv-root-opt9/node_modules ./node_modules` 硬链接复用同锁文件依赖（未执行 `npm ci`）；本地生产预览 `127.0.0.1:3200`（3197–3199 被其他工作区占用），通过 `VERIFY_BASE_URL` / `DEPLOY_READINESS_BASE_URL` 指定。审计产物在 `/tmp/toolconv-r10/`，未入库。
- 范围：仅本地构建、测试与非生产 Vercel Preview 候选；未执行 `vercel --prod`，未修改生产 alias/域名/部署配置/`.env`/DNS。

## 第 10 轮审计

### 仓库校验与构建基线（改动前）

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过；单元测试 `npx tsx --test lib/*.test.ts packages/converters/src/__tests__/*.test.ts`：154 项通过。
- 集成测试（`127.0.0.1:3200`）：`scripts/public-content.integration.ts` 25 项、`scripts/html-lang.integration.ts` 7 项、`scripts/catalog-payload.integration.ts` 3 项、`scripts/root-host.integration.ts` 4 项全部通过。
- 校验脚本：`verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）通过。
- `npm run build`：通过、无构建告警（`.next` 约 207 MB）；`smoke-test.js`（Chrome）26 项通过 / 0 失败；`git diff --check`：通过。

### claude-seo 审计（免费/本地脚本，产物在 `/tmp/toolconv-r10/seo/`，未入库）

- `claude-seo doctor --json`：`ready=true`（`mode=manual`，`browser_ready=false`；浏览器实测使用本机 Playwright + Chrome）。按 seo-audit、seo-technical、seo-content、seo-schema、seo-sitemap、seo-images、seo-hreflang、seo-geo、seo-page、seo-drift 流程执行；仅免费/本地脚本，不启用付费 API/密钥扩展。
- 全量路由复核（自写脚本 `full-scan.mjs`，442 条 sitemap 路由）：442 条全部 200；`lang` 与路径一致；canonical 均为 `https://toolconv.com<path>`；hreflang en/zh/x-default 自引用、互返且目标在 sitemap；title/description 无重复无缺失；`<h1>` 均为 1；JSON-LD 全部可解析；无 noindex/`__next_error__`；`desc>160` 0、非句尾 0；`title<30` 344、`title>60` 4、`desc<70` 200；JSON-LD 类型计数 `BreadcrumbList` 440、`WebPage` 4、`AboutPage`/`ContactPage` 2、`CollectionPage`/`ItemList` 28、`SoftwareApplication` 318、`HowTo` 296、`FAQPage` 404、`Article` 72、`Organization` 6、`WebSite` 2，与第 9 轮一致。
- `page_checks.py`（23 条代表路由，`--file` + 精确页面 `--base-url`）：仅 `title-too-short`（Medium，自动短标题）与 `/contact/` `thin-content`（Medium，联系页正常），无 Critical/High；`/tools/json-to-yaml/` 是 308 到 `/convert/json-to-yaml/` 的别名，本地抓取跟随重定向后单独以最终路由复核。
- 结构化数据、sitemap 与 robots：根页 `parse_html.py` 无 `<img>`（内联 SVG 图标体系），输出 `WebSite` + `Organization`；`sitemap.xml` 7 个子地图 442 条 URL 全部 200；`robots.txt` 显式放行搜索类爬虫（含 `Claude-SearchBot`/`Claude-User`）、训练类 `ClaudeBot` 维持 `Disallow: /`；`llms.txt`、`llms-full.txt` 正常（26,211 B）；本地确认 4 个基础安全响应头齐全、无 `X-Powered-By`、HTML `Cache-Control: s-maxage=31536000`。
- 图片与内容质量：首页无 `<img>`；`/og-image.png` 57,770 B、`/favicon.ico` 3,079 B；代表页 `content_quality.py` 根页 91，改写工具页 77–92，无 flags。
- 安全与传输：`transport_check.py https://toolconv.com/`：TLS `verified=true`、签发 `WE6`，HTTP 头检查因环境代理返回 `headers-not-checked`（Info）；`agentic_check.py` 原受代理限制，设置 `NO_PROXY=*` 后对生产成功执行：P0 3/3 通过、P1 3 pass + 2 info（`Content-Signal`、Markdown 对等交付）、P2 仅 `webmcp` info/NA；本地 URL 仍被脚本拒绝（target must be public），改以本地 `robots.txt`/`llms.txt` 复核。
- SEO Drift：最终全量扫描与基线逐条对比 442 条状态/`lang`/title/description/canonical/`h1`/JSON-LD 0 差异，0 issues。
- 内容能力抽检：确认 O39 仍存在且范围扩大——`calc` 23 条、`unit` 9 条、Excel 4 条、`image` 11 条、`pdf` 10 条之外，`convert.ts` 的 10 条 PDF/Office 转换（`pdf-to-jpg`、`jpg-to-pdf`、`pdf-to-png`、`pdf-to-image`、`pdf-to-text`、`word-to-pdf`、`excel-to-pdf`、`pdf-to-ppt`、`pdf-to-excel`、`heic-to-pdf`）也声明了未实现的 DPI/页码范围/多输出模式/libheif/jsPDF/表格检测/样式保留等能力，本轮纳入 O39 一并重写。
- 新发现（P2）：O41 `favicon-generator` 复制的 head 片段引用不存在的 `/site.webmanifest`；O42 `image-crop` 比例按钮在画幅不匹配时破坏目标比例（如 2000×1000 点 `9:16` 得到 2:1）。

### 五维度巡检与遗留项复测

1. 核心功能与交互：`smoke-test.js` 26 项覆盖页面渲染、搜索建议与键盘、`?q=`、工具卡片、联系外链、QR、CSV 示例、中文百分比、导航菜单、搜索空态、上传键盘可达、计算器空输入、中文本地化、`role=alert`、无效行本地化、非法文件反馈与 320/390px 溢出；442 条路由 200；中英 404 完整全局文档；定向交互覆盖 `image-crop`、`favicon-generator`、`age-calculator`、`csv-to-excel` 与第 9 轮 39 项工具交互回归。
2. UI/UX 与响应式：Chrome 桌面 1280px 与移动 390px 149 条代表路由 + 5 条 404（共 308 次加载）无 console 警告、无 page error、无预期外网络失败、无横向溢出、`<h1>`=1、`lang` 与路径一致、无缺失 alt/未命名链接按钮/未标注表单控件；仅 404 路由产生预期 404 console 记录。
3. 性能与构建健康度：`npm run build` 无告警，`.next` 约 207 MB；工作区按类型动态加载；FFmpeg 引擎大小与第 9 轮一致，首屏预告保持有效。
4. 代码质量与可维护性：`tsc --noEmit --noUnusedLocals --noUnusedParameters` 通过；所有源码文件 <1000 行（`scripts/capability-cases.ts` 960 行、`scripts/public-content.integration.ts` 912 行、`components/tools/image/ImageToolWorkspace.tsx` 937 行、`lib/image-processing.ts` 560 行）；无死代码；新增 `ratioCropBox` 与 `FAVICON_HEAD_SNIPPET` 纯辅助均覆盖单元测试。
5. 基础安全与 SEO：442 路由/robots/安全头/404 缓存策略正常；既有完成项保持有效；O16 仍存在（`[Blocked]`）；O31 不批量盲改；O37 维持暂不启用可选信号。

- O16：仍存在。最终构建日志 `NoFallbackError` 计数 56→57→58→58：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0；用户侧仍为正确 404 完整全局文档；维持 `[Blocked]`。
- O31：全量 442 路由复测 `title<30` 344、`title>60` 4、`desc<70` 200、`desc>160` 0，title/description 无重复无缺失；无真实 SERP/CTR 数据，维持不批量盲改。
- O37：`agentic_check.py` 生产 P0 3/3 通过、P1 仅 2 项 info、P2 仅 webmcp info/NA；本地 robots/llms 复核一致；维持暂不启用 `Content-Signal`、Markdown 对等交付与 WebMCP。
- O39：确认并纳入本轮首位执行；抽检偏差逐类详见 `OPTIMIZATION_PLAN.md` O39 与下文。
- O41/O42：本轮增量巡检新发现的 P2 缺陷，同轮修复。

## 第 10 轮执行

### O39（P1，提交 `fd07dea`）计算器、单位换算、Excel、图片与 PDF 内容能力对齐 + 67 页断言

- 改动文件：`data/tool-content.calc.ts`（23 条重写，保留准确的 `tile-calculator`/`flooring-calculator`）、`data/tool-content.unit.ts`（9 条重写，保留 `length-converter`）、`data/tool-content.convert.ts`（Excel 4 条 + PDF/Office 转换 10 条重写，保留 `pdf-to-word`/`html-to-pdf`/`markdown-to-pdf` 等已准确条目及既有完成的数据工具）、`data/tool-content.image.ts`（11 条重写，保留 `image-compress`/`image-resize`）、`data/tool-content.pdf.ts`（10 条重写，保留 `compress-pdf`/`merge-pdf`/`ocr-pdf`）、`scripts/capability-cases.ts`（新增 `O39_CAPABILITY_CASES` 67 个工具页中英断言与修正注释）、`scripts/public-content.integration.ts`（新增同名集成测试，912 行）。
- 主要修正：
  - 计算器：按 `CalcToolWorkspace` / `lib/calc-processing.ts` 真实字段、结果行与校验修正 23 条——移除不存在的摊还表/额外还款/CAGR/CAGR 字段、日期差开关/年月日分解/工作日周末统计、周月年单位与工作日模式、12/24 小时切换、叠加折扣/税额开关、追加投入/PMT、比赛预设/单位切换、袋数/柱形楼梯、房间尺寸/门窗扣减等；补充真实限制（目标日期早于出生报错、旧值 0 报错、税后折扣顺序、单利仅按年、体脂男性仍需填臀围但公式不使用、TDEE 固定 ±300 kcal、body-fat 无分类评级等）。
  - 单位换算：按 `UnitConverterTool` / `lib/unit-conversions.ts` 真实单位表修正 9 条——移除点击复制/精度设置、金衡/克拉/微克/美吨、`Mu/坪/平/平方英寸/平方英里`、英制加仑/汤匙/茶匙、纳秒/微秒/儒略年、bit/byte 与网络速率、`kgf/cm²`/`mmH₂O`/torr 等不存在的声明；补充 `time-converter` 平均月/年因子与真实显示格式。
  - Excel：按 `ExcelDataToolWorkspace` / `lib/excel-processing.ts` 改为仅 `.xlsx` 第一张工作表、固定逗号、无 BOM/分表/样式/日期识别/数组模式/多表；`csv-to-excel` 仅粘贴 CSV、`json-to-excel` 仅对象数组、数组字符串化与点号展平。
  - 图片：按 `ImageToolWorkspace` / `ImageCollageTool` / `SvgEditorWorkspace` / `lib/image-processing.ts` 修正裁剪（数值坐标+四比例按钮）、旋转（仅 90/180/270 与翻转）、水印（仅文字、六色、五位置、铺满）、调色板（24 级 RGB 分桶 4–12 色、hex/rgb 复制、PNG 色块条）、favicon（10 个 PNG 尺寸、无 ico/ZIP/遮罩）、截图美化（六渐变、仅 PNG、无窗口边框/2×）、Base64（Data URI + HTML/CSS 片段、无 4KB 警告/强制 10MB）、拼贴（五固定网格、1600px 上限）、Instagram 切片（五布局、JPEG 编号文件、无 ZIP/1080 强制/重叠补偿）、EXIF 移除（单张重编码）、SVG 编辑器（仅代码编辑+四形状、无优化器/可视化面板/栅格输入）及对应 `inputFormats`/`outputFormats`/`maxFileSize`（Excel 文本与 SVG 编辑器移除虚假大小限制，图片统一 50MB 推荐）。
  - PDF：按 `pdf-organize-tools`/`pdf-edit-tools`/`pdf-convert-tools`/`pdf-document-tools` 与 `lib/pdf-*.ts` 重写 20 条（`pdf.ts` 10 条 + `convert.ts` 10 条）——拆分（三模式、无缩略图/书签）、整理（文本页码序列+预设）、编辑（单行文字百分比定位）、水印（文字、三字体、五位置+铺满、全页）、旋转（全页 90/180/270、无损元数据）、页码（四种格式、九位置、全页、起始数）、裁剪（四边距 points、统一 CropBox）、签名（文字/图片签名、五位置、无手写/数字证书）、加密（AES-256 或 RC4、单密码、三权限）、解锁（需正确密码、不破解）、PDF 转 JPG/PNG/Image（1x–3x、全页、无 DPI/范围、仅 JPG/PNG）、PDF 转文本（单 TXT、分页标记、无 OCR/多模式）、Word/Excel 转 PDF（纯文本提取、首页表、无样式/图片/公式）、PDF 转 PPT/Excel（文本型单页/Page+Line+Text、无表格检测/CSV）、HEIC 转 PDF（浏览器解码、无 libheif/jsPDF/拖拽排序）。
- 验收：`public-content.integration.ts` 26 项通过（含 67 页 × 中英 134 次能力断言）；单元 156 项通过；全量 442 路由 200、0 issues、SEO Drift 0；改写代表页 `content_quality.py` 77–92 无 flags；`smoke-test.js` 26/0；308 次代表路由浏览器加载 0 issues；定向交互通过。

### O41（P2，提交 `68f037b`）Favicon head 片段移除未提供的 `site.webmanifest` 引用

- 问题：`components/tools/image/ImageToolWorkspace.tsx` 的 `faviconHtmlSnippet` 包含 `<link rel="manifest" href="/site.webmanifest">`，但工具仅生成 10 个 PNG，站点也不存在 `/site.webmanifest`，复制片段会产生 404 引用。
- 改动：`lib/image-processing.ts` 导出 `FAVICON_HEAD_SNIPPET`（仅 32×32、16×16、180×180 三条实际生成 PNG 链接）；组件复用常量；新增 `lib/image-processing.test.ts` 单元测试；`data/tool-content.image.ts` 中英说明/FAQ 改为只描述三个 PNG 链接且明确不生成 Web 应用清单；`scripts/capability-cases.ts` 更新 favicon 关键词与禁止 `site.webmanifest`。
- 验收：单元测试（最终 156 项中的 favicon 断言）通过；定向浏览器实测生成 10 个 PNG、复制片段含三条 PNG 链接且无 `site.webmanifest`、无 console 错误；集成 26 项通过。

### O42（P2，提交 `3412117`）图片裁剪比例按钮保持精确目标比例

- 问题：`ImageToolWorkspace` 四比例按钮以源图宽度为起点并仅截断高度，2000×1000 点 `9:16` 实际得到 2000×1000（2:1），且固定左上角起点。
- 改动：`lib/image-processing.ts` 新增 `ratioCropBox` 计算居中、精确目标比例的最大整数像素框；组件四个比例按钮改为调用 `ratioCropBox`；`lib/image-processing.test.ts` 增加裁剪比例单测（共 2 项）；`data/tool-content.image.ts` 更新 `image-crop` 中英 intro/steps/features/FAQ；`scripts/capability-cases.ts` 增加断言。
- 验收：单测通过（200×100 点 `9:16` → 居中 56×100，比例 0.5625；800×600 点 `1:1` → 600×600）；定向浏览器实测 200×100 点 `9:16` 得 `x=72,y=0,w=56,h=100`、无 console 错误；集成 26 项通过。

## 第 10 轮回归验证

- `npm run lint`（`tsc --noEmit`）与 `tsc --noEmit --noUnusedLocals --noUnusedParameters`：通过。
- 单元测试：156 项通过（154 + `lib/image-processing.test.ts` 2 项）。
- 集成测试（本地生产构建 `127.0.0.1:3200`）：`public-content` 26 项、`html-lang` 7 项、`catalog-payload` 3 项、`root-host` 4 项，共 40 项全部通过。
- `verify:seo`（20 英文 / 5 中文工具页与分类抽样）、`verify:links`（442 条 sitemap 路由、337 条抽样内链）、`verify:internal-links`、`verify:deployment`（318 条内容路由、442 条 sitemap 路由）：通过。
- `npm run build`：通过、无报错告警（`.next` 约 207 MB）；`git diff --check`：通过。
- 全量 442 路由扫描：442 条 200、0 issues；`desc>160` 0、非句尾 0；`title<30` 344、`title>60` 4、`desc<70` 200；title/description 无重复无缺失；SEO Drift 0。
- 浏览器（Chrome）：`smoke-test.js` 26 项通过 / 0 失败；149 条代表路由 + 5 条 404 × 2 视口（308 次加载）0 issues；第 9 轮 39 项回归交互 39/39 通过；本轮定向交互（`image-crop` 9:16、`favicon-generator` 片段、`age-calculator`、`csv-to-excel`）全部通过且无 console 错误。
- O16 日志实测（最终构建）：请求 `/tools/unknown-tool/` +1、`/does-not-exist/` +1、`/tools/percentage-calculator/` +0（56→57→58→58），维持 `[Blocked]`。

## Preview 候选与验收

- Preview 候选：`dpl_BW4UQJsdmDaADC5inGgUEUqU12gx`（`https://toolconv-landing-dfd3xr4h3-desges-projects.vercel.app`），通过 `npx vercel deploy --environment preview --yes --archive=tgz`（Vercel CLI 69.7.0；复用 `../toolconv-root-release9/.vercel/project.json` 指向既有项目 `prj_QD1PJJH7YFsgtHloy5GKI5Z5teag`，未新建项目）生成；`vercel inspect --json` 显示 `target=preview`、`readyState=READY`、`url=toolconv-landing-dfd3xr4h3-desges-projects.vercel.app`，创建时间 2026-12-22 19:10 (+08)，构建约 1m52s；部署时本地 HEAD 为代码提交 `3412117`（其后仅文档/记录提交）。
- 本会话直接 `curl` 与 `vercel curl --deployment dpl_BW4UQJsdmDaADC5inGgUEUqU12gx` 均返回 `curl: (35) LibreSSL SSL_connect: SSL_ERROR_SYSCALL`（HTTP 000），未能在本会话完成 Preview 线上页面复核；本地生产构建 `127.0.0.1:3200` 已完成全部验收。未执行 `vercel --prod`，未修改生产 alias/域名/部署配置；当前生产仍为第 9 轮 `dpl_JE4tdKrGwF3MuK93cpM7V989M4SC` @ `92c4ecb`。

## 下一轮建议与未完成项

- 未完成项：O16（`[Blocked]`，Next 上游/平台日志核对）、O31（待真实点击率/SERP 数据再决定）、O37（评估项，可选信号暂不启用）。
- 下一轮建议：继续按类别抽检 `data/tool-content.audio.ts`、`video.ts`、`qr.ts` 及其他已迁移工作区（O28 只覆盖媒体/QR 部分条目），沿用 `scripts/capability-cases.ts` 集中维护中英能力断言；Preview 线上复核可在外部网络或 `vercel curl --deployment` 可用时补做；O31 仅在获得真实流量与点击数据后精选高价值页执行。

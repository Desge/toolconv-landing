# toolconv.com 主站工具功能完善迭代计划

> 文档状态：P0 与 P1/P2 已完成（整合分支 `feat/toolconv-root-p1p2`，基于 `origin/feat/toolconv-root-p0` @ `cd87ad2`），待所有者决定是否开 PR 合入 `main` 与部署生产；现阶段**暂不考虑 AdSense 广告位**  
> 创建日期：2026-12-24（P0 更新：2026-12-25；P1/P2 整合验收：2026-12-25）  
> 基线提交：`origin/main` @ `e2146fc` → P0 `feat/toolconv-root-p0` @ `cd87ad2` → P1/P2 `feat/toolconv-root-p1p2`  
> 分支状态：未开 PR、未合入 `main`、未部署生产

## 1. 背景、约束与避冲突说明

### 1.1 排毒恢复期红线约束
- 主站 `toolconv.com` 自 2026-12-23 起处于 GSC（Google Search Console，谷歌搜索控制台）「排毒恢复」期，Cloudflare Worker `toolconv-subdomain-detox` 与 sitemap 严格放行 **63 条白名单 URL**（来源：`toolconv-cf-recovery-kit/data/routing-policy.json`、`data/routing-whitelist.ts`）：
  - **38 个工具/转换页**：5 个 `/convert/*` + 33 个 `/tools/*`（全量注册表 `data/tools-registry.ts` 共 148 个工具，其余 110 个不在白名单内）。
  - 4 个对比页、15 篇指南、`/guides/` 聚合页、`/` 及 4 个信任页（about/privacy/terms/contact）。
- **硬约束**：
  1. 本计划默认**只优化现有 38 个白名单工具页**，不新增白名单外公开 URL；凡涉及恢复/新增 URL 的事项，均单独列为「需要所有者决定」，获批后必须同步更新 Cloudflare Worker 白名单、sitemap 与内链。
  2. 保持**纯浏览器端处理与隐私优先**，不引入付费 API 或服务端上传存储。
  3. 严格遵守**单文件不超过 1000 行**上限（主站当前已有 4 个文件超限，列为 P0 工程底座拆分）。
- **避冲突说明**：并行工作代理正在 `Desge/benchmark-ui`（最新提交 `c060891`）上修复 `/tools/compress-pdf/`、`/convert/pdf-to-jpg/` 文案矛盾并接入 `BenchmarkSection`（合成基准对比表与 WebP 图表）。本计划**不重复**上述文案与基准表工作，P0 仅覆盖代码实现层缺陷与功能迭代。

### 1.2 真实流量与收录基线
- 据 `261218-cloudflare-sites-real-traffic.md`（RUM 真实用户 30 天口径，2026-11-18 至 12-18）：
  - `toolconv.com` 根站：470 pv / 390 访问（12 月呈增长趋势，美国为主），主要落点含 `/`、`/convert/pdf-to-word/` 等。
  - `unit.toolconv.com`：历史累计约 1,350 pv（30 天 100 pv，A 类保留）。
  - `audio.toolconv.com`：历史约 890 pv（30 天 150 pv，中国用户占 130/150，需甄别自然流量）。
  - `pdf.toolconv.com`：历史约 780 pv（30 天 90 pv，A 类保留）。
  - `image.toolconv.com`：历史约 270 pv（30 天 40 pv；12-18 曾记为下线，但 12-23 SEO 扫描仍返回 200）。
- 据 `261223-all-sites-seo-scan.md`：
  - 主站核心问题是**收录而非技术**（12-18 报告 3/442 收录，已推进排毒收敛至 63 URL）。
  - 跨子域存在重复内容竞争：`pdf.toolconv.com` 与根站有 9 个重复转换页，与 `image.toolconv.com` 有 49 个重复转换页。
  - **结论**：功能完善应聚焦「留存、完成率、口碑与自然回访」，直接支撑核心白名单工具页的用户体验信号（降低跳出/返回搜索页的 Pogo-sticking），而非盲目堆叠新 URL。

---

## 2. 主站白名单 38 个工具现状全量盘点

### 2.1 全局基础设施与代码健康度
- **超 1000 行文件（4 个，必须先拆分再大改）**：
  - `components/tools/pdf/PdfToolWorkspace.tsx`：**2,390 行**（严重超限）
  - `components/tools/image/ImageToolWorkspace.tsx`：**1,253 行**
  - `lib/pdf-processing.ts`：**1,165 行**
  - `components/tools/qr/QrToolWorkspace.tsx`：**1,078 行**
- **公共组件 `components/tools/FileDropzone.tsx`（仅 41 行）**：缺失拖拽悬停高亮（`isDragging`）、文件大小校验、PDF 魔数校验（`%PDF-`）、错误提示态与键盘无障碍焦点反馈（`label` 包裹 `hidden input`）。
- **状态记忆与工作流**：整个 `components/tools/` 与工具 `lib/` 下 **0 处** `localStorage` 参数记忆（仅主题切换 `lib/i18n.tsx` 使用），结果区无「一键继续用下一工具处理」串联。
- **元数据与代码不一致**：核查 `data/tool-content.*.ts`，5 个工具缺 `maxFileSize`（`bulk-qr-code-generator`、`jwt-decoder`、`qr-code-with-logo`、`regex-tester`、`wifi-qr-code-generator`），1 个缺 `inputFormats`（`jwt-decoder`）；且存在 **13 处**「页面承诺的输入/输出格式与代码实际能力不符」（见下表标注 `⚠️不一致`）。
- **隐私说明**：38 个白名单工具在 `tool-content.*.ts` 中均标记 `privacyMode: "local"`，且各 Workspace 均展示本地处理声明，隐私一致性良好。
- **移动端导航**：`Navbar.tsx` 在 `3f8c328` 已修复为单按钮展开菜单且触控高度 `min-h-11`（44px），桌面与移动端均仅链白名单。

### 2.2 PDF 与文档转换族（16 个：12 `/tools/*` + 4 `/convert/*`）

> 均由 `components/tools/pdf/PdfToolWorkspace.tsx` + `lib/pdf-processing.ts` + `lib/pdf-rendering.ts` 实现；均纯浏览器端本地运行，统一建议上限 `<100MB`（`pdf-to-word` 元数据为 50MB），统一展示本地隐私说明。

| 路由 | 能做什么 | 输入 / 输出（元数据 vs 实际） | 批量 / 限制 | 主要选项 | 预览 / 下载 | 错误提示 / 取消 | 移动端 / 体验短板 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/tools/compress-pdf/` | 逐页栅格化压缩 PDF | PDF → PDF | 单文件 | 轻度 / 标准 / 最大 3 档 | 无预览，仅文字摘要+下载 | 有进度文本、无取消 | **Bug**：变大时 `Math.max(0,...)` 显示 `0.0% smaller`；输出页尺寸被 scale 放大影响打印；无目标体积（如 2MB） |
| `/tools/merge-pdf/` | 合并多份 PDF | PDF → PDF | 多文件 | 仅上移/下移排序 | 仅文件名+页数，无缩略图 | 读取失败标 `invalid PDF`，无取消 | 无拖拽排序、无法合并后调整单页顺序/删页、无一键继续压缩 |
| `/tools/split-pdf/` | 拆分 PDF | PDF → PDF / ZIP | 单文件 | 每页 / 页码范围 / 提取页 | 无页缩略图，仅文字列表+ZIP | 有范围报错，无取消 | 缺「每 N 页拆分」模式；范围无法通过点选缩略图生成 |
| `/tools/organize-pdf/` | 重排/删除 PDF 页面 | PDF → PDF | 单文件 | 手输页码串 + 原序/倒序/奇偶预设 | **无缩略图** | 有越界/重复校验 | 纯盲操！用户需手敲 `1, 3, 2, 4-6`，无拖拽重排、无单页删除/旋转 |
| `/tools/rotate-pdf/` | 旋转 PDF | PDF → PDF | 单文件 | 90° / 180° / 270° | **无预览** | 基础 try/catch | 只能整篇统一旋转，不能按单页旋转 |
| `/tools/crop-pdf/` | 裁剪 PDF 边距 | PDF → PDF | 单文件 | 手填上/右/下/左 `points` + 预设 | **无预览** | 基础 try/catch | 纯盲裁！无法拖拽框选，且只能统一应用所有页 |
| `/tools/watermark-pdf/` | 添加文字水印 | PDF → PDF | 单文件 | 文字/字体/字号/旋转/透明度/颜色/6位置 | **无预览** | 中文触发 WinAnsi 报错 | 不支持中文/CJK、无图片水印、无实时位置预览 |
| `/tools/page-numbers/` | 添加页码 | PDF → PDF | 单文件 | 起始数/字号/颜色/4格式/9位置 | **无预览** | 基础 try/catch | 无实时预览、不能跳过封面页/指定页码范围、仅 Helvetica |
| `/tools/edit-pdf/` | 添加文字标注 | PDF → PDF | 单文件 | 单页/全部、页码、X/Y 百分比滑块、字号/颜色 | **无预览** | 中文触发 WinAnsi 报错 | 靠 `X%`、`距底部 Y%` 盲猜 PDF 坐标！无点击放置、无撤销/重做、不支持中文 |
| `/tools/sign-pdf/` | 添加签名 | PDF → PDF | 单文件 | 文字/上传图片、日期、位置、大小/透明度 | 仅上传图片小图，**无 PDF 页面预览** | 中文文字签名报错 | **缺手写画板签名**、不能拖拽放到签名线、无手写字体风格 |
| `/tools/unlock-pdf/` | 移除 PDF 密码 | PDF → PDF | 单文件 | 密码、显示密码 | 仅摘要+下载 | 报错文案偏笼统 | `unlockPdfFile` 对密码执行 `.trim()`（误伤含首尾空格密码） |
| `/tools/ocr-pdf/` | 扫描 PDF OCR | ⚠️不一致：元数据 `pdf,jpg,png → pdf`；实际仅 `pdf → txt` | 单文件 | 英文 / 中+英 / 日+英 | 文本框预览+复制+下载 TXT | 有进度百分比、**无取消** | 不支持直接传图片 OCR、不导出可搜索 PDF、长任务无取消 |
| `/convert/pdf-to-jpg/` | PDF 逐页转 JPG | PDF → JPG / ZIP | 单文件 | 分辨率 1x/1.5x/2x/3x、质量滑块 | 无图片网格预览，仅文件名列表 | 有进度、无取消 | 无结果缩略图、无单页勾选下载、无页码范围过滤 |
| `/convert/pdf-to-word/` | 提取文本生成 DOCX | ⚠️不一致：元数据输出含 `doc`；实际仅 `.docx`（纯文本型） | 单文件 / 50MB | 分页/连续、是否加页码标题 | 无文本预览，仅下载 | 有进度、无取消 | 元数据需诚实修正为仅 `.docx`；无转换后内容抽检预览 |
| `/convert/jpg-to-pdf/` | 图片转 PDF | ⚠️不一致：元数据含 `webp`；实际仅接受 `jpg/png` | 多文件 | A4/Letter/原图、方向、4档边距 | 有缩略图但**无排序** | 基础 try/catch | 图片列表连上移/下移和拖拽排序都没有；实际过滤 WebP |
| `/convert/heic-to-pdf/` | HEIC/HEIF 转 PDF | HEIC/HEIF → PDF | 多文件 | A4/Letter/原图、方向、4档边距 | **无缩略图**、无排序 | 有进度、无取消 | `heic2any` 强制转无损 PNG 再嵌入 PDF，体积常暴涨 3–10 倍；无排序 |

### 2.3 图片工具族（9 个）

> 均由 `components/tools/image/ImageToolWorkspace.tsx` + `lib/image-processing.ts` 实现；均纯浏览器端本地运行，无服务器上传。

| 路由 | 能做什么 | 输入 / 输出（元数据 vs 实际） | 批量 / 限制 | 主要选项 | 预览 / 下载 | 体验短板 |
| --- | --- | --- | --- | --- | --- | --- |
| `/tools/image-compress/` | 压缩并转格式 | JPG/PNG/WebP → JPG/PNG/WebP | **仅单张** / 50MB | 格式、质量、最大宽度 | 原图与结果上下排布（无并排/滑块对比） | 无批量、无目标体积（KB/MB）、变大时显示 `0% 更小` |
| `/tools/image-resize/` | 调整图片尺寸 | ⚠️不一致：元数据含 `gif`；实际 `accept` 拒绝 `gif` | **仅单张** / 50MB | 宽高、锁比例、格式、质量 | 处理后预览+下载 | 无批量、无百分比缩放、无常用社媒预设尺寸 |
| `/tools/image-crop/` | 裁剪图片 | JPG/PNG/WebP → JPG/PNG/WebP | **仅单张** / 50MB | 手填 X/Y/W/H、4 比例按钮、格式/质量 | **无拖拽选框** | 纯数字盲裁！且比例按钮只按 `source.width` 算高度且不居中，竖图/超宽图易错位 |
| `/tools/image-rotate/` | 旋转 90/180/270 与翻转 | JPG/PNG/WebP → JPG/PNG/WebP | **仅单张** / 50MB | 5 种变换按钮、格式/质量 | 处理后预览+下载 | 无批量、无自由角度旋转、改选项无即时预览 |
| `/tools/image-watermark/` | 添加文字水印 | JPG/PNG/WebP → JPG/PNG/WebP | **仅单张** / 50MB | 文字/字号/旋转/透明度/颜色/5位置/平铺 | **改参数无实时预览** | 无批量、无图片/Logo 水印、无 ZIP |
| `/tools/remove-exif/` | Canvas 重编码去元数据 | JPG/PNG/WebP → JPG/PNG/WebP | **仅单张** / 50MB | 格式、质量 | 处理后预览+下载 | 无批量、未展示原图实际剥离的 EXIF 字段信息（增强信任感） |
| `/tools/favicon-generator/` | 生成多尺寸网站图标 | ⚠️不一致：元数据输出含 `ico/svg`；实际仅 10 个 PNG | 单张 / 20MB | 无选项（固定居中裁正方形） | 网格预览 + 单张点击下载 + HTML 片段 | **无 ZIP 打包下载**；**未生成真 `favicon.ico` 与 `site.webmanifest`**（但 HTML 片段引用了不存在的 `/site.webmanifest`） |
| `/tools/instagram-grid/` | 切分网格图 | JPG/PNG/WebP → JPG（元数据含 `png`） | 单张 / 50MB | 5 种网格（3x3 等）、质量 | 网格编号预览 + 单张按钮下载 | **无 ZIP 打包下载**（9 张需点 9 次！）；无输出格式选择 |
| `/tools/screenshot-beautify/` | 截图加渐变背景/圆角/阴影 | JPG/PNG/WebP → PNG（元数据含 `jpg`） | 单张 / 30MB | 留白/圆角/阴影/6 渐变预设 | **改滑块无实时预览** | 每次调参数都需点按钮重绘；无透明背景/导出尺寸/复制图片到剪贴板 |

### 2.4 数据与开发者工具族（8 个）

> 前 7 个由 `components/tools/data/DataToolWorkspace.tsx` + `lib/data-processing.ts` 实现；`jwt-decoder` 由 `components/tools/web/WebToolWorkspace.tsx` + `lib/web-processing.ts` 实现；均纯浏览器端本地运行。

| 路由 | 能做什么 | 输入 / 输出（元数据 vs 实际） | 限制 / 导入方式 | 主要选项 | 预览 / 下载 | 体验短板 |
| --- | --- | --- | --- | --- | --- | --- |
| `/tools/csv-viewer/` | 解析 CSV 为文本表 | ⚠️不一致：元数据输出 `csv/json`；实际纯文本 `.txt` | 仅文本框粘贴（**无文件上传**） | 分隔符 + **无用的 `Indent` 下拉** | `<textarea readOnly>` | 无真实 HTML 表格、无排序/搜索/分页/大文件截断 |
| `/tools/csv-merge/` | 合并多段 CSV | CSV/TSV → CSV | 仅文本框，**需手敲 `---` 分隔** | 分隔符 + **无用的 `Indent` 下拉** | `<textarea readOnly>` | **不能上传多个 CSV 文件**！列顺序不一致直接报错 |
| `/tools/csv-remove-duplicates/` | CSV 去重 | CSV/TSV → CSV | 仅文本框粘贴（**无文件上传**） | 分隔符 + **无用的 `Indent` 下拉** | `<textarea readOnly>` | 无文件上传、不能选按哪些列去重、无重复行预览对比 |
| `/tools/json-formatter-validator/` | JSON 格式化/校验/压缩 | JSON → JSON | 仅文本框粘贴（无上传） | 缩进、键排序、压缩 | `<textarea readOnly>` | 无语法高亮、无折叠树视图、无错误行列高亮、无实时校验 |
| `/tools/json-diff/` | 对比两份 JSON | ⚠️不一致：元数据输出 `json/html`；实际纯文本 `.txt` | 仅单框，**需手敲 `---` 分隔** | **无用的 `Indent` 下拉** | `<textarea readOnly>` | 无左右双栏输入、无红绿差异高亮视图 |
| `/tools/sql-formatter/` | 轻量 SQL 格式化 | SQL → SQL | 仅文本框粘贴 | **无用的 `Indent` 下拉** | `<textarea readOnly>` | 不支持关键词大小写切换、不支持方言/自定义缩进（Indent 未生效） |
| `/tools/regex-tester/` | 正则匹配测试 | Text → Text | 仅单框，**需手敲 `---` 分隔** | **无用的 `Indent` 下拉** | `<textarea readOnly>` | 无独立 Pattern/Flags/Test String 输入框、无实时高亮匹配与捕获组可视化 |
| `/tools/jwt-decoder/` | 解码 JWT Header/Payload | ⚠️元数据缺 `maxFileSize` 和 `inputFormats` | 仅文本框粘贴 | 无 | 代码块展示 + `expired` 标签 | 不自动解码（须点按钮）、无 `iat`/`exp`/`nbf` 可读时间转换与倒计时、无 Claim 说明 |

### 2.5 二维码、SVG 与视频转换族（5 个）

> QR 由 `components/tools/qr/QrToolWorkspace.tsx` + `lib/qr-processing.ts` 实现；SVG 由 `components/tools/image/SvgEditorWorkspace.tsx` 实现；视频由 `components/tools/media/MediaToolWorkspace.tsx` + `lib/media-processing.ts` 实现；均纯浏览器端本地运行。

| 路由 | 能做什么 | 输入 / 输出（元数据 vs 实际） | 批量 / 限制 | 主要选项 | 预览 / 下载 | 体验短板 |
| --- | --- | --- | --- | --- | --- | --- |
| `/tools/bulk-qr-code-generator/` | 批量生成 URL 二维码 ZIP | ⚠️不一致：元数据含 `csv,txt,xlsx → png,svg,zip`；实际仅文本框 → SVG ZIP | 最多 100 条；元数据缺 `maxFileSize` | 无样式/格式/尺寸选项 | 仅生成后显示前 8 个预览 | **支持取消+进度条+行校验（全站亮点）**；缺 CSV 上传、PNG 输出、尺寸/样式定制 |
| `/tools/qr-code-with-logo/` | 带 Logo 的 URL 二维码 | ⚠️不一致：元数据输出 `png/svg`；实际**仅 SVG** | Logo `<2MB`；元数据缺 `maxFileSize` | URL、Logo、前/背景色、3码点、静区、纠错 | 实时 SVG 预览 + 复制 payload | 缺 PNG 下载；Logo 大小固定无圆角；**上传 Logo 后未自动升纠错至 `H`**；Logo 衬底硬编码 `#fff` |
| `/tools/wifi-qr-code-generator/` | WiFi 连接二维码 | ⚠️不一致：元数据输出 `png/svg/jpg`；实际**仅 SVG** | 元数据缺 `maxFileSize` | SSID、安全类型、密码、隐藏网络、样式 | 实时 SVG 预览 + 复制 payload | 缺 PNG/JPG 下载（打印/发群最常用 PNG）；密码框无显示/隐藏切换 |
| `/tools/svg-editor/` | SVG 代码编辑与转 PNG | ⚠️不一致：元数据输入含 `png/jpg/jpeg`；实际仅 `.svg` | 元数据 10MB | 填/描边色、线宽、4形状插入、PNG 宽度 | 实时净化预览（安全良好）+ SVG/PNG 下载 | 无撤销/重做、PNG 导出硬编码白底无透明选项、压缩无体积对比 |
| `/convert/video-to-gif/` | 视频转 GIF（FFmpeg WASM） | 视频 → GIF | 单文件 / 200MB（提示 500MB） | FPS (5-30)、GIF 宽度 | **重大 Bug：`ResultPanel` 不渲染 `image/gif` 预览**；且 `createObjectURL` 每次重渲染泄漏 | 缺起止时间裁剪（Start/End）、缺输入视频预览、缺 `palettegen` 调色板优化（清晰度与体积关键） |

---

## 3. 历史子域仓库功能对照矩阵

对照原则：只读查阅本地历史仓库源码，按 **「主站缺失 / 主站较弱 / 主站更好」** 标注。

### 3.1 `pdftools`（`pdf.toolconv.com`，`/Users/wubin/orca/projects/pdftools`）

> 架构优势：子域已将 24 个工具拆为独立 `*-workspace.tsx`（173–740 行/文件），远低于主站单文件 2,390 行的维护风险。

| 工具 / 组件 | 子域仓库文件路径 | 历史子域能力亮点 | 对照主站结论 |
| --- | --- | --- | --- |
| 通用上传 `FileDropzone` | `src/components/ui/file-dropzone.tsx` | 拖拽悬停态、`maxSizeMB` 校验、**`%PDF-` 文件头魔数校验**、错误提示 | **主站缺失** |
| `organize-pdf` | `src/components/tools/organize-pdf-workspace.tsx` | 逐页渲染缩略图（`scale: 0.3`）、**拖拽重排**、选中/删除单页 | **主站缺失**（主站靠手输页码） |
| `merge-pdf` | `src/components/tools/merge-pdf-workspace.tsx` | **拖拽排序**（含插入位置高亮线）、总页数与总 MB 统计 | **主站较弱**（主站只有上移/下移） |
| `split-pdf` | `src/components/tools/split-pdf-workspace.tsx` | 4 种模式，含 **`every-n`（每 N 页拆一份）** | **主站缺失 `every-n`** |
| `crop-pdf` | `src/components/tools/crop-pdf-workspace.tsx` | Canvas 页面预览 + **可拖拽裁剪框与 8 向手柄** + 应用到全部页开关 | **主站缺失**（主站盲填 pt 数字） |
| `edit-pdf` | `src/components/tools/edit-pdf-workspace.tsx` | 页面预览、点击放置文字、**撤销/重做历史栈（history）**、选中编辑 | **主站缺失**（主站盲拉 X/Y 滑块） |
| `sign-pdf` | `src/components/tools/sign-pdf-workspace.tsx` | **手写画板签名（draw，兼容触摸+鼠标）**、4 种手写字体样式、点击预览放置并拖拽调整 | **主站缺失**（主站无画板与预览） |
| `watermark-pdf` | `src/components/tools/watermark-pdf-workspace.tsx` | **首页实时 Canvas 水印预览** | **主站缺失** |
| `pdf-to-jpg` | `src/components/tools/pdf-to-image.tsx` | 结果页**缩略图网格预览** + 切换显示 + ZIP 打包 | **主站缺失预览**（主站支持单页下载列表这点更好） |
| `heic-to-pdf` | `src/components/tools/heic-to-pdf-workspace.tsx` | 图片列表缩略图预览（同样用 `heic2any` 转 PNG，体积问题两处共有） | **主站缺失缩略图** |
| `compress-pdf` | `src/components/tools/compress-pdf-workspace.tsx` | 与主站算法相同（3 档栅格化，同样缺目标大小） | **主站持平（主站同样有 `0.0%` 截断 Bug）** |
| `ocr-pdf` | `src/components/tools/ocr-pdf-workspace.tsx` | 预留了 `OutputFormat = "pdf-with-text-layer"` 类型，实际仅输出 TXT | **主站持平**（主站结果区可直接预览+复制文本，体验略好） |
| `page-numbers` / `rotate-pdf` / `unlock-pdf` | 对应 `*-workspace.tsx` | 与主站功能接近；子域 `page-numbers` 支持页码格式但同样无预览 | **主站基本持平** |
| `jpg-to-pdf` | `src/components/tools/jpg-to-pdf-workspace.tsx` | 缩略图网格移除按钮；两处都缺拖拽排序 | **主站持平** |
| `pdf-to-word` | `src/components/tools/pdf-to-word-workspace.tsx` | 相同纯文本 DOCX 提取方案 | **主站持平** |
| 离线能力 | `src/components/ui/sw-registration.tsx` | 注册 Service Worker | **主站缺失**（低优先级，需评估缓存一致性） |

### 3.2 `image-tools`（`image.toolconv.com`，`/Users/wubin/orca/projects/image-tools`）

| 工具 / 组件 | 子域仓库文件路径 | 历史子域能力亮点 | 对照主站结论 |
| --- | --- | --- | --- |
| 通用上传 `FileDropzone` | `src/components/ui/FileDropzone.tsx` | 拖拽悬停动画高亮（`isDragging`） | **主站缺失** |
| 通用对比 `ImagePreview` | `src/components/ui/ImagePreview.tsx` | **原图 vs 结果左右并排对比卡片**（带各自体积） | **主站较弱**（上下堆叠且缺对比滑块） |
| `image-compress` | `src/components/tools/ImageCompressor.tsx` | **支持 `multiple` 多图批量选择** + 并排对比预览 | **主站缺失批量与并排对比** |
| `image-crop` | `src/components/tools/ImageCropper.tsx` | **Canvas 可视化拖拽裁剪框** + 比例锁定不越界/不畸变 | **主站缺失**（主站纯数字盲裁且比例计算有 Bug） |
| `image-watermark` | `src/components/tools/WatermarkTool.tsx` | **多图批量水印 + 一键 `downloadAll` ZIP** + 9 宫格位置 | **主站缺失批量与 ZIP**（主站多出颜色与旋转参数，这点**主站更好**） |
| `remove-exif` | `src/components/tools/ExifRemover.tsx` | **多图批量去 EXIF** + 清晰的“工作原理”隐私卡片 | **主站缺失批量** |
| `favicon-generator` | `src/components/tools/FaviconGenerator.tsx` | 生成 `favicon.ico` 条目（注：实际上是 PNG blob 重命名为 `.ico`）+ **一键下载 `favicon-pack.zip`** | **主站缺失 ZIP 与 `.ico` 文件**（若重做应生成合规 ICO 容器而非改后缀） |
| `instagram-grid` | `src/components/tools/InstagramGridMaker.tsx` | **一键下载 `instagram-grid.zip`** | **主站缺失 ZIP**（主站布局多出 2x2 / 2x1 且有编号预览，这点**主站更好**） |
| `image-resize` / `image-rotate` | `ImageResizer.tsx` / `ImageRotator.tsx` | 均为单图；主站 `image-rotate` 多出翻转选项 | **主站略好（但均缺批量）** |
| `screenshot-beautify` | `ScreenshotBeautifier.tsx` | 同样无实时滑块预览 | **主站持平**（主站参数更规整） |

### 3.3 其他历史子域仓库核查
- **`unit-converters`（`unit.toolconv.com`，`/Users/wubin/orca/projects/unit-converters`）**：主仓库目录仅含 `.git`，通过 `git show HEAD:src/components/ConverterTool.tsx` 读取核实：支持一键交换单位（Swap）、实时汇率钩子 `useExchangeRates` 与更新时间标记、换算公式展示与常用对照表。**当前主站 63 条白名单内无单位换算工具**，相关借鉴仅适用于未来所有者决定恢复单位工具时。
- **`audio-tools-recovered`（`audio.toolconv.com`，`/Users/wubin/orca/projects/audio-tools-recovered`）**：仅保存 Vercel 预构建静态产物及 SEO 修补脚本（源码仓库未恢复）；涵盖 7 类音频工具、11 输入 / 8 输出格式、78 个转换对。**当前主站 63 条白名单内无音频工具**。
- **视频 / QR / SVG / 数据 / 开发者类**：经核对 `orca repo list`（20 个仓库），**无对应独立历史子域源码仓库**（标记为「无历史参考」；主站 `lib/media-processing.ts`、`lib/qr-processing.ts`、`lib/data-processing.ts` 已为当前完整实现）。

---

## 4. 核心用户任务端到端走查（静态代码级复盘）

> 说明：本工作区及主仓库均无 `node_modules`，本次只读研究未在本地启动 `next dev` / Chromium 或实跑 Lighthouse，以下卡点均基于源码执行链路与 UI 分支逐行复盘定位。

### 场景 1：「把合同/扫描件 PDF 压到 2MB 以内发邮件」
- **路径**：`/tools/compress-pdf/`
- **卡点**：
  1. 上传前无法校验伪 PDF（`FileDropzone` 无魔数校验）；大文件无大小前置警告。
  2. 仅有「轻度/标准/最大」三档，**没有目标体积（2MB / 5MB / 10MB）**——用户只能反复尝试不同档位。
  3. **严重体验缺陷**：若上传的是纯文字 PDF，压缩后变大时，`lib/pdf-rendering.ts:147` 用 `Math.max(0, ...)` 把负数截断为 **`0.0% smaller`**，误导用户；且页面尺寸直接取渲染像素宽高（1.5x/1.2x），打印尺寸被放大。
  4. 无压缩前后单页清晰度对比预览，无取消按钮。
  5. 若 PDF 是加密的，只能报错，结果/错误区没有直达 `/tools/unlock-pdf/` 的快捷引导。

### 场景 2：「把手机拍的 10 张 HEIC 照片合成体积合理的 PDF」
- **路径**：`/convert/heic-to-pdf/`（及 `/convert/jpg-to-pdf/`）
- **卡点**：
  1. 选择多张 HEIC 后**没有缩略图预览**，也**无法调整顺序**（上移/下移/拖拽都没有），若照片顺序错乱只能全部删掉重选。
  2. 内部强制将 HEIC 解码为**无损 PNG** 再 `embedPng`，10 张手机照片生成的 PDF 动辄 30–80MB，几乎无法发邮件/上传门户。
  3. 在 `/convert/jpg-to-pdf/` 中，元数据宣传支持 WebP，但实际文件选择器直接过滤掉 `.webp`。

### 场景 3：「合并 3 份 PDF → 删除空白页调整页序 → 加中文水印/页码 → 签名」
- **路径**：`/tools/merge-pdf/` → `/tools/organize-pdf/` → `/tools/watermark-pdf/` → `/tools/page-numbers/` → `/tools/sign-pdf/`
- **卡点**：
  1. 每一步完成后必须**下载到桌面 → 重新打开下一个工具页 → 重新上传**（无跨工具内存串联）。
  2. `merge-pdf` 不能拖拽排序。
  3. `organize-pdf` 没有缩略图，用户看不出哪一页是空白页，只能另开 PDF 阅读器对照页码手敲 `1, 3, 2, 5-10`。
  4. `watermark-pdf` 与 `sign-pdf` 输入中文（如「仅限内部使用」「张三」）时，因 `StandardFonts.Helvetica` 不支持 CJK，直接抛出晦涩的 `WinAnsi cannot encode` 错误。
  5. `sign-pdf` 无法手写签名，也无法在页面预览上拖动签名位置，盲选 `bottom-right` 常盖住合同正文。

### 场景 4：「批量把 20 张照片压缩并抹除 GPS/EXIF 后发社交媒体」
- **路径**：`/tools/remove-exif/` → `/tools/image-compress/`（或 `/tools/image-watermark/`）
- **卡点**：
  1. **全部图片工具都不支持批量**，20 张照片要重复上传、处理、下载 40 次！
  2. `remove-exif` 处理完不能直接看到「移除了哪些敏感字段（如 GPS/拍摄时间）」，且无法直接链向压缩。
  3. `image-compress` 没有左右并排对比或拉杆对比，无法判断 65% 质量是否出现明显涂抹/色带；原图本身已很小时仍显示 `0% 更小`。

### 场景 5：「裁一张 16:9 封面图 + 做全套网站 Favicon + 切九宫格」
- **路径**：`/tools/image-crop/`、`/tools/favicon-generator/`、`/tools/instagram-grid/`
- **卡点**：
  1. `image-crop` 纯数字盲裁，点击 `16:9` 预设时竖图/比例计算不居中。
  2. `favicon-generator` 和 `instagram-grid` 都**没有 ZIP 打包下载**，用户需手动点 9–10 次下载；且 Favicon 生成的 HTML 片段引用了未生成的 `/site.webmanifest`。

### 场景 6：「合并 3 个月度的 CSV 报表、去重、查看；对比两份 API JSON；测试正则」
- **路径**：`/tools/csv-merge/`、`csv-remove-duplicates/`、`csv-viewer/`、`json-diff/`、`regex-tester/`、`jwt-decoder/`
- **卡点**：
  1. CSV 三个工具均**不支持上传文件**，更不能选多个 `.csv` 拖拽合并，强迫用户打开大 CSV 全选复制粘贴并用 `---` 分隔！
  2. `json-diff` 和 `regex-tester` 强迫用户在**同一个框里敲 `---` 分隔**，完全不符合直觉。
  3. 所有工具右栏都挂着一个毫无用处的 `Indent (2/4 spaces)` 下拉框。
  4. 输出全是纯文本 `<textarea>`：没有可排序/搜索的表格，没有红绿 diff，没有高亮匹配。

### 场景 7：「从一段 30 秒 MP4 里截 5 秒转成清晰的 GIF」
- **路径**：`/convert/video-to-gif/`
- **卡点**：
  1. **不能裁剪时间段**（必须先把整个 30 秒视频转完，体积巨大且慢）。
  2. 转换完成后**没有 GIF 图片预览**（`ResultPanel` 漏了 `image/gif` 分支），用户必须下载到本地才能知道效果。
  3. 缺少 `palettegen/paletteuse` 调色板优化，画面容易出现颗粒与色带；且存在 `URL.createObjectURL` 渲染泄漏。

### 场景 8：「做一个带品牌 Logo 的 WiFi/链接二维码并导出高清 PNG 印刷」
- **路径**：`/tools/qr-code-with-logo/`、`/tools/wifi-qr-code-generator/`、`/tools/bulk-qr-code-generator/`
- **卡点**：
  1. 单码**只能下载 SVG，没有 PNG 导出**（普通用户发微信/放 PPT/打印海报最需要高清 PNG）。
  2. 上传 Logo 后未自动将纠错级别提高至 `H`（30%），默认的 `M`（15%）在复杂 Logo 遮挡下存在扫码失败风险。
  3. `bulk-qr-code-generator` 虽有极佳的进度条与取消机制，但不支持上传 CSV 文件与导出 PNG。

---

## 5. 分阶段可执行迭代计划（P0 / P1 / P2）

> 每阶段按 1–2 周工程量级规划；工作量等级：`S`（≤1 天）、`M`（2–3 天）、`L`（4–6 天）。  
> 全部迭代仅在现有 **38 个白名单 URL** 内完成，不新增公开路由。

### 阶段一：P0 — 修复真实 Bug、拆分超限文件、止血基础体验（第 1–2 周）

| ID | 工具 / 页面 | 用户问题 | 改进方案 | 参考来源 | SEO / 收录 / AdSense 影响 | 量级 | 验收标准 | 风险与缓解 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P0-1 | 全站上传 `FileDropzone.tsx` | 无拖拽高亮、无大小/格式校验、无 PDF 魔数检测、无键盘焦点态 | 升级共享 `FileDropzone`：支持 `isDragging` 高亮、`maxSizeMB` 前置校验、可选 `%PDF-` 文件头校验、内联错误提示与键盘 Enter/Space 触发 | `pdftools/src/components/ui/file-dropzone.tsx`、`image-tools/src/components/ui/FileDropzone.tsx` | 减少报错跳出，提升可用性信号；零路由变化 | S | 拖入超限文件/伪 PDF 立即提示错误；悬停边框高亮；键盘可聚焦并唤起选择器；单测覆盖校验函数 | 注意仅对 `accept` 含 `.pdf` 时读前 5 字节，避免阻塞非 PDF 场景 |
| P0-2 | 架构底座（4 个超限文件） | `PdfToolWorkspace.tsx`(2390)、`ImageToolWorkspace.tsx`(1253)、`lib/pdf-processing.ts`(1165)、`QrToolWorkspace.tsx`(1078) 超 1000 行上限，后续功能难以安全修改 | 按子工具拆为独立文件与共享 UI（如 `pdf/shared/` + 各 `*Workspace.tsx`、`image/` 子组件、`qr/` 子组件、`lib/pdf/` 模块），不改业务行为 | `pdftools/src/components/tools/`（173–740 行/文件结构） | 纯重构，同时降低单路由 JS 分片体积，利好 CWV/INP | L | 每个源码文件严格 `≤1000` 行；`npm run lint`、`npx tsx --test`、构建及现有白名单验证脚本全绿 | 回归范围大：拆分与行为修复分提交执行，不混改逻辑 |
| P0-3 | `/tools/compress-pdf/` | 压缩变大时误显 `0.0% smaller`；输出 PDF 页面尺寸按渲染像素放大影响打印 | 修复 `lib/pdf-rendering.ts`：保留原始页宽高（points）绘制压缩后位图；真实显示体积增减（变大时标黄警示「体积增加 X%，建议保留原文件或切更强档」）；加密报错附 `/tools/unlock-pdf/` 入口。**避开 `Desge/benchmark-ui` 已修的文案与基准表** | 代码审计（`lib/pdf-rendering.ts:147`） | 消除误导性输出，直接降低负面体验与投诉 | S | 纯文字小 PDF 压缩变大时明确显示「增大 X%」警告；A4 输入输出保持 ~595×842pt；补单元测试 | 与 `Desge/benchmark-ui` 合并时注意 `data/` 无冲突 |
| P0-4 | `/convert/video-to-gif/` | 无 GIF 结果预览、`URL.createObjectURL` 内存泄漏、不能截取片段导致转换极慢且体积失控 | 修复 `MediaToolWorkspace`：`ResultPanel` 增加 `image/gif` 的 `<img>` 预览并统一 `useEffect` 创建/销毁 ObjectURL；为 `video-to-gif` 补充 Start/End 时间裁剪参数（复用现有 `video-trim` 参数模式） | 代码审计（`MediaToolWorkspace.tsx:283`、`lib/media-processing.ts:227`） | 核心转换页完成率显著提升；零新增 URL | M | 转换完成页面直接播放 GIF 预览；DevTools Memory 连续转 3 次无 blob 泄漏；支持指定 0–5s 导出 GIF | FFmpeg `-ss` 放 `-i` 前做快速定位；注意结束时间 > 开始时间校验 |
| P0-5 | 元数据与文案一致性（13 处） | 承诺支持 WebP/GIF/ICO/CSV 上传/PNG 输出但实际不支持，造成欺骗感与 AdSense 低质风险 | 逐项核对并对齐 `data/tool-content.*.ts`：`jpg-to-pdf` 实际放开 WebP（或 Canvas 转 PNG/JPG）；其余未实装能力（如 `pdf-to-word` 的 `.doc`、`ocr-pdf` 的 `pdf` 输出、`svg-editor` 图片上传）在 P0 先**诚实收敛元数据描述**并补齐 5 个工具缺失的 `maxFileSize`/`inputFormats` | 本计划 §2 审计结果 | 显著提升 E-E-A-T（经验/专业/权威/可信度）与 AdSense 审核合规性 | S | 38 个白名单工具页侧栏「格式支持」「最大文件」100% 与代码真实行为一致；`verify:seo`/`verify:internal-links` 通过 | 对 `jpg-to-pdf` 放开 WebP 时需测试 Safari/Firefox 兼容性 |
| P0-6 | `/tools/qr-code-with-logo/`、`/tools/wifi-qr-code-generator/` | 单码仅下载 SVG（缺 PNG）；上传 Logo 后默认 `M` 纠错易扫不出；Logo 衬底硬编码 `#fff` | `QrToolWorkspace` 增加 PNG 导出（512/1024/2048px 切换，SVG→Canvas 渲染）；上传 Logo 时自动将纠错切到 `H`（并允许用户手动改回但显示风险警告）；Logo 衬底跟随 `design.background`；WiFi 密码加显示/隐藏 | `lib/qr-processing.ts:427` | 高频刚需体验补齐，提高分享与打印转化 | M | 带 Logo 二维码导出 1024px PNG 可被手机稳定扫描；切换深色背景衬底协调；补 `qr-processing` 单测 | 高分辨率 PNG 渲染异步执行避免卡 UI |
| P0-7 | `DataToolWorkspace`（7 个白名单工具） | 全工具错挂无用 `Indent` 下拉；`json-diff`/`regex-tester` 强迫单框敲 `---`；CSV 工具无文件上传 | 移除无关控制项（`Indent` 仅保留 JSON/YAML/XML）；为 `json-diff` 改为左右双栏输入；为 `regex-tester` 拆分为 Pattern / Flags / Test String 独立输入；为 `csv-viewer`/`csv-merge`/`csv-remove-duplicates` 补 `FileDropzone` 文件导入（`csv-merge` 支持多文件上传） | 代码审计（`DataToolWorkspace.tsx`、`lib/data-processing.ts`） | 开发者工具交互回归正常标准，停留时长与复访率显著提升 | M | `csv-merge` 可一次拖入 2+ 个 `.csv` 直接合并；`json-diff`/`regex-tester` 无需手敲 `---`；无关工具不显示 Indent；补单测 | 保留原 `processDataTool` 兼容以免破坏现有单测 |
| P0-8 | PDF 汉字报错友好化 & `unlock-pdf` 小修 | 水印/标注/文字签名输入中文直接抛 `WinAnsi cannot encode`；`unlock-pdf` `.trim()` 误删首尾空格密码 | 在 `watermark-pdf`/`edit-pdf`/`sign-pdf`/`page-numbers` 提交流程前检测非 WinAnsi 字符，给出清晰中文/英文提示（「内置标准字体暂不支持中文/CJK，请使用英文或改用图片签名/水印」）；移除 `unlockPdfFile` 对密码的 `.trim()` | `lib/pdf-processing.ts:540,737,1154` | 避免用户遇到晦涩底层异常；为 P2 完整 CJK 字体方案过渡 | S | 输入中文立即显示可读指导而非堆栈/英文编码错误；含前导空格密码可正确传给解密器；补单测 | 仅校验与提示，不额外增加包体积 |
| P0-9 | `favicon-generator`、`instagram-grid`、`heic-to-pdf` | Favicon/九宫格缺 ZIP 下载；Favicon 缺真 `.ico` 与 `site.webmanifest`；HEIC 强制转 PNG 体积暴涨 | 为 `favicon-generator` 与 `instagram-grid` 复用 `jszip`（已安装）增加「打包下载 ZIP」；Favicon 补生成 `site.webmanifest` 与合规 ICO 容器（或移除误导性引用并明确 PNG 打包）；`heic-to-pdf` 增加输出编码选项（默认 JPG 85% 质量，可选 PNG 无损） | `image-tools/src/components/tools/FaviconGenerator.tsx`、`InstagramGridMaker.tsx`、`lib/pdf-rendering.ts:240` | 解决下载 10 次和 PDF 暴涨痛点；无新增依赖 | M | 九宫格/Favicon 一键下载完整 ZIP；HTML snippet 引用的文件均在 ZIP 内；10 张 HEIC 转 JPG-PDF 体积较 PNG 模式明显减小 | 浏览器 `heic2any` 解码较慢，需保留进度显示并标注预计耗时 |

### 阶段二：P1 — 找回历史子域核心交互（可视化、拖拽、批量、对比）（第 3–4 周）

| ID | 工具 / 页面 | 用户问题 | 改进方案 | 参考来源 | SEO / 收录 / AdSense 影响 | 量级 | 验收标准 | 风险与缓解 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P1-1 | `/tools/organize-pdf/`、`/tools/merge-pdf/`、`/convert/jpg-to-pdf/`、`/convert/heic-to-pdf/` | 整理页靠手输页码盲操；合并与图片转 PDF 列表无拖拽排序，HEIC 无缩略图 | 抽象复用缩略图网格 + HTML5/指针拖拽排序组件：为 `organize-pdf` 补逐页缩略图、拖拽重排、单页删除/旋转并同步回页码框；为 `merge-pdf`/`jpg-to-pdf`/`heic-to-pdf` 补拖拽排序与缩略图（大 PDF 懒加载缩略图） | `pdftools/.../organize-pdf-workspace.tsx`、`merge-pdf-workspace.tsx`、`heic-to-pdf-workspace.tsx` | **核心竞争力恢复**，大幅提高页面停留与任务完成率 | L | 50 页以内 PDF 流畅拖拽重排、删页、导出顺序准确；手机端支持上/下移按钮兜底触控拖拽；无主线程长时间冻结 | 大 PDF（>50 页）采用 `IntersectionObserver` 分批渲染缩略图防止爆内存 |
| P1-2 | `/tools/sign-pdf/` | 缺手写画板签名，无法在页面预览上拖动定位 | 增加「手写画板（Draw）」Tab（支持鼠标与触摸屏、清空/笔触粗细/颜色）、4 种手写字体预览（Type）、PDF 首页/指定页预览点击放置与拖拽移动调整大小 | `pdftools/src/components/tools/sign-pdf-workspace.tsx` | 显著增强合同签署场景完成率，高价值搜索词转化页 | L | 手机触摸手写流畅、可拖拽放置到预览页任意位置并准确映射到 PDF 坐标导出 | 注意 `pdf-lib` Y 轴原点在左下角与 Canvas 左上角的换算测试 |
| P1-3 | `/tools/crop-pdf/`、`/tools/image-crop/` | 双方均为纯数字盲裁；`image-crop` 比例预设逻辑有竖图错位 Bug | 打造可视化拖拽裁剪框（8 向手柄 + 移动 + 实时同步数值输入框）；`crop-pdf` 支持「仅当前页 / 应用到全部页」；修复 `image-crop` 比例预设为居中最大内接矩形 | `pdftools/.../crop-pdf-workspace.tsx`、`image-tools/.../ImageCropper.tsx` | 直接消除盲裁体验差评，提升移动端与桌面端可用性 | L | 拖动四角/边框实时更新框与输出尺寸；`image-crop` 竖图点 `16:9` 居中无越界；导出的 PDF/图片与框选完全一致 | 移动端需设 `touch-action: none` 防拖拽误触发页面滚动 |
| P1-4 | `/tools/watermark-pdf/`、`/tools/page-numbers/`、`/tools/edit-pdf/` | 全部盲调参数无法预览效果；`edit-pdf` 无撤销/重做 | 为 3 个工具增加首页/指定页实时 Canvas 叠层预览（防抖绘制）；`edit-pdf` 支持点击预览定位文字与撤销/重做栈；`page-numbers` 补「跳过首页 / 起始页」 | `pdftools/.../watermark-pdf-workspace.tsx`、`edit-pdf-workspace.tsx` | 显著降低反复重生成试错次数 | L | 改透明度/角度/位置 200ms 内可见叠层效果；`page-numbers` 跳过封面从第 2 页编为 1；`edit-pdf` 支持撤销/重做 | 高分辨率渲染耗内存，预览使用 `scale: 1.0` 缓存背景图 |
| P1-5 | 图片族批量化与实时对比（`image-compress`/`resize`/`rotate`/`remove-exif`/`watermark`/`screenshot-beautify`） | 5 个高频图片工具仅支持单张处理；压缩无前后对比；水印/截图美化调参数无实时预览 | 复用批量处理队列（含进度条、单张/ZIP 下载、取消按钮）覆盖上述 5 个工具；`image-compress` 增加**原图 vs 结果左右并排/拉杆对比**与变大警示（同 P0-3）；`remove-exif` 读取并展示被剥离的元数据摘要；`image-watermark`/`screenshot-beautify` 加实时预览 | `image-tools/.../ImageCompressor.tsx`、`WatermarkTool.tsx`、`ExifRemover.tsx`、`ImagePreview.tsx` | **直接弥补主站相较已下线子域的最大短板**，提升多图高频回访 | L | 一次性拖入 10 张照片可批量处理并打包 ZIP；压缩结果支持拉杆对比与准确增减比例显示；调水印/背景实时刷新预览 | 批量 50MB×N 易爆内存，需按张串行处理并及时 `revokeObjectURL` |
| P1-6 | `/convert/pdf-to-jpg/`、`/tools/split-pdf/` | 转图无缩略图预览与页码范围；拆分缺 `every-n` | `pdf-to-jpg` 增加页码范围过滤、结果缩略图网格与勾选导出（单独或 ZIP）；`split-pdf` 增加 `every-n` 模式（每 N 页拆一份） | `pdftools/.../pdf-to-image.tsx`、`split-pdf-workspace.tsx` | 完善高频 PDF 转换工具闭环 | M | `pdf-to-jpg` 可只转 `1-3` 页并网格预览结果；`split-pdf` 每 2 页拆 10 页 PDF 生成 5 个文件 ZIP | 缩略图使用低分辨率副本避免占用双倍内存 |
| P1-7 | 数据/开发者可视化输出（`csv-viewer`/`csv-remove-duplicates`/`json-diff`/`regex-tester`/`jwt-decoder`） | 全为纯文本 `<textarea>`，缺少表格/Diff/高亮/可读时间 | `csv-viewer` 渲染真 HTML 表格（分页+关键词搜索+列排序）；`csv-remove-duplicates` 支持选择按哪些列去重并显示重复行计数；`json-diff` 红绿差异视图；`regex-tester` 实时高亮匹配与捕获组列表；`jwt-decoder` 输入即解码 + `iat`/`exp`/`nbf` 本地时间转换与倒计时 | 行业最佳实践（无历史子域仓库） | 提高开发者工具留存与书签收藏率；利于长尾口碑传播 | L | 1,000 行 CSV 表格流畅搜索与分页；JWT 贴入自动解码并标出过期/剩余时长；正则输入即时高亮；补单测 | 大 CSV（>10,000 行）强制分页渲染（每页 50–100 行）防卡死 |

### 阶段三：P2 — 工作流串联、目标体积、进阶能力与效率打磨（第 5–6 周）

| ID | 工具 / 页面 | 用户问题 | 改进方案 | 参考来源 | SEO / 收录 / AdSense 影响 | 量级 | 验收标准 | 风险与缓解 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| P2-1 | `/tools/compress-pdf/`、`/tools/image-compress/` | 用户核心诉求常为「压到 2MB / 200KB 以内」而非猜质量百分比 | 增加「目标文件大小」模式：自动二分迭代质量/缩放参数（上限 5–6 轮）逼近目标体积；若已达下限仍超目标，明确提示原因与降尺寸建议 | 真实用户场景（无历史仓库实现） | 强差异化实用卖点，直接提升「compress pdf under 2mb」等指南关联转化 | M | 扫描件 PDF 设定 2MB 目标可自动收敛至 ≤2MB（或给出清晰不可达说明）；图片设定 200KB 亦然 | 多轮栅格化耗时长，需显示轮次进度与取消按钮 |
| P2-2 | 跨工具工作流串联 | 完成「解锁→压缩→合并→加页码→签名」或「去 EXIF→压缩」需反复下载再上传 | 构建轻量的客户端内存级交接 Store（仅内存暂存 Blob，不上传、不持久化敏感文件）：结果区提供 2–3 个「继续处理」白名单工具按钮（如合并后→压缩/加页码；去 EXIF 后→压缩/加水印） | 产品体验设计 | 增加站内多工具访问深度与页面浏览量（Pages/Session，直接利于 AdSense 收益） | M | 合并 PDF 后点「继续压缩」自动携带合并结果进入 `/tools/compress-pdf/` 无需重新上传；刷新页面自动清空 | 严格仅链白名单路由；注意大 Blob 及时释放避免内存驻留 |
| P2-3 | `/convert/video-to-gif/` | 单遍 GIF 编码易出现噪点与色带、文件偏大；无输入视频预览 | 增加「高质量调色板（palettegen + paletteuse）」开关与输出体积预估提示；增加输入 `<video>` 播放器便于直观选择起止时间 | FFmpeg 行业最佳实践 | 提升视频转 GIF 口碑与画质竞争力 | M | 开启调色板后渐变画面色带明显改善；可直接拖进度条辅助填起止秒数 | 双遍编码耗时约为单遍 2 倍，需清晰提示与保留取消按钮 |
| P2-4 | PDF CJK 字体与 `ocr-pdf` 进阶 | 中文水印/页码/签名/标注无法渲染；OCR 缺取消按钮 | ① 在所有者批准包体预算后，为 PDF 文本类工具接入按需懒加载的轻量子集/字体方案（或先通过 Canvas 将文字渲染为透明 PNG 叠加层写入 PDF，零外部字体依赖！）；② 为 `ocr-pdf` 补取消按钮（`worker.terminate()`）及图片直传 OCR | 架构评估（Canvas 贴图方案纯浏览器端零网络请求） | 极大改善中文与多语言文字场景可用性 | M/L | 中文水印/签名/标注不再报错且清晰导出（需注记贴图文字不可选中）；OCR 运行中可随时中止释放内存 | 若采用 Canvas 贴图仅影响标注图层，不破坏原 PDF 矢量正文 |
| P2-5 | 偏好记忆、粘贴与取消基础设施 | 每次刷新都要重设格式/分辨率/DPI；长任务无法中止；仅 QR 扫描支持粘贴 | 使用 `localStorage` 仅保存非敏感工具偏好（如输出格式、分辨率、水印透明度、DPI）与最近使用工具（首页/工具页轻量展示）；将 `Ctrl/Cmd+V` 粘贴图片拓展至图片压缩/裁剪/水印/截图美化；统一长任务取消机制 | `QrToolWorkspace.tsx` 既有粘贴与取消模式 | 提升老用户回访效率与隐私安全感（不存任何文件内容） | S/M | 刷新后保留上次选的 JPEG/WebP 与 2x 分辨率；截图后在图片压缩页直接 `Cmd+V` 可加载 | 严格禁止在 `localStorage` 保存文件内容、密码或 JWT 等敏感数据 |
| P2-6 | `/tools/svg-editor/`、`/tools/bulk-qr-code-generator/` | SVG 缺撤销/重做、透明导出与压缩比；批量 QR 缺 CSV 上传与 PNG 导出 | `svg-editor` 补撤销/重做、透明/白底 PNG 导出切换、压缩前后字节统计；`bulk-qr-code-generator` 补 CSV 文件上传与可选 PNG/SVG、尺寸选择 | 无历史仓库 | 完善长尾工具完成度 | M | SVG 可导出透明底 PNG 并撤销编辑；批量 QR 支持拖入 `.csv` 导出 PNG ZIP | 控制 PNG 批量渲染时分批 `requestAnimationFrame` 让出主线程 |
| P2-7 | 移动端触控与性能门禁回归 | 大文件/长任务/小屏表格与预览易抖动或溢出 | 统一检查 38 个工具页在 390px 视口下的无横向溢出、≥44px 触控目标、大文件内存保护提示；结合 `next build` + Lighthouse `--no-proxy-server` 建立性能与 CWV（LCP/INP/CLS）回归基线 | `3f8c328` 性能优化基线 | 守住移动端 CWV，保障收录与广告体验 | M | 390px 视口零横向滚动条；桌面/移动 Lighthouse 性能与无障碍达标 | 若部分工具（OCR/FFmpeg）含大 WASM，确保仅点击触发时按需加载 |

---

## 6. 需要所有者决定的事项

以下决策涉及**白名单 URL 变更、跨子域战略定位、包体/架构取舍或变现合规**，本计划不擅自决定：

1. **是否恢复/放行白名单外的工具族（涉及 Worker 白名单与 sitemap 变更）**
   - 现状：主站全量注册表有 148 个工具，但排毒恢复期仅放行 38 个。
   - **单位换算（10 个）**：`unit.toolconv.com` 是历史真实流量最高子域（约 1,350 pv），目前仍独立运行。建议在主站 GSC 收录率明显改善前**不要**迁入或新开 10+ URL，维持独立或待二期评估。
   - **音频工具（7 个）**：`audio.toolconv.com` 源码已缺失（仅有预构建恢复包），30 天 150 pv 中 130 来自中国（需核实是否自然流量）。是否后续把音频工具（代码已在主站 `lib/media-processing.ts`）纳入主站白名单？
   - **其他高价值单工具**（代码均已在主站）：`protect-pdf`（与 `unlock-pdf` 成对）、`pdf-to-png`、`pdf-to-text`、`image-converter`（若与已下线 `image.toolconv.com` 整合）、`image-base64`、`image-color-palette`、`qr-code-scanner`、`barcode-generator`、`gs1-check-digit-calculator`（12-18 流量记录曾出现访问）。**建议**：排毒期结束且 GSC 索引率稳定后再逐批解锁（每批 3–5 页，同步 Worker 白名单与 sitemap）。

2. **跨子域规范归属与蚕食治理**
   - 据 `261223-all-sites-seo-scan.md`：`pdf.toolconv.com`、`image.toolconv.com`（12-18 记录下线但 12-23 仍 200）、`flashpic.top`、`tile.toolconv.com` 与主站定位交叉（pdf↔根站 9 页重复、pdf↔image 49 页重复）。需确认长期架构：是彻底收拢到 `toolconv.com` 主域并 301/410 子域重复页，还是按主题分工保持独立？

3. **OCR 与 PDF 中文文本能力的技术路线**
   - `ocr-pdf`：是否投入开发「客户端合成双层可搜索 PDF」（需引入文字层定位与字体，开发量 L 且包体增重），还是先诚实定位为「扫描 PDF 提取文本（TXT/复制）」，同时支持图片直传 OCR？
   - PDF 中文水印/标注/文字签名：是否接受 P2-4 的「Canvas 透明贴图方案」（纯浏览器端、零外部字体下载、兼容所有 CJK/Emoji，但写入文字不可选中），还是自托管 CJK 字体子集（增加数 MB 静态资源）？

4. **AdSense 接入与工具首屏规范**
   - 后续接入 AdSense 时，建议确认广告位**不得**置于标题与工具工作区核心操作按钮之间、不得遮挡移动端预览/下载按钮，优先放在工具结果下方与说明/FAQ 段落间隙，避免影响核心工具完成率与误点处罚。

5. **离线 PWA（Service Worker）取舍**
   - `pdftools` 子域曾注册 Service Worker，主站目前未启用。因主站处于 Cloudflare Worker 排毒/静态资源频繁变更期，建议**暂不启用**，待白名单和工具架构稳定后再评估。

---

## 7. 未能验证的缺口（P0 执行后更新）

以下记录早期静态规划阶段的限制及后续仍待补齐项：

1. **已补齐（P0 阶段，见 §8）**：已完成依赖安装（`npm ci`）、`tsc --noEmit`、109/109 单测、`next build`、`verify:seo`、`verify:internal-links`、12 路由 headless Chrome 桌面/移动端（390px）实测与 3 路由 Lighthouse（`--no-proxy-server`）。
2. **仍待实测**：真实大文件（50–200MB）内存峰值、真实 iOS/Android 触摸手写/拖拽与多款真机扫码验证（待 P1/P2 与实机测试补齐）。
3. **部分历史仓库完整性限制**：
   - `unit-converters` 主目录无检出文件，仅通过 `git show HEAD:...` 读取核心 `ConverterTool.tsx`。
   - `audio-tools-recovered` 无 Next.js 源码，仅基于预构建产出与 README/修补脚本盘点。
   - 视频 / QR / SVG / 数据工具在 `orca repo list` 中无对应独立历史子域仓库，均标记「无历史参考」。
4. **线上细粒度行为数据缺失**：现有 `261218` 流量报告为站点级聚合（按 10 取整），缺少主站 38 个工具页各自的工具完成率、报错率、设备占比与 GSC 逐页曝光/点击明细；P0 上线后建议结合站内既有 `components/monitoring/` 埋点口径（不收集文件内容/敏感数据）核对核心工具真实使用分布，再微调 P1/P2 顺序。

---

## 8. P0 实施记录与验证结果（2026-12-25）

> 分支：`feat/toolconv-root-p0`（基于 `origin/main` @ `e2146fc`）。严守 63 条白名单与零新 npm 依赖红线，`data/routing-whitelist.ts`、`public/sitemap.xml`（63 locs）、`public/robots.txt` 零改动。

### 8.1 阶段 A：复现与核对结论
- **基线核对**：本地 `main` 停在 `7a71ecd`，`origin/main` 为 `e2146fc`（已包含 `Desge/benchmark-ui` `c060891` 的文案修复与 `BenchmarkSection`），故从 `origin/main` 切出 `feat/toolconv-root-p0`。
- **实锤复现**：
  - P0-1：`FileDropzone.tsx`（41 行）无拖拽高亮、无 `maxSizeMB` 校验、无 `%PDF-` 魔数校验、无键盘触发。
  - P0-2：4 个业务源码文件超 1000 行（`PdfToolWorkspace.tsx` 2390、`ImageToolWorkspace.tsx` 1253、`lib/pdf-processing.ts` 1165、`QrToolWorkspace.tsx` 1078）；另有 2 个未触及的数据文件超限（`data/tools-registry.ts` 1662、`data/tool-content.calc.ts` 1183）。
  - P0-3：`lib/pdf-rendering.ts:150` 使用 `Math.max(0, ...)` 截断变大百分比，且输出页尺寸直接取渲染像素宽高；加密报错无 `/tools/unlock-pdf/` 入口。
  - P0-4：`MediaToolWorkspace.tsx` 的 `ResultPanel` 漏渲染 `image/gif`，直接内联调用 `URL.createObjectURL` 泄漏，且 `video-to-gif` 无起止时间裁剪参数。
  - P0-5：38 个白名单工具存在 13 处格式不一致与 5 处缺失 `maxFileSize`（`jwt-decoder` 另缺 `inputFormats`/`outputFormats`）。
  - P0-6：`QrGeneratorTool` 无 PNG 下载、WiFi 密码无显隐切换、`renderSvg` 硬编码 Logo 衬底 `#fff`。
  - P0-7：`DataToolWorkspace` 全工具错挂 `Indent` 下拉、`json-diff`/`regex-tester` 单框手敲 `---`、CSV 工具无文件上传。
  - P0-8：水印/编辑/签名无非 WinAnsi/CJK 前置检测；`unlockPdfFile` 对密码执行 `.trim()`。
  - P0-9：`favicon-generator`/`instagram-grid` 无 ZIP 下载、无真 `.ico` 与 `site.webmanifest`；`heic-to-pdf` 强制无损 PNG。
- **与初判的细微差异**：
  - `lib/qr-processing.ts:395` 原先在渲染层已强制 `logoDataUrl ? "H" : design.errorCorrectionLevel`，UI 下拉未同步切至 `H` 且未支持「用户手动改回并警示」；P0-6 已修正为上传 Logo 自动切 `H`，手动改回时在 UI 与 `warnings` 均发出风险警示。
  - `csv-viewer` 实际输出为 Markdown 表格 `csv-preview.md`（非 `.txt`），P0-5 已诚实标注为 `outputFormats: ["md"]`。
  - 额外发现：`EditPdfTool` 与 `SignPdfTool` 在中文 locale 下默认文字为「已确认」「你的姓名」，开箱点击即触发 WinAnsi 报错；P0-8 已改为英文默认值并提供双语提示。

### 8.2 阶段 B：拆分重构行数对比（纯重构提交 `57d89df`）
- `lib/pdf-processing.ts`：1165 → 71（最终行数）｜子模块：`lib/pdf/types.ts` (266)、`pages.ts` (224)、`annotate.ts` (221)、`office.ts` (423)、`security.ts` (42)、`utils.ts` (123)
- `components/tools/qr/QrToolWorkspace.tsx`：1078 → 26｜子模块：`shared.tsx` (90)、`QrGeneratorTool.tsx` (408)、`BulkQrTool.tsx` (146)、`ScannerTool.tsx` (183)、`BarcodeTools.tsx` (382)
- `components/tools/image/ImageToolWorkspace.tsx`：1253 → 782｜子模块：`shared.ts` (72)、`ImageCollageTool.tsx` (268)、`ImageResultPanels.tsx` (324)
- `components/tools/pdf/PdfToolWorkspace.tsx`：2390 → 59｜子模块：`shared.tsx` (437)、`PdfPageTools.tsx` (601)、`PdfAnnotateTools.tsx` (579)、`PdfConvertTools.tsx` (844)、`PdfSecurityTools.tsx` (196)
- 保留 4 个原入口文件作为 barrel/dispatcher，确保 `scripts/verify-migration.ts` 与现有引用零破坏；改动涉及的所有文件均 ≤844 行。

### 8.3 阶段 C：P0-1 ~ P0-9 完成状态与提交列表
| ID | 状态 | 提交哈希 | 说明 |
| --- | --- | --- | --- |
| P0-2 | ✅ 完成 | `57d89df` | 纯重构拆分 4 个超 1000 行文件，不改业务行为 |
| P0-1 | ✅ 完成 | `1f3552f` | 升级 `FileDropzone`（`isDragging`、`maxSizeMB`、`%PDF-` 魔数校验、键盘触发、双语内联错误）+ `lib/file-validation.test.ts` |
| P0-3 | ✅ 完成 | `94af7bd` | `compress-pdf` 保留原 PDF 页面 points 尺寸、真实显示体积增减（变大标黄警示）、加密报错附 `/tools/unlock-pdf/` 入口 + `lib/pdf-rendering.test.ts` |
| P0-8 | ✅ 完成 | `716bc58` | `watermark-pdf`/`edit-pdf`/`sign-pdf` 非 WinAnsi/CJK 前置检测与双语指引、`unlock-pdf` 移除密码 `.trim()` + 单测 |
| P0-4 | ✅ 完成 | `92319a0` | `video-to-gif` 补 `image/gif` 预览、`useEffect` 回收 ObjectURL、可选 Start/End 时间裁剪与校验 + 单测 |
| P0-6 | ✅ 完成 | `6525d83` | QR PNG 导出（512/1024/2048px 异步渲染）、上传 Logo 自动升 `H` 且手动改回警示、衬底跟随背景色、WiFi 密码显隐 + 单测 |
| P0-7 | ✅ 完成 | `397e8d8` | `Indent` 仅在生效工具展示、`json-diff` 左右双栏、`regex-tester` 独立输入、3 个 CSV 工具接入 `FileDropzone`（`csv-merge` 多文件导入）+ 单测 |
| P0-9 | ✅ 完成 | `6e637dd` | `favicon-generator`/`instagram-grid` 复用 `jszip` 一键 ZIP、`favicon.ico` 合规二进制容器与 `site.webmanifest`（HTML 引用文件 100% 在包内）、`heic-to-pdf` 默认 JPG 85% / 可选 PNG + 单测 |
| P0-5 | ✅ 完成 | `a0e5e84` | `jpg-to-pdf` 实装浏览器端 WebP→PNG 嵌入；其余 38 个白名单工具 `inputFormats`/`outputFormats`/`maxFileSize` 全部诚实对齐（缺项 0） |
| 布局修复 | ✅ 完成 | `462f028` | 浏览器验收检出移动端 390px 横向溢出，补 `ToolDetailPageContent.tsx` 网格主列 `min-w-0` 与 `QrGeneratorTool.tsx` 文件输入约束 |

### 8.4 阶段 D：门禁、浏览器验收与 Lighthouse 实测
- **静态检查与构建**：`npm run lint` (`tsc --noEmit`) 通过；`npx tsx --test lib/*.test.ts` **109/109 通过**；`npm run build` 461/461 页面通过。
- **SEO 与白名单门禁**：`verify:seo`（20 英文 + 5 中文 + 分类采样）通过；`verify:internal-links`（148 工具，无孤儿页）通过；`public/sitemap.xml` 严格 **63 个 `<loc>`**；`data/routing-whitelist.ts`、`public/sitemap.xml`、`public/robots.txt` 与 `origin/main` 零差异。
- **本地无头 Chrome（1280px 桌面 + 390px 移动）12 路由实测**：全部 12/12 通过（`BenchmarkSection` 完好、伪 PDF 拦截、中文水印警示、时间裁剪输入、PNG 尺寸按钮、WiFi 密码切换、CSV 多文件导入、JSON 双栏、正则拆分、HEIC 编码选项）；修复 `462f028` 后 12 路由在 390px 下均 `scrollWidth === 390`、零 console error、零 pageerror、零 hydration warning。
- **Lighthouse（`--no-proxy-server`）**：
  - `/tools/compress-pdf/`：Perf 100 / A11y 100 / SEO 100 / LCP 0.9s / CLS 0 / TBT 0ms
  - `/tools/qr-code-with-logo/`：Perf 100 / A11y 100 / SEO 100 / LCP 0.8s / CLS 0 / TBT 0ms
  - `/convert/video-to-gif/`：Perf 100 / A11y 100 / SEO 100 / LCP 0.8s / CLS 0 / TBT 0ms
- **关键截图（临时目录，未提交仓库）**：`/tmp/toolconv-p0-verify/{compress-pdf,qr-logo,video-to-gif,watermark-cjk}-desktop.png`

### 8.5 P1/P2 整合收口、P2-2/P2-5/P2-7 与全量验收（2026-12-25）

> 整合分支：`feat/toolconv-root-p1p2`（基于 `origin/feat/toolconv-root-p0` @ `cd87ad2`）。严守 63 条白名单、零新 npm 依赖与纯浏览器端本地处理红线；现阶段**暂不考虑 AdSense 广告位**。

#### 三条轨道分支合入明细（均零冲突 `--no-ff`）
| 合并提交 | 来源分支 | 轨道提交 | 范围 |
| --- | --- | --- | --- |
| `7dc5a8d` | `origin/feat/toolconv-root-p1p2-pdf` | `826f91f`, `a49de99`, `cfb6ae2`, `66b0daa` | PDF 几何/目标体积/透明贴图/缩略图拖拽/签名画板/OCR 取消与图片直传 |
| `216765a` | `origin/feat/toolconv-root-p1p2-media-img` | `1426ec1`, `7f21809`, `02e1aa8` | 图片可视化裁剪/批量/对比/EXIF/目标体积、`video-to-gif` 双遍调色板、SVG 与批量 QR |
| `7522cda` | `origin/feat/toolconv-root-p1p2-data` | `7fabc77`, `ae1b18e`, `edbf6a5` | `csv-viewer` 表格、`csv-remove-duplicates`、`json-diff`、`regex-tester`、`jwt-decoder` |

#### P1-1 ~ P1-7 与 P2-1 ~ P2-7 完成状态
| ID | 状态 | 主要提交 | 说明 |
| --- | --- | --- | --- |
| P1-1 | ✅ 完成 | `cfb6ae2` | `organize-pdf` 缩略图懒渲染、拖拽排序与旋转删页同步 |
| P1-2 | ✅ 完成 | `a49de99` | `sign-pdf` 手写画板、4 字体输入、拖拽定位 |
| P1-3 | ✅ 完成 | `a49de99`, `1426ec1` | `crop-pdf` 8 手柄拖拽裁剪/单页；`image-crop` 可视化裁剪与居中 16:9 |
| P1-4 | ✅ 完成 | `cfb6ae2` | `watermark-pdf`/`edit-pdf`/`page-numbers` 实时预览、撤销重做、跳过首页 |
| P1-5 | ✅ 完成 | `1426ec1` | `image-compress` 批量队列/拉杆对比、`remove-exif` EXIF 摘要、`screenshot-beautify` 实时预览 |
| P1-6 | ✅ 完成 | `a49de99`, `cfb6ae2` | `ocr-pdf` 取消与图片直传；`split-pdf` (`every-n`)、`pdf-to-jpg` 范围/缩略图/勾选导出 |
| P1-7 | ✅ 完成 | `7fabc77`, `ae1b18e`, `edbf6a5` | `csv-viewer` 表格、`csv-remove-duplicates` 按列去重统计、`json-diff` 红绿高亮、`regex-tester` 捕获组高亮、`jwt-decoder` 自动解码/倒计时/Claim 说明 |
| P2-1 | ✅ 完成 | `a49de99`, `1426ec1` | `compress-pdf`（MB 二分迭代 + 取消）与 `image-compress`（KB 目标体积 + 取消） |
| P2-2 | ✅ 完成 | `a2807cc` | 纯内存 `lib/tool-handoff.ts`（零持久化，单次 `consumeHandoff()`）+ PDF/图片继续处理链路与 `HandoffBanner` + 单测 |
| P2-3 | ✅ 完成 | `7f21809` | `video-to-gif` `palettegen` 双遍调色板高质量模式与输入视频预览 |
| P2-4 | ✅ 完成 | `826f91f`, `cfb6ae2`, `66b0daa` | 非 Latin/CJK 透明 PNG 贴图叠层与明确提示 + 单测 |
| P2-5 | ✅ 完成 | `50a348b` | `lib/tool-preferences.ts` 非敏感白名单偏好记忆（`localStorage` 异常静默降级）、`RecentToolsCard`、`useImagePaste` 全局图片粘贴、长任务取消按钮一致性确认 + 单测 |
| P2-6 | ✅ 完成 | `02e1aa8` | `svg-editor` 撤销重做/透明 PNG/字节统计；`bulk-qr-code-generator` `.csv/.txt` 导入与 `svg/png/zip` 输出 |
| 元数据同步 | ✅ 完成 | `94c7bd7` | 同步 `data/tool-content.*.ts` 双语侧栏格式/大小/功能描述与真实代码 100% 一致 |
| 布局修复 | ✅ 完成 | `4ae7395` | 38 路由 390px 巡检发现 `/tools/svg-editor/` 横向溢出（`497px`），补 `min-w-0 overflow-hidden` 修复并复测 `390px` 通过 |
| P2-7 | ✅ 完成 | 本提交 | 全量门禁、38 路由 390px 巡检、功能实测与 5 页 Lighthouse 验收 |

#### 全量门禁、38 路由 390px 巡检与 Lighthouse 实测
- **文件行数**：相对 `origin/feat/toolconv-root-p0` 改动/新增的全部 68 个文件均 ≤1000 行（最大 `data/tool-content.convert.ts` 984 行、`components/tools/image/ImageToolWorkspace.tsx` 943 行）。
- **静态检查与单测**：`npm run lint` (`tsc --noEmit`) 通过；`npx tsx --test lib/*.test.ts` **148/148 通过**。
- **构建与 SEO/内链门禁**：`npm run build` 461/461 页面通过；`verify:seo`（`http://localhost:3277`）通过；`verify:internal-links`（148 工具，无孤儿页）通过。
- **红线与依赖校验**：`public/sitemap.xml` 严格 **63 个 `<loc>`**；`git diff origin/main -- data/routing-whitelist.ts public/sitemap.xml public/robots.txt package.json package-lock.json` 零差异。
- **全部 38 个白名单工具页 390px 移动端巡检**：初测 37/38 通过（检出 `/tools/svg-editor/` `scrollWidth=497`）；修复 `4ae7395` 后复测 `scrollWidth=390`，**38/38 全部通过**，零 console error、零 pageerror、零 hydration warning。
- **桌面核心新功能与 P2-2 交接实测**：`compress-pdf`（目标体积 + `BenchmarkSection`）、`sign-pdf`（画板/字体 Tab）、`ocr-pdf`（图片 accept）、`organize-pdf`、`crop-pdf`、`watermark-pdf`（中文透明图叠层提示）、`image-crop`（居中 16:9）、`image-compress`（目标 KB/自动结果）、`remove-exif → image-compress` P2-2 跨工具交接（跳转并展示 `HandoffBanner`）、`screenshot-beautify`、`video-to-gif`、`svg-editor`、`bulk-qr-code-generator`、`csv-viewer`、`csv-remove-duplicates`、`json-diff`、`regex-tester`、`jwt-decoder` 全部通过（零 desktop error/hydration warning）。
- **Lighthouse（`--no-proxy-server`，本地生产构建 `http://localhost:3277`）**：
  - `/tools/compress-pdf/`：Perf **100** / A11y **100** / SEO **100** / LCP `0.9 s` / CLS `0` / TBT `0 ms`
  - `/tools/sign-pdf/`：Perf **100** / A11y **100** / SEO **100** / LCP `0.9 s` / CLS `0` / TBT `0 ms`
  - `/tools/image-compress/`：Perf **100** / A11y **100** / SEO **100** / LCP `0.8 s` / CLS `0` / TBT `0 ms`
  - `/convert/video-to-gif/`：Perf **100** / A11y **100** / SEO **100** / LCP `0.8 s` / CLS `0` / TBT `0 ms`
  - `/tools/csv-viewer/`：Perf **100** / A11y **100** / SEO **100** / LCP `0.8 s` / CLS `0` / TBT `0 ms`
- **关键截图（临时目录，未提交仓库）**：`/tmp/toolconv-p1p2-verify/{desktop-compress-pdf,desktop-sign-pdf,desktop-image-handoff,mobile-csv-viewer}.png`

#### 残余风险与待所有者决策项
- **残余未验证缺口**：真机移动端（iOS Safari / Android Chrome）大文件 PDF/HEIC/视频处理内存峰值、多机触摸拖拽裁剪/签名手感、生成的二维码真机扫码兼容性、以及 `video-to-gif` 实际上传 MP4 的端到端双遍转码耗时（本次无大体积视频夹具）。
- **待所有者决策**：
  1. 是否开 PR 将 `feat/toolconv-root-p1p2` 合入 `main`；
  2. 是否部署生产（注意维持 Cloudflare Worker 63 URL 白名单，暂不考虑 AdSense 广告位）；
  3. 后续是否按真实 RUM/GSC 数据排期处理白名单外工具或 CJK 矢量字体/可搜索 PDF OCR。

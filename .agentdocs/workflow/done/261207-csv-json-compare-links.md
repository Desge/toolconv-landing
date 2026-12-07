# CSV/JSON 对比页转换入口

## 实施阶段

- [x] 核对生产别名、源码及工作区，在 `fix/toolconv-csv-json-compare` 保留上一轮发布记录。
- [x] 复核既有错链和两个真实工具的输入输出，修正英中入口并补充针对性测试。
- [x] 完成独立本地预览和未切流候选验收，验证 442 条地图、元数据和历史路由。
- [x] 核对回退后发布，验证 Vercel 来源、Cloudflare 公网及浏览器。

## 基线

- 修复前的生产源码为 `734640927f3d2fbad7a4c31a77c5344fe8cb592d`，两个正式域名均绑定 `dpl_3JEHgWPHiEuEqkH4KUxZW9SY34XC`。工作分支从其仅含文档补充的后继 `c1b7d1e` 建立。
- 变更集中在 CSV/JSON 对比页正文。现有工具、图片对比与指南、旧 PDF 地址、www 规范化及 442 条地图纳入回归。

## 修复与预览

- `ec21b7fb3dd4770b1028024f445d81c7a6532cf6` 将两种语言的入口改为同语言 JSON 转 CSV、CSV 转 JSON，沿用工具登记名称。第一种输入 JSON 对象数组，生成 CSV 表格。第二种输入 CSV，生成每条数据行对应一个对象的 JSON 数组。
- Node.js 24.23.0 下，依赖安装、lint、格式检查、108 项单元测试、12 项集成测试、生产构建、部署就绪及 SEO 检查通过。本地独立预览为 `http://127.0.0.1:3200/`。从英中对比页分别进入两个工具，浏览器验证 `007`、带逗号的 `林, Mei` 和字符串 `10` 完成双向转换。
- `dpl_AK9NVVkZCzRPWghWjmEkZZB9CtPW` 使用正式项目的生产环境构建，先保留原域名指向。独立候选 442 个固定地图页面均为 200，抽查 33 个页面的 canonical、hreflang、标题和描述等元数据与生产基线相同。地图沿用构建日期生成 `lastmod`，地址集合与基线逐项一致。[Vercel 候选](https://vercel.com/desges-projects/toolconv-landing/AK9NVVkZCzRPWghWjmEkZZB9CtPW)

## 生产验收与回退

- 2026-12-07 15:23:59（北京时间）将该候选提升为 `desges-projects/toolconv-landing` 生产。`toolconv.com` 与 `www.toolconv.com` 的指向均已于验收后复核。上线验收窗口的 Vercel 请求日志未出现 5xx。[生产部署](https://vercel.com/desges-projects/toolconv-landing/AK9NVVkZCzRPWghWjmEkZZB9CtPW)
- Vercel 来源逐条检查 442 个规范 URL，根域均为 200，www 均单跳 308 至对应根域。公网抽样中英中对比页、四个转换工作区、图片对比入口、双语指南、PDF 旧址、SEO 文件和真实 404 均符合预期。www 查询跳转完整保留重复参数、编码值和空值。
- 公网浏览器验证英中两类转换、先前 PDF 旧址到达 200、未定义图片旧地址返回 404，以及 7 份子地图的 442 个地址与固定基线一致。Cloudflare 在两次 PDF worker 的 HEAD 和四次接口 OPTIONS 探测中返回 403 挑战，相关来源响应分别为 200 和 204。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/)
- 核实 `dpl_3JEHgWPHiEuEqkH4KUxZW9SY34XC`（`7346409`）可用于回退。回退命令为 `vercel rollback dpl_3JEHgWPHiEuEqkH4KUxZW9SY34XC --scope desges-projects`，随后复核两个正式别名。[Vercel 回退命令](https://vercel.com/docs/cli/rollback)

## Google 后续复查

- 索引视图。12 月 7 日检查显示 Google 无法识别英文 CSV/JSON 对比页，且无上一轮抓取记录。
- 实时测试。本轮记录普通浏览器与 HTTP 实测，Google 实时测试待协调者核对。
- 地图发现。公网验证地图包含英中对比页，Google 的发现状态待核对。
- 实际收录。按协调者现有安排复查。沿用已经接受的 PDF 转 Word 索引请求及 12 月 11 日 10:00（北京时间）的复查安排。

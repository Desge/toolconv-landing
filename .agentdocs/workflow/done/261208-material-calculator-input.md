# 瓷砖与地板计算器的小数输入

## 实施阶段

- [x] 核实正式部署和工作区，在正式页面复现提交被拦截及旧结果可复制。
- [x] 修正两个计算器的输入约束和结果状态，验证精确向上取整及本地化提示。
- [x] 通过本地和候选测试，复核双语交互、其他计算器、442 个地址与八份地图。
- [x] 核实回退后发布，验收公网浏览器、Vercel 来源及正式别名。

## 基线与范围

- `toolconv.com` 与 `www.toolconv.com` 均指向 `dpl_BNyuKYVH9mkYs4SsnrQSho7qmd5v`，生产源码 `11956ba8f9b5d4fce3d71d69bedf1110f5ff2554`。分支 `fix/toolconv-material-calculator-input` 从仅含上次发布文档的 `1f55bac` 建立。
- 两个计算器在浏览器用输入原始字符串进行材料数量计算，显示结果与复制由既有通用计算器工作区提供。修复限定为瓷砖、地板的输入及其手动计算的结果状态。
- 正式英中四页均已独立复现 `stepMismatch`。瓷砖从 4.2 改为 4.02 m² 仍显示旧的 32 片和 4.2 m²，地板从 2.5 改为 2.51 m² 仍显示旧的 9 箱和 2.7 m² 含损耗面积，旧结果可以复制。正式八份地图已核对为无 `lastmod` 的 442 个地址固定基线。

## 输入和结果约束

- 两个工作区的面积、长度、每箱覆盖和损耗均允许实际小数。面积、长度及覆盖须为正，损耗可以为 0，留空延用按 0 处理。材料数量沿用原始十进制字符串向上取整，面积明细显示足以区分 4.02、4.021 和 2.7108 m² 的精度。
- 任何字段改变时撤下旧计算结果和复制入口，手动计算仍支持点击和回车。浏览器约束及计算校验均显示相同语言的字段提示，复制状态与当次结果关联。

## 本地候选

- 源码为 `4f53a934d68ebb930197079aae3ff8c27a78382d`。Node.js 24.23.0 下依赖安装、lint、格式检查、113 项单元测试、13 项集成测试、生产构建、部署就绪和 SEO 检查通过。八份生成的 XML 与生产基线逐字节相同。独立本地预览为 `http://127.0.0.1:3203/`。
- 浏览器验证英中瓷砖默认 55 片，67 × 20 cm 和 0% 损耗时，4.2、4.02、4.021 m² 分别为 32、30、31 片。67.01 × 20.02 cm 时，4.021 m² 需 30 片，单片面积显示 0.13415402 m²。
- 英中地板以 0.3 m²/箱和 8% 损耗得到 2.5 m² 需 9 箱、2.51 m² 需 10 箱，后一组含损耗面积显示 2.7108 m²。每箱覆盖改为 0.301 m² 时共覆盖 3.01 m²。四页均测试了点击、回车、有效结果实际复制、改动与无效状态隐藏复制，以及重置。
- 百分比计算器和油漆计算器保留各自的步长和手动提交。浏览器验证百分比示例 36 → 30，油漆示例 13.2 L → 15.84 L。

## Vercel 候选

- `dpl_3ybGPss8XT5A7CBFBuCRSHJspsH7` 在同一正式项目的生产环境构建，Next.js 构建约 65 秒。442 个规范页逐条返回 200，八份地图与基线字节一致，保留零个 `lastmod`，并复核 41 个页面的 canonical、hreflang 和其他元数据及 robots、静态资源和历史路由。[独立候选](https://vercel.com/desges-projects/toolconv-landing/3ybGPss8XT5A7CBFBuCRSHJspsH7)
- 候选域名受 Vercel 登录保护，通过已授权 CLI 取得该构建的 HTML 和应用脚本，在本机回环预览中完成英中四页的真实输入、点击与回车、实际复制、无效提示及两款其他计算器的回归。

## 生产验收与回退

- 2026-12-08 15:39:08（北京时间），将候选提升为 `desges-projects/toolconv-landing` 生产。验收结束时两个正式域名均绑定 `dpl_3ybGPss8XT5A7CBFBuCRSHJspsH7`，对应源码 `4f53a93`。Vercel 在验收窗口记录了 0 个 5xx。[Vercel 正式部署](https://vercel.com/desges-projects/toolconv-landing/3ybGPss8XT5A7CBFBuCRSHJspsH7)
- 公网浏览器从 www 分别进入四个英中页面，到达同路径根域后复测默认值、两种提交方式、十进制尺寸与箱覆盖、空值和非正值、本地化提示、实际复制及重置。结果与本地和候选一致。百分比、油漆、既有图片入口、CSV/JSON 入口、双语 PDF 旧址、重复查询参数、About 及真实 404 通过回归。
- Vercel 来源逐条确认 442 个根域页面返回 200，442 个 www 页面单跳 308。公网两个域名的八份 XML 均为 200，文件与基线逐字节一致，浏览器重算得到 442 个唯一 URL、1,326 个 hreflang、零个 `lastmod`。robots 声明与抽查的 41 页元数据均与基线相同。
- 公网 GET 抽样完成。两次 PDF worker HEAD 和四次接口 OPTIONS 得到 Cloudflare 403 挑战，对应 Vercel 来源为 200 和 204。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/)
- 已核实上一版 `dpl_BNyuKYVH9mkYs4SsnrQSho7qmd5v`（`11956ba`）仍就绪，包含地图日期修复。回退命令为 `vercel rollback dpl_BNyuKYVH9mkYs4SsnrQSho7qmd5v --scope desges-projects`，随后复核两个正式别名。[Vercel 回退命令](https://vercel.com/docs/cli/rollback)

## Search Console 后续核对

- 截至 12 月 4 日的现有报告，英文瓷砖与地板页均为已抓取未收录，样例最后抓取均为 12 月 1 日。由协调者继续复查抓取与实际收录，沿用事项 96 或 51 已记录的 PDF、瓷砖与地板索引请求。

# 根站地图更新时间

## 实施阶段

- [x] 核对生产别名、生产源码、工作区和既有地图生成逻辑。
- [x] 去掉缺少可靠来源的地图更新时间，补齐生成与 HTTP 回归。
- [x] 在本地和独立 Vercel 候选比对 7 个分片、442 个规范地址及历史路由。
- [x] 复核回退点后发布，并验收来源、公网和浏览器响应。

## 基线

- `toolconv.com` 与 `www.toolconv.com` 均绑定 `dpl_AK9NVVkZCzRPWghWjmEkZZB9CtPW`，生产源码为 `ec21b7fb3dd4770b1028024f445d81c7a6532cf6`。工作分支 `fix/toolconv-sitemap-lastmod` 从仅含前次验收文档的 `a8cec3c` 建立。
- 地图生成器曾给所有页面和分片填入构建日期。当前页面清单没有维护实质更新时间，子地图也没有独立的更新时间来源，按地图协议省略相应可选字段。[Google 站点地图指南](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- 切流前的 Vercel 来源和两个正式域名均可读取八份地图，索引 7 项和子地图 442 项的日期均为 `2026-12-07`。响应为 `application/xml`，地址与固定基线逐项相同。

## 实现与本地验收

- `11956ba8f9b5d4fce3d71d69bedf1110f5ff2554` 沿用现有页面清单和分片格式。纯生成逻辑位于 `lib/sitemaps.ts`，`npm run sitemap` 与生产构建从同一入口写入八份 XML。SEO 和迁移诊断允许省略可选日期。
- Node.js 24.23.0 下，依赖安装、lint、格式检查、110 项单元测试、12 项集成测试、生产构建、部署就绪与 SEO 检查通过。用两次独立进程模拟 `2026-12-08` 和 `2027-01-12`，生成结果与实际生产构建的八份地图均逐字节相同。本地预览为 `http://127.0.0.1:3201/sitemap.xml`。
- 本地新旧 XML 逐字节比较，仅去掉 449 个 `lastmod`。7 个分片依次包含 16、18、296、28、40、22、22 个规范地址，保留全部 1,326 个 hreflang。排序后的 URL 集合 SHA-256 为 `f979ab9859d2c6a41986810f48f8167d88e195ff086e8755c328a4bb1a29abcf`。
- 额外运行的旧迁移诊断在基线和候选均报 `Missing sitemap URL for en:pdf-to-word`，因为脚本仍查 `/tools/pdf-to-word/`。专门回归通过了旧址 308 和 `/convert/pdf-to-word/` 规范页 200。

## Vercel 候选

- `dpl_BNyuKYVH9mkYs4SsnrQSho7qmd5v` 以同一正式项目的生产环境独立构建。通过八份地图的 XML、响应类型和逐字节基线比对，442 个页面均返回 200。抽查 33 页的 canonical、hreflang 和其他元数据，以及两轮既有的图片指南与双向转换入口。[独立候选](https://vercel.com/desges-projects/toolconv-landing/BNyuKYVH9mkYs4SsnrQSho7qmd5v)

## 生产验收与回退

- 2026-12-08 09:58:08（北京时间），该候选提升为 `desges-projects/toolconv-landing` 生产，验收结束时两个正式域名仍指向 `dpl_BNyuKYVH9mkYs4SsnrQSho7qmd5v`。Vercel 来源的 16 次地图 GET 均为 `200 application/xml`。442 个列入地图的根域页面 HEAD 均为 200，www 均单跳 308。SEO 文件、33 页元数据、双语图片指南、CSV/JSON 入口、PDF 旧址、查询与真实 404 均通过检查。验收窗口记录 0 个 5xx。[Vercel 正式部署](https://vercel.com/desges-projects/toolconv-landing/BNyuKYVH9mkYs4SsnrQSho7qmd5v)
- 公网浏览器从两个正式域名分别读取并解析索引和七个分片，均得到 442 个唯一规范地址、1,326 个 hreflang 和 0 个 `lastmod`。实际导航验证 www 旧址保留查询跳到根域、英中 PDF 旧址到达规范页、About 页面和真实 404。[根域地图](https://toolconv.com/sitemap.xml) [www 地图](https://www.toolconv.com/sitemap.xml)
- 公网命令行批量抽样在根域读到八份新地图，www 的八次地图请求遇到 403 挑战。低频重试时，两个索引均返回新 XML，十四次分片请求带 `cf-mitigated: challenge`。生产来源和实际浏览器均已提供全部新地图的证据。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/)
- 已核实上一生产 `dpl_AK9NVVkZCzRPWghWjmEkZZB9CtPW`（`ec21b7f`）保持就绪。回退用 `vercel rollback dpl_AK9NVVkZCzRPWghWjmEkZZB9CtPW --scope desges-projects`，随后复核两个域名指向及地图与旧址。[Vercel 回退命令](https://vercel.com/docs/cli/rollback)

## Search Console 后续核对

- 据 12 月 8 日的只读检查，根域抓取统计无主机可用性异常，英文 CSV/JSON 对比页实时抓取成功，索引视图尚未收录。
- 后续分别复查地图的最后读取时间、处理状态和发现网址数，以及英中对比页的实际索引状态。沿用已接受的 PDF 转 Word 索引请求及 12 月 11 日 10:00（北京时间）的复查安排。

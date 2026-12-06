# 根站图片格式对比与指南入口

## 实施阶段

- [x] 核对项目文档、工作区、生产部署与真实 HTML，定位四组图片格式对比错链及同样误指 PDF 转 JPG 的 HEIC/JPG 页。
- [x] 用浏览器验证图片压缩器的输入和输出，修复双语对比行动链接及首页入口，补充针对性测试。
- [x] 复跑本地构建和回归，检查本地预览与未切流 Vercel 候选的链接、元数据、442 条地图及路由行为。
- [x] 复核生产别名和回退部署，提升候选。
- [x] 分开验收 Vercel 来源、Cloudflare 公网与浏览器并记录回退路径。

## 边界

- 生产 Vercel 部署为 `dpl_HQwr9ThEj8buyLPjT8yeWHb9wFhF`，源码为 `f2660efecebb4e6ec4e74098eeda30640300c347`。在 `fix/toolconv-image-compare-links` 工作，分支起点 `003a2c5` 仅在生产源码之上保留上次发布记录。
- 英文和简体中文首页正文各放一个格式对比索引和一个术语百科索引链接。图片格式对比在已验证的图片压缩器上合并相同工作区入口，文字说明真实输入和输出。HEIC/JPG 对比去掉 PDF 转 JPG 错链。
- 复用既有页面、工具和本地化路径。把 442 条规范页面、canonical、hreflang、www 跳转和真实 404 纳入回归。

## 修复与预览

- 英中首页正文各新增 `/compare/` 与 `/learn/` 的同语言普通 HTML 链接。浏览器走通英文首页经格式对比索引、PNG/JPG 对比进入图片压缩器，以及中文首页经术语百科索引进入 WebP 指南。中文 PNG/WebP 对比也能进入同语言工具。
- 八个 PNG/JPG 或 PNG/WebP 对比页各显示一个图片压缩器链接。浏览器用 64×48 像素样本验证 PNG→JPG、JPG→PNG、PNG→WebP、WebP→PNG 的输出签名。JPG 导出铺白底，PNG 与 WebP 之间的样本保留透明角像素。英中 HEIC/JPG 对比页移除指向 PDF 转 JPG 的入口。
- Node.js 24 下，依赖安装、类型检查、格式检查、107 项单元测试、11 项集成测试、生产构建、部署就绪与 SEO 检查通过。候选预览为 `http://127.0.0.1:3199/`，使用独立端口保留上次预览。

## 生产验收与回退

- 2026-12-06 15:23:37（北京时间），从 `734640927f3d2fbad7a4c31a77c5344fe8cb592d` 构建的独立候选 `dpl_3JEHgWPHiEuEqkH4KUxZW9SY34XC` 提升为 `desges-projects/toolconv-landing` 生产。两个正式域名均绑定它。候选切流前确认 442 个页面返回 200，抽查 27 个页面的 canonical、hreflang、标题和元数据与旧版一致。[Vercel 部署](https://vercel.com/desges-projects/toolconv-landing/3JEHgWPHiEuEqkH4KUxZW9SY34XC)
- Vercel 生产来源验证 442 个 www 地图路径均为 308 且直接指向相应根域，根域对应页均为 200。`/en/compare/png-vs-jpg?utm_source=release&tag=a&tag=b` 在 www 单跳到 HTTPS 根域的 `/compare/png-vs-jpg/` 并保留查询。英中 `/convert/jpg-to-png/` 仍为真实 404。生产已核对元数据、旧址、公开 SEO 文件与接口，观察窗口内 5xx 日志为零。
- Cloudflare 公网命令行抽样确认 www 页面永久跳转和地图响应，部分请求（含根域页面和地图）共观察到 55 次 `cf-mitigated: challenge` 403。公网浏览器实际走通英中指南入口和图片压缩器，验证 WebP→PNG、两种语言的旧错址 404、PDF 转 Word 200，以及根域 7 份子地图的 442 条 URL 与基线完全一致。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/)
- 首选回退为切流前复核就绪的 `dpl_HQwr9ThEj8buyLPjT8yeWHb9wFhF`（`f2660ef`）。用 `vercel rollback dpl_HQwr9ThEj8buyLPjT8yeWHb9wFhF --scope desges-projects` 回退，并复核两个生产别名。该版本包含 www 规范化修复。[Vercel 回退命令](https://vercel.com/docs/cli/rollback)

## Google 后续复查

现有 PDF 转 Word 复查安排为 2026-12-11 10:00（北京时间），已有索引请求已获接受。

| 信号 | 复查内容 |
| --- | --- |
| 索引视图 | 按现有安排核对 PDF 转 Word 的索引版本、抓取时间和 Google 选定的 canonical。 |
| 实时测试 | 本轮记录了普通浏览器和 HTTP 实测。Google 的实时测试单独记录。 |
| 地图发现 | 公网验证了 442 条规范地址。Google 是否通过地图发现相应 URL 待查报告。 |
| 实际收录 | PDF 转 Word 和本轮指南的收录状态以之后的 Google 索引报告为准。 |

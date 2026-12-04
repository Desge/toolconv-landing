# 根站 www 规范跳转

## 实施阶段

- [x] 核对两个域名的 Vercel 生产来源、应用路由、公开 Cloudflare 响应与 442 条地图基线。
- [x] 复用公开路径与已知别名，生成只适用于 www 的绝对地址 308，并补充单元和集成回归。
- [x] 在 Node.js 24 下验证构建、全部地图落地页、实例响应与浏览器交互，核对 Vercel 构建路由。
- [x] 记录部署条件、响应证据与回退版本，与候选代码一起提交到本地分支。

## 实施约束

- 生产部署 `dpl_GjpzjCgHyrqjJ7Tnmc5Qr4fxZEyv` 的源码提交为 `57536c35738841731129bb569225ca2c27232308`。正式发布分支保持在这一提交，修复在同工作区的 `fix/toolconv-www-canonical` 分支推进。
- `www.toolconv.com` 和 `toolconv.com` 均已直接绑定同一生产部署。Vercel 项目域名层未设置跳转，项目级路由列表为零。经 Vercel 来源实测，两主机的首页、澳洲索引和中文首页均返回 200，页面 canonical 均指向根域。Orca 浏览器也在两个公网域名看到 `/au/` 返回 200 并声明相同的根域 canonical。
- www 规则只覆盖明示的页面和旧址。Vercel 构建器会提前根级补尾斜线的规则，故相对跳转用 `missing` 主机条件排除 www。搜索引擎文件、静态资源和接口沿用原路由。
- Cloudflare 在已抽样的 HTTP 请求上先执行升 HTTPS。在部分 HTTPS 请求（含 www `/au/` 以及根域地图）上先返回 `cf-mitigated: challenge` 和 403。公共入口的响应与 Vercel 来源分别验收。

## 候选验收

本地生产预览 `http://127.0.0.1:3197/` 在大小写敏感的临时 APFS 卷上运行。通过 `Host` 请求头模拟两个生产域名。以下是首次响应，根域落地页用相同路径和查询单独请求，均为 200。

| 路径 | 候选 www 响应 |
| --- | --- |
| `/` | `308 Location: https://toolconv.com/` |
| `/au/`、`/au` | `308 Location: https://toolconv.com/au/` |
| `/zh/` | `308 Location: https://toolconv.com/zh/` |
| `/tools/length-converter/?source=www&unit=m%2Fs&tag=x%2By&tag=%E4%B8%AD&empty=` | `308 Location: https://toolconv.com/tools/length-converter/?source=www&unit=m%2Fs&tag=x%2By&tag=%E4%B8%AD&empty=` |
| `/en/tools/csv-to-json?from=guide` | `308 Location: https://toolconv.com/convert/csv-to-json/?from=guide` |
| `/missing-toolconv-audit/`、`/de/`、`/AU/` | `404`，无 `Location`，页面标记 `noindex` |
| `/robots.txt`、`/ads.txt` | 两主机直接返回 `200 text/plain`，各自文件内容一致，robots 指向根域地图 |
| `/sitemap.xml`、`/sitemap-au.xml` | 两主机直接返回 `200 application/xml`，索引包括 7 份子地图和 442 条去重的根域规范 URL |
| `/llms.txt`、`/og-image.png`、PDF worker、Next.js 脚本 | 两主机 `HEAD` 直接返回 `200` |
| `/api/check/robots`、`/api/monitoring` | 两主机 `GET 405`、`OPTIONS 204` 并声明 `POST` |

```sh
curl -sS -D - -o /dev/null -H 'Host: www.toolconv.com' 'http://127.0.0.1:3197/en/tools/csv-to-json?from=guide'
curl -sS -D - -o /dev/null -H 'Host: toolconv.com' 'http://127.0.0.1:3197/convert/csv-to-json/?from=guide'
```

- `npm ci`、`npm run lint`、`git diff --check`、`npm run build` 和 `npm run verify:deployment` 含本地 HTTP 检查均通过。本地构建沿用已跟踪地图的 `SITEMAP_LASTMOD=2026-07-03`。现有测试命令通过 104 项，两个生产预览集成脚本通过 9 项。逐条验证 442 个规范地址在 www 返回同路径 308，根域返回 200。检查 `/AU/` 前后，两主机的 `/au/` 响应分别保持 308 和 200。
- Orca 浏览器验收澳洲页切换至 `/zh/au/`，带查询的长度换算页由 2 米得到 6.56167979 英尺。
- 在与生产一致的 Next.js 16.2.9 项目设置下，本地 `vercel build --prod` 产物包含 30 条 www 条件跳转和 29 条排除 www 的相对跳转。按产物顺序核对，提升到最前的 `/$1/` 规则仍保留 `missing` 条件。用大小写忽略模式匹配产物，442 条规范路径、441 条缺尾斜线路径和代表性旧址命中预期目标。[Vercel Build Output 路由配置](https://vercel.com/docs/build-output-api/configuration#routes)
- 本机默认大小写不敏感的文件系统上，生产基线的 `au.html` 与 `AU.html` 也会命中同一文件。大小写敏感预览及当前 Vercel 生产来源均实测大写路径 404。

## 生产发布阶段

- [x] 核对 `f2660ef` 及其父提交，确认两个正式域都指向已核实的回退部署。
- [x] 从独立源码副本复跑本地检查，创建生产配置的分离 Vercel 候选并验证构建与路由。
- [x] 在切流前复核两个生产别名及回退部署，提升通过验收的候选。
- [x] 分层验收生产 Vercel、公网 Cloudflare 和浏览器，记录结果及回退路径。

## 生产验收

- 2026-12-04 19:34:13（UTC+8）提升 `desges-projects/toolconv-landing` 的生产候选 `dpl_HQwr9ThEj8buyLPjT8yeWHb9wFhF`。两个正式域名均指向该部署，Vercel 记录的提交为 `f2660efecebb4e6ec4e74098eeda30640300c347`。[Vercel 部署](https://vercel.com/desges-projects/toolconv-landing/HQwr9ThEj8buyLPjT8yeWHb9wFhF)
- 切流前从独立源码副本复跑依赖安装、类型与格式检查、104 项单元测试、9 项集成测试和本地 Next.js、Vercel 构建。Vercel Build Output 的 `has` 与 `missing` 条件覆盖 442 条规范路径和 441 条缺尾斜线路径。受保护的远端独立候选用 `vercel curl` 校验，442 个页面均为 200，代表性旧址、404、SEO 文件和接口正常。
- Vercel 生产来源逐条验证 442 个 www 地址均为 308 且直指对应 HTTPS 根域，442 个根域落地页均为 200。英文和中文首页、`/au/`、工具页和已知旧址的 `Location` 正确，查询中的编码值、重复键和空值完整。未知路径和 `/AU/` 返回 404。两域 `robots.txt`、`ads.txt` 与地图均为 200，接口为 `GET 405`、`OPTIONS 204` 并允许 `POST`。发布观察窗口内未查到 Vercel 错误或 5xx 日志。
- Cloudflare 公网 HTTPS 抽样验证同样的 308、200 和 404，两域的 7 份子地图与发布前固定的 442 个 URL 逐条一致。`http://www.toolconv.com/au/?from=release` 首跳为同主机 HTTPS 的 301。部分命令行的页面、PDF worker `HEAD` 和接口 `OPTIONS` 请求被 Cloudflare 返回 `403` 与 `cf-mitigated: challenge`，其中 `/au/` 和带查询的旧址也有公网单跳后得到 200 的实测记录。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/)
- Orca 浏览器从 www 打开 `/au/`、`/zh/`、带查询的 CSV 旧址及长度换算页，落到正确的根域页面并得到 200。2 米换算为 6.56167979 英尺。两个域名下浏览器访问 SEO 文件及 PDF worker 均得到 200，接口 `OPTIONS` 均得到 204。本次证据仅覆盖 HTTP 响应和浏览器行为。

## 发布与回退

1. 本次路由修复已获生产发布授权。按现有 `--prod --yes --archive=tgz --scope desges-projects` 发布方式加入 `--skip-domain`，先在 `toolconv-landing` 验收生产配置的独立候选，再提升该部署。发布后复验公网 HTTPS 首跳、根域落地页和 442 条地图口径。
2. Cloudflare 公网抽样中，普通浏览器取得 `/au/` 与根域地图的 200，部分 `curl` 请求先得到挑战 403。若发布后公开 HTTPS 验收受阻，通过 Cloudflare Security Events（安全事件）定位拦截规则。HTTP www 当前先返回同主机 HTTPS 的 301，如要求 HTTP 入口也单跳，需另批 Cloudflare 规则，把已登记页和已知旧址直接送到对应 HTTPS 根域页面并保留查询。[Cloudflare 挑战响应](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/detect-response/) · [Cloudflare 重定向规则](https://developers.cloudflare.com/rules/url-forwarding/)
3. 首选回退为切流前复核就绪的 `dpl_GjpzjCgHyrqjJ7Tnmc5Qr4fxZEyv`（`57536c3`）。执行回退时使用 `vercel rollback dpl_GjpzjCgHyrqjJ7Tnmc5Qr4fxZEyv --scope desges-projects`，并复核两个正式别名。再前一份已核对版本为 `dpl_DdF9iMiEAsfVcygoithr7QfFMNoz`（`0892f7e`），早于 Vercel 大小写匹配修复。[Vercel 回退命令](https://vercel.com/docs/cli/rollback)

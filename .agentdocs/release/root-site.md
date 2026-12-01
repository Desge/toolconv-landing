# toolconv.com 根站发布

- 仓库为 `Desge/toolconv-landing`。仓库中的 `deploy.sh` 记录 Vercel 生产部署命令 `vercel --prod --yes --archive=tgz`。运行前确认当前 Vercel 项目与团队的生产域名绑定包含 `toolconv.com`。各子站是独立项目。
- 根站规划记录 Cloudflare DNS 指向 Vercel。提交 `7a71ecd` 明确回退 Cloudflare 迁移，本仓库没有 Cloudflare Pages 的项目配置或发布命令。判断发布目标以当前生产项目的域名绑定为准。
- `next.config.ts` 采用 Next.js 服务端部署以支持公开网页远程检查。`deploy.sh` 里对 `out/` 的统计沿用旧静态导出流程，现行构建产物在 `.next/`。
- 在本地构建、类型检查、测试和预览通过后，使用 `npm run verify:deployment` 核对生成路由。发布后检查根域首页、About 及代表性工具的 HTTP 状态和新文案，并抽查 `/convert/` 的历史路径重定向。

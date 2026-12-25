# .agentdocs 索引文档

> 仅面向 AI 代理使用，记录本项目关键文档、读取场景与全局技术约束。

## 产品与策略文档
- `GEO-SEO-GROWTH-PLAN.md`（仓库根目录）- 历史 GEO+SEO 增长方案，评估内容与外链背景时参考
- `SEO-PSEO-AUDIT.md`（仓库根目录）- 历史 SEO/pSEO 审计报告，排查双路径蚕食与路由历史时参考

## 技术治理与约束
- **部署与白名单**：主站 `toolconv.com` 经 Cloudflare Worker `toolconv-subdomain-detox` 前置代理，排毒恢复期严格放行 63 条白名单 URL（见 `data/routing-whitelist.ts` 与 `toolconv-cf-recovery-kit/data/routing-policy.json`）。任何新增公开 URL 必须同步更新 Worker 白名单、sitemap 与内链。
- **架构与代码上限**：Next.js 16 + React 19 + TailwindCSS 3；工具工作区按族懒加载（`components/tools/ToolWorkspaceLazy.tsx`）；单文件不超过 1000 行（当前 4 个超限文件待拆分，详见任务文档）。
- **验证脚本**：`npm run lint`（`tsc --noEmit`）、`npm run verify:seo`、`npm run verify:links`、`npm run verify:internal-links`、`npm run verify:deployment`、`npm run build`。
- **隐私红线**：38 个白名单工具均为纯浏览器端本地处理（`privacyMode: "local"`），不引入付费 API 或服务端上传存储。

## 当前任务文档
- `workflow/261224-root-feature-iteration-plan.md` - 主站 38 个白名单工具功能完善迭代计划；P0（P0-1~P0-9 + 移动端 390px 溢出修复）已在分支 `feat/toolconv-root-p0`（基于 `origin/main` @ `e2146fc`）完成并通过本地验收，待所有者决定是否开 PR/合入，P1/P2 待推进

## 全局重要记忆
- 2026-12 排毒恢复期最新基线为 `origin/main`（`e2146fc`，已合入 `Desge/vodyanoy`、`Desge/benchmark-ui`、`Desge/frigatebird`）。维持 63 URL 白名单与纯浏览器端本地处理红线。
- 4 个超 1000 行工作区/PDF 核心文件已在 `feat/toolconv-root-p0` 拆分为模块化子文件（原入口文件保留为 barrel/dispatcher 以兼容 `scripts/verify-migration.ts`）；仓库其余超限文件为未触及的数据文件 `data/tools-registry.ts`（1662 行）与 `data/tool-content.calc.ts`（1183 行）。

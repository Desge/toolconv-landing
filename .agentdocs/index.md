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
- `workflow/261224-root-feature-iteration-plan.md` - 主站 38 个白名单工具的功能盘点、历史子域仓库对照、核心用户任务静态走查及 P0/P1/P2 分阶段迭代计划（只读研究产出，未改业务代码）

## 全局重要记忆
- 2026-12 排毒恢复期最新生产分支链为 `Desge/t1-3-gate` → `Desge/t2-2-content-polish` → `Desge/fusilier` → `Desge/vodyanoy`（`3f8c328`），不要仅以可能过时的 `main` 作为基线。
- 并行分支 `Desge/benchmark-ui`（`c060891`）正在负责 `/tools/compress-pdf/`、`/convert/pdf-to-jpg/` 文案矛盾修复与 `BenchmarkSection` 基准表，制定后续改动时需避开冲突。

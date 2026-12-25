# .agentdocs 索引文档

> 仅面向 AI 代理使用，记录本项目关键文档、读取场景与全局技术约束。

## 产品与策略文档
- `GEO-SEO-GROWTH-PLAN.md`（仓库根目录）- 历史 GEO+SEO 增长方案，评估内容与外链背景时参考
- `SEO-PSEO-AUDIT.md`（仓库根目录）- 历史 SEO/pSEO 审计报告，排查双路径蚕食与路由历史时参考

## 技术治理与约束
- **部署与白名单**：主站 `toolconv.com` 经 Cloudflare Worker `toolconv-subdomain-detox` 前置代理，排毒恢复期严格放行 63 条白名单 URL（见 `data/routing-whitelist.ts` 与 `toolconv-cf-recovery-kit/data/routing-policy.json`）。任何新增公开 URL 必须同步更新 Worker 白名单、sitemap 与内链。
- **架构与代码上限**：Next.js 16 + React 19 + TailwindCSS 3；工具工作区按族懒加载（`components/tools/ToolWorkspaceLazy.tsx`）；单文件不超过 1000 行（4 个业务源码超限文件已在 P0 拆分完成；未触及的数据文件 `data/tools-registry.ts` 与 `data/tool-content.calc.ts` 仍超限）。
- **跨工具交接与偏好**：跨工具工作流交接统一走纯内存模块 `lib/tool-handoff.ts`（严禁写 `localStorage`/`IndexedDB`/服务端，仅限白名单目标）；非敏感参数与最近使用统一走 `lib/tool-preferences.ts`（严格 allowlist + 异常静默降级）。
- **验证脚本**：`npm run lint`（`tsc --noEmit`）、`npx tsx --test lib/*.test.ts`、`npm run verify:seo`、`npm run verify:internal-links`、`npm run build`。
- **隐私红线与广告位**：38 个白名单工具均为纯浏览器端本地处理（`privacyMode: "local"`），不引入付费 API 或服务端上传存储；现阶段**暂不考虑 AdSense 广告位**。

## 当前任务文档
- `workflow/261224-root-feature-iteration-plan.md` - 主站 38 个白名单工具功能完善迭代计划；P0（`feat/toolconv-root-p0` @ `cd87ad2`）与 P1/P2（整合分支 `feat/toolconv-root-p1p2`）已完成并通过全量门禁、38 路由 390px 巡检与 5 页 Lighthouse 验收，待所有者决定是否开 PR 合入 `main` 与部署生产

## 全局重要记忆
- 2026-12 排毒恢复期最新基线为 `origin/main`（`e2146fc`）。P0 基线分支 `feat/toolconv-root-p0`（`cd87ad2`）；P1/P2 整合分支 `feat/toolconv-root-p1p2` 已合入 `pdf`（`66b0daa`）、`media-img`（`02e1aa8`）、`data`（`edbf6a5`）三条轨道，并完成 P2-2、P2-5、双语元数据同步与 P2-7 全量验收。维持 63 URL 白名单与零新 npm 依赖红线。
- 4 个超 1000 行工作区/PDF 核心文件已在 `feat/toolconv-root-p0` 拆分为模块化子文件（原入口文件保留为 barrel/dispatcher 以兼容 `scripts/verify-migration.ts`）；本次 P1/P2 改动/新增的全部 68 个文件均 ≤1000 行（最大 `data/tool-content.convert.ts` 984 行、`ImageToolWorkspace.tsx` 943 行）。

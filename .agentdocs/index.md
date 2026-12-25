# .agentdocs 索引文档

> 仅面向 AI 代理使用，记录本项目关键文档、读取场景与全局技术约束。

## 产品与策略文档
- `GEO-SEO-GROWTH-PLAN.md`（仓库根目录）- 历史 GEO+SEO 增长方案，评估内容与外链背景时参考
- `SEO-PSEO-AUDIT.md`（仓库根目录）- 历史 SEO/pSEO 审计报告，排查双路径蚕食与路由历史时参考

## 技术治理与约束
- **部署与白名单**：主站 `toolconv.com` 经 Cloudflare Worker `toolconv-subdomain-detox` 前置代理，排毒恢复期当前代码白名单为 68 条 URL（50 原有 + 13 指南 + 首批 5 个高频单位换算器，见 `data/routing-whitelist.ts` 中的 `WHITELIST`）。任何新增公开 URL 必须同步更新 `toolconv-cf-recovery-kit`（`routing-policy.json` / Worker / Pages middleware）、sitemap、llms 与内链。
- **架构与代码上限**：Next.js 16 + React 19 + TailwindCSS 3；工具工作区按族懒加载（`components/tools/ToolWorkspaceLazy.tsx`）；单文件不超过 1000 行（4 个业务源码超限文件已在 P0 拆分完成；未触及的数据文件 `data/tools-registry.ts` 与 `data/tool-content.calc.ts` 仍超限）。
- **跨工具交接与偏好**：跨工具工作流交接统一走纯内存模块 `lib/tool-handoff.ts`（严禁写 `localStorage`/`IndexedDB`/服务端，仅限白名单目标）；非敏感参数与最近使用统一走 `lib/tool-preferences.ts`（严格 allowlist + 异常静默降级）。
- **验证脚本**：`npm run lint`（`tsc --noEmit`）、`npx tsx --test lib/*.test.ts`、`npm run verify:seo`、`npm run verify:internal-links`、`npm run build`。
- **隐私红线与广告位**：白名单工具均为纯浏览器端本地处理（`privacyMode: "local"`），不引入付费 API 或服务端上传存储；现阶段**暂不考虑 AdSense 广告位**。

## 当前任务文档
- `workflow/261224-root-feature-iteration-plan.md` - 主站 38 个白名单工具功能完善迭代计划；P0（`feat/toolconv-root-p0` @ `cd87ad2`）与 P1/P2（整合分支 `feat/toolconv-root-p1p2`）已完成并通过全量门禁、38 路由 390px 巡检与 5 页 Lighthouse 验收，待所有者决定是否开 PR 合入 `main` 与部署生产

## 全局重要记忆
- 2026-12 排毒恢复期最新基线为 `origin/main`（`e2146fc`）。P0 基线分支 `feat/toolconv-root-p0`（`cd87ad2`）；P1/P2 整合分支 `feat/toolconv-root-p1p2` 已合入 `pdf`（`66b0daa`）、`media-img`（`02e1aa8`）、`data`（`edbf6a5`）三条轨道，并完成 P2-2、P2-5、双语元数据同步与 P2-7 全量验收。维持 63 URL 白名单与零新 npm 依赖红线。
- 2026-12-25 在 `feat/unit-converters-batch1`（基于 `cc1119c`）完成首批 5 个高频单位换算器类别聚合页解锁准备（`/tools/length-converter/`、`/tools/weight-converter/`、`/tools/temperature-converter/`、`/tools/volume-converter/`、`/tools/data-storage-converter/`，白名单 `63 → 68`，工具总数 `38 → 43`），同步升级 `lib/unit-conversions.ts`（NIST/SI 精确系数、公式生成器、绝对零度检测与 URL 状态校验）与 `UnitConverterTool.tsx`（双向实时输入、精度控制、常用值表与全单位矩阵），全部本地验证与 Lighthouse 100 验收通过，待合入与 Worker 同步发布。
- 2026-12-25 在 `feat/unit-low-priority-polish`（基于 `ca0a607`）完成 3 项低优优化：重绘替换 `public/og-image.png`（1200×630 RGB，零旧子域）；修复 Cloudflare Worker（`toolconv-subdomain-detox`）与 Pages Middleware 规范化 301 完整保留 `url.search` 查询参数；筹备打磨剩余 5 个候选单位页（`area/speed/time/pressure/energy-converter`，补齐 `sqmm/sqinch/mach/ms/mbar/torr/ftlb` 与双语文案/测试），同时严格维持 68 URL 白名单 0 扩容。

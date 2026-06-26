# ToolConv 主站重构迭代记录

## 2026-06-26 V3.1 SEO 全量完善 + 构建验证

### 变更概述
在 V3.0 基础上完成所有 SEO 增强和验证工作。

### AU 计算器集成
- EOFY Tax Savings Calculator — 交互式省税计算器（售价/工作用途/税率区间）
- WFH Deduction Calculator — 居家办公抵扣计算器（70c/hour fixed rate + 设备抵扣）
- Tax Return Checklist 2026 — 交互式报税清单（9 项 + 进度条 + 关键日期）
- EOFY Work Purchase Guide — 采购抵扣指南（结构化内容）
- 6 个产品抵扣指南页（MacBook/Laptop/Monitor/Chair/Headphones/Phone）

### Schema 结构化数据
- 首页：WebSite (SearchAction) + Organization
- 工具索引页：FAQPage + BreadcrumbList
- 分类页：BreadcrumbList
- AU 页：BreadcrumbList + SoftwareApplication + FAQPage

### Sitemap 拆分
- `sitemap.xml` — 索引文件
- `sitemap-pages.xml` — 12 URLs（首页 + 静态页）
- `sitemap-categories.xml` — 18 URLs
- `sitemap-tools.xml` — 296 URLs
- `sitemap-au.xml` — 22 URLs
- 总计 348 个 sitemap URL

### Canonical + hreflang
- 所有页面均有 `<link rel="canonical">`
- 所有页面均有 `hreflang="en"` + `hreflang="zh"` + `hreflang="x-default"`
- 工具页/分类页/AU 页均有独立 canonical（非 layout 级别）

### 内链网络
- 首页 → 9 分类 + 12 热门工具 + AU 专区
- 分类页 → 同分类工具列表 + 其他分类
- 工具页 → 同分类相关工具 + 分类面包屑
- AU 页 → 相关 AU 工具互链 + 返回 AU 专区

### 构建验证
- `npm run build` 成功（sitemap 生成 + 351 页 SSG）
- 浏览器验证：首页/工具页/AU 计算器/分类页均正常渲染
- 交互验证：EOFY 计算器输入/输出正常，WFH 计算器正常，Checklist 复选框正常

### 新增脚本
- `scripts/generate-sitemaps.ts` — 构建前自动生成 4 个 sitemap 文件
- `npm run sitemap` — 单独运行 sitemap 生成

---

## 2026-06-25 V3.0 全工具聚合平台 + [locale] 动态路由重构

### 变更概述
将 toolconv.com 从 17 页导航站重构为 351 页全工具聚合平台。核心变更：
- 引入 `[locale]` 动态路由（en/zh 双语）
- 148 个工具索引页 × 2 语言 = 296 页（从子站 tools.ts 提取元数据）
- 9 个分类页 × 2 语言 = 18 页
- 10 个 AU 税务页 × 2 语言 = 20 页
- 工具中心型首页：搜索框 + 分类网格 + 热门工具 + AU 专区
- 镜像索引页模式：主站做 SEO 入口，点击跳转子站执行

### 架构决策
| 决策项 | 选择 | 理由 |
|--------|------|------|
| 子站集成 | 方案 A 镜像索引页 | SEO 最优，工程量可控 |
| AU 税务定位 | /au/ 前缀 | YMYL 主题权威性 |
| i18n | en + zh 双语 | 用户明确要求 |
| 页面生成 | 混合模式 | 程序化全量 + top 工具定制 |

### URL 结构
```
/[locale]/                          → 首页
/[locale]/tools/                    → 全部工具
/[locale]/tools/[slug]/             → 工具索引页（SEO 内容 + CTA→子站）
/[locale]/categories/[category]/    → 分类页
/[locale]/au/                       → AU 税务专区
/[locale]/au/[slug]/                → AU 税务子页面
/[locale]/about|privacy|terms|contact/
```

### 新增数据层
- `data/tools-registry.ts` — 148 个工具完整元数据（slug/title/desc/keywords × en/zh）
- `data/categories.ts` — 9 个分类定义
- `data/featured-tools.ts` — 33 个精选工具列表
- `lib/locale.ts` — locale 常量和类型

### 新增组件
- `ToolSearch` — 客户端搜索过滤
- `ToolCard` — 工具卡片（首页 + 分类页共用）
- `Navbar` — 工具下拉 + AU + 语言 + 搜索
- `Footer` — 分类链接 + 法律链接

### i18n 重构
- Translations 类型从 `Record<string, string>` 改为函数式 `t(key, fallback?)`
- 旧组件的 `t("key")` 调用完全兼容
- 翻译文件保留 8 语言（en/zh 完整，其他为占位）

### 页面统计
| 类型 | 数量 |
|------|------|
| 首页 | 2 (en/zh) |
| 分类页 | 18 |
| 工具索引页 | 296 |
| AU 税务 | 22 |
| 静态页 | 8 |
| 404 | 1 |
| **总计** | **351** |

### 旧文件备份
- V2 代码备份至 `legacy/v2/`
- V1 HTML 备份保留在 `legacy/`

---

## 2026-06-25 V2.0 主站全面重构 + AU EOFY 税务专区

### 变更概述
将 toolconv.com 从纯 HTML 导航页（7 页）重构为 Next.js 16 SSG 工具聚合平台 + 澳洲 EOFY 税务计算器专区（19 页），大幅提升 SEO 流量和变现能力。

### 技术栈升级
- **框架**：纯 HTML → Next.js 16.2.9 (App Router + SSG 静态导出)
- **样式**：Tailwind CDN → Tailwind CSS 3.4 (编译构建)
- **i18n**：内联 JS 翻译 → React Context + JSON 翻译文件 (8 语言)
- **部署**：vercel.json static → vercel.json nextjs 框架
- **TypeScript**：全面引入，类型安全

### 新增页面 (19 页)
**主站页面 (6 页)**
- `/` — 新首页：Hero + AU 专区入口 + 全工具分类目录 + Popular Tools + Why toolconv + FAQ
- `/tools/` — 全工具目录页
- `/about/` `/privacy/` `/terms/` `/contact/` — 静态页

**AU EOFY 税务专区 (12 页)**
- `/au/` — 专区首页
- `/au/eofy-tax-savings-calculator/` — EOFY 省税计算器
- `/au/work-from-home-deduction-calculator/` — WFH 抵扣计算器
- `/au/tax-return-checklist-2026/` — 交互式报税清单
- 6 个产品抵扣指南页

### 部署方式
```bash
cd "toolconv-landing(toolconv.com)"
npm run build        # 构建静态文件到 out/
./deploy.sh          # 一键部署到 Vercel + 推送 GitHub
```

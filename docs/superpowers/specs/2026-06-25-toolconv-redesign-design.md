# ToolConv 主站重构设计文档

> 日期: 2026-06-25
> 状态: 已确认
> 项目: toolconv.com 从导航跳板升级为全工具聚合平台

---

## 1. 背景与目标

### 1.1 现状问题

toolconv.com 当前是一个纯导航页，仅有 4 个子站入口卡片和少量静态页面（about/privacy/terms/contact），共计 17 个页面。核心问题：

- **零原创内容**：首页不承载任何工具级内容，Google 无法索引有价值页面
- **无内链网络**：页面之间无有机链接，SEO 权重无法积累
- **子站分散**：9 个子站各自独立，用户无法在主站发现和搜索工具
- **AU 税务专区孤立**：已建 12 个 AU 税务页面但与主站内容体系脱节

### 1.2 目标

将 toolconv.com 升级为：

1. **全工具聚合入口**：150+ 工具都有独立 SEO 索引页
2. **SEO 流量引擎**：每个工具页覆盖长尾关键词，形成内链网络
3. **GEO 友好平台**：结构化内容便于 AI 搜索引擎引用
4. **AU 税务垂直专区**：深度整合，变现路径清晰

### 1.3 成功指标

| 指标 | 当前 | 3 个月目标 |
|------|------|-----------|
| 索引页面数 | 17 | 350+ |
| Search Console 展示次数 | ~100/月 | 50K+/月 |
| 自然搜索点击 | ~10/月 | 2K+/月 |
| 内链密度 | 0 | 每页 4-6 个内链 |

---

## 2. 核心决策

| 决策项 | 选择 | 理由 |
|--------|------|------|
| 子站集成方式 | 方案 A：镜像索引页 | SEO 最优，工程量可控，子站保持独立 |
| AU 税务定位 | 保留 /au/ 路径前缀 | YMYL 主题权威性，未来可扩展其他国家 |
| i18n 范围 | en + zh 双语 | 用户明确要求，其他语言后续扩展 |
| 页面生成策略 | 混合模式 | 全部程序化生成确保覆盖，top 工具定制内容提升质量 |
| 首页风格 | 工具中心型 | 减少点击层级，搜索框覆盖长尾词 |

---

## 3. URL 结构

### 3.1 路由设计

```
app/
  [locale]/                    → 语言前缀 (en | zh)
    page.tsx                   → 首页
    tools/
      [slug]/page.tsx          → 工具索引页
    categories/
      [category]/page.tsx      → 分类页
    au/
      page.tsx                 → AU 专区首页
      eofy-tax-savings-calculator/page.tsx
      work-from-home-deduction-calculator/page.tsx
      tax-return-checklist-2026/page.tsx
      eofy-work-purchase-guide/page.tsx
      macbook-tax-deduction-australia/page.tsx
      laptop-tax-deduction-australia/page.tsx
      monitor-tax-deduction-australia/page.tsx
      office-chair-tax-deduction-australia/page.tsx
      headphones-tax-deduction-australia/page.tsx
      phone-tax-deduction-australia/page.tsx
    about/page.tsx
    privacy/page.tsx
    terms/page.tsx
    contact/page.tsx
  layout.tsx                   → 根布局（语言检测 + 重定向）
```

### 3.2 URL 映射规则

主站工具索引页 URL → 子站工具执行页 URL：

```
toolconv.com/en/tools/image-compress/    → image.toolconv.com/compress/
toolconv.com/zh/tools/image-compress/    → image.toolconv.com/zh/compress/
toolconv.com/en/tools/merge-pdf/         → pdf.toolconv.com/merge-pdf/
toolconv.com/zh/tools/merge-pdf/         → pdf.toolconv.com/zh/merge-pdf/
toolconv.com/en/tools/percentage-calculator/ → calc.toolconv.com/percentage-calculator/
toolconv.com/zh/tools/percentage-calculator/ → calc.toolconv.com/zh/percentage-calculator/
```

映射关系由 `data/tools-registry.ts` 中每个工具的 `subdomain` + `subdomainSlug` 字段定义。

### 3.3 多语言标注

每个页面必须包含：

```html
<link rel="canonical" href="https://toolconv.com/en/tools/image-compress/" />
<link rel="alternate" hreflang="en" href="https://toolconv.com/en/tools/image-compress/" />
<link rel="alternate" hreflang="zh" href="https://toolconv.com/zh/tools/image-compress/" />
<link rel="alternate" hreflang="x-default" href="https://toolconv.com/en/tools/image-compress/" />
```

### 3.4 页面规模

| 类型 | 数量 | 说明 |
|------|------|------|
| 首页 | 2 | en/zh |
| 分类页 | 18 | 9类 × 2语言 |
| 工具索引页 | ~300 | 150+ 工具 × 2语言 |
| AU 税务 | ~24 | 12 页 × 2语言 |
| 静态页 | 10 | 5 页 × 2语言 |
| **总计** | **~354** | 全部 SSG 静态导出 |

---

## 4. 页面设计

### 4.1 首页

从上到下的区块：

1. **Navbar**：Logo | Tools(下拉) | AU Tax | 主题切换 | 语言切换
2. **Hero Section**：
   - H1: "Free Online Tools & Calculators" / "免费在线工具和计算器"
   - 搜索框：输入即过滤工具列表（客户端 JS 过滤）
   - CTA 按钮：[浏览全部工具] [AU 税务计算器]
3. **分类网格**：3×3 网格，9 个分类卡片，每个显示图标+名称+工具数量
4. **热门工具**：12 个精选工具卡片，4×3 网格
5. **AU EOFY Tax Tools**：独立视觉区块，3 个工具卡片 + 免责声明
6. **为什么选择 toolconv**：4 个特性卡片（隐私优先/无需注册/永久免费/双语支持）
7. **Footer**

### 4.2 分类页

1. 面包屑：Home > {分类名}
2. H1 + 描述
3. 工具卡片网格（2-3 列），每卡包含：图标 + 名称 + 简述 + [使用工具→] 按钮
4. 相关分类推荐（2-3 个）

### 4.3 工具索引页 — 标准模板

程序化生成，所有 150+ 工具共用：

1. 面包屑：Home > {分类} > {工具名}
2. H1 + 描述
3. [使用工具 →] 按钮，链接到子站
4. 功能特性列表（3-5 项）
5. 支持格式（如有 inputFormats/outputFormats）
6. FAQ（2-3 个通用问题 + FAQPage Schema）
7. 相关工具推荐（4-6 个同分类工具卡片）
8. 免责声明 + Footer

### 4.4 工具索引页 — 精选模板

Top 30 工具使用，在标准模板基础上增加：

1. 详细使用指南（3-5 步骤 + HowTo Schema）
2. 扩展 FAQ（5-8 个深度问题）
3. 替代工具对比表
4. 使用场景示例

### 4.5 AU 税务页面

保持现有设计，增加：
- 面包屑导航
- hreflang 标注
- 内链回工具区（"See all image tools →" 等）
- 统一 Footer 样式

---

## 5. 数据层

### 5.1 工具注册表

`data/tools-registry.ts` — 汇总所有子站工具元数据：

```typescript
export interface ToolIndexMeta {
  slug: string;              // 主站 URL slug
  title: { en: string; zh: string };
  description: { en: string; zh: string };
  category: string;          // 分类 key (image/pdf/calc/...)
  subdomain: string;         // 子站域名前缀 (image/pdf/calc/...)
  subdomainSlug: string;     // 子站中工具的 slug
  icon: string;              // emoji 图标
  keywords: { en: string[]; zh: string[] };
  features: { en: string[]; zh: string[] };
  inputFormats?: string[];
  outputFormats?: string[];
  isFeatured: boolean;       // 是否精选工具
  featuredGuide?: {          // 精选工具的定制内容
    steps: { en: any[]; zh: any[] };
    extendedFaq: { en: any[]; zh: any[] };
    alternatives: { en: any[]; zh: any[] };
  };
}
```

数据来源：通过 `scripts/extract-tools.ts` 脚本从各子站 `src/lib/tools.ts` 的 `TOOLS` 数组提取，输出到 `data/tools-registry.ts`。脚本逻辑：
1. 读取每个子站的 `src/lib/tools.ts`
2. 提取 slug / title / description / category / icon / keywords 等字段
3. 补充中文翻译（优先从子站的 i18n 文件提取，缺失则标记待翻译）
4. 标记精选工具（根据 `data/featured-tools.ts` 的 slug 列表）
5. 输出合并后的 `data/tools-registry.ts`

运行时机：每次子站工具增减后手动执行 `npx tsx scripts/extract-tools.ts`。

### 5.2 分类定义

`data/categories.ts`：

```typescript
export interface CategoryDef {
  key: string;               // URL slug
  name: { en: string; zh: string };
  description: { en: string; zh: string };
  icon: string;
  subdomain: string;         // 对应子站
}
```

9 大分类：

| key | en | zh | subdomain |
|-----|----|----|-----------|
| unit | Unit Converter | 单位换算 | unit |
| image | Image Tools | 图片工具 | image |
| pdf | PDF Tools | PDF 工具 | pdf |
| audio | Audio Tools | 音频工具 | audio |
| calc | Calculator | 计算器 | calc |
| data | Data Tools | 数据工具 | data |
| qr | QR & Barcode | 二维码与条码 | qr |
| video | Video Tools | 视频工具 | video |
| web | Web Tools | 网页工具 | web |

### 5.3 精选工具列表

`data/featured-tools.ts` — 手动维护 Top 30 工具 slug 列表和定制内容。

首批精选工具（按子站流量和搜索热度选取）：
- image: compress, resize, crop, png-to-jpg, jpg-to-png, webp-to-png
- pdf: merge-pdf, split-pdf, compress-pdf, pdf-to-jpg, jpg-to-pdf, pdf-to-word
- calc: percentage-calculator, loan-calculator, mortgage-calculator, bmi-calculator
- audio: convert, trim, compress
- data: json-formatter-validator, csv-to-json, json-to-csv, excel-to-csv
- qr: url-qr-code-generator, wifi-qr-code-generator, barcode-generator
- video: convert, video-to-gif, compress, trim
- web: utm-builder, meta-tag-generator, jwt-decoder
- unit: length-converter, weight-converter, temperature-converter

总计 30 个工具。后续根据 Search Console 数据调整。

---

## 6. 组件体系

```
components/
  layout/
    Navbar.tsx          → 全局导航栏
    Footer.tsx          → 全局页脚
    Breadcrumb.tsx      → 面包屑（Schema 内嵌）
  seo/
    JsonLd.tsx          → JSON-LD Schema 注入
    CanonicalLinks.tsx  → canonical + hreflang
  tools/
    ToolSearch.tsx      → 首页搜索过滤（client component）
    ToolCard.tsx        → 工具卡片（首页/分类页/相关推荐共用）
    ToolIndexPage.tsx   → 标准工具索引页模板
    ToolFeaturedPage.tsx → 精选工具索引页模板
    CategoryPage.tsx     → 分类页模板
  au/
    Disclaimer.tsx
    MiniCalculator.tsx
    EOFYSavingsCalculator.tsx
    WFHDeductionCalculator.tsx
    ProductGuide.tsx
    ChecklistContent.tsx
```

### 6.1 Navbar 设计

```
┌─────────────────────────────────────────────────┐
│ 🛠️ toolconv   Tools▾  AU Tax  ☀️  🌐▾        │
└─────────────────────────────────────────────────┘

Tools 下拉菜单:
┌────────────────────┐
│ 按分类浏览          │
│ 📐 Unit Converter  │
│ 🖼️ Image Tools    │
│ 📄 PDF Tools       │
│ 🎧 Audio Tools     │
│ 🔢 Calculator      │
│ 📊 Data Tools      │
│ 📱 QR & Barcode    │
│ 📹 Video Tools     │
│ 🌐 Web Tools       │
│────────────────────│
│ 热门工具            │
│ 🖼️ Image Compress │
│ 📄 PDF Merge       │
│ 📐 Unit Convert    │
│────────────────────│
│ [浏览全部工具 →]    │
└────────────────────┘
```

### 6.2 ToolCard 组件

```
┌──────────────────────┐
│  🖼️                  │
│  Image Compressor    │
│  Compress JPG, PNG... │
│  ┌────────────────┐  │
│  │  使用工具 →     │  │
│  └────────────────┘  │
└──────────────────────┘
```

Props: slug, title, description, icon, href (子站 URL)

---

## 7. SEO 策略

### 7.1 Schema 标注

| 页面 | Schema 类型 | 说明 |
|------|-------------|------|
| 首页 | WebSite + SearchAction | 搜索框结构化 |
| 分类页 | CollectionPage + ItemList | 工具列表结构化 |
| 工具索引页(标准) | FAQPage + BreadcrumbList | FAQ 可被富摘要展示 |
| 工具索引页(精选) | FAQPage + HowTo + BreadcrumbList | 步骤指南可被富摘要展示 |
| AU 税务计算器 | FAQPage + SoftwareApplication | 计算器信息结构化 |
| AU 产品指南 | FAQPage + BreadcrumbList | FAQ 富摘要 |

### 7.2 Sitemap 拆分

```
sitemap.xml              → 索引文件
sitemap-pages.xml        → 首页 + 静态页 (12 URL)
sitemap-categories.xml   → 分类页 (18 URL)
sitemap-tools.xml        → 工具索引页 (~300 URL)
sitemap-au.xml           → AU 税务页 (~24 URL)
```

### 7.3 内链策略

- 首页 → 所有分类 → 分类下所有工具（扇形展开）
- 工具页 → 同分类 4-6 个推荐 → 所属分类页（回链）
- AU 税务工具 → 产品指南 → 计算器（闭环互链）
- 每个页面底部：相关分类推荐（2-3 个）

### 7.4 GEO 优化

- 每个工具页提供结构化的"什么是 X 工具"/"如何使用 X"内容段落
- FAQ 使用问答格式，便于 AI 引擎直接引用
- 精选工具的 HowTo 步骤清晰编号，便于 AI 提取

---

## 8. i18n 实现

### 8.1 翻译文件

```
messages/
  en.json   → 英文（主文件）
  zh.json   → 简体中文
```

翻译 key 分类：
- `nav.*` — 导航栏 (25 key)
- `home.*` — 首页 (30 key)
- `tools.*` — 工具通用 (10 key)
- `calc.*` — 计算器 (32 key)
- `calc.wfh.*` — WFH 计算器 (14 key)
- `product.*` — 产品指南 (12 key)
- `checklist.*` — 报税清单 (18 key)
- `cat.*` — 分类名 (9 key)
- `footer.*` — 页脚 (5 key)
- `meta.*` — 元数据 (4 key)

### 8.2 语言检测与重定向

根布局 `app/layout.tsx` 逻辑：
1. 检查 URL 路径是否有 locale 前缀
2. 无 → 检查 `Accept-Language` 或 cookie → 重定向到 `/en/` 或 `/zh/`
3. 有 → 渲染对应语言版本

### 8.3 客户端切换

语言切换按钮触发 cookie 更新 + 页面跳转：
```
/en/tools/image-compress/ ↔ /zh/tools/image-compress/
```

---

## 9. 技术栈

| 技术 | 版本/配置 | 说明 |
|------|----------|------|
| Next.js | 16.x | App Router + SSG |
| React | 19.x | Client/Server Components |
| Tailwind CSS | 3.4.x | 暗色主题支持 |
| TypeScript | 5.x | 严格模式 |
| 部署 | Vercel | 静态导出 |
| 域名 | toolconv.com | 主站 |
| 子站 | *.toolconv.com | 各自独立部署 |

构建配置：
```typescript
// next.config.ts
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
};
```

---

## 10. 实施顺序

### Phase 1: 基础架构重建
1. 重构为 `[locale]` 动态路由
2. 更新 i18n 系统（en/zh 双语）
3. 创建 tools-registry.ts 和 categories.ts
4. 实现统一 Layout（Navbar + Footer + Breadcrumb）
5. 更新 Vercel 部署配置

### Phase 2: 核心页面
6. 新首页（工具中心型 + 搜索框）
7. 分类页模板 + 9 个分类页
8. 工具索引页标准模板
9. 工具索引页精选模板
10. 生成全部 150+ 工具索引页

### Phase 3: AU 税务整合
11. AU 税务页面迁移到 `[locale]/au/` 路径
12. 统一面包屑 + 内链
13. 增加中英文翻译

### Phase 4: SEO 优化
14. 全量 Schema 标注
15. Sitemap 拆分生成
16. 内链网络完善
17. Canonical + hreflang 标注

### Phase 5: 验证上线
18. 构建测试 + 死链检查
19. Lighthouse 评分优化
20. Vercel 部署 + Search Console 提交

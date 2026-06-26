# ToolConv 主站重构规划文档

> 生成日期：2026-06-25
> 状态：待确认
> 核心目标：将 toolconv.com 从"子站入口页"升级为"全工具聚合 + 澳洲 EOFY 税务计算器专区"，大幅提升 SEO 流量和变现能力

---

## 一、现状诊断

### 1.1 当前架构

```
toolconv.com (纯 HTML 静态站，7 个页面)
├── index.html          ← 首页：仅 4 张子站入口卡片
├── about.html
├── privacy.html
├── terms.html
├── contact.html
├── 404.html
└── sitemap.xml         ← 仅索引子站 sitemap

子站（各自独立域名 + 独立 Vercel 项目）：
├── unit.toolconv.com   ← 单位换算
├── image.toolconv.com  ← 图片工具
├── pdf.toolconv.com    ← PDF 工具
├── audio.toolconv.com  ← 音频工具
├── calc.toolconv.com   ← 计算器工具
├── data.toolconv.com   ← 数据工具
├── qr.toolconv.com     ← 二维码工具
├── video.toolconv.com  ← 视频工具
└── web.toolconv.com    ← Web 开发工具
```

### 1.2 核心问题

| 问题 | 影响 |
|------|------|
| 首页只有 4 张卡片外链到子站，零原创内容 | Google 无内容可索引，主站几乎无搜索流量 |
| 所有工具页面分散在子域名 | 子域权重不共享，主域 DA（Domain Authority）浪费 |
| 无计算器/交互工具在主站 | 高商业意图关键词（calculator、estimator）完全缺失 |
| Sitemap 仅 5 个页面 | 搜索引擎发现页面极少 |
| 纯 HTML 无 SSR/SSG | 无法做程序化页面生成，规模化困难 |

### 1.3 技术栈

- 当前：纯 HTML + Tailwind CDN + i18n JS（8 语言）
- 部署：Vercel 静态托管，`vercel --prod --yes --archive=tgz`
- 域名：toolconv.com（Cloudflare DNS → Vercel）

---

## 二、重构战略

### 2.1 核心定位

**Before**：工具站导航页（零内容，零流量）
**After**：全工具聚合平台 + 垂直专区（澳洲 EOFY 税务计算器为首期垂直）

### 2.2 设计原则

1. **主站聚合**：所有工具页面放在 `toolconv.com/` 目录下，不再只靠子站外链
2. **子站共存**：子站保持独立运行，主站页面做内链 + 交叉引流
3. **垂直切入**：首期用澳洲 EOFY 税务计算器验证高意图流量，成功后扩展其他垂直
4. **SEO 优先**：每个工具页都是独立的 SEO 落地页（独立 title/meta/h1/schema/faq）
5. **纯前端计算**：税务计算器全部浏览器端运算，零后端，零数据收集，提升用户信任

### 2.3 技术选型

| 方案 | 推荐 | 理由 |
|------|------|------|
| 框架 | **Next.js 16 SSG** | 与现有子站技术栈统一，支持程序化页面生成 |
| 样式 | Tailwind CSS | 一致性 |
| i18n | next-intl 或自建 JSON | 支持 8+ 语言 |
| 部署 | Vercel 静态导出 | 与现有流程一致 |
| 计算器 | 纯 React 组件 | 浏览器端运算，无隐私风险 |

---

## 三、站点信息架构（新）

### 3.1 URL 结构设计

```
toolconv.com/
├── /                                    ← 新首页（全工具聚合 + 垂直专区入口）
│
├── /au/                                 ← 澳洲 EOFY 税务专区（首期垂直）
│   ├── /au/eofy-tax-savings-calculator           [S]  EOFY 购买省税计算器
│   ├── /au/work-from-home-deduction-calculator   [S]  居家办公抵扣计算器
│   ├── /au/tax-return-checklist-2026             [A]  报税清单 2026
│   ├── /au/eofy-work-purchase-guide              [A]  EOFY 工作采购指南
│   ├── /au/macbook-tax-deduction-australia        [A+] MacBook 抵扣详解
│   ├── /au/office-chair-tax-deduction-australia   [A+] 办公椅抵扣详解
│   ├── /au/monitor-tax-deduction-australia        [A]  显示器抵扣详解
│   ├── /au/laptop-tax-deduction-australia         [A]  笔记本抵扣详解
│   ├── /au/headphones-tax-deduction-australia     [A]  耳机抵扣详解
│   ├── /au/phone-tax-deduction-australia          [B+] 手机抵扣详解
│   ├── /au/standing-desk-tax-deduction            [B+] 站立桌抵扣详解
│   └── /au/eofy-laptop-deals-tax-deductible       [B+] EOFY 笔记本折扣是否可抵扣
│
├── /tools/                              ← 全工具目录（聚合子站工具入口）
│   ├── /tools/unit-converter           ← 跳转 unit.toolconv.com 或内嵌
│   ├── /tools/image-compressor
│   ├── /tools/pdf-merge
│   ├── /tools/audio-converter
│   └── ...（按子站分类聚合）
│
├── /about
├── /privacy
├── /terms
├── /contact
└── /sitemap.xml
```

### 3.2 首页新设计

首页从"4 张卡片外链"升级为"内容丰富的工具聚合平台首页"：

```
┌─────────────────────────────────────────────────┐
│  Navbar: Logo | Tools ▾ | AU Tax ▾ | About     │
│         [Language] [Theme]                       │
├─────────────────────────────────────────────────┤
│                                                  │
│  Hero: Free Online Tools & Calculators           │
│  Subtitle: Unit converter, image tools, PDF,     │
│  audio, and Australian tax-time calculators.     │
│  [Browse All Tools] [AU Tax Calculator →]        │
│                                                  │
├─────────────────────────────────────────────────┤
│  🇦🇺 AU EOFY Tax Tools (Featured Section)        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐        │
│  │EOFY Tax  │ │WFH       │ │Tax Return│        │
│  │Savings   │ │Deduction │ │Checklist │        │
│  │Calculator│ │Calculator│ │2026      │        │
│  └──────────┘ └──────────┘ └──────────┘        │
│  [View All AU Tax Tools →]                       │
│                                                  │
├─────────────────────────────────────────────────┤
│  All Tools by Category                           │
│  ┌─ Unit Converter ──────────────────────┐      │
│  │ Length | Weight | Temp | Area | Speed  │      │
│  └───────────────────────────────────────┘      │
│  ┌─ Image Tools ─────────────────────────┐      │
│  │ Compress | Resize | Convert | Crop    │      │
│  └───────────────────────────────────────┘      │
│  ┌─ PDF Tools ───────────────────────────┐      │
│  │ Merge | Split | Compress | Convert    │      │
│  └───────────────────────────────────────┘      │
│  ┌─ Audio Tools ─────────────────────────┐      │
│  │ Convert | Trim | Merge | Compress     │      │
│  └───────────────────────────────────────┘      │
│  ┌─ Calculator & Data ──────────────────┐      │
│  │ Calculator | CSV | JSON | QR Code    │      │
│  └───────────────────────────────────────┘      │
│                                                  │
├─────────────────────────────────────────────────┤
│  Popular Tools (快速入口，12 个最常用工具)         │
│  [Image Compress] [PDF Merge] [Unit Convert]     │
│  [Audio Convert] [QR Generate] [CSV → JSON]     │
│  ...                                             │
│                                                  │
├─────────────────────────────────────────────────┤
│  Why toolconv? (Publisher Content)               │
│  ┌────────┐ ┌────────┐ ┌────────┐ ┌────────┐   │
│  │Browser │ │No      │ │Free    │ │Multi   │   │
│  │First   │ │Signup  │ │Forever │ │Lang    │   │
│  └────────┘ └────────┘ └────────┘ └────────┘   │
│                                                  │
├─────────────────────────────────────────────────┤
│  FAQ (Schema)                                    │
│  Is toolconv free? | Are my files uploaded? |    │
│  What tools are available? | Is tax calculator   │
│  advice?                                         │
│                                                  │
├─────────────────────────────────────────────────┤
│  Footer                                          │
│  Tools | AU Tax | About | Privacy | Terms        │
│  © 2026 toolconv · Browser-based tools           │
└─────────────────────────────────────────────────┘
```

---

## 四、澳洲 EOFY 税务专区详细设计

### 4.1 专区首页 `/au/`

```
┌─────────────────────────────────────────────────┐
│  Breadcrumb: Home > AU Tax Tools                │
│                                                  │
│  H1: Australian EOFY Tax Calculators 2026        │
│  Subtitle: Free tools to estimate your work      │
│  expense deductions and EOFY purchase savings.   │
│  Educational estimates only — not tax advice.    │
│                                                  │
│  [两个核心计算器大卡片]                              │
│  ┌──────────────────┐ ┌──────────────────┐      │
│  │ 🧮 EOFY Tax      │ │ 🏠 WFH           │      │
│  │ Savings          │ │ Deduction        │      │
│  │ Calculator       │ │ Calculator       │      │
│  │                  │ │                  │      │
│  │ Estimate how     │ │ Calculate your   │      │
│  │ much tax you     │ │ work-from-home   │      │
│  │ could save on    │ │ deduction using  │      │
│  │ EOFY work        │ │ the ATO fixed    │      │
│  │ purchases        │ │ rate method      │      │
│  │                  │ │                  │      │
│  │ [Try Now →]      │ │ [Try Now →]      │      │
│  └──────────────────┘ └──────────────────┘      │
│                                                  │
│  Can I claim...? (产品抵扣指南列表)                │
│  ├── Can I claim a MacBook on tax?              │
│  ├── Can I claim an office chair on tax?        │
│  ├── Can I claim a monitor on tax?              │
│  ├── Can I claim headphones on tax?             │
│  └── Can I claim a phone on tax?                │
│                                                  │
│  Tax Return Checklist 2026                       │
│  [Download Free Checklist →]                     │
│                                                  │
│  Important Disclaimer                            │
│  This is general information only...             │
└─────────────────────────────────────────────────┘
```

### 4.2 MVP 1：EOFY Tax Savings Calculator

**URL**：`/au/eofy-tax-savings-calculator`
**Title**：EOFY Tax Savings Calculator Australia 2026
**H1**：EOFY Work Purchase Tax Savings Calculator

#### 输入表单

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| Product category | Select | Laptop | Laptop/Monitor/Office Chair/Phone/Headphones/Desk/Other |
| Price before discount | Number | - | AUD |
| EOFY sale price | Number | - | AUD |
| Work use percentage | Slider | 80% | 0–100% |
| Annual income | Select | $45,001–$135,000 | 澳洲税率区间 |
| Item cost under $300? | Radio | Auto | 根据价格自动判断，可手动覆盖 |
| Is it mainly for work? | Radio | Yes | 影响能否抵扣 |

#### 输出结果

```
┌─────────────────────────────────────────┐
│  📊 Your Estimated Tax Savings          │
│                                         │
│  Discount saved:            $500.00     │
│  Deductible amount:         $1,199.20   │
│  Estimated tax saving:      $359.76     │
│  Effective after-tax cost:  $1,139.24   │
│                                         │
│  ─────────────────────────────────      │
│  Calculation breakdown:                 │
│  Sale price:     $1,499.00             │
│  × Work use:     80%                   │
│  = Deductible:   $1,199.20             │
│  × Marginal tax: 30% ($45,001–$135k)   │
│  = Tax saving:   $359.76              │
│                                         │
│  ⚠️ Important notes:                    │
│  • Items over $300 may need to be      │
│    depreciated over multiple years     │
│  • Private use portion is not          │
│    deductible                          │
│  • This is an estimate only, not tax   │
│    advice                              │
│  [ATO Source →]                         │
└─────────────────────────────────────────┘
```

#### 计算逻辑

```javascript
// 澳洲 2025-26 个人所得税率
const TAX_BRACKETS = [
  { min: 0,      max: 18200,   rate: 0      },
  { min: 18201,  max: 45000,   rate: 0.16   },
  { min: 45001,  max: 135000,  rate: 0.30   },
  { min: 135001, max: 190000,  rate: 0.37   },
  { min: 190001, max: Infinity, rate: 0.45  },
];

// 核心计算
function calculateTaxSaving(salePrice, workUsePct, marginalRate, under300) {
  const deductibleAmount = salePrice * (workUsePct / 100);
  const taxSaving = deductibleAmount * marginalRate;
  const effectiveCost = salePrice - taxSaving;
  
  // $300 以下可即时抵扣，以上需折旧
  const depreciationNote = under300 
    ? 'Immediate deduction (item under $300)'
    : 'May need depreciation over effective life';
  
  return { deductibleAmount, taxSaving, effectiveCost, depreciationNote };
}
```

#### Schema 结构化数据

```json
{
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "EOFY Tax Savings Calculator",
  "applicationCategory": "FinanceApplication",
  "operatingSystem": "Web",
  "offers": { "@type": "Offer", "price": "0", "priceCurrency": "AUD" },
  "description": "Estimate your tax savings on EOFY work purchases in Australia for the 2025-26 financial year."
}
```

```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "question": "Can I claim EOFY purchases on tax?",
      "answer": "You can claim work-related purchases as deductions if they are primarily used for work..."
    },
    {
      "question": "Do I get the full amount back as a refund?",
      "answer": "No. A deduction reduces your taxable income. The actual tax saving depends on your marginal tax rate..."
    }
  ]
}
```

```json
{
  "@context": "https://schema.org",
  "@type": "HowTo",
  "name": "How to calculate EOFY tax savings",
  "step": [
    { "text": "Enter the EOFY sale price of the item" },
    { "text": "Set your work-use percentage" },
    { "text": "Select your income bracket" },
    { "text": "Review the estimated tax saving and notes" }
  ]
}
```

### 4.3 MVP 2：Work From Home Deduction Calculator

**URL**：`/au/work-from-home-deduction-calculator`
**Title**：Work From Home Deduction Calculator Australia 2026
**H1**：WFH Deduction Calculator — ATO Fixed Rate Method 2025–26

#### 输入表单

| 字段 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| Financial year | Select | 2025–26 | 影响 fixed rate |
| WFH hours per week | Number | 30 | 每周居家办公小时 |
| Number of weeks worked | Number | 48 | 工作周数 |
| Fixed rate method | Display | $0.70/hour | 2025–26 ATO rate |
| Extra equipment cost | Number | 0 | 电脑/显示器/椅子等 |
| Work-use % for equipment | Slider | 80% | 设备工作用途比例 |
| Income bracket | Select | $45,001–$135,000 | 用于估算边际税率 |

#### 输出结果

```
┌─────────────────────────────────────────┐
│  📊 Your Estimated WFH Deduction        │
│                                         │
│  Total WFH hours:          1,440        │
│  Fixed rate deduction:     $1,008.00    │
│                                         │
│  Equipment deductible:     $640.00      │
│  (Equipment: $800 × 80% work use)       │
│                                         │
│  ─────────────────────────────────      │
│  Total estimated deduction: $1,648.00   │
│  Estimated tax saving:     $494.40      │
│                                         │
│  ⚠️ Notes:                              │
│  • Fixed rate covers electricity, gas,  │
│    internet, phone, stationery          │
│  • Do NOT double-claim these items      │
│  • Keep a diary of WFH hours           │
│  • Equipment over $300: depreciate      │
│  [ATO Fixed Rate Method →]              │
└─────────────────────────────────────────┘
```

#### 计算逻辑

```javascript
function calculateWFHDeduction(hoursPerWeek, weeks, equipmentCost, equipWorkUse, marginalRate) {
  const totalHours = hoursPerWeek * weeks;
  const fixedRateDeduction = totalHours * 0.70; // 2025-26 rate
  
  const equipmentDeduction = equipmentCost * (equipWorkUse / 100);
  
  const totalDeduction = fixedRateDeduction + equipmentDeduction;
  const taxSaving = totalDeduction * marginalRate;
  
  return { totalHours, fixedRateDeduction, equipmentDeduction, totalDeduction, taxSaving };
}
```

### 4.4 MVP 3：产品抵扣指南页

以 `/au/macbook-tax-deduction-australia` 为模板，批量生成产品页：

#### 页面结构

```
┌─────────────────────────────────────────────────┐
│  Breadcrumb: Home > AU Tax > MacBook Deduction  │
│                                                  │
│  H1: Can You Claim a MacBook on Tax in Australia?│
│                                                  │
│  [Quick Answer Box]                              │
│  Yes, you can claim a MacBook as a work-related  │
│  deduction if it's primarily used for work...    │
│                                                  │
│  ┌─ Key Rules ──────────────────────────────┐   │
│  │ • Must be primarily for work use          │   │
│  │ • Need to apportion private use           │   │
│  │ • Over $300: depreciate over effective    │   │
│  │   life (typically 2-4 years for laptop)   │   │
│  │ • Under $300: immediate deduction         │   │
│  │ • Keep receipts and records               │   │
│  └───────────────────────────────────────────┘   │
│                                                  │
│  [Inline Mini Calculator]                        │
│  Enter MacBook price and work-use % to see       │
│  your estimated tax saving                       │
│  [Price: $____] [Work use: __%]                  │
│  → Estimated tax saving: $___                    │
│  [Use Full Calculator →]                         │
│                                                  │
│  Detailed Guide                                  │
│  ├── When can you claim?                        │
│  ├── How much can you claim?                    │
│  ├── Depreciation rules                         │
│  ├── What records to keep                       │
│  └── Common mistakes to avoid                   │
│                                                  │
│  EOFY MacBook Deals (Affiliate Section)          │
│  ┌──────┐ ┌──────┐ ┌──────┐                    │
│  │MacBook│ │MacBook│ │MacBook│                    │
│  │Air M3 │ │Pro M3 │ │Air M2 │                    │
│  │$1,299 │ │$1,799 │ │$999   │                    │
│  └──────┘ └──────┘ └──────┘                    │
│  [Estimate your after-tax cost →]               │
│                                                  │
│  FAQ (Schema)                                    │
│  ├── Is a MacBook tax deductible?               │
│  ├── Can I claim the full price?                │
│  ├── Do I need to depreciate?                   │
│  └── What if I use it for personal too?         │
│                                                  │
│  Disclaimer                                      │
│  This is general information only...             │
│  [ATO Source: Depreciating Assets →]             │
└─────────────────────────────────────────────────┘
```

### 4.5 MVP 4：Tax Return Checklist 2026

**URL**：`/au/tax-return-checklist-2026`

```
┌─────────────────────────────────────────────────┐
│  H1: Australia Tax Return Checklist 2026         │
│                                                  │
│  [Interactive Checklist]                         │
│  ☐ Income statement is "tax ready"              │
│  ☐ WFH hours log recorded                       │
│  ☐ Internet/phone bills for work portion        │
│  ☐ EOFY purchase receipts saved                 │
│  ☐ Work-use percentage documented               │
│  ☐ Items over $300: depreciation schedule       │
│  ☐ Bank interest statements                     │
│  ☐ Private health insurance details             │
│  ☐ Wait until late July for pre-fill data       │
│                                                  │
│  Progress: 3/9 items checked                     │
│  [Download as PDF] [Email me this checklist]     │
│                                                  │
│  Key Dates                                       │
│  ├── 1 July: New financial year begins          │
│  ├── Late July: ATO pre-fill data available     │
│  ├── 31 Oct: Self-lodgment deadline             │
│  └── May 2027: Tax agent deadline               │
│                                                  │
│  Related Tools                                   │
│  [WFH Calculator] [EOFY Savings Calculator]     │
└─────────────────────────────────────────────────┘
```

---

## 五、SEO 策略

### 5.1 关键词矩阵

| 优先级 | 关键词 | 月搜索量估 | 竞争度 | 对应页面 |
|--------|--------|-----------|--------|---------|
| S | eofy tax calculator | 5K-10K | 中 | /au/eofy-tax-savings-calculator |
| S | work from home deduction calculator | 3K-8K | 中 | /au/work-from-home-deduction-calculator |
| A+ | macbook tax deduction australia | 1K-3K | 低 | /au/macbook-tax-deduction-australia |
| A+ | office chair tax deduction | 500-1K | 低 | /au/office-chair-tax-deduction-australia |
| A | monitor tax deduction australia | 500-1K | 低 | /au/monitor-tax-deduction-australia |
| A | tax return checklist australia | 2K-5K | 中 | /au/tax-return-checklist-2026 |
| A | eofy work purchases tax | 1K-2K | 低 | /au/eofy-work-purchase-guide |
| B+ | eofy laptop deals tax deductible | 500-1K | 低 | /au/eofy-laptop-deals-tax-deductible |
| B+ | laptop tax deduction australia | 500-1K | 低 | /au/laptop-tax-deduction-australia |

### 5.2 On-Page SEO 规范

每个工具/指南页面必须包含：

1. **Title Tag**：`[Primary Keyword] | toolconv`（< 60 字符）
2. **Meta Description**：包含主关键词 + 行动号召（< 160 字符）
3. **H1**：与 Title 一致的主关键词
4. **Breadcrumb**：Home > AU Tax Tools > [Page Name]（Schema BreadcrumbList）
5. **FAQ Schema**：4-6 个高频问答
6. **HowTo Schema**（计算器页）：分步说明
7. **SoftwareApplication Schema**（计算器页）
8. **Canonical URL**：绝对路径 `https://toolconv.com/au/...`
9. **Internal Links**：至少链接到 2 个同专区页面
10. **ATO Source Links**：每个声明引用 ATO 官方链接（E-E-A-T）

### 5.3 Sitemap 规划

```xml
<!-- sitemap.xml (主索引) -->
<sitemapindex>
  <sitemap>
    <loc>https://toolconv.com/sitemap-pages.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://toolconv.com/sitemap-au.xml</loc>  <!-- 新增：澳洲专区 -->
  </sitemap>
  <!-- 子站 sitemap 保持不变 -->
  <sitemap>
    <loc>https://unit.toolconv.com/sitemap.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://image.toolconv.com/sitemap.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://pdf.toolconv.com/sitemap.xml</loc>
  </sitemap>
  <sitemap>
    <loc>https://audio.toolconv.com/sitemap.xml</loc>
  </sitemap>
</sitemapindex>
```

```xml
<!-- sitemap-au.xml (新增) -->
<urlset>
  <url>
    <loc>https://toolconv.com/au/</loc>
    <priority>0.9</priority>
    <changefreq>monthly</changefreq>
  </url>
  <url>
    <loc>https://toolconv.com/au/eofy-tax-savings-calculator</loc>
    <priority>1.0</priority>
    <changefreq>monthly</changefreq>
  </url>
  <url>
    <loc>https://toolconv.com/au/work-from-home-deduction-calculator</loc>
    <priority>1.0</priority>
    <changefreq>monthly</changefreq>
  </url>
  <!-- ... 其余 AU 页面 -->
</urlset>
```

### 5.4 内链策略

```
首页
├──→ /au/ (专区首页)
│     ├──→ /au/eofy-tax-savings-calculator (核心计算器)
│     │     ├──→ /au/macbook-tax-deduction-australia
│     │     ├──→ /au/laptop-tax-deduction-australia
│     │     └──→ /au/eofy-laptop-deals-tax-deductible
│     ├──→ /au/work-from-home-deduction-calculator
│     │     ├──→ /au/office-chair-tax-deduction-australia
│     │     └──→ /au/monitor-tax-deduction-australia
│     ├──→ /au/tax-return-checklist-2026
│     └──→ /au/eofy-work-purchase-guide
│           ├──→ 所有产品页
│           └──→ 核心计算器
└──→ /tools/ (全工具目录)
      └──→ 子站工具链接
```

---

## 六、变现设计

### 6.1 变现矩阵

| 变现方式 | 适用页面 | 优先级 | 预期 RPM |
|----------|---------|--------|---------|
| Affiliate（办公设备） | 产品抵扣指南页 | P0 | $15-40 |
| Display Ads（AdSense） | 所有 AU 页面 | P0 | $8-20 |
| 付费模板 | Checklist 页 | P1 | 一次性 $5-19 |
| Tax Agent Lead | 专区首页 | P2 | CPA $20-50 |

### 6.2 Affiliate 布局

产品抵扣指南页的 Affiliate 区域：

```
┌─ EOFY [Product] Deals ───────────────────┐
│                                            │
│  [Product Card 1]    [Product Card 2]     │
│  Name + Price        Name + Price         │
│  [Buy at Amazon AU]  [Buy at JB Hi-Fi]   │
│                                            │
│  💡 Use our calculator to estimate your    │
│  after-tax cost before buying.             │
│  [Open EOFY Tax Calculator →]             │
└────────────────────────────────────────────┘
```

优先接入联盟：
- Amazon AU Associates
- Commission Factory（澳洲主流联盟平台）
- Awin / Partnerize

### 6.3 数字产品

| 产品 | 价格 | 分发方式 |
|------|------|---------|
| EOFY Work Expense Tracker (Google Sheet) | $5 AUD | Email delivery |
| WFH Hours Log Template (CSV/Sheets) | Free → Lead magnet | Email capture |
| Tax Receipt Checklist (PDF) | Free → Lead magnet | Email capture |

---

## 七、合规与风险

### 7.1 必须遵守

1. **用词保守**：estimate / guide / educational only / not tax advice
2. **不承诺退税**：never "guaranteed refund"
3. **不替代会计师**：页面底部固定免责声明
4. **不误导抵扣=退税**：教育用户 deduction ≠ refund
5. **不重复抵扣**：Fixed rate method 已覆盖的项目不能再单独 claim
6. **ATO 来源引用**：每个规则引用 ATO 官方链接

### 7.2 页面固定免责声明

```
This calculator is for general educational purposes only and does not constitute 
tax advice. The estimates provided are based on publicly available ATO rates and 
rules for the 2025-26 financial year. Your actual tax position may vary. Always 
verify with the ATO or a registered tax agent before making claims on your tax return.
```

---

## 八、实施计划

### Phase 1：技术基建（Day 1-2）

- [ ] 创建 Next.js 16 项目（替代纯 HTML）
- [ ] 配置 Tailwind CSS + 暗色主题
- [ ] 搭建 i18n 框架（8 语言）
- [ ] 配置 Vercel 部署 + 域名绑定
- [ ] 迁移现有首页内容（about/privacy/terms/contact/404）
- [ ] 实现 Layout（Navbar + Footer + Breadcrumb）

### Phase 2：首页重构（Day 3-4）

- [ ] 新首页设计实现（工具聚合 + AU 专区入口）
- [ ] 全工具目录页 `/tools/`
- [ ] Navbar 增加下拉菜单（Tools / AU Tax）
- [ ] Schema 结构化数据更新
- [ ] Sitemap 更新

### Phase 3：AU 核心计算器（Day 5-7）

- [ ] EOFY Tax Savings Calculator（`/au/eofy-tax-savings-calculator`）
  - [ ] React 计算器组件
  - [ ] 澳洲税率数据
  - [ ] 输入验证 + 结果展示
  - [ ] FAQ Schema + HowTo Schema
  - [ ] ATO 来源链接
  - [ ] 免责声明
- [ ] WFH Deduction Calculator（`/au/work-from-home-deduction-calculator`）
  - [ ] Fixed rate method 计算
  - [ ] 设备抵扣计算
  - [ ] 重复抵扣警告
  - [ ] Schema + FAQ

### Phase 4：内容支撑页（Day 8-10）

- [ ] AU 专区首页（`/au/`）
- [ ] MacBook 抵扣指南（`/au/macbook-tax-deduction-australia`）
- [ ] Office Chair 抵扣指南（`/au/office-chair-tax-deduction-australia`）
- [ ] Monitor 抵扣指南（`/au/monitor-tax-deduction-australia`）
- [ ] Laptop 抵扣指南（`/au/laptop-tax-deduction-australia`）
- [ ] Headphones 抵扣指南（`/au/headphones-tax-deduction-australia`）
- [ ] EOFY Work Purchase Guide（`/au/eofy-work-purchase-guide`）
- [ ] Tax Return Checklist 2026（`/au/tax-return-checklist-2026`）

### Phase 5：SEO 优化 + 上线（Day 11-14）

- [ ] 全部页面 Schema 校验
- [ ] Sitemap 生成
- [ ] robots.txt 更新
- [ ] Google Search Console 提交
- [ ] 内链交叉检查
- [ ] 移动端响应测试
- [ ] Lighthouse 跑分（目标 Performance 90+ / SEO 95+）
- [ ] Vercel 生产部署

### Phase 6：流量验证 + 迭代（Day 15-30）

- [ ] Search Console 监控索引和展现
- [ ] 根据搜索词补充新页面
- [ ] Affiliate 链接接入
- [ ] AdSense 广告位优化
- [ ] Email capture + Lead magnet 上线
- [ ] 产品推荐表（EOFY Deals）

---

## 九、技术架构细节

### 9.1 项目结构

```
toolconv-landing/
├── app/
│   ├── layout.tsx                    ← Root Layout (html/body/lang/dir)
│   ├── page.tsx                      ← 新首页
│   ├── au/
│   │   ├── page.tsx                  ← AU 专区首页
│   │   ├── eofy-tax-savings-calculator/
│   │   │   └── page.tsx              ← EOFY 计算器
│   │   ├── work-from-home-deduction-calculator/
│   │   │   └── page.tsx              ← WFH 计算器
│   │   ├── tax-return-checklist-2026/
│   │   │   └── page.tsx              ← Checklist
│   │   ├── eofy-work-purchase-guide/
│   │   │   └── page.tsx              ← 采购指南
│   │   ├── macbook-tax-deduction-australia/
│   │   │   └── page.tsx              ← MacBook 抵扣
│   │   ├── office-chair-tax-deduction-australia/
│   │   │   └── page.tsx
│   │   ├── monitor-tax-deduction-australia/
│   │   │   └── page.tsx
│   │   ├── laptop-tax-deduction-australia/
│   │   │   └── page.tsx
│   │   └── headphones-tax-deduction-australia/
│   │       └── page.tsx
│   ├── tools/
│   │   └── page.tsx                  ← 全工具目录
│   ├── about/
│   │   └── page.tsx
│   ├── privacy/
│   │   └── page.tsx
│   ├── terms/
│   │   └── page.tsx
│   └── contact/
│       └── page.tsx
├── components/
│   ├── layout/
│   │   ├── Navbar.tsx
│   │   ├── Footer.tsx
│   │   └── Breadcrumb.tsx
│   ├── calculator/
│   │   ├── EOFYSavingsCalculator.tsx  ← 核心计算器组件
│   │   ├── WFHDeductionCalculator.tsx
│   │   ├── TaxBracketSelector.tsx
│   │   ├── WorkUseSlider.tsx
│   │   └── ResultCard.tsx
│   ├── au/
│   │   ├── MiniCalculator.tsx         ← 产品页内嵌小计算器
│   │   ├── ProductGuide.tsx           ← 产品抵扣指南模板
│   │   ├── Checklist.tsx              ← 交互式清单
│   │   └── Disclaimer.tsx             ← 免责声明组件
│   ├── tools/
│   │   ├── ToolCard.tsx
│   │   └── ToolCategoryGrid.tsx
│   └── seo/
│       ├── FAQSchema.tsx
│       ├── HowToSchema.tsx
│       └── BreadcrumbSchema.tsx
├── data/
│   ├── tax-brackets-au.json           ← 澳洲税率数据
│   ├── wfh-rates.json                 ← WFH fixed rate 历史
│   ├── product-categories.json        ← 产品分类数据
│   └── tools-catalog.json             ← 全工具目录数据
├── lib/
│   ├── tax-calculator.ts              ← 税务计算逻辑
│   ├── wfh-calculator.ts              ← WFH 计算逻辑
│   ├── seo.ts                         ← SEO 工具函数
│   └── i18n.ts                        ← 国际化工具
├── messages/                          ← i18n 翻译文件
│   ├── en.json
│   ├── zh.json
│   ├── ja.json
│   └── ...
├── public/
│   ├── sitemap.xml
│   ├── sitemap-au.xml
│   ├── sitemap-pages.xml
│   ├── robots.txt
│   ├── ads.txt
│   └── og-image.png
├── next.config.ts
├── tailwind.config.ts
├── package.json
├── vercel.json
└── deploy.sh
```

### 9.2 澳洲税率数据

```json
{
  "2025-26": {
    "brackets": [
      { "min": 0,      "max": 18200,   "rate": 0,    "label": "$0 – $18,200"       },
      { "min": 18201,  "max": 45000,   "rate": 0.16, "label": "$18,201 – $45,000"   },
      { "min": 45001,  "max": 135000,  "rate": 0.30, "label": "$45,001 – $135,000"  },
      { "min": 135001, "max": 190000,  "rate": 0.37, "label": "$135,001 – $190,000" },
      { "min": 190001, "max": null,    "rate": 0.45, "label": "$190,001+"           }
    ],
    "wfhFixedRate": 0.70,
    "wfhFixedRateUnit": "per hour",
    "instantDeductionThreshold": 300,
    "sourceUrl": "https://www.ato.gov.au/individuals-and-families/income-deductions-offsets-and-records/deductions-you-can-claim/work-related-deductions/working-from-home-expenses/fixed-rate-method"
  }
}
```

### 9.3 Vercel 配置

```json
{
  "framework": "nextjs",
  "buildCommand": "next build",
  "outputDirectory": "out"
}
```

Next.js 配置需启用静态导出：

```typescript
// next.config.ts
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
};
```

---

## 十、页面数量预估

| 模块 | 页面数 | 说明 |
|------|--------|------|
| 首页 + 法律页面 | 6 | /, /about, /privacy, /terms, /contact, /404 |
| AU 专区首页 | 1 | /au/ |
| AU 计算器 | 2 | EOFY + WFH |
| AU 产品指南 | 6 | MacBook/Laptop/Monitor/Chair/Headphones/Phone |
| AU 内容页 | 2 | Checklist + Purchase Guide |
| 全工具目录 | 1 | /tools/ |
| **合计** | **18** | 首期上线 |

后续可扩展：
- 每新增一个产品品类 = +1 页面
- 年度更新（2026-27 财年）= 税率更新 + 新 Checklist
- 其他国家专区（/uk/, /ca/ 等）= 整套复用

---

## 十一、成功指标

| 指标 | 30 天目标 | 90 天目标 |
|------|----------|----------|
| Google 索引页面 | 15+ | 18+ |
| 有机搜索展现 | 500+/月 | 5,000+/月 |
| 有机搜索点击 | 50+/月 | 500+/月 |
| 计算器使用次数 | 100+ | 1,000+ |
| AdSense 收入 | $5+ | $50+/月 |
| Affiliate 点击 | 20+ | 200+/月 |

---

## 十二、与子站的关系

重构后，主站和子站的关系：

```
toolconv.com（主站，流量入口 + 垂直专区）
  │
  ├── /au/*          ← 主站自有内容（澳洲税务计算器）
  ├── /tools/*       ← 聚合入口（链接到子站）
  │
  ├── unit.toolconv.com    ← 独立运行，主站引流
  ├── image.toolconv.com   ← 独立运行，主站引流
  ├── pdf.toolconv.com     ← 独立运行，主站引流
  ├── audio.toolconv.com   ← 独立运行，主站引流
  ├── calc.toolconv.com    ← 独立运行，主站引流
  ├── data.toolconv.com    ← 独立运行，主站引流
  ├── qr.toolconv.com      ← 独立运行，主站引流
  ├── video.toolconv.com   ← 独立运行，主站引流
  └── web.toolconv.com     ← 独立运行，主站引流
```

关键变化：
1. **主站不再只是跳板**，而是有自有内容和计算器
2. **子站继续独立运营**，但通过主站获得额外内链权重
3. **工具目录页** `/tools/` 将所有子站工具汇总，提升内链密度
4. **垂直专区** `/au/` 验证成功后可复制到其他国家

---

*文档结束。确认后即可进入 Phase 1 技术基建。*

# toolconv.com — pSEO 页面体系验证报告

> 审计基准：实际代码库（`data/tools-registry.ts`、`app/[locale]/**`、`components/pages/ToolDetailPageContent.tsx`、`components/seo/JsonLd.tsx`、`public/sitemap*.xml`）
> 审计日期：2026-07-02
> 现状规模：**150 个工具 / 9 个分类 / 2 语言（en 无前缀 + zh 前缀）**，sitemap-tools 已收录 296 个 URL

---

## 0. 结论速览（TL;DR）

| 维度 | 现状评分 | 一句话结论 |
|---|---|---|
| URL 结构 | 🟢 8/10 | 扁平、语义清晰、canonical/hreflang 完整，仅缺转换页/对比页专属路径 |
| Schema 覆盖 | 🟡 6/10 | 类型齐全，但有 **priceCurrency=AUD 的全局 bug**、SoftwareApplication 缺 rating/URL |
| 数据表字段 | 🔴 4/10 | 字段过于贫瘠，无法支撑差异化正文，是 thin content 的**根因** |
| 页面模板 | 🟡 5/10 | 结构合规，但正文靠 3 条模板化 FAQ 撑，同质化严重 |
| 内链策略 | 🔴 3/10 | `getRelatedTools` 仅同类 `slice(0,N)`，无双向、无跨类、无转换链 |
| pSEO 页面类型 | 🟡 5/10 | 只做了工具页+分类页，**转换矩阵页和对比页两大金矿未开采** |

**最高优先级 3 件事**：① 修 `priceCurrency` bug；② 扩数据表字段（治 thin content 根因）；③ 上线"格式转换矩阵页"这一全新页面类型（你已有 `pdf-to-word` 等 slug，但没有 `X → Y` 的可枚举矩阵体系）。

---

## 1. 适合做 pSEO 的页面类型

pSEO 的本质是「**可枚举的实体 × 稳定的模板 = 规模化的独立搜索意图页**」。基于你现有数据，按投产比排序：

### 🟢 A. 工具页（已存在，需增厚）
- 路由：`/tools/[slug]/`，150 个 slug ✅
- 搜索意图：`compress image online`、`json to csv converter`
- 现状问题：见 §9，正文太薄

### 🟢 B. 分类页 / 聚合页（已存在，需增厚）
- 路由：`/categories/[category]/`，9 个 ✅
- 搜索意图：`pdf tools`、`image tools online`
- 现状问题：本质是 ItemList，缺分类级导购正文与 FAQ

### 🔴 C. 格式转换矩阵页（**强烈建议新增，最大机会**）
- 这是转换类工具站流量的核心。你已有零散的 `pdf-to-word`、`json-to-csv`、`jpg-to-pdf`，但它们只是混在 tools 里的普通工具页，**没有形成可枚举的 `{from}-to-{to}` 矩阵**。
- 搜索意图极其明确且长尾巨大：`png to jpg`、`webp to png`、`heic to jpg`、`csv to json`、`yaml to json`、`mp4 to mp3`……
- 枚举方式：为每个支持的格式对生成一页。图片格式对（jpg/png/webp/gif/heic/bmp/svg 互转）就能生成 ~30–40 页；数据格式对（json/csv/yaml/xml/sql/excel）~20 页；音视频格式对 ~20 页。**单这一类可扩到 200–400 页**。

### 🟡 D. 对比页 /「X vs Y」（建议第二批新增）
- 路由：`/compare/{a}-vs-{b}/`
- 搜索意图：`jpg vs png`、`webp vs png`、`json vs yaml`、`mp4 vs webm`
- 属信息型意图，转化为工具页导流。数量可控（每类 5–15 对），适合作为内链枢纽。

### 🟡 E.「用途/场景」着陆页（第三批，锦上添花）
- 路由：`/use/{scenario}/`，如 `compress-image-for-email`、`resize-image-for-instagram`
- 搜索意图带场景修饰词，长尾但转化高。**需要真实差异化正文，不可纯模板批量生产**，否则触发 thin content。

### ⚪ F. AU 计算器专题页（已存在）
- `/au/[slug]/`，22 URL，做得较扎实（EOFY、WFH deduction 有独立正文组件），是全站正文质量标杆，其他页面应向它看齐。

---

## 2. URL 结构评估与建议

### 现状（🟢 基本优秀）
```
/                              首页(en)
/zh/                           首页(zh)
/tools/[slug]/                 工具页
/categories/[category]/        分类页
/au/[slug]/                    AU 计算器
/{about,privacy,terms,contact} 静态页
```
- ✅ 扁平、语义化、全小写连字符
- ✅ 尾斜杠统一
- ✅ en 默认无前缀、zh 加 `/zh/` 前缀，符合主市场优先原则
- ✅ canonical + hreflang（`localizedAlternates` + `x-default`）实现正确

### 建议新增
```
/convert/{from}-to-{to}/       格式转换矩阵页（页面类型 C）
/compare/{a}-vs-{b}/           对比页（页面类型 D）
/use/{scenario}/               场景着陆页（页面类型 E）
```

### ⚠️ 一个需要决策的坑：转换页与工具页的 slug 冲突
你现在 `pdf-to-word` 是 `/tools/pdf-to-word/`。若又建 `/convert/pdf-to-word/`，会产生**两个页面争同一关键词（自我蚕食 keyword cannibalization）**。

**建议方案**：把所有 `*-to-*` slug 从 `/tools/` 迁到 `/convert/` 统一治理，`/tools/` 只保留动作型工具（compress/resize/merge…）。迁移时对旧 URL 做 301。若不想迁移，则务必用 canonical 指向唯一权威版本，二选一，不可两页都 index。

---

## 3. 数据表字段（🔴 现状是最大短板）

### 现状字段（过于贫瘠）
```ts
interface ToolIndexMeta {
  slug; subdomainSlug; category; subdomain; icon;
  title:       {en; zh};
  description: {en; zh};   // 仅一句话
  keywords:    {en; zh}[]; // 3-4 个词
}
```
**问题**：模板能从数据里取出的差异化内容只有「一句 description + 几个关键词」，其余全靠 §Template 里写死的 3 条通用 FAQ。150 页正文高度雷同 → 必然 thin content。

### 建议扩展字段（pSEO 数据表标准）
```ts
interface ToolIndexMeta {
  // —— 现有字段保留 ——
  slug; category; icon; title; description; keywords;

  // —— 转换类专属（支撑页面类型 C）——
  inputFormats?:  string[];   // ["jpg","png","webp"]  你已有此数据源
  outputFormats?: string[];   // ["pdf"]
  maxFileSize?:   string;     // "50MB"

  // —— 差异化正文来源（治 thin content 根因）——
  intro:        {en; zh};     // 2-3 段，每个工具唯一，讲"是什么/解决什么"
  howToSteps:   {en; zh}[];   // 3-5 步，工具专属（替代当前写死的通用 3 步）
  useCases:     {en; zh}[];   // 3-5 个真实场景
  faq:          {q; a}[];     // ≥5 条工具专属 QA（替代通用 3 条）
  features?:    {en; zh}[];   // 功能点 bullet

  // —— 信任/E-E-A-T 信号 ——
  privacyMode?: "local" | "server"; // 本地处理 vs 上传，直接写进正文和 FAQ
  ratingValue?: number;  ratingCount?: number; // 喂 SoftwareApplication.aggregateRating

  // —— 内链治理（支撑 §6）——
  relatedSlugs?: string[];    // 手工/半自动指定的高相关工具，替代无脑 slice
  convertPairs?: string[];    // 关联的转换矩阵页
  comparePairs?: string[];    // 关联的对比页
}
```
> 关键点：`intro / howToSteps / useCases / faq` 这四个字段是把「模板站」变成「内容站」的开关。可用 LLM **批量预生成一次、人工抽检**，写进数据表，而不是运行时模板拼接——预生成的内容每页唯一，模板拼接的内容每页雷同。

---

## 4. 页面模板结构（工具页）

### 现状模板（合规但偏薄）
`ToolDetailPageContent.tsx` 现有区块：Breadcrumb → H1+一句描述 → 交互工作区 → 相关工具 → 3 条通用 FAQ → 侧栏(分类/路径/关键词)。

### 建议标准模板（转换/工具页通用）
```
├─ <head> 4 类 Schema（见 §7）
├─ Breadcrumb（可视 + BreadcrumbList schema）✅已有
├─ H1 = 主关键词（"PNG to JPG Converter"）✅已有
├─ 交互工作区（首屏可用）✅已有 —— 这是你相对同行的优势，保留
├─ [新增] Intro 正文 2-3 段（来自 data.intro）
├─ [新增] How it works 步骤（来自 data.howToSteps，喂 HowTo schema）
├─ [新增] Use cases / When to use（来自 data.useCases）
├─ [新增] Features / Why this tool
├─ FAQ ≥5 条（来自 data.faq，喂 FAQPage schema）—— 现在只有 3 条通用
├─ Related tools（同类）✅已有，但需升级为双向+跨类（见 §6）
├─ [新增] 相关转换 / 相关对比 内链块
└─ 侧栏：格式支持 / 隐私模式 / 关键词 ✅部分已有
```
**原则**：交互区首屏化（已做到，好）+ 正文下沉但必须存在（当前缺失）。纯 SPA 无正文的工具页在 2026 的 Google 上排名困难。

---

## 5. 每类页面示例

### 工具页 `/tools/image-compress/`
- H1：`Image Compressor — Compress JPG, PNG, WebP Online`
- 正文：本地压缩原理、质量/体积权衡、批量说明、隐私（本地处理）
- FAQ：会上传吗 / 支持格式 / 压多少 / 有无损吗 / 手机能用吗
- 内链：↔ image-resize、image-crop、convert/png-to-jpg

### 转换矩阵页 `/convert/png-to-jpg/`（新增）
- H1：`PNG to JPG Converter — Free & Online`
- 正文：为何转（透明背景处理、体积）、批量、质量说明
- FAQ：会掉透明度吗 / 批量吗 / 会压缩吗 / 免费吗
- 内链：← jpg-to-png（反向）、compare/png-vs-jpg、tools/image-compress

### 对比页 `/compare/png-vs-jpg/`（新增）
- H1：`PNG vs JPG — Which Should You Use?`
- 正文：对比表（压缩/透明/体积/适用场景）+ 结论
- CTA 内链：→ convert/png-to-jpg、convert/jpg-to-png

### 分类页 `/categories/image/`（增厚）
- H1：`Image Tools — Compress, Resize, Convert Online`
- 增：分类导购正文 2 段 + 分类级 FAQ 3-5 条（现在只有 ItemList）

---

## 6. 内链策略（🔴 现状最弱，改造 ROI 最高）

### 现状（`data/tools-registry.ts`）
```ts
export function getRelatedTools(tool, limit = 6) {
  return ALL_TOOLS.filter(t => t.category === tool.category && t.slug !== tool.slug)
                  .slice(0, limit);   // ⚠️ 永远取同类前 N 个
}
```
**三个问题**：① `slice(0,N)` 导致每个分类前 N 个工具获得几乎全部内链、末尾工具几乎没有入链（链接权重分配极度不均）；② 无跨分类链接；③ 无双向性、无转换/对比链。

### 建议内链体系
1. **横向（同类）**：优先用 `data.relatedSlugs` 手工指定；无则按关键词重叠度排序，而非数组顺序 `slice`。
2. **纵向（层级）**：工具页 → 分类页 → 首页（Breadcrumb 已实现 ✅）；分类页反向列出全部工具（保证每个工具都有入链，解决权重不均）。
3. **转换链（关键）**：`png-to-jpg` ↔ `jpg-to-png`（反向对）、→ `compress`、← `compare/png-vs-jpg`。转换矩阵天然构成强内链网。
4. **对比页作枢纽**：`png-vs-jpg` 同时链向两个转换页，是理想的 link hub。
5. **Footer/分类导航**：确保爬虫 3 跳内可达任意页面。

> 量化目标：每页 **入链 ≥3、出链 5–10**，无孤儿页。可写个校验脚本扫描 registry 检测孤儿。

---

## 7. Schema 审计（FAQ / SoftwareApplication）

### ✅ 已实现且正确
`WebSite`(SearchAction) · `Organization` · `FAQPage` · `BreadcrumbList` · `ItemList` · `CollectionPage` · `HowTo` · `SoftwareApplication` —— 类型覆盖面很好。

### 🔴 必须修的 Bug
`components/seo/JsonLd.tsx` → `softwareAppSchema`：
```ts
offers: { "@type": "Offer", price: "0", priceCurrency: "AUD" }  // ⚠️ 全球英文市场硬编码 AUD
```
目标市场是 US/UK/CA/AU 全球英文，主市场是 US。应改为 `"USD"`（或按 locale 动态）。当前对所有页面统一输出 AUD，语义错误。

### 🟡 SoftwareApplication 应补全（否则 Google 常忽略）
```ts
export function softwareAppSchema(name, description, url, rating?) {
  return {
    "@context":"https://schema.org", "@type":"SoftwareApplication",
    name, description, url,                          // + url
    applicationCategory: "UtilityApplication",
    operatingSystem: "Web",
    offers: { "@type":"Offer", price:"0", priceCurrency:"USD" },  // 修正
    ...(rating && { aggregateRating: {               // + 评分（拿富媒体结果的关键）
      "@type":"AggregateRating",
      ratingValue: rating.value, ratingCount: rating.count
    }}),
  };
}
```
> 注意：`aggregateRating` 必须来自真实评分数据（见 §3 的 `ratingValue/ratingCount`），**禁止编造**，否则违反 Google 结构化数据政策会被处罚。没有真实评分就先不加。

### 🟡 FAQPage 政策提醒
Google 已收窄 FAQ 富媒体展示（主要给权威站）。Schema 仍值得保留（利于理解），但 **FAQ 本身要写成真实有用的内容而非为 schema 而 schema**——当前 3 条通用问答恰恰是被算法忽略的典型。

### 转换页/对比页的 Schema 组合建议
- 转换页：`SoftwareApplication` + `HowTo` + `FAQPage` + `BreadcrumbList`
- 对比页：`Article` / `FAQPage` + `BreadcrumbList`（对比页是信息型，不宜用 SoftwareApplication）

---

## 8. 首批上线 50 页优先级

原则：**高搜索量 × 高商业意图 × 已有工具支撑 × 关键词明确**。转换类和主力工具优先。

### 第一梯队：核心转换页（20 页）—— 搜索量最大、意图最明确
`png-to-jpg` · `jpg-to-png` · `webp-to-png` · `png-to-webp` · `heic-to-jpg` · `jpg-to-pdf` · `pdf-to-jpg` · `pdf-to-word` · `word-to-pdf` · `pdf-to-excel` · `excel-to-pdf` · `pdf-to-png` · `png-to-pdf` · `json-to-csv` · `csv-to-json` · `yaml-to-json` · `json-to-yaml` · `mp4-to-mp3` · `svg-to-png` · `gif-to-mp4`

### 第二梯队：高频动作工具（20 页）
`image-compress` · `image-resize` · `image-crop` · `pdf-compress` · `pdf-merge` · `pdf-split` · `video-compress` · `audio-convert` · `qr-generator` · `json-formatter` · `image-to-base64` · `pdf-to-text` · `background-remover`(若有) · `favicon-generator` · `unit-converter` 主页 · `word-counter`(若有) · `color-palette` · `instagram-grid` · `screenshot-beautify` · `image-watermark`

### 第三梯队：分类页 + 高价值对比页（10 页）
9 个分类页全部增厚上线 + 1 个旗舰对比页 `png-vs-jpg`（作为对比页模板样板与内链枢纽）。

> 上线节奏：**先把这 50 页做到「每页正文 ≥300 词且唯一」再放量**。宁可 50 页扎实，也不要 400 页薄页——薄页会拖累全站质量评分（详见 §9）。

---

## 9. 避免 thin content 的硬规则

pSEO 最大的死法是「模板批量生产 → 页面互为近似重复 → Google 判定 doorway/thin → 全站降权」。红线规则：

1. **正文唯一性下限**：每页去除模板导航后的正文 **≥300 词，且与任意其他页相似度 <70%**。当前工具页正文≈「一句 description + 3 条通用 FAQ」，远不达标——这是当前最大风险。
2. **禁止纯变量替换**：不能只把 `{tool}` 套进同一句式批量铺页。§3 的 `intro/useCases/faq` 必须每页实质不同（预生成 + 人工抽检）。
3. **FAQ 去通用化**：现在 3 条 FAQ 对 150 个工具几乎完全一样 → 视为重复内容。每页 ≥5 条**工具专属**问答。
4. **交互价值即内容**：你的工具首屏可用是真实用户价值，是对抗 thin 的天然优势——保留并强化，但不能替代文字正文（爬虫读不到 canvas 里的交互）。
5. **不为规模而规模**：只为**真实存在搜索需求**的格式对/场景建页。`bmp-to-tiff` 这类月搜索量≈0 的组合先别建，避免制造一堆零流量薄页稀释站点质量。
6. **孤儿页零容忍**：每页入链 ≥3（见 §6），否则既不被爬也拿不到权重。
7. **索引分级**：新页先小批量放出观察 GSC 的「已抓取未编入索引」比例；比例高说明内容被判薄，需回炉加厚再放量。
8. **noindex 兜底**：搜索量极低或内容确实无法差异化的组合页，主动 `noindex`，把爬虫预算留给主力页。

---

## 附：本次审计确认的 4 个具体待办（按优先级）

| # | 事项 | 文件 | 类型 |
|---|---|---|---|
| 1 | `priceCurrency: "AUD"` → `"USD"`（或按 locale 动态） | `components/seo/JsonLd.tsx:110` | 🔴 Bug 修复 |
| 2 | 扩展 `ToolIndexMeta` 增加 `intro/howToSteps/useCases/faq` 等字段并批量填充 | `data/tools-registry.ts` | 🔴 内容工程 |
| 3 | 重写 `getRelatedTools`：去 `slice`、加双向/跨类/转换链 | `data/tools-registry.ts` | 🔴 内链改造 |
| 4 | 新增 `/convert/[from]-to-[to]/` 路由与转换矩阵页模板 | `app/[locale]/convert/` | 🟡 新页面类型 |

> 说明：本报告为验证与规划文档，**未改动任何代码**。如需我按上述优先级实施（先修 §7 的 currency bug 或先搭 §1-C 的转换页体系），告诉我从哪一项开始。

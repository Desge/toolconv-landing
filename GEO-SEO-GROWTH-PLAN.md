# toolconv.com — GEO + SEO 增长方案

> 与 `SEO-PSEO-AUDIT.md` 互补：那份解决「pSEO 页面体系怎么做对」，本份解决「**SEO + GEO 双轨增长怎么落地**」。
> 产出日期：2026-07-02 ｜ 站点现状：150 工具 / 9 分类 / 2 语言 / 全本地处理（隐私即优势）
> 性质：规划文档，未改动任何代码。

---

## 0. 战略前提：为什么 GEO 和 SEO 要一起做

| 引擎 | 优化对象 | toolconv 的机会 |
|---|---|---|
| Google/Bing 经典搜索 | SEO | 工具型长尾词（"png to jpg"、"json formatter"、"mortgage calculator"）意图明确、转化高 |
| Google AI Overview | SEO + GEO | 排名前列 + 有可引用答案块 → 进 AI 概览 |
| Perplexity / ChatGPT / Gemini / Claude | GEO | 用户问"how to convert png to jpg without losing quality" → 引用你的工具页 |
| Reddit / GitHub / Stack Overflow | GEO（离站） | LLM 训练语料与引用源，决定你在答案引擎里的"存在感" |

**核心判断**：toolconv 是工具站，工具页天然"可被引用"（一个 URL = 一个可直接用的解决方案）。SEO 抓流量，GEO 抓**被 AI 答案引用带来的品牌曝光与导流**。两者在「内容结构化、答案块、Schema、内链」上高度同构，但 GEO 额外要求**离站实体存在感**和**机器可引用的密集事实**——这是本方案的重点。

---

## 1. GEO 增长策略（新增维度）

### 1.1 GEO 与 SEO 的关键差异

| 维度 | SEO 关注 | GEO 额外要求 |
|---|---|---|
| 内容形态 | 排名 | **可被逐字引用的答案块**（40–80 词自包含段落） |
| 结构化 | Schema | Schema + **语义化 HTML 表格/列表**（LLM 解析强于 div） |
| 数据 | 关键词 | **独有事实**（"本地处理，不上传"、"平均压缩 62%"）——别人没有的才值得引 |
| 权威 | 外链 | **离站品牌实体提及**（LLM 只引见过/能爬到的） |
| 入口 | 页面排名 | `llms.txt` + 站点可被 LLM 爬虫高效遍历 |

### 1.2 六项 GEO 落地动作（按投产比排序）

#### 🟢 动作 G1：每页加「可引用答案块」（Citable Answer Block）
在工具页 H1 下方、交互区上方，插入一段 **40–80 词、自包含、可被逐字引用**的段落，结构为「**是什么 → 解决什么 → 关键差异点**」。

示例（`/convert/png-to-jpg/`）：
> PNG to JPG converter transforms PNG images (with transparency) into JPG format (smaller, no transparency). It runs entirely in your browser—files never leave your device. Use it when you need smaller file sizes for web or email and don't need a transparent background. Batch conversion is supported.

- 这段同时喂 Google AI Overview 和 Perplexity/ChatGPT 引用。
- 字段化：写入 §审计§3 扩展的 `data.intro`，**每页唯一**（治 thin content 的同一字段，一鱼两吃）。
- 放在交互区上方而非底部：LLM 抓取首屏文本权重更高，也符合用户"先看是什么再用"。

#### 🟢 动作 G2：发布 `llms.txt` + `llms-full.txt`
- `/llms.txt`：一份 Markdown，概述站点定位 + 9 个分类 + 每类下高价值工具的一句话说明 + 关键页面链接。Claude/Cursor 等 LLM 工具会主动读取。
- `/llms-full.txt`：完整工具目录（150 条，slug + 一句话定义 + URL），供 LLM 建立全量索引。
- 这是最被低估的 GEO 入口，成本极低、收益线性。可由 `scripts/` 新增一个生成脚本，从 `tools-registry.ts` 自动产出，纳入 `npm run build`。

#### 🟢 动作 G3：对比页用真表格，不要 div 模拟
`/compare/png-vs-jpg/` 这类页（审计 §1-D）必须用语义化 `<table><thead><tbody>`，列：格式 / 透明度 / 压缩 / 体积 / 适用场景 / 是否有损。**LLM 对 table 的解析准确率远高于 div 网格**，是 Perplexity 引用对比类答案的首选形态。同样适用计算器页的"公式表"。

#### 🟢 动作 G4：计算器类是 GEO 金矿，单独加公式与解释块
calc 分类 30 个计算器（BMI、mortgage、compound interest…）是双引擎金矿：
- SEO：搜索量巨大（"mortgage calculator"）。
- GEO：用户问 LLM "how is BMI calculated"、"how does compound interest work" → 引用你的**公式推导段**。
- 落地：每个计算器页加一块 `## Formula` + `## How it's calculated`（LaTeX/纯文本公式 + 2–3 句文字推导），这是 LLM 最爱引用的"事实密集型"内容，且与竞品差异化。

#### 🟡 动作 G5：离站实体存在感（GEO 最难也最值钱的杠杆）
LLM 只引用它在训练语料 / 实时爬取里**见过**的实体。toolconv 目前离站存在感≈0。三步建立：
1. **GitHub 开源 1–2 个工具**（如 json-formatter 核心逻辑），README 链回 toolconv.com。GitHub 是 LLM 高权重语料源。
2. **Product Hunt / HackerNews 发布**：上线时发一次，拿一次性品牌提及，进入 LLM 语料。
3. **Reddit 相关帖答问**：r/webdev、r/SelfHosted 里有人问"online png to jpg"，**真实有用地**回答（非灌水），自然提及。LLM 训练数据含 Reddit。

> 红线：离站动作必须**真实有价值**，spam 式刷提及会被社区反噬且 LLM 已能识别。

#### 🟡 动作 G6：`FAQPage` 升级为"问题即答案"形态
当前 FAQ 3 条通用（审计 §7 已点出）。GEO 要求：FAQ 答案**第一句即完整答案**（LLM 抓第一句），后续再展开。例：
- Q: Does PNG to JPG support batch?
- A: "**Yes, you can convert multiple PNG files to JPG at once—drag them all in.** Each file is processed locally in your browser."（粗体首句=可引用答案）

---

## 2. SEO 增长策略（补审计之未尽）

> 审计文档已覆盖：URL 结构、Schema bug、数据字段、内链、thin content、50 页优先级。本节只补**增长层面**审计未展开的三块。

### 2.1 关键词矩阵 × 页面类型（规模测算）

| 页面类型 | 已有 | 可扩展 | 关键词模式 | 预计页面增量 |
|---|---|---|---|---|
| 工具页 `/tools/` | 150 | 增厚 | `[action] [object] online` | 0（提质不增量） |
| 转换矩阵 `/convert/` | 0（散在 tools） | **新建** | `[from] to [to]` | **200–400** |
| 对比页 `/compare/` | 0 | 新建 | `[a] vs [b]` | 40–80 |
| 分类页 `/categories/` | 9 | 增厚 | `[category] tools` | 0（提质） |
| AU 计算器 `/au/` | 22 | 扩场景 | `[scenario] calculator AU` | +30–50 |
| 场景页 `/use/` | 0 | 第三批 | `[action] for [scenario]` | 按需 50 |
| Glossary `/learn/` | 0 | 新建 | `what is [term]` | 40–60 |
| **合计** | 181 | — | — | **+360–630** |

> ⚠️ 与审计 §9 红线一致：**不为规模造薄页**。先做转换矩阵 50 页 + glossary 20 页验证索引率，再放量。

### 2.2 Glossary 页（审计未提，GEO+SEO 双杀）
工具站天然有大量"what is"长尾：`what is heic`、`what is webp`、`json vs yaml difference`、`what is ocr`。
- 路由：`/learn/[term]/`
- 模板：定义段（可引用）+ 与本站工具的关联段 + FAQ + 内链到对应工具/转换页。
- 双重价值：SEO 抓 TOF 信息型流量，GEO 喂"what is X"类 LLM 问答。
- 每篇 ≥400 词，唯一，可作为内链枢纽连向工具页。

### 2.3 长尾捕获：AU 计算器模式复制到 US/UK
`/au/` 做了 EOFY、WFH 等 AU 专属场景（审计评为正文标杆）。**复制此模式**：
- US：`/us/tax-refund-estimator/`、`/us/1099-calculator/`、`/us/roth-ira-calculator/`
- UK：`/uk/vat-calculator/`、`/uk/self-assessment-calculator/`
- 主市场是 US（审计 §7 已确认），US 场景页优先级最高。
- 这批页正文组件化、场景化，天然不 thin，是高质量流量来源。

---

## 3. 内容生产管线（让 360+ 页「唯一且不薄」可执行）

审计 §3、§9 的核心矛盾：**要规模就必须批量，要避 thin 就必须每页唯一**。解法是一条「LLM 预生成 + 人工抽检 + 字段约束」管线：

```
工具/转换对清单 (registry)
   │
   ▼
[批次 1: 转换矩阵 50 对]  ──→ LLM 生成 4 字段(intro/howToSteps/useCases/faq)
   │                          每字段带「该页专属变量」约束(格式名/输入输出/隐私模式)
   ▼
人工抽检 20% ──→ 唯一性校验(相似度<70%) ──→ 写入 tool-content.*.ts
   │
   ▼
构建时模板渲染 ──→ sitemap 自动收录 ──→ 灰度上线
```

**关键约束（写进生成 prompt）**：
- `intro`：必须包含该页独有的「输入格式→输出格式」与「本地处理」事实，禁止套用通用句式。
- `faq`：≥5 条，每条答案首句自包含可引用（喂 G6）。
- `howToSteps`：3–5 步，步骤名带工具专属操作（"拖入 PNG" vs "上传 CSV"）。
- 相似度闸门：生成后跑一次 MinHash/余弦，相似度 >70% 的对回炉重写。

**已有数据源可复用**：`data/tool-content.pdf.ts`、`tool-content.image.ts`、`tool-content.data-video.ts` 已存在，扩展即可，**不新建数据架构**。

---

## 4. 90 天分阶段路线图

### 第 1–2 周：修 bug + 地基（不增量，先止损）
- [ ] 修 `priceCurrency: "AUD"` → `"USD"`（审计 §7，1 行）
- [ ] 上线 `/llms.txt` + `/llms-full.txt`（G2，新增生成脚本）
- [ ] 扩 `ToolIndexMeta` 字段：`intro / howToSteps / useCases / faq`（审计 §3）
- [ ] 重写 `getRelatedTools` 去 `slice`、加双向/转换链（审计 §6）

### 第 3–6 周：转换矩阵首批 + 可引用答案块
- [ ] 新增 `/convert/[from]-to-[to]/` 路由与模板（审计 §1-C）
- [ ] 生产首批 50 个转换页内容（管线 §3 跑通）
- [ ] 每页加可引用答案块（G1）+ 升级 FAQ（G6）
- [ ] 301 迁移 `tools/*-to-*` → `convert/*-to-*`（审计 §2 坑）

### 第 7–10 周：对比页 + Glossary + 计算器 GEO 块
- [ ] `/compare/` 模板 + 语义化表格（G3），首批 20 对
- [ ] `/learn/` Glossary 20 篇（§2.2）
- [ ] calc 30 页加 Formula/How it's calculated 块（G4）
- [ ] 灰度观察 GSC「已抓取未编入索引」比例，>40% 则回炉加厚

### 第 11–13 周：场景扩展 + 离站 GEO
- [ ] US 场景计算器首批 10 页（§2.3）
- [ ] GitHub 开源 1 个工具 + Product Hunt 发布（G5）
- [ ] 第二批转换页放量至 200（视索引率达标后）

---

## 5. 度量体系（SEO + GEO 双看板）

### SEO 指标（GSC + GA）
| 指标 | 目标（90 天） |
|---|---|
| 索引率（已编入 / 已提交） | >70% |
|「已抓取未编入索引」占比 | <30%（thin 信号） |
| 非品牌自然点击 | 周环比 +15% |
| Top 10 关键词数 | +100 |
| 工具页平均正文词数 | ≥300 |

### GEO 指标（需新工具/手动）
| 指标 | 衡量方式 |
|---|---|
| AI 答案引用次数 | Perplexity 手动查 20 个核心 query 是否引 toolconv |
| Google AI Overview 出现 | 手动/第三方工具（如 Profound、Otterly）抽样 |
| ChatGPT/Gemini 品牌提及 | 每月手查 10 query |
| llms.txt 抓取 | 日志看 LLM 爬虫（ClaudeBot/GPTBot/PerplexityBot）访问 `/llms.txt` |
| 离站提及数 | Google `site:reddit.com toolconv` / GitHub stars |

> robots.txt 注意：**不要屏蔽** `ClaudeBot`、`GPTBot`、`PerplexityBot`、`Google-Extended`——这是 GEO 的前提，很多站默认屏蔽导致 LLM 看不到你。

---

## 6. 风险红线（与审计 §9 对齐 + GEO 增项）

1. **thin content 零容忍**：每页正文 ≥300 词、相似度 <70%、FAQ ≥5 条专属。（审计 §9）
2. **不编造评分**：`aggregateRating` 必须真实数据，否则 Google 处罚。（审计 §7）
3. **离站动作真实**：G5 的 Reddit/GitHub 提及必须有价值内容，禁止 spam。
4. **robots 放行 LLM 爬虫**：这是 GEO 前提，反向于"屏蔽 AI 抓取"的默认趋势，需明确决策。
5. **索引分级放量**：新页先小批，看 GSC 信号再放量，避免一次性放出 400 薄页拖累全站。
6. **转换页与工具页不自我蚕食**：`*-to-*` 统一到 `/convert/`，旧 URL 301，canonical 唯一。（审计 §2）

---

## 7. 与现有审计的关系

| 本方案 | 对应审计章节 | 关系 |
|---|---|---|
| §1 GEO 六动作 | （审计未覆盖） | **新增维度** |
| §2.1 关键词矩阵 | 审计 §1、§8 | 量化扩展 |
| §2.2 Glossary | 审计 §1（未单列） | 新页面类型补充 |
| §2.3 US/UK 场景复制 | 审计 §1-F | 横向复制 |
| §3 内容管线 | 审计 §3、§9 | 执行层落地 |
| §4 路线图 | 审计 §8 | 整合为 90 天时序 |
| §6 红线 | 审计 §9 | 对齐 + GEO 增项 |

> 如需我按路线图第 1–2 周开始实施（先修 currency bug + 上线 llms.txt + 扩字段），告诉我从哪一项动手，我再切到代码模式。

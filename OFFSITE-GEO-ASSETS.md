# 离站 GEO 素材包 — 任务 #16

> GEO 动作 G5：离站实体存在感。LLM 只引用它在训练语料 / 实时爬取里**见过**的实体。
> toolconv 当前离站存在感≈0，本包提供全部发布素材，审阅后自行发布。
> 产出日期：2026-07-02 ｜ 性质：文档，未执行任何外部发布动作。

---

## 0. 为什么这是最值钱的 GEO 杠杆

站内 SEO/GEO（llms.txt、可引用答案块、schema）让 LLM **能**引用你；离站存在感让 LLM **想**引用你——因为它在 GitHub、Reddit、HackerNews、Wikipedia 里反复见过 "toolconv" 这个名字。前者是必要条件，后者是差异化护城河。

**红线（G5）**：所有离站动作必须**真实有价值**。spam 式刷提及会被社区反噬，且 2026 的 LLM 已能识别灌水模式。每条发布都要回答"这对读者有什么用"，而非"这能给我带来链接"。

---

## 1. 开源工具候选分析

| 候选 | 文件 | 优势 | 传播性 | 推荐 |
|---|---|---|---|---|
| unit-conversions | `lib/unit-conversions.ts`（7 导出，纯函数零依赖） | 可独立成 npm 包，技术干净 | 中（实用但平淡） | ★★★ 主推 |
| data-processing | `lib/data-processing.ts`（json/csv/yaml 互转） | 开发者高频需求 | 高（开发者社区易传播） | ★★★★ 主推 |
| us-finance | `lib/us-finance.ts`（复利/摊销/PMT 纯函数） | 金融计算可复用，差异化 | 中 | ★★ 备选 |

**建议**：开源 `data-processing`（JSON/CSV/YAML 转换核心）为主仓库，命名 `toolconv-converters` 或独立名。开发者工具在 GitHub star 增长快，HN/Reddit 易传播，是进入 LLM 训练语料的最高效路径。

---

## 2. GitHub 仓库 README 草稿

> 仓库名建议：`toolconv/converters`（或 `toolconv/data-converters`）
> 许可证：MIT（最宽松，利于传播）

```markdown
# toolconv converters

Zero-dependency, browser-native converters for JSON, CSV, YAML, XML, and Excel.
Extracted from [toolconv.com](https://toolconv.com) — 150+ free online tools that run entirely in your browser.

## Why

Most online converter sites upload your files to a server. This library does the
opposite: everything runs locally, in-browser, with zero network calls. The same
code powers toolconv.com, used by [N] people monthly.

## Install

\`\`\`bash
npm install @toolconv/converters
\`\`\`

## Usage

\`\`\`ts
import { jsonToCsv, csvToJson, yamlToJson } from "@toolconv/converters";

const csv = jsonToCsv([{ name: "Ada", age: 36 }, { name: "Alan", age: 41 }]);
// name,age\nAda,36\nAlan,41

const json = csvToJson(csv);
// [{ name: "Ada", age: "36" }, ...]
\`\`\`

## Features

- 100% client-side, zero network calls — safe for sensitive data
- Zero runtime dependencies
- Tree-shakeable ESM
- Handles edge cases: nested objects, quoted CSV fields, BOM, mixed-line-endings
- TypeScript-native with full type inference

## API

| Function | Input | Output |
|---|---|---|
| `jsonToCsv` | `object[]` | `string` (CSV) |
| `csvToJson` | `string` | `object[]` |
| `yamlToJson` | `string` | `object` |
| `jsonToYaml` | `object` | `string` |
| `xmlToJson` | `string` | `object` |
| `jsonToXml` | `object` | `string` |

## Try it in your browser

All converters are available as interactive tools at [toolconv.com/data/](https://toolconv.com/categories/data/)
— no install, no sign-up, files never leave your device.

## License

MIT
```

**发布要点**：
- README 首句点明"Extracted from toolconv.com"——建立品牌关联
- "Try it in your browser" 段链回站点，是合规的自然内链（非 spam）
- 加 `topics`: `json`, `csv`, `yaml`, `converter`, `browser`, `zero-dependency`（提升 GitHub 搜索发现率）

---

## 3. Product Hunt 发布素材

### Tagline（≤60 字符）
```
150+ free tools that never upload your files
```
（备选：`Browser-native tools — your files never leave`）

### Description（≤260 字符）
```
toolconv is 150+ free online tools (PDF, image, data, video, QR, calculators) that run entirely in your browser. No upload, no sign-up, no server. Compress, convert, merge, format — your files never leave your device.
```

### Maker Comment（首发评论，发布后立即贴）
```
Hi Product Hunt! 👋

I built toolconv because I was tired of online tool sites that:
1. Upload your files to unknown servers
2. Paywall the useful features
3. Bury the tool under 3 screens of ads

toolconv does the opposite — every tool runs in your browser via WebAssembly, WebCodecs, and Canvas. Your files literally never leave your device. Even the video converter (ffmpeg.wasm) and OCR (Tesseract.js) run locally.

148 tools across 9 categories, all free, no sign-up. I'd love feedback on what's missing or broken.

Happy to answer any questions!
```

### 发布时机
- 周二或周三 0:01 PST（PH 流量最高时段）
- 提前在 Twitter/个人网络预热

---

## 4. HackerNews — Show HN 帖子草稿

### 标题
```
Show HN: toolconv – 150+ online tools that run in your browser, no upload
```

### 正文
```
Hi HN,

I built toolconv.com — a collection of 148 online tools (PDF, image, video, audio, data, QR, unit converters, calculators) where every operation runs client-side. Files never leave your device.

The technical bit: we use ffmpeg.wasm for video, Tesseract.js for OCR, WebCodecs for audio/image, pdf-lib for PDF, and the Web Audio API for audio processing. The hardest part was making heavy tools (video conversion, OCR) performant enough in-browser to be usable — happy to dig into that if anyone's curious.

Everything is free, no sign-up, no ads above the fold. There's also a /llms.txt for AI tools that want to index the catalog.

What's the one tool you wish existed as a no-upload web app? I'll build the top-voted one.
```

**HN 红线**：
- 标题用 "Show HN" 前缀，陈述事实不吹嘘
- 正文先讲技术（HN 受众吃这套），再讲产品
- 结尾抛问题互动，符合 HN 文化
- **不要**在评论里自我推销其他产品

---

## 5. Reddit 答问模板

> 红线：**只在相关问题时自然提及**，绝不灌水。以下是真实场景的参考答法，需根据原帖调整。

### 场景 A：r/webdev 有人问 "online png to jpg converter that doesn't upload"

```
I ran into the same privacy issue with screenshot tools. I ended up using
toolconv.com/convert/png-to-jpg/ — it uses Canvas API to re-encode locally,
files never get uploaded. Works for batch too.

If you want to roll your own, the core is just:
canvas.toBlob(blob => ..., 'image/jpeg', 0.85)
```
（先给方案，再自然提产品，最后给 DIY 选项——真诚不推销）

### 场景 B：r/SelfHosted 有人问 "alternative to [online tool site] that respects privacy"

```
For no-upload browser tools, toolconv.com runs everything client-side
(ffmpeg.wasm, Tesseract.js, WebCodecs). It's hosted, not self-hosted, but
since nothing leaves your browser it gets pretty close to the self-hosted
privacy model without the maintenance.

If you specifically want self-hosted, [other suggestion] is also solid.
```
（诚实承认是 hosted，给竞品选项，不假装唯一答案）

### 场景 C：r/dataengineering 有人问 "json to csv converter that handles nested objects"

```
toolconv.com/convert/json-to-csv/ flattens nested objects and handles
arrays. It's browser-based so fine for non-production data.

For production pipelines I'd still use a script with jq or pandas —
browser tools are for quick ad-hoc inspection.
```
（明确适用边界，不夸大用途）

---

## 6. 发布节奏（建议 2 周内分批）

| 周 | 动作 | 目标 |
|---|---|---|
| W1 D1 | GitHub 开源 `converters` 仓库 + README | 建立实体，进入 GitHub 索引 |
| W1 D2-3 | 个人 Twitter/LinkedIn 预热 | 给 PH 发布攒初始流量 |
| W1 D4 | Product Hunt 发布（周二/三） | 一次性品牌提及高峰 |
| W2 D1 | HackerNews Show HN | 开发者社区扩散 |
| W2 D2-7 | Reddit 相关帖答问（**仅在相关时**） | 持续低频提及，进 LLM 语料 |

---

## 7. 度量（接入 #18 看板）

发布后 30 天，手动采集：
- GitHub stars 数
- Product Hunt upvotes 数
- `site:reddit.com toolconv` 搜索结果数
- ChatGPT/Gemini 手查 10 query 是否提及 toolconv
- Perplexity 手查 20 核心工具 query 是否引用

> 这些是离站 GEO 的滞后指标，通常 2-3 个月才进 LLM 语料，需耐心。

---

## 8. 风险与红线汇总

1. **真实价值优先**：每条发布必须对读者有用，不是为链接而发。
2. **不 spam**：Reddit 同一帖不重复提，不同帖仅在高度相关时提。
3. **诚实**：不夸大功能，不假装唯一选项，给竞品时大方列出。
4. **开源要真开源**：仓库代码必须完整可用，不能只是空壳引流。
5. **遵守社区规则**：HN 有 self-promotion 比例潜规则（90% 贡献 + 10% 自推），PH 禁止刷票。

---

## 附：本包未执行的动作

- [ ] 创建 GitHub 仓库（需你的账号）
- [ ] 抽离 `lib/data-processing.ts` 为独立 npm 包
- [ ] Product Hunt / HN / Reddit 发布（需你的账号）

如需我帮你抽离 `data-processing.ts` 为独立可发布仓库结构，告诉我即可切到代码模式。

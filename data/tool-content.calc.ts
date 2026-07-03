// 计算器类工具内容（calc 分类）—— 由内容工程并行填充
// 含 formula 字段，GEO 动作 G4：LLM 引用 "how is X calculated" 的关键事实块
import type { ToolContent } from "./tool-content";

export const CALC_CONTENT: Record<string, ToolContent> = {
  "percentage-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-change-calculator","discount-calculator","fraction-calculator","ratio-calculator"],
    intro: {
      en: "ToolConv's percentage calculator solves the three most common percent problems at once: 'what is X% of Y', 'X is what percent of Y', and 'percent increase/decrease from X to Y'. Type any two of the three values and the third is filled in instantly — no need to pick a mode.\n\nIt is designed for the everyday cases spreadsheets over-engineer: splitting a tip, working out a markup, reading a nutrition label, or checking a discount at the register. Results are shown both as a rounded number and with full precision, so you can copy the exact value into a quote or invoice.",
      zh: "ToolConv 百分比计算器一次解决三类最常见问题：“X 是 Y 的百分之几”“Y 的 X% 是多少”“从 X 到 Y 增减了百分之几”。只需输入三个值中的任意两个，第三个会即时算出，无需切换模式。\n\n它面向电子表格过于复杂的那种日常场景：算小费、加价率、看营养成分表、收银台核对折扣。结果同时给出四舍五入值和全精度值，方便你把精确数字直接复制到报价单或发票里。",
    },
    formula: {
      expression: { en: "P% of Y = (P / 100) × Y", zh: "P% of Y = (P / 100) × Y" },
      explanation: {
        en: "A percent is a ratio per hundred, so P% literally means P/100. Multiplying that fraction by the base value Y yields the portion. The inverse — 'X is what percent of Y' — uses Percent = (X / Y) × 100.",
        zh: "百分数即“每一百份中的若干份”，P% 在数学上等于 P/100。把这个分数乘以基数 Y 就得到对应部分。反向求占比时用 Percent = (X / Y) × 100。",
      },
    },
    howToSteps: [
      { en: "Enter any two of the three values: percent, base, or portion.", zh: "输入百分比、基数、部分这三个值中的任意两个。" },
      { en: "The third field auto-fills as you type.", zh: "第三个字段会随输入即时算出。" },
      { en: "Toggle the precision if you need more decimals.", zh: "如需更多小数位，可调整精度。" },
      { en: "Copy the rounded or full-precision result to your document.", zh: "把四舍五入或全精度的结果复制到文档中。" },
    ],
    useCases: [
      { en: "Calculating a 15% tip on a $86.40 restaurant bill.", zh: "在 86.40 美元的餐费上计算 15% 的小费。" },
      { en: "Working out what 18% GST/VAT adds to a wholesale price.", zh: "计算 18% 的 GST/增值税在批发价上叠加多少。" },
      { en: "Reading '20% DV' on a nutrition label as an absolute gram amount.", zh: "把营养成分表上的“20% 每日参考值”换算成具体克数。" },
      { en: "Verifying a store's '30% off' sticker actually matches the discounted price.", zh: "核对商品“七折”贴纸与实际折扣价是否一致。" },
    ],
    features: [
      { en: "Solves all three percent equations simultaneously from any two inputs.", zh: "输入任意两个值即可同时解出三类百分比问题。" },
      { en: "Live dual output: rounded for humans, full precision for invoices.", zh: "实时双输出：供人看的四舍五入值与供发票用的全精度值。" },
      { en: "Fully client-side — no data leaves the browser.", zh: "完全在浏览器本地计算，数据不外传。" },
    ],
    faq: [
      { q: { en: "How is a percentage calculated?", zh: "百分比怎么算？" }, a: { en: "A percentage is calculated as (part / whole) × 100. To find P% of a value, multiply the value by P/100.", zh: "百分比的计算公式是 (部分 / 整体) × 100。若要计算某个值的 P%，就把该值乘以 P/100。" } },
      { q: { en: "What is 15% of 200?", zh: "200 的 15% 是多少？" }, a: { en: "15% of 200 = (15/100) × 200 = 30. Multiplying the base by 0.15 gives the same result.", zh: "200 的 15% = (15/100) × 200 = 30。把基数乘以 0.15 结果相同。" } },
      { q: { en: "How do I calculate what percent one number is of another?", zh: "怎么算一个数是另一个数的百分之几？" }, a: { en: "Divide the part by the whole and multiply by 100. For example, 25 out of 80 is (25/80)×100 = 31.25%.", zh: "用部分除以整体再乘以 100。例如 25 占 80 的比例即 (25/80)×100 = 31.25%。" } },
      { q: { en: "Is the result rounded?", zh: "结果是四舍五入的吗？" }, a: { en: "We display a rounded value for readability but keep the full-precision value available to copy, so financial documents stay exact.", zh: "为便于阅读会显示四舍五入值，同时保留全精度结果可复制，保证财务数据精确无误。" } },
      { q: { en: "Does this work offline?", zh: "可以离线使用吗？" }, a: { en: "Yes. The math runs entirely in JavaScript in your browser; once the page is loaded it works without an internet connection.", zh: "可以。计算完全由浏览器内的 JavaScript 完成，页面加载后无需联网即可使用。" } },
    ],
  },
  "percentage-change-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator","discount-calculator","investment-return-calculator"],
    intro: {
      en: "The percentage change calculator tells you how much a value grew or shrank relative to where it started — the right metric whenever you compare two numbers across time. Enter the original (old) value and the new value; the tool reports percent increase, percent decrease, and the absolute difference together.\n\nUnlike a simple subtraction, percent change normalizes by the starting point, so a $5 rise means something very different on a $10 base (+50%) versus a $1,000 base (+0.5%). This is why analysts, marketers, and scientists all default to percent change for period-over-period comparisons.",
      zh: "百分比变化计算器用于衡量一个值相对起点增长或减少了多少——只要跨时间对比两个数，它就是最合适的指标。输入原始值和新值，工具会同时给出增长率、下降率与绝对差值。\n\n与简单相减不同，百分比变化以起点为基准做归一化：同样是涨 5 元，在 10 元基础上是 +50%，在 1000 元基础上只有 +0.5%。正因如此，分析师、市场人员和科研人员在做环比/同比时都默认使用百分比变化。",
    },
    formula: {
      expression: { en: "% change = ((New − Old) / |Old|) × 100", zh: "百分比变化 = ((新值 − 旧值) / |旧值|) × 100" },
      explanation: {
        en: "The numerator is the absolute change (New − Old); dividing by the original Old value expresses that change as a fraction of the starting point. The result is positive for growth and negative for decline. The absolute value |Old| guards against sign confusion when Old is negative.",
        zh: "分子是绝对变化量（新值 − 旧值），除以原始的旧值就把这个变化量换算成相对起点的比例。结果为正表示增长，为负表示下降。对旧值取绝对值可避免旧值为负时的符号混乱。",
      },
    },
    howToSteps: [
      { en: "Enter the original (old) value.", zh: "输入原始（旧）值。" },
      { en: "Enter the new value.", zh: "输入新值。" },
      { en: "Read the percent change — increase or decrease is labelled automatically.", zh: "查看百分比变化，工具会自动标注是增长还是下降。" },
      { en: "Copy the result along with the absolute difference if needed.", zh: "如需要，连同绝对差值一起复制结果。" },
    ],
    useCases: [
      { en: "Comparing this quarter's revenue to last quarter's.", zh: "把本季度营收与上季度对比。" },
      { en: "Measuring body-weight change over a 12-week program.", zh: "衡量 12 周训练计划前后的体重变化。" },
      { en: "Reporting year-over-year user growth for a SaaS dashboard.", zh: "在 SaaS 仪表盘里汇报同比用户增长。" },
      { en: "Checking how much a stock moved between two dates.", zh: "查看某只股票在两个日期之间的涨跌幅。" },
    ],
    features: [
      { en: "Single input pair returns increase, decrease, and absolute delta at once.", zh: "仅输入一对数值即可同时给出增长、下降与绝对差值。" },
      { en: "Handles negative base values without sign errors.", zh: "能正确处理负基数，避免符号错误。" },
      { en: "100% client-side, no sign-in, no tracking.", zh: "完全在浏览器本地运算，无需登录、无追踪。" },
    ],
    faq: [
      { q: { en: "How is percentage change calculated?", zh: "百分比变化怎么算？" }, a: { en: "Percentage change = ((New − Old) / Old) × 100. Divide the difference between the new and old values by the original value, then multiply by 100.", zh: "百分比变化 = ((新值 − 旧值) / 旧值) × 100。用新值与旧值之差除以原始值，再乘以 100 即可。" } },
      { q: { en: "What is the difference between percent change and percent difference?", zh: "百分比变化和百分比差异有何不同？" }, a: { en: "Percent change uses one value as the base (the old value), giving direction over time. Percent difference compares two values with no clear baseline by averaging them as the denominator.", zh: "百分比变化以其中一个值（旧值）为基准，体现随时间变化的方向；百分比差异则在没有明确基准时，用两值平均数作为分母进行比较。" } },
      { q: { en: "Why is my percent decrease negative?", zh: "为什么我的百分比下降是负数？" }, a: { en: "A negative result simply means the new value is lower than the old value, i.e. a decrease. Some calculators report the magnitude as 'percent decrease'; the sign carries the same information.", zh: "结果为负仅表示新值低于旧值，即下降。部分计算器以“下降百分比”展示其绝对值，符号本身已包含相同信息。" } },
      { q: { en: "Can it handle a starting value of zero?", zh: "起始值为零能算吗？" }, a: { en: "No. Dividing by zero is undefined, so percent change from zero is mathematically meaningless — the tool flags this case instead of returning infinity.", zh: "不能。除以零在数学上无定义，从零起算的百分比变化没有意义，工具会标记该情况而不会返回无穷大。" } },
      { q: { en: "Does it work with negative numbers?", zh: "支持负数吗？" }, a: { en: "Yes. By dividing by the absolute value of the old number, the sign of the change is preserved correctly even when one or both values are negative.", zh: "支持。通过对旧值取绝对值做分母，即使数值含负号，变化方向也能正确保留。" } },
    ],
  },
  "fraction-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator","ratio-calculator"],
    intro: {
      en: "ToolConv's fraction calculator adds, subtracts, multiplies, and divides fractions — and simplifies the result to lowest terms automatically. Enter each fraction as numerator/denominator (or as a mixed number like 2 1/3) and pick an operation; the tool returns the exact simplified answer plus a step-by-step reduction.\n\nIt is built for the cases where decimal rounding loses meaning: carpentry measurements (3/8 vs 0.375), recipe scaling, school homework, and any field that works in exact rational numbers. Improper fractions, mixed numbers, and negative fractions are all supported.",
      zh: "ToolConv 分数计算器支持分数的加减乘除，并自动把结果化简为最简分数。输入时可用“分子/分母”或带分数（如 2 1/3）形式，选择运算后即可得到精确的最简结果及逐步化简过程。\n\n它专为那些小数会丢失含义的场景而设计：木工测量（3/8 比 0.375 更直观）、食谱按比例缩放、学生作业，以及一切以精确有理数运算的领域。支持真分数、假分数、带分数和负分数。",
    },
    formula: {
      expression: { en: "a/b ± c/d = (a·d ± b·c) / (b·d),  then divide by gcd", zh: "a/b ± c/d = (a·d ± b·c) / (b·d)，再除以最大公约数化简" },
      explanation: {
        en: "To add or subtract, cross-multiply to get a common denominator (b·d), combine numerators, then reduce by the greatest common divisor (GCD). Multiplication multiplies numerators and denominators directly; division inverts the second fraction and multiplies.",
        zh: "加减时先交叉相乘得到公分母（b·d），合并分子后用最大公约数（GCD）化简。乘法直接分子乘分子、分母乘分母；除法则把第二个分数取倒数后再相乘。",
      },
    },
    howToSteps: [
      { en: "Enter the first fraction as numerator and denominator (or as a mixed number).", zh: "把第一个分数按分子/分母（或带分数）输入。" },
      { en: "Choose the operation: +, −, ×, or ÷.", zh: "选择运算：+、−、× 或 ÷。" },
      { en: "Enter the second fraction the same way.", zh: "以同样方式输入第二个分数。" },
      { en: "Read the simplified result and the reduction steps.", zh: "查看最简结果及化简步骤。" },
    ],
    useCases: [
      { en: "Adding 3/8 + 5/16 when cutting joined boards to length.", zh: "拼板下料时计算 3/8 + 5/16。" },
      { en: "Scaling a recipe from 3/4 cup to 1 1/2 cups of flour.", zh: "把食谱里的 3/4 杯面粉按比例放大到 1 1/2 杯。" },
      { en: "Checking a child's fraction homework step by step.", zh: "逐步核对孩子分数作业。" },
      { en: "Converting between imperial thread pitches expressed as fractions.", zh: "在以分数表示的英制螺纹螺距之间换算。" },
    ],
    features: [
      { en: "Exact rational arithmetic — no floating-point rounding.", zh: "精确有理运算，无浮点误差。" },
      { en: "Accepts proper, improper, mixed, and negative fractions.", zh: "支持真分数、假分数、带分数和负分数。" },
      { en: "Shows the GCD reduction steps for transparency.", zh: "显示最大公约数化简步骤，过程透明。" },
    ],
    faq: [
      { q: { en: "How do you add fractions with different denominators?", zh: "分母不同的分数怎么相加？" }, a: { en: "Find a common denominator (the product of the two, or their LCM), convert each fraction, then add numerators: a/b + c/d = (a·d + b·c)/(b·d). Simplify the result by the GCD.", zh: "先找公分母（两分母之积或最小公倍数），把每个分数换算成同分母，再分子相加：a/b + c/d = (a·d + b·c)/(b·d)，最后用最大公约数化简。" } },
      { q: { en: "How do you divide fractions?", zh: "分数怎么相除？" }, a: { en: "Multiply the first fraction by the reciprocal of the second: (a/b) ÷ (c/d) = (a/b) × (d/c) = (a·d)/(b·c).", zh: "把第二个分数取倒数后与第一个相乘：(a/b) ÷ (c/d) = (a/b) × (d/c) = (a·d)/(b·c)。" } },
      { q: { en: "Does it simplify the answer?", zh: "结果会自动化简吗？" }, a: { en: "Yes. Every result is reduced to lowest terms by dividing numerator and denominator by their greatest common divisor before display.", zh: "会。每个结果在显示前都会用最大公约数把分子分母化简为最简分数。" } },
      { q: { en: "Can I enter mixed numbers like 2 1/3?", zh: "可以输入 2 1/3 这样的带分数吗？" }, a: { en: "Yes. Enter the whole number followed by the fraction; the calculator converts it to an improper fraction internally before computing.", zh: "可以。先输入整数再输入分数，计算器会先将其转换为假分数再参与运算。" } },
      { q: { en: "Why is the answer exact and not a decimal?", zh: "为什么结果是精确分数而不是小数？" }, a: { en: "Fractions are exact rational numbers; converting 1/3 to 0.333 loses information. The calculator keeps the rational form so you can decide on rounding later if needed.", zh: "分数是精确的有理数，1/3 转成 0.333 会丢失信息。计算器保留有理形式，便于你之后按需决定取舍。" } },
    ],
  },
  "ratio-calculator": {
    privacyMode: "local",
    relatedSlugs: ["fraction-calculator","percentage-calculator"],
    intro: {
      en: "The ratio calculator scales and simplifies ratios of two or more numbers. Give it a ratio like 3:4 and a target for one side (for example, 'if the second value is 80, what is the first?') and it solves the missing term while showing the equivalent simplified ratio.\n\nIt is the right tool for resizing photos without distortion (16:9), mixing ingredients by proportion (1:2:3 concrete), map scales (1:50,000), and gear/aspect-ratio work where the relationship between quantities matters more than their absolute size.",
      zh: "比例计算器用于对两个或多个数的比例进行缩放与化简。给定一个比例（如 3:4）和其中一项的目标值（例如“若第二项是 80，第一项是多少”），它能解出缺失项，并显示等价的化简比例。\n\n它适合无变形缩放图片（16:9）、按比例配料（1:2:3 混凝土）、地图比例尺（1:50000），以及齿轮/宽高比等更看重数量关系而非绝对大小的场景。",
    },
    formula: {
      expression: { en: "If a:b = c:d, then a = (b × c) / d  (solve any missing term)", zh: "若 a:b = c:d，则 a = (b × c) / d（可解任一缺失项）" },
      explanation: {
        en: "Two ratios are equal when their cross-products match: a·d = b·c. To find a missing term, rearrange this equality so the unknown is isolated on one side. The same logic extends to multi-part ratios by pairing terms.",
        zh: "两个比例相等当且仅当交叉相乘相等：a·d = b·c。求缺失项时，把这个等式变形使未知项单独留在一边。对多段比例，可两两配对应用同一逻辑。",
      },
    },
    howToSteps: [
      { en: "Enter the known ratio (e.g. 3 : 4).", zh: "输入已知比例（如 3 : 4）。" },
      { en: "Enter the known value of the target side (e.g. the second term = 80).", zh: "输入目标侧的已知值（如第二项 = 80）。" },
      { en: "The missing term is solved automatically.", zh: "缺失项会自动解出。" },
      { en: "Read both the scaled value and the simplified ratio.", zh: "同时查看缩放后的值与化简比例。" },
    ],
    useCases: [
      { en: "Resizing a 1920×1080 image to 1280 wide while keeping 16:9.", zh: "把 1920×1080 图片缩放到宽 1280 并保持 16:9。" },
      { en: "Scaling a 1:2:3 cement:sand:gravel mix to 60 kg of gravel.", zh: "把 1:2:3 的水泥:砂:碎石配比按碎石 60 kg 缩放。" },
      { en: "Converting a 1:50,000 map distance to real-world meters.", zh: "把 1:50000 地图距离换算为实际米数。" },
      { en: "Solving gear ratios for a bicycle drivetrain.", zh: "计算自行车传动系统的齿轮比。" },
    ],
    features: [
      { en: "Solves any single missing term in a proportion.", zh: "可解比例中任意一个缺失项。" },
      { en: "Simplifies the ratio to lowest whole-number terms.", zh: "把比例化简为最简整数比。" },
      { en: "Supports two- and three-part ratios in one input.", zh: "一次输入即可支持两段与三段比例。" },
    ],
    faq: [
      { q: { en: "How do you solve a ratio with a missing term?", zh: "比例中有未知项怎么解？" }, a: { en: "Use the cross-product rule: if a:b = c:d then a·d = b·c. Rearrange to isolate the unknown, e.g. a = (b × c) / d.", zh: "用交叉相乘法则：若 a:b = c:d 则 a·d = b·c。把未知项单独解出，例如 a = (b × c) / d。" } },
      { q: { en: "How do you simplify a ratio?", zh: "比例怎么化简？" }, a: { en: "Divide every term by the greatest common divisor of all terms. For example, 12:8 simplifies to 3:2 because GCD(12,8) = 4.", zh: "把每一项都除以所有项的最大公约数。例如 12:8 化简为 3:2，因为 GCD(12,8) = 4。" } },
      { q: { en: "What is the ratio 16:9 used for?", zh: "16:9 这个比例用在哪？" }, a: { en: "16:9 is the standard widescreen aspect ratio for HDTV, YouTube, and most laptop displays. Keeping it preserves the image shape when resizing video or photos for these screens.", zh: "16:9 是 HDTV、YouTube 及多数笔记本屏幕的标准宽屏比例，缩放视频或照片时保持该比例可避免变形。" } },
      { q: { en: "Can it handle three-part ratios like 1:2:3?", zh: "支持 1:2:3 这样的三段比例吗？" }, a: { en: "Yes. Enter all three terms and a target for one of them; the other two are scaled by the same factor.", zh: "支持。输入三段比例及其中一项的目标值，其余两项会按相同倍数缩放。" } },
      { q: { en: "Is the simplified ratio always whole numbers?", zh: "化简后的比例一定是整数吗？" }, a: { en: "When all terms share an integer common divisor, yes. If not, the calculator can show a decimal-scaled form alongside the integer-simplified form.", zh: "当所有项存在整数公约数时是整数；否则计算器会在整数化简形式旁同时显示按小数缩放的形式。" } },
    ],
  },
  "average-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator"],
    intro: {
      en: "The average calculator takes any list of numbers and returns the mean, sum, count, min, max, and range in one pass. Paste a column from a spreadsheet, type comma- or newline-separated values, and the statistics update live as you edit.\n\nBeyond the simple arithmetic mean, it surfaces the count and range so you can sanity-check a dataset at a glance — useful for grading, survey results, sensor logs, and any quick exploratory analysis where firing up a full statistics package would be overkill.",
      zh: "平均数计算器可一次处理任意数字列表，同时给出均值、总和、个数、最小值、最大值与极差。从表格粘贴一列、用逗号或换行分隔输入，统计结果会随编辑实时更新。\n\n除简单算术平均外，它还显示个数与极差，便于一眼判断数据集是否合理——适合成绩统计、问卷结果、传感器日志，以及任何不必动用完整统计软件的快速探索分析。",
    },
    formula: {
      expression: { en: "Mean = (Σ xᵢ) / n", zh: "均值 = (Σ xᵢ) / n" },
      explanation: {
        en: "Sum every value in the dataset (Σ xᵢ) and divide by the number of values (n). The mean is the value each member would have if the total were distributed equally; it is sensitive to outliers, so always cross-check with the min/max.",
        zh: "把数据集中所有值求和（Σ xᵢ），再除以数值个数（n）。均值表示若把总和平均分配，每个值会是多少；它对异常值敏感，因此务必结合最小值/最大值交叉核对。",
      },
    },
    howToSteps: [
      { en: "Paste or type your numbers, separated by commas, spaces, or new lines.", zh: "粘贴或输入数字，可用逗号、空格或换行分隔。" },
      { en: "The mean, sum, count, min, and max update as you type.", zh: "均值、总和、个数、最小值、最大值会随输入实时更新。" },
      { en: "Review the range to spot outliers.", zh: "查看极差以发现异常值。" },
      { en: "Copy whichever statistic you need.", zh: "复制所需的统计量。" },
    ],
    useCases: [
      { en: "Averaging student scores to compute a class grade.", zh: "对学生成绩求平均以计算班级分数。" },
      { en: "Finding the mean reading from a week of temperature logs.", zh: "对一周温度记录求均值。" },
      { en: "Computing the average response time across API calls.", zh: "计算多次 API 调用的平均响应时间。" },
      { en: "Averaging monthly sales to set a baseline forecast.", zh: "对月度销售额求平均作为预测基线。" },
    ],
    features: [
      { en: "Accepts comma, space, tab, and newline-separated input.", zh: "支持逗号、空格、制表符和换行分隔的输入。" },
      { en: "Returns mean, sum, count, min, max, and range at once.", zh: "一次返回均值、总和、个数、最小值、最大值与极差。" },
      { en: "Live recalculation — no 'calculate' button needed.", zh: "实时重算，无需点击“计算”按钮。" },
    ],
    faq: [
      { q: { en: "How is the average (mean) calculated?", zh: "平均数怎么算？" }, a: { en: "Add all the numbers together and divide by how many there are: mean = (Σ xᵢ) / n.", zh: "把所有数字相加再除以个数：均值 = (Σ xᵢ) / n。" } },
      { q: { en: "What is the difference between mean, median, and mode?", zh: "均值、中位数、众数有何区别？" }, a: { en: "Mean is the arithmetic average, median is the middle value when sorted, and mode is the most frequent value. The mean is most affected by outliers, the median least.", zh: "均值是算术平均，中位数是排序后居中的值，众数是出现最频繁的值。均值最易受异常值影响，中位数最不易。" } },
      { q: { en: "Can it handle negative and decimal numbers?", zh: "支持负数和小数吗？" }, a: { en: "Yes. Any real number is accepted; the sum and mean are computed with full floating-point precision.", zh: "支持。任意实数均可输入，求和与均值以完整浮点精度计算。" } },
      { q: { en: "Does it ignore empty or invalid entries?", zh: "会忽略空值或无效输入吗？" }, a: { en: "Yes. Blank entries and non-numeric tokens are skipped so they don't corrupt the mean.", zh: "会。空项与非数字内容会被跳过，不会影响均值。" } },
      { q: { en: "Is there a limit on how many numbers I can enter?", zh: "输入数量有限制吗？" }, a: { en: "There is no hard limit; practical performance depends on your device, but tens of thousands of values compute instantly.", zh: "无硬性上限。实际性能取决于设备，数万个数值仍可即时算出。" } },
    ],
  },
  "age-calculator": {
    privacyMode: "local",
    relatedSlugs: ["date-difference-calculator","add-subtract-days-calculator","business-days-calculator"],
    intro: {
      en: "The age calculator computes the exact time between a birth date and a target date, returning years, months, and days together with the total count in months, weeks, and days. It correctly handles leap years, month-length differences, and the 'borrow' that happens when the target day is earlier in the month than the birth day.\n\nUse it for official forms that ask for 'age as of' a specific date, for calculating a child's exact age for pediatric dosing, or for counting how many days you've been alive for a milestone birthday.",
      zh: "年龄计算器用于计算出生日期与目标日期之间的精确时长，同时返回年、月、日，以及按月、周、天计的总数。它能正确处理闰年、月份长度差异，以及目标日早于出生日时需要“借位”的情况。\n\n适合用于填写“截至某日”年龄的官方表格、计算儿童精确年龄以指导儿科用药，或在里程碑生日时统计你已经活了多少天。",
    },
    formula: {
      expression: { en: "Age = Target date − Birth date (year/month/day subtraction with borrow)", zh: "年龄 = 目标日期 − 出生日期（按年/月/日做带借位的减法）" },
      explanation: {
        en: "Subtract birth from target starting at the day level; if the target day is smaller than the birth day, borrow one month (converted to that month's day count) before subtracting. Repeat the borrow at the month level if needed. Leap days are included when the birth or target period spans 29 February.",
        zh: "从日这一级开始用目标日期减去出生日期；若目标日小于出生日，则向月借一位（按该月天数换算）后再减。必要时在月这一级同样借位。若区间跨越 2 月 29 日，则计入闰日。",
      },
    },
    howToSteps: [
      { en: "Enter the birth date.", zh: "输入出生日期。" },
      { en: "Enter the target date (defaults to today).", zh: "输入目标日期（默认为今天）。" },
      { en: "Read the age in years, months, and days, plus the totals in months/weeks/days.", zh: "查看以年、月、日表示的年龄，以及按月/周/天计的总数。" },
      { en: "Copy whichever form the form requires.", zh: "按表格需要复制对应形式。" },
    ],
    useCases: [
      { en: "Filling 'age as of 1 January' on visa and school enrollment forms.", zh: "在签证、入学表格上填写“截至 1 月 1 日”的年龄。" },
      { en: "Verifying a child is exactly 6 months old for a vaccination schedule.", zh: "核对儿童是否满 6 个月以安排疫苗接种。" },
      { en: "Counting total days alive for an 18th or 21st birthday post.", zh: "为 18 岁或 21 岁生日统计已活总天数。" },
      { en: "Confirming a pet's exact age in human-equivalent years for a vet visit.", zh: "为宠物就诊确认其精确年龄（按人类等效年龄计）。" },
    ],
    features: [
      { en: "Exact years+months+days with correct month-length and leap-year handling.", zh: "精确到年+月+日，正确处理月份长度与闰年。" },
      { en: "Also shows totals in months, weeks, and days.", zh: "同时给出按月、周、天计的总数。" },
      { en: "Accepts any target date, past or future.", zh: "目标日期可为任意过去或未来日期。" },
    ],
    faq: [
      { q: { en: "How is age calculated?", zh: "年龄怎么算？" }, a: { en: "Subtract the birth date from the target date, working year, then month, then day, borrowing when the target's day or month is smaller than the birth's. The result is expressed as completed years, months, and days.", zh: "用目标日期减去出生日期，依次按年、月、日相减，遇到目标日或月更小时向上借位，结果以满多少年、月、日表示。" } },
      { q: { en: "Why does my age show one day less on the 31st of a month?", zh: "为什么在每月 31 号显示的年龄少一天？" }, a: { en: "When the birth day is the 31st and the target month has only 30 days, the calculator borrows a month and uses the target month's last valid day, so the day count is adjusted — not the year count.", zh: "当出生日为 31 日而目标月只有 30 天时，计算器会借一个月并采用目标月的最后一个有效日，因此天数会调整，但年数不变。" } },
      { q: { en: "Does it account for leap years?", zh: "会考虑闰年吗？" }, a: { en: "Yes. If the span between the birth and target dates includes 29 February, that extra day is counted in the total days and weeks.", zh: "会。若出生与目标日期之间包含 2 月 29 日，该闰日会计入总天数与总周数。" } },
      { q: { en: "Can I calculate age for a future date?", zh: "可以算未来某日的年龄吗？" }, a: { en: "Yes. Set the target date to any future day and the calculator returns the age you will be on that date.", zh: "可以。把目标日期设为未来某日，工具会返回你那一天的年龄。" } },
      { q: { en: "What's the difference between completed age and running age?", zh: "满岁和虚岁有什么区别？" }, a: { en: "Completed age counts only fully elapsed years (you turn 20 only after your 20th birthday passes). Running age, used in some East Asian traditions, counts the birth year as year 1 and increments at lunar new year. This calculator reports completed age.", zh: "满岁只计完整经历的年数（20 岁生日过后才算满 20 岁）；虚岁在部分东亚传统中以出生为 1 岁并在农历新年长一岁。本计算器返回的是满岁。" } },
    ],
  },
  "date-difference-calculator": {
    privacyMode: "local",
    relatedSlugs: ["age-calculator","add-subtract-days-calculator","business-days-calculator","hours-calculator"],
    intro: {
      en: "The date difference calculator returns the exact span between two calendar dates: total days, plus a breakdown into years, months, and days, and the count of weekdays and weekend days in the interval. Enter a start and end date and every figure updates at once.\n\nIt is the tool for project planning ('how many days from kickoff to launch?'), contract durations, age-of-invoice tracking, and any situation where 'about three months' isn't precise enough.",
      zh: "日期差计算器返回两个日历日期之间的精确跨度：总天数，以及按年、月、日的分解，还有区间内的工作日与周末天数。输入起止日期，所有数值一并更新。\n\n适合项目排期（“从启动到上线共多少天？”）、合同期限、账龄跟踪，以及任何“大概三个月”不够精确的场景。",
    },
    formula: {
      expression: { en: "Δdays = End date − Start date (in calendar days, inclusive optional)", zh: "Δ天数 = 结束日期 − 起始日期（按日历天，可选含端点）" },
      explanation: {
        en: "Convert both dates to a day count from a fixed epoch (the proleptic Gregorian convention) and subtract. The years/months/days breakdown performs a calendar-aware subtraction that borrows months when the end day is earlier than the start day.",
        zh: "把两个日期都换算成相对固定历元的日数（前推格里高利历约定）再相减。年/月/日分解则按日历感知的方式相减，当结束日早于起始日时向月借位。",
      },
    },
    howToSteps: [
      { en: "Enter the start date.", zh: "输入起始日期。" },
      { en: "Enter the end date.", zh: "输入结束日期。" },
      { en: "Toggle 'include end date' if you want an inclusive count.", zh: "如需含端点计数，开启“包含结束日期”。" },
      { en: "Read total days, the year/month/day breakdown, and weekday/weekend counts.", zh: "查看总天数、年/月/日分解以及工作日/周末天数。" },
    ],
    useCases: [
      { en: "Counting days between project kickoff and launch.", zh: "统计项目启动到上线之间的天数。" },
      { en: "Measuring contract or warranty duration precisely.", zh: "精确计算合同或保修期限。" },
      { en: "Tracking invoice aging in days.", zh: "按天跟踪账龄。" },
      { en: "Planning a trip and counting weekdays vs weekend days.", zh: "规划行程并统计工作日与周末天数。" },
    ],
    features: [
      { en: "Returns total days plus year/month/day breakdown.", zh: "返回总天数及年/月/日分解。" },
      { en: "Counts weekdays and weekend days in the interval.", zh: "统计区间内工作日与周末天数。" },
      { en: "Optional inclusive end-date counting.", zh: "可选包含结束日期的计数方式。" },
    ],
    faq: [
      { q: { en: "How many days are between two dates?", zh: "两个日期之间有多少天？" }, a: { en: "Subtract the earlier date from the later date. The number of calendar days is the difference; add 1 if you want to count both endpoints.", zh: "用较晚日期减去较早日期，所得日历天数即为差值；若要把两端都计入则再加 1。" } },
      { q: { en: "Does the count include the start and end dates?", zh: "计数包含起止日期吗？" }, a: { en: "By default it counts the elapsed days between the two dates (exclusive of the end date). Toggle 'include end date' to add the final day back.", zh: "默认只计两日期间经过的天数（不含结束日）。开启“包含结束日期”可把最后一天计回。" } },
      { q: { en: "How are weekdays and weekends counted?", zh: "工作日和周末怎么统计？" }, a: { en: "Each calendar day in the interval is classified by its day of week: Monday–Friday count as weekdays, Saturday and Sunday as weekend days, then summed.", zh: "区间内每一天按星期几归类：周一至周五计为工作日，周六周日计为周末，再分别求和。" } },
      { q: { en: "Does it handle leap years and month lengths?", zh: "会处理闰年和月份长度吗？" }, a: { en: "Yes. The calculation uses the real Gregorian calendar, so February has 28 or 29 days and months have their true lengths.", zh: "会。计算基于真实格里高利历，2 月按 28 或 29 天，各月按实际长度处理。" } },
      { q: { en: "Can the start date be after the end date?", zh: "起始日期可以晚于结束日期吗？" }, a: { en: "Yes. The tool swaps them internally and still reports a positive span, so order doesn't matter for the result.", zh: "可以。工具会在内部交换两者并仍返回正数跨度，因此输入顺序不影响结果。" } },
    ],
  },
  "add-subtract-days-calculator": {
    privacyMode: "local",
    relatedSlugs: ["date-difference-calculator","business-days-calculator","age-calculator"],
    intro: {
      en: "The add/subtract days calculator finds a date a given number of days, weeks, months, or years before or after a starting date. Enter a base date, choose a unit, enter a positive or negative offset, and the target date appears — with an option to count business days only, skipping weekends.\n\nIt is the right tool for computing deadlines ('30 days from today'), warranty expiry dates, repeat-medication refill dates, and visa 'must enter by' dates where adding raw calendar days is error-prone by hand.",
      zh: "日期加减计算器用于在起始日期基础上加减指定天数、周数、月数或年数，得到目标日期。输入基准日期，选择单位，填入正负偏移量即可得到结果，还可选择仅按工作日计算、跳过周末。\n\n适合计算截止日期（“今天起 30 天后”）、保修到期日、复诊取药日、签证“最迟入境日”等手算容易出错的场景。",
    },
    formula: {
      expression: { en: "Target = Start + N × unit  (business-day mode skips Sat/Sun)", zh: "目标日期 = 起始日期 + N × 单位（工作日模式跳过周六周日）" },
      explanation: {
        en: "Adding calendar days advances the date by the raw count. Adding months or years advances the calendar field directly; if the resulting day exceeds the target month's length (e.g. 31 Jan + 1 month), it clamps to the month's last valid day. Business-day mode advances one day at a time, skipping Saturdays and Sundays.",
        zh: "加天数即按原始计数推进日期。加月或加年则直接推进日历字段；若结果日超出目标月长度（如 1 月 31 日 +1 个月），则钳制到该月最后一个有效日。工作日模式逐日推进，跳过周六周日。",
      },
    },
    howToSteps: [
      { en: "Enter the starting date.", zh: "输入起始日期。" },
      { en: "Pick a unit: days, weeks, months, or years.", zh: "选择单位：天、周、月或年。" },
      { en: "Enter the offset (positive to add, negative to subtract).", zh: "输入偏移量（正为加，负为减）。" },
      { en: "Toggle 'business days only' if weekends should be skipped.", zh: "如需跳过周末，开启“仅工作日”。" },
      { en: "Read the resulting target date.", zh: "查看得到的目标日期。" },
    ],
    useCases: [
      { en: "Finding a deadline 30 calendar days from today.", zh: "计算从今天起 30 天后的截止日期。" },
      { en: "Working out a warranty expiry two years after purchase.", zh: "计算购买两年后的保修到期日。" },
      { en: "Scheduling a medication refill 45 days out.", zh: "安排 45 天后的复诊取药日。" },
      { en: "Adding 10 business days to a contract signing date.", zh: "在合同签署日基础上加 10 个工作日。" },
    ],
    features: [
      { en: "Supports days, weeks, months, and years with sign.", zh: "支持带符号的天、周、月、年加减。" },
      { en: "Optional business-day mode that skips weekends.", zh: "可选跳过周末的工作日模式。" },
      { en: "Clamps month-overflow dates to the last valid day.", zh: "月份溢出时钳制到该月最后一个有效日。" },
    ],
    faq: [
      { q: { en: "What date is 30 days from today?", zh: "今天起 30 天后是哪天？" }, a: { en: "Add 30 to today's day-of-year count, carrying over into the next month or year as needed. The result is shown instantly once you enter today's date and an offset of 30 days.", zh: "在今天的日期基础上加 30 天，按需进位到下个月或下一年。输入今天日期并填 30 天偏移即可即时得到结果。" } },
      { q: { en: "What happens when adding a month to January 31?", zh: "1 月 31 日加一个月会怎样？" }, a: { en: "February has no 31st day, so the result clamps to 28 February (or 29 in a leap year). The year is not affected.", zh: "2 月没有 31 日，因此结果钳制为 2 月 28 日（闰年为 29 日），年份不受影响。" } },
      { q: { en: "How are business days counted?", zh: "工作日怎么算？" }, a: { en: "Business days are Monday through Friday. The calculator advances the date one day at a time and skips Saturdays and Sundays; public holidays are not automatically excluded unless you add them.", zh: "工作日指周一至周五。计算器逐日推进并跳过周六周日；公共节假日不会自动排除，除非你手动添加。" } },
      { q: { en: "Can I subtract days instead of adding?", zh: "可以减天数吗？" }, a: { en: "Yes. Enter a negative offset to move backward in time — for example, −90 days finds the date 90 days before the start.", zh: "可以。输入负偏移量即可向前倒推，例如 −90 天表示起始日期之前 90 天。" } },
      { q: { en: "Does it account for leap years?", zh: "会考虑闰年吗？" }, a: { en: "Yes. Adding days across a 29 February includes the leap day, and adding a year to 29 February in a non-leap target year clamps to 28 February.", zh: "会。跨 2 月 29 日加天数会包含闰日；在目标非闰年时，从 2 月 29 日加一年会钳制为 2 月 28 日。" } },
    ],
  },
  "business-days-calculator": {
    privacyMode: "local",
    relatedSlugs: ["add-subtract-days-calculator","date-difference-calculator","hours-calculator"],
    intro: {
      en: "The business days calculator counts working days between two dates, or finds the date N business days from a start date. Weekends are excluded by default, and you can add a list of public holidays so they are also skipped.\n\nIt is built for SLA tracking ('respond within 3 business days'), shipping estimates, payroll periods, and contract lead times — anywhere a 'day' means a working day rather than a calendar day.",
      zh: "工作日计算器用于统计两个日期之间的工作日天数，或求从起始日算起 N 个工作日后的日期。默认排除周末，还可添加公共节假日列表一并跳过。\n\n适合 SLA 跟踪（“3 个工作日内响应”）、物流时效预估、薪酬周期、合同交付周期等“天”指工作日而非日历日的场景。",
    },
    formula: {
      expression: { en: "Business days = count of Mon–Fri in interval, minus listed holidays", zh: "工作日 = 区间内周一至周五的天数 − 列出的节假日" },
      explanation: {
        en: "Iterate each calendar day in the interval; count it only if its weekday is 1–5 (Mon–Fri) and it is not in the user-supplied holiday list. For the 'add N business days' mode, advance day-by-day, incrementing the counter only on eligible days until it reaches N.",
        zh: "逐日遍历区间内每个日历日，仅当其星期为 1–5（周一至周五）且不在用户提供的节假日列表中时才计入。在“加 N 个工作日”模式下，逐日推进，仅对符合条件的日子计数，直至达到 N。",
      },
    },
    howToSteps: [
      { en: "Enter the start and end dates (or a start date and a count).", zh: "输入起止日期（或起始日期与天数）。" },
      { en: "Optionally paste a list of holiday dates to exclude.", zh: "可选：粘贴需排除的节假日日期列表。" },
      { en: "Choose whether to include or exclude the end date.", zh: "选择是否包含结束日期。" },
      { en: "Read the business-day count, plus the calendar-day total for context.", zh: "查看工作日天数，并参考日历总天数。" },
    ],
    useCases: [
      { en: "Checking whether a 5-business-day SLA was met between ticket open and close.", zh: "核对工单开关之间是否满足 5 个工作日的 SLA。" },
      { en: "Estimating shipping arrival excluding weekends and public holidays.", zh: "预估排除周末与公共假期的物流到达时间。" },
      { en: "Counting working days in a bi-weekly payroll period.", zh: "统计双周薪酬周期内的工作日。" },
      { en: "Scheduling a contract milestone 20 business days out.", zh: "安排 20 个工作日后的合同里程碑。" },
    ],
    features: [
      { en: "Excludes weekends by default; supports a custom holiday list.", zh: "默认排除周末，支持自定义节假日列表。" },
      { en: "Two modes: count between dates, or add N business days.", zh: "两种模式：统计区间工作日，或加 N 个工作日。" },
      { en: "Shows calendar-day total alongside for comparison.", zh: "并列显示日历总天数便于对比。" },
    ],
    faq: [
      { q: { en: "How are business days calculated?", zh: "工作日怎么算？" }, a: { en: "Business days are Monday through Friday, excluding weekends and any public holidays you specify. The calculator counts each eligible day in the interval.", zh: "工作日指周一至周五，排除周末及你指定的公共节假日。计算器统计区间内每个符合条件的日子。" } },
      { q: { en: "Are public holidays automatically excluded?", zh: "公共节假日会自动排除吗？" }, a: { en: "No. Holiday calendars vary by country and region, so you must supply the dates. The tool then subtracts them from the working-day count.", zh: "不会。节假日因国家和地区而异，需要你自行提供日期，工具会将其从工作日中扣除。" } },
      { q: { en: "Does Saturday ever count as a business day?", zh: "周六算工作日吗？" }, a: { en: "By default no — only Monday through Friday count. If your organization works Saturdays, you can configure the weekend definition before counting.", zh: "默认不算，仅周一至周五计为工作日。若你所在单位周六上班，可在计数前自定义周末定义。" } },
      { q: { en: "How many business days are in a month?", zh: "一个月有多少个工作日？" }, a: { en: "A typical 30-day month with weekends on Saturdays and Sundays has about 22 business days; the exact number depends on how weekends fall and on public holidays.", zh: "一个 30 天的月份、周末为周六周日时约有 22 个工作日；具体数量取决于周末分布与公共假期。" } },
      { q: { en: "Can I count forward to a target business day?", zh: "可以向前推到目标工作日吗？" }, a: { en: "Yes. Use the 'add N business days' mode, enter a start date and a count, and the calculator returns the date that many working days later.", zh: "可以。使用“加 N 个工作日”模式，输入起始日期与数量，工具会返回那么多个工作日之后的日期。" } },
    ],
  },
  "hours-calculator": {
    privacyMode: "local",
    relatedSlugs: ["time-card-calculator","business-days-calculator","date-difference-calculator"],
    intro: {
      en: "The hours calculator finds the duration between two clock times in a single day or across midnight, returning hours and minutes plus the decimal hours used for payroll. Enter a start and end time (and a break if applicable); the tool handles the 12-hour AM/PM to 24-hour conversion and overnight shifts automatically.\n\nIt is the right tool for timesheet entries, freelance billing in decimal hours, and answering 'how long was that meeting?' without mental math.",
      zh: "小时计算器用于求同一天或跨午夜两个时刻之间的时长，返回小时分钟以及工资常用的十进制小时。输入起止时间（如有休息也一并填入），工具会自动处理 12 小时 AM/PM 与 24 小时制换算及跨夜班次。\n\n适合考勤填报、按十进制小时计费的自由职业结算，以及“这个会开了多久？”这类不必心算的场景。",
    },
    formula: {
      expression: { en: "Duration = End − Start (+ 24h if End < Start),  decimal hours = h + m/60", zh: "时长 = 结束 − 开始（若结束早于开始则 +24 小时），十进制小时 = h + m/60" },
      explanation: {
        en: "Convert both times to minutes since midnight and subtract; if the end is earlier than the start, add 24 hours to assume an overnight shift. Decimal hours express the result as a single number (e.g. 7h30m = 7.5) by dividing minutes by 60.",
        zh: "把两个时刻都换算成自午夜起的分钟数再相减；若结束早于开始，则加 24 小时视为跨夜班次。十进制小时把分钟数除以 60，将结果表示为单一数值（如 7 小时 30 分 = 7.5）。",
      },
    },
    howToSteps: [
      { en: "Enter the start time and end time.", zh: "输入开始与结束时间。" },
      { en: "Add an unpaid break length if applicable.", zh: "如有无薪休息，填入时长。" },
      { en: "Toggle 12-hour or 24-hour input as needed.", zh: "按需切换 12 小时或 24 小时输入。" },
      { en: "Read hours:minutes and decimal hours.", zh: "查看小时:分钟与十进制小时。" },
    ],
    useCases: [
      { en: "Logging shift hours into a timesheet.", zh: "把班次时长填入考勤表。" },
      { en: "Billing a client 6.5 decimal hours of consulting.", zh: "按 6.5 十进制小时向客户结算咨询费。" },
      { en: "Timing a meeting that ran past midnight.", zh: "统计跨午夜的会议时长。" },
      { en: "Calculating overtime above an 8-hour threshold.", zh: "计算超过 8 小时阈值的加班时长。" },
    ],
    features: [
      { en: "Handles overnight shifts that cross midnight.", zh: "支持跨午夜的夜班时长。" },
      { en: "Outputs both h:mm and decimal hours.", zh: "同时输出 h:mm 与十进制小时。" },
      { en: "Optional unpaid-break deduction.", zh: "可选扣除无薪休息时间。" },
    ],
    faq: [
      { q: { en: "How many hours are between two times?", zh: "两个时刻之间有多少小时？" }, a: { en: "Subtract the start time from the end time; if the end is earlier, add 24 hours for an overnight span. The result is the elapsed hours and minutes.", zh: "用结束时间减去开始时间；若结束更早则加 24 小时视作跨夜。结果即经过的小时与分钟。" } },
      { q: { en: "How do I convert hours and minutes to decimal hours?", zh: "怎么把小时分钟换算成十进制小时？" }, a: { en: "Divide the minutes by 60 and add to the hours. For example, 7 hours 30 minutes = 7 + 30/60 = 7.5 decimal hours.", zh: "把分钟数除以 60 再加到小时数上。例如 7 小时 30 分 = 7 + 30/60 = 7.5 十进制小时。" } },
      { q: { en: "Does it handle overnight shifts?", zh: "支持跨夜班次吗？" }, a: { en: "Yes. If the end time is earlier than the start, the calculator adds 24 hours automatically, so a 22:00 to 06:00 shift is counted as 8 hours.", zh: "支持。若结束时间早于开始时间，工具会自动加 24 小时，因此 22:00 到 06:00 的班次计为 8 小时。" } },
      { q: { en: "Can I subtract a lunch break?", zh: "可以扣除午休吗？" }, a: { en: "Yes. Enter the break length and it is deducted from the gross elapsed time before the net hours are reported.", zh: "可以。填入休息时长后，会从总经过时间中扣除，再给出净工时。" } },
      { q: { en: "Does it support 12-hour AM/PM input?", zh: "支持 12 小时 AM/PM 输入吗？" }, a: { en: "Yes. You can toggle between 12-hour (AM/PM) and 24-hour input; the calculator converts internally so both produce the same result.", zh: "支持。可在 12 小时（AM/PM）与 24 小时输入之间切换，工具内部会换算，两种输入结果一致。" } },
    ],
  },
  "loan-calculator": {
    privacyMode: "local",
    relatedSlugs: ["mortgage-calculator","monthly-payment-calculator","amortization-calculator","simple-interest-calculator"],
    intro: {
      en: "The loan calculator returns the monthly payment, total interest, and total cost for a fixed-rate installment loan given the principal, annual interest rate, and term. It works for personal loans, auto loans, and student loans, and shows an amortization preview so you can see how much of each payment goes to principal versus interest.\n\nUse it before signing to compare offers, to test how a shorter term or lower rate changes the monthly burden, and to see the true cost of borrowing — which is often far higher than the sticker price once interest is included.",
      zh: "贷款计算器根据本金、年利率与期限，返回固定利率分期贷款的月供、总利息与总成本。适用于个人贷款、车贷、学生贷款，并提供摊还预览，可看到每期还款中本金与利息各占多少。\n\n签约前用它比较方案、测试缩短期限或降利率对月供的影响，并看清借款的真实成本——计入利息后往往远高于标价。",
    },
    formula: {
      expression: { en: "M = P · [ r(1+r)^n ] / [ (1+r)^n − 1 ],  r = monthly rate, n = # payments", zh: "月供 M = P · [ r(1+r)^n ] / [ (1+r)^n − 1 ]，r 为月利率，n 为期数" },
      explanation: {
        en: "Each payment must cover interest on the remaining balance and reduce principal so the balance hits zero at payment n. Solving that geometric-series equation yields the fixed-payment formula above, where r is the annual rate divided by 12 and n is the term in months.",
        zh: "每期还款需覆盖剩余余额的利息，并偿还部分本金，使余额在第 n 期归零。对该几何级数方程求解即得上述等额本息公式，其中 r 为年利率除以 12，n 为以月计的期数。",
      },
    },
    howToSteps: [
      { en: "Enter the loan principal (amount borrowed).", zh: "输入贷款本金（借款金额）。" },
      { en: "Enter the annual interest rate (APR).", zh: "输入年利率（APR）。" },
      { en: "Enter the term in years or months.", zh: "输入期限（年或月）。" },
      { en: "Read the monthly payment, total interest, and total cost.", zh: "查看月供、总利息与总成本。" },
      { en: "Open the amortization preview to see per-payment breakdown.", zh: "展开摊还预览查看每期明细。" },
    ],
    useCases: [
      { en: "Comparing a 36-month vs 60-month auto loan offer.", zh: "比较 36 个月与 60 个月车贷方案。" },
      { en: "Checking the total interest on a $15,000 personal loan at 9% APR.", zh: "核对 $15,000、9% APR 个人贷款的总利息。" },
      { en: "Testing how an extra $50/month payment shortens the term.", zh: "测试每月多还 $50 能缩短多少期限。" },
      { en: "Estimating student-loan payments before refinancing.", zh: "在再融资前估算学生贷款月供。" },
    ],
    features: [
      { en: "Standard amortizing-loan formula with full transparency.", zh: "标准等额本息公式，过程透明。" },
      { en: "Shows monthly payment, total interest, and total cost together.", zh: "同时显示月供、总利息与总成本。" },
      { en: "Per-payment principal/interest breakdown preview.", zh: "提供每期本金/利息分解预览。" },
    ],
    faq: [
      { q: { en: "How is a loan payment calculated?", zh: "贷款月供怎么算？" }, a: { en: "For a fixed-rate amortizing loan, M = P·r·(1+r)^n / ((1+r)^n − 1), where P is principal, r is the monthly interest rate (APR/12), and n is the number of monthly payments.", zh: "固定利率等额本息贷款的月供 M = P·r·(1+r)^n / ((1+r)^n − 1)，其中 P 为本金，r 为月利率（APR/12），n 为还款月数。" } },
      { q: { en: "What is the difference between APR and interest rate?", zh: "APR 和利率有何不同？" }, a: { en: "The interest rate is the cost of borrowing the principal alone. APR includes certain fees and costs, so it usually runs higher and reflects the true yearly cost of the loan.", zh: "利率仅指借用本金的成本；APR 还包含某些费用，因此通常更高，更能反映贷款的真实年成本。" } },
      { q: { en: "How does the loan term affect the payment?", zh: "贷款期限对月供有什么影响？" }, a: { en: "A longer term lowers the monthly payment but increases total interest paid, because interest accrues over more periods. A shorter term raises the payment but cuts total cost.", zh: "期限越长月供越低，但因计息期数更多，总利息更高；期限越短月供越高，但总成本更低。" } },
      { q: { en: "Does this work for auto and student loans?", zh: "适用于车贷和学生贷款吗？" }, a: { en: "Yes. Any fixed-rate amortizing installment loan — auto, personal, or student — uses the same formula. Variable-rate loans need a different approach since the rate changes.", zh: "适用。任何固定利率等额本息分期贷款（车贷、个人贷、学生贷）都使用同一公式；浮动利率贷款因利率变化需另行计算。" } },
      { q: { en: "Why is early interest so high in the amortization?", zh: "为什么摊还前期利息那么高？" }, a: { en: "Interest is charged on the remaining balance, which is largest at the start. Early payments are mostly interest; as principal is paid down, each payment shifts more toward principal.", zh: "利息按剩余余额计收，而期初余额最大，因此前期还款以利息为主；随着本金偿还，每期中本金占比逐步升高。" } },
    ],
  },
  "mortgage-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator","amortization-calculator","monthly-payment-calculator","compound-interest-calculator"],
    intro: {
      en: "The mortgage calculator estimates the monthly payment on a home loan, including principal, interest, property taxes, and home insurance (PITI). Enter the home price, down payment, interest rate, and term; optional fields add property tax and insurance for a true out-of-pocket monthly figure.\n\nIt is the tool for house-hunting sanity checks ('can I afford this monthly payment?'), comparing 15- vs 30-year terms, and seeing how a larger down payment or lower rate changes the picture — all before you talk to a lender.",
      zh: "房贷计算器用于估算住房贷款的月供，包括本金、利息、房产税和房屋保险（PITI）。输入房价、首付、利率与期限，可选填房产税与保险，得到真实的月度自付金额。\n\n适合看房时的可负担性检查（“这个月供我还得起吗？”）、比较 15 年与 30 年期限，以及在咨询贷款机构前了解加大首付或降利率的影响。",
    },
    formula: {
      expression: { en: "M = P · r(1+r)^n / ((1+r)^n − 1)  +  (tax + insurance)/12", zh: "月供 M = P · r(1+r)^n / ((1+r)^n − 1) + (税 + 保险)/12" },
      explanation: {
        en: "The principal-and-interest portion uses the standard amortizing-loan formula on the loan amount (home price minus down payment). Property tax and insurance are annual amounts divided by 12 and added to give the full PITI payment.",
        zh: "本金与利息部分对贷款额（房价减首付）套用标准等额本息公式。房产税与保险为年额，除以 12 后相加，得到完整的 PITI 月供。",
      },
    },
    howToSteps: [
      { en: "Enter the home price and your down payment (amount or percentage).", zh: "输入房价与首付（金额或比例）。" },
      { en: "Enter the annual interest rate and the loan term.", zh: "输入年利率与贷款期限。" },
      { en: "Optionally add annual property tax and home insurance.", zh: "可选：填入年房产税与房屋保险。" },
      { en: "Read the monthly P&I, the monthly PITI, and total interest.", zh: "查看月供本金利息、含税险月供与总利息。" },
    ],
    useCases: [
      { en: "Checking affordability of a $450,000 home at 7% over 30 years.", zh: "核对 $450,000 房产、7% 利率、30 年期是否可负担。" },
      { en: "Comparing a 15-year vs 30-year mortgage on the same home.", zh: "比较同一房产 15 年与 30 年房贷。" },
      { en: "Seeing how a 20% vs 10% down payment changes the payment.", zh: "了解首付 20% 与 10% 对月供的影响。" },
      { en: "Estimating all-in monthly housing cost including tax and insurance.", zh: "估算含税险的全口径月度住房成本。" },
    ],
    features: [
      { en: "PITI breakdown: principal, interest, taxes, and insurance.", zh: "PITI 分解：本金、利息、税、保险。" },
      { en: "Accepts down payment as amount or percentage.", zh: "首付可按金额或比例输入。" },
      { en: "Side-by-side total interest over the full term.", zh: "并列显示全期总利息。" },
    ],
    faq: [
      { q: { en: "How is a mortgage payment calculated?", zh: "房贷月供怎么算？" }, a: { en: "The principal-and-interest portion is M = P·r·(1+r)^n / ((1+r)^n − 1) on the loan amount, where r is the monthly rate and n is the number of payments. Add monthly property tax and insurance to get the full PITI payment.", zh: "本金利息部分对贷款额套用 M = P·r·(1+r)^n / ((1+r)^n − 1)，其中 r 为月利率、n 为期数；再加上月度房产税与保险，即得完整 PITI 月供。" } },
      { q: { en: "What is PITI?", zh: "PITI 是什么？" }, a: { en: "PITI stands for Principal, Interest, Taxes, and Insurance — the four components of a typical mortgage payment. Lenders use PITI to assess affordability and debt-to-income ratios.", zh: "PITI 指本金（Principal）、利息（Interest）、税（Taxes）和保险（Insurance），是典型房贷月供的四个组成部分。贷款机构用 PITI 评估可负担性与负债收入比。" } },
      { q: { en: "15-year vs 30-year mortgage — which costs less?", zh: "15 年与 30 年房贷哪个更省？" }, a: { en: "A 15-year mortgage has higher monthly payments but far less total interest because interest accrues over fewer periods and rates are usually lower. A 30-year mortgage has lower monthly payments but higher lifetime cost.", zh: "15 年房贷月供更高但总利息远少，因为计息期数更少且利率通常更低；30 年房贷月供更低但全期成本更高。" } },
      { q: { en: "Does the down payment affect the rate?", zh: "首付会影响利率吗？" }, a: { en: "Often yes. A larger down payment lowers the loan-to-value ratio, which can qualify you for a lower rate and removes the need for private mortgage insurance (PMI) once you reach 20% equity.", zh: "通常会。首付越高，贷款价值比越低，可能获得更低利率；一旦权益达到 20%，还可免除私人房贷保险（PMI）。" } },
      { q: { en: "Are property tax and insurance included?", zh: "包含房产税和保险吗？" }, a: { en: "Only if you enter them. The base calculation covers principal and interest; adding annual tax and insurance values produces the full PITI monthly payment.", zh: "只有当你填入时才包含。基础计算只含本金与利息；填入年房产税与保险后才会得到完整 PITI 月供。" } },
    ],
  },
  "compound-interest-calculator": {
    privacyMode: "local",
    relatedSlugs: ["simple-interest-calculator","savings-calculator","investment-return-calculator","loan-calculator"],
    intro: {
      en: "The compound interest calculator projects how an initial sum grows when interest is reinvested on a regular schedule. Enter the principal, annual rate, compounding frequency, term, and optional recurring contributions; the tool returns the final balance and splits it into principal, contributions, and interest earned.\n\nIt is the clearest way to see why compounding frequency matters (daily vs monthly vs annual), why starting early dwarfs starting late, and how a monthly top-up accelerates long-term wealth — the central insight behind retirement and savings planning.",
      zh: "复利计算器用于预测一笔本金在利息按固定周期再投资后的增长情况。输入本金、年利率、计息频率、期限，以及可选的定期追加投入，工具会返回最终余额，并拆分为本金、追加投入与所得利息。\n\n它最能直观说明为何计息频率重要（按日、按月、按年）、为何尽早开始远胜于晚开始，以及每月定投如何加速长期财富增长——这是养老与储蓄规划的核心洞察。",
    },
    formula: {
      expression: { en: "A = P(1 + r/n)^(n·t)  (+ PMT·[((1+r/n)^(n·t) − 1) / (r/n)] if contributing)", zh: "A = P(1 + r/n)^(n·t)（若有定投再加 PMT·[((1+r/n)^(n·t) − 1) / (r/n)]）" },
      explanation: {
        en: "Each compounding period converts the annual rate r into a per-period rate r/n and applies it to the current balance, so interest earns interest in later periods. Over t years with n periods per year, the growth factor is (1 + r/n)^(n·t). Recurring contributions add an ordinary-annuity factor on top.",
        zh: "每个计息周期把年利率 r 换算为周期利率 r/n 并作用于当前余额，使后续周期的利息也产生利息。t 年、每年 n 期时增长因子为 (1 + r/n)^(n·t)。定期追加投入则在此基础上叠加一个普通年金因子。",
      },
    },
    howToSteps: [
      { en: "Enter the initial principal.", zh: "输入初始本金。" },
      { en: "Enter the annual interest rate and compounding frequency.", zh: "输入年利率与计息频率。" },
      { en: "Enter the term in years.", zh: "输入期限（年）。" },
      { en: "Optionally add a monthly contribution amount.", zh: "可选：填入每月追加投入。" },
      { en: "Read the final balance and the interest-earned breakdown.", zh: "查看最终余额与利息分解。" },
    ],
    useCases: [
      { en: "Projecting a $10,000 deposit over 20 years at 5% compounded monthly.", zh: "预测 $10,000、5% 月复利 20 年后的金额。" },
      { en: "Comparing daily vs monthly compounding on the same rate.", zh: "比较同一利率下按日与按月复利的差异。" },
      { en: "Showing how a $200/month top-up boosts a retirement balance.", zh: "展示每月追加 $200 对养老余额的提升。" },
      { en: "Illustrating the cost of waiting 10 years to start saving.", zh: "说明晚 10 年开始储蓄的代价。" },
    ],
    features: [
      { en: "Supports daily, monthly, quarterly, and annual compounding.", zh: "支持按日、月、季、年复利。" },
      { en: "Optional recurring monthly contributions.", zh: "可选每月定期追加投入。" },
      { en: "Splits final balance into principal, contributions, and interest.", zh: "把最终余额拆分为本金、追加与利息。" },
    ],
    faq: [
      { q: { en: "How is compound interest calculated?", zh: "复利怎么算？" }, a: { en: "Compound interest uses A = P(1 + r/n)^(n·t), where P is principal, r the annual rate, n the compounding periods per year, and t the years. Interest earned in each period is added to the principal and earns interest thereafter.", zh: "复利公式为 A = P(1 + r/n)^(n·t)，其中 P 为本金、r 为年利率、n 为每年计息次数、t 为年数。每期所得利息并入本金，在后续周期继续生息。" } },
      { q: { en: "What is the difference between simple and compound interest?", zh: "单利和复利有何区别？" }, a: { en: "Simple interest is calculated only on the original principal; compound interest is calculated on principal plus accumulated interest, so the balance grows exponentially rather than linearly.", zh: "单利仅按原始本金计息；复利按本金加已累计利息计息，因此余额呈指数增长而非线性增长。" } },
      { q: { en: "Does compounding frequency matter?", zh: "计息频率有影响吗？" }, a: { en: "Yes. More frequent compounding yields a slightly higher final balance because interest is reinvested sooner. The difference between daily and annual compounding at the same nominal rate can be meaningful over decades.", zh: "有。计息越频繁，利息越早再投资，最终余额略高。相同名义利率下，按日与按年复利在数十年间差异可观。" } },
      { q: { en: "How do recurring contributions affect the result?", zh: "定期追加投入有何影响？" }, a: { en: "Each contribution compounds from the moment it is made. Adding the annuity factor PMT·[((1+r/n)^(n·t) − 1)/(r/n)] to the formula captures their combined effect, which often exceeds the principal's contribution over long horizons.", zh: "每笔投入自投入之时起即开始复利。在公式中加上年金因子 PMT·[((1+r/n)^(n·t) − 1)/(r/n)] 即可计入其合计影响，长期看往往超过本金的贡献。" } },
      { q: { en: "Is the rate APY or APR?", zh: "利率是 APY 还是 APR？" }, a: { en: "Enter the nominal annual rate (APR); the calculator converts it to a per-period rate based on the compounding frequency you choose. To use an already-compounded APY, set compounding to annual and enter the APY directly.", zh: "请输入名义年利率（APR），工具会按所选计息频率换算为周期利率。若想直接用已复利的 APY，可将计息频率设为按年并直接输入 APY。" } },
    ],
  },
  "simple-interest-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator","loan-calculator","savings-calculator"],
    intro: {
      en: "The simple interest calculator computes interest that is charged only on the original principal for the entire term — no reinvestment, no compounding. Enter the principal, annual rate, and time in years (or months); the tool returns the interest and the total amount due.\n\nIt is the right tool for short-term personal loans, auto loans structured as simple interest, treasury bills, and legal judgments that specify simple interest. For anything multi-year where interest stays invested, use the compound interest calculator instead.",
      zh: "单利计算器用于计算只按原始本金、整个期限内计收的利息——不把利息再投资，也不复利。输入本金、年利率与时间（年或月），工具会返回利息与应付总额。\n\n适合短期个人贷款、按单利结构的车贷、短期国库券，以及明确按单利计息的司法判决。若是多年期且利息继续留存的情形，请改用复利计算器。",
    },
    formula: {
      expression: { en: "I = P · r · t,   Total = P + I = P(1 + r·t)", zh: "利息 I = P · r · t，总额 = P + I = P(1 + r·t)" },
      explanation: {
        en: "Interest accrues linearly: each year adds P·r to the balance, never on previously earned interest. Over t years the total interest is the product of principal, annual rate, and time. This linear growth is what distinguishes simple from compound interest.",
        zh: "利息按线性累积：每年在余额上增加 P·r，且不再对已得利息计息。t 年的总利息为本金、年利率与时间的乘积。这种线性增长正是单利区别于复利之处。",
      },
    },
    howToSteps: [
      { en: "Enter the principal amount.", zh: "输入本金金额。" },
      { en: "Enter the annual interest rate.", zh: "输入年利率。" },
      { en: "Enter the time in years (or months, which are converted).", zh: "输入时间（年，或可换算的月）。" },
      { en: "Read the interest and total amount due.", zh: "查看利息与应付总额。" },
    ],
    useCases: [
      { en: "Computing interest on a 6-month personal loan from family.", zh: "计算 6 个月亲友借款的利息。" },
      { en: "Pricing a short-term treasury bill on a simple-interest basis.", zh: "按单利为短期国库券定价。" },
      { en: "Calculating legal prejudgment interest at a statutory rate.", zh: "按法定利率计算诉讼前判决利息。" },
      { en: "Checking a car loan's payoff interest when structured as simple interest.", zh: "核对按单利结构车贷的结清利息。" },
    ],
    features: [
      { en: "Pure linear interest — no compounding.", zh: "纯线性利息，不含复利。" },
      { en: "Accepts time in years or months.", zh: "时间可按年或月输入。" },
      { en: "Returns both interest and total amount due.", zh: "同时返回利息与应付总额。" },
    ],
    faq: [
      { q: { en: "How is simple interest calculated?", zh: "单利怎么算？" }, a: { en: "Simple interest = P × r × t, where P is principal, r is the annual rate (as a decimal), and t is time in years. The total to repay is P + I.", zh: "单利 = P × r × t，其中 P 为本金、r 为年利率（小数）、t 为年数。应还总额为 P + I。" } },
      { q: { en: "When should I use simple vs compound interest?", zh: "什么时候用单利，什么时候用复利？" }, a: { en: "Use simple interest for short-term loans, T-bills, and legal judgments where interest is not reinvested. Use compound interest for savings, investments, and multi-year loans where interest remains in the account.", zh: "短期贷款、国库券及不复投利息的司法判决用单利；储蓄、投资以及利息继续留在账户中的多年期贷款用复利。" } },
      { q: { en: "Can I enter time in months?", zh: "时间可以按月输入吗？" }, a: { en: "Yes. Enter months and the calculator divides by 12 to convert to years before applying the formula.", zh: "可以。输入月数后，工具会除以 12 换算为年再套用公式。" } },
      { q: { en: "Is the rate per year or per month?", zh: "利率是按年还是按月？" }, a: { en: "The rate is annual. Entering 6% means 6% per year; for a 6-month term the effective interest is half of that year's rate.", zh: "利率为年利率。输入 6% 表示每年 6%；6 个月期限的实际利息为该年利率的一半。" } },
      { q: { en: "Why is my simple interest lower than compound?", zh: "为什么单利比复利低？" }, a: { en: "Because simple interest never earns interest on itself, growth stays linear. Compound interest reinvests each period's interest, so over time the balance — and the interest it generates — grows exponentially.", zh: "因为单利不再对利息计息，增长保持线性；复利每期把利息再投资，随时间推移余额及其产生的利息呈指数增长。" } },
    ],
  },
  "savings-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator","investment-return-calculator","monthly-payment-calculator"],
    intro: {
      en: "The savings calculator projects how a starting balance plus regular deposits grows over time at a given annual return. Enter the initial balance, the monthly contribution, the annual rate, and the term; the tool returns the ending balance and breaks out how much came from contributions versus interest.\n\nIt is built for goal-based saving — an emergency fund, a house deposit, a child's education — and lets you tweak the contribution to see how soon you can hit a target, or change the rate to compare a savings account versus an index fund.",
      zh: "储蓄计算器用于预测起始余额加定期存款在给定年化收益下随时间的增长。输入初始余额、每月存款、年化收益率与期限，工具会返回期末余额，并拆分出本金与利息各自贡献。\n\n面向目标式储蓄——应急金、购房首付、子女教育——可调整存款额查看多久达到目标，或改变收益率比较储蓄账户与指数基金。",
    },
    formula: {
      expression: { en: "FV = P(1+r)^t + PMT·[((1+r)^t − 1) / r],  r = monthly rate", zh: "期末 FV = P(1+r)^t + PMT·[((1+r)^t − 1) / r]，r 为月利率" },
      explanation: {
        en: "The ending balance has two parts: the initial principal grown by the periodic rate over t periods, plus the future value of an ordinary annuity for the recurring deposits — each deposit compounds from the period it was made.",
        zh: "期末余额由两部分组成：初始本金按周期利率增长 t 期后的终值，加上定期存款作为普通年金的终值——每笔存款自其投入之时起复利增长。",
      },
    },
    howToSteps: [
      { en: "Enter your current savings balance.", zh: "输入当前储蓄余额。" },
      { en: "Enter the monthly contribution you plan to make.", zh: "输入计划每月存入的金额。" },
      { en: "Enter the expected annual return rate.", zh: "输入预期年化收益率。" },
      { en: "Enter the time horizon in years.", zh: "输入时间跨度（年）。" },
      { en: "Read the ending balance and the contributions-vs-interest split.", zh: "查看期末余额及本金与利息的拆分。" },
    ],
    useCases: [
      { en: "Projecting an emergency fund to reach 6 months of expenses.", zh: "预测应急金达到 6 个月开销的时间。" },
      { en: "Saving a 20% house deposit over 5 years.", zh: "为 5 年内攒够 20% 购房首付做规划。" },
      { en: "Comparing a 4% savings account vs an 8% index fund.", zh: "比较 4% 储蓄账户与 8% 指数基金。" },
      { en: "Seeing how a $100 raise in monthly saving changes the outcome.", zh: "了解每月多存 $100 对结果的影响。" },
    ],
    features: [
      { en: "Combines starting balance and recurring monthly deposits.", zh: "结合起始余额与每月定期存款。" },
      { en: "Breaks ending balance into contributions and interest.", zh: "把期末余额拆分为本金与利息。" },
      { en: "Flexible rate — try different scenarios side by side.", zh: "收益率灵活，可并排比较不同情景。" },
    ],
    faq: [
      { q: { en: "How is savings growth calculated?", zh: "储蓄增长怎么算？" }, a: { en: "Future value = P(1+r)^t + PMT·[((1+r)^t − 1)/r], combining the compound growth of the starting balance with the future value of monthly contributions at the periodic rate r.", zh: "期末值 = P(1+r)^t + PMT·[((1+r)^t − 1)/r]，把起始余额的复利增长与每月存款在周期利率 r 下的年金终值合并计算。" } },
      { q: { en: "How much should I save each month?", zh: "每月该存多少？" }, a: { en: "It depends on your goal and timeline. Enter your target ending balance and time horizon, then adjust the monthly contribution until the projected balance meets your goal.", zh: "取决于目标与时间。先填入目标期末余额与时间跨度，再调整每月存款额，直到预测余额达到目标。" } },
      { q: { en: "What return rate should I use?", zh: "该用多少收益率？" }, a: { en: "Use the actual rate of your account or a conservative long-run average for your investment mix — e.g. 4–5% for high-yield savings, 6–8% for a balanced portfolio. Past returns don't guarantee future results.", zh: "使用账户实际利率或投资组合的保守长期均值，如高息储蓄 4–5%、平衡型组合 6–8%。历史收益不代表未来。" } },
      { q: { en: "Are contributions made at the start or end of the month?", zh: "存款是月初还是月末投入？" }, a: { en: "The default is end-of-month (ordinary annuity). For start-of-month (annuity due), each contribution earns one extra period of interest; the difference is small but grows over long horizons.", zh: "默认为月末（普通年金）；若为月初（先付年金），每笔存款多赚一期利息，差异不大但长期会累积。" } },
      { q: { en: "Does it account for inflation?", zh: "会考虑通胀吗？" }, a: { en: "Not by default. To see real (inflation-adjusted) growth, subtract expected inflation from the nominal rate before entering it — e.g. enter 5% instead of 7% if inflation is 2%.", zh: "默认不考虑。若要看实际（通胀调整后）增长，可从名义利率中减去预期通胀后再输入，例如通胀 2% 时把 7% 改为 5%。" } },
    ],
  },
  "investment-return-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator","savings-calculator","percentage-change-calculator"],
    intro: {
      en: "The investment return calculator measures how much an investment grew in both percentage and absolute terms, and converts that into an annualized return (CAGR) so you can compare investments held for different lengths of time. Enter the initial value, final value, and holding period; the tool returns total return, total gain, and the compound annual growth rate.\n\nIt is the right tool for evaluating a stock, fund, or property after you sell, or for comparing two investments — one held 18 months, another 7 years — on an equal annualized footing.",
      zh: "投资回报计算器用于衡量一项投资以百分比和绝对金额计的增长，并换算为年化回报（CAGR），便于比较持有期不同的投资。输入初始价值、期末价值与持有期，工具会返回总回报率、总收益与年化复合增长率。\n\n适合在卖出后评估股票、基金或房产，或把持有 18 个月与 7 年的两笔投资放在同等年化口径下比较。",
    },
    formula: {
      expression: { en: "Total return % = (FV/PV − 1) × 100;   CAGR = (FV/PV)^(1/t) − 1", zh: "总回报率 = (FV/PV − 1) × 100；CAGR = (FV/PV)^(1/t) − 1" },
      explanation: {
        en: "Total return measures growth from start to finish as a fraction of the initial investment. CAGR answers 'what constant annual rate would produce this ending value over t years?' by taking the t-th root of the growth ratio and subtracting 1.",
        zh: "总回报率衡量从起点到终点相对初始投入的增长比例。CAGR 回答“多大的固定年利率能在 t 年后得到这个期末值？”，即对增长比开 t 次方再减 1。",
      },
    },
    howToSteps: [
      { en: "Enter the initial investment value.", zh: "输入初始投资金额。" },
      { en: "Enter the final (current or sale) value.", zh: "输入期末（当前或卖出）价值。" },
      { en: "Enter the holding period in years (or months, which are converted).", zh: "输入持有期（年，或可换算的月）。" },
      { en: "Read total return %, total gain, and annualized CAGR.", zh: "查看总回报率、总收益与年化 CAGR。" },
    ],
    useCases: [
      { en: "Evaluating a stock bought at $4,000 and sold at $6,200 after 3 years.", zh: "评估 3 年前 $4,000 买入、$6,200 卖出的股票。" },
      { en: "Comparing annualized returns of two funds held for different periods.", zh: "比较持有期不同的两只基金的年化回报。" },
      { en: "Checking whether a rental property beat an index fund on CAGR.", zh: "核对一处出租房产的 CAGR 是否跑赢指数基金。" },
      { en: "Reporting annualized performance to an investment club.", zh: "向投资俱乐部汇报年化业绩。" },
    ],
    features: [
      { en: "Returns total return %, absolute gain, and CAGR together.", zh: "同时返回总回报率、绝对收益与 CAGR。" },
      { en: "Accepts holding period in years or months.", zh: "持有期可按年或月输入。" },
      { en: "Works for any single-entry, single-exit investment.", zh: "适用于任何单次买入、单次卖出的投资。" },
    ],
    faq: [
      { q: { en: "How is investment return calculated?", zh: "投资回报怎么算？" }, a: { en: "Total return = (Final Value / Initial Value − 1) × 100%. For an annualized figure, CAGR = (Final/Initial)^(1/years) − 1.", zh: "总回报 = (期末价值 / 初始价值 − 1) × 100%；年化指标 CAGR = (期末/初始)^(1/年数) − 1。" } },
      { q: { en: "What is CAGR and why use it?", zh: "CAGR 是什么，为什么要用它？" }, a: { en: "CAGR (Compound Annual Growth Rate) is the constant annual rate that would grow the initial value to the final value over the holding period. It lets you compare investments held for different lengths of time on an equal footing.", zh: "CAGR（年化复合增长率）是在持有期内能把初始价值增长为期末价值的固定年利率，便于把持有期不同的投资放在同等口径下比较。" } },
      { q: { en: "Does CAGR include dividends?", zh: "CAGR 包含分红吗？" }, a: { en: "Only if you include them in the final value. Enter the final value as sale price plus reinvested dividends to get a total-return CAGR; otherwise the figure is price-only.", zh: "只有把分红计入期末价值时才包含。期末价值填“卖出价 + 再投资分红”即得总回报 CAGR，否则仅为价格回报。" } },
      { q: { en: "Why is CAGR lower than my best yearly return?", zh: "为什么 CAGR 比我最好的年度回报低？" }, a: { en: "CAGR is a smoothed average that hides volatility. A year of heavy loss pulls the geometric average down, so CAGR is always below the simple average of yearly returns when returns vary.", zh: "CAGR 是平滑后的均值，掩盖了波动。某年大幅亏损会拉低几何平均，因此在回报波动时 CAGR 始终低于各年回报的算术平均。" } },
      { q: { en: "Can it handle a partial-year holding?", zh: "支持不足一年的持有期吗？" }, a: { en: "Yes. Enter the period in months and the calculator converts to a fractional year (e.g. 18 months = 1.5 years) before computing CAGR.", zh: "支持。按月输入持有期，工具会换算为带小数的年数（如 18 个月 = 1.5 年）后再算 CAGR。" } },
    ],
  },
  "time-card-calculator": {
    privacyMode: "local",
    relatedSlugs: ["hours-calculator","business-days-calculator"],
    intro: {
      en: "The time-card calculator totals hours across multiple days and shifts, applying a lunch break per shift and an overtime rate above a daily or weekly threshold. Enter clock-in and clock-out pairs for each day; the tool returns regular hours, overtime hours, and total pay given an hourly rate.\n\nIt is built for hourly workers, freelancers, and small-business owners running payroll without dedicated software — a single page replaces a spreadsheet of SUM formulas and IF-based overtime logic.",
      zh: "工时卡计算器用于汇总多天、多班次的工时，支持每班扣除午休，并在超过日或周阈值时按加班费率计算。每天输入上下班时间，工具会返回正常工时、加班工时，以及按小时费率计算的总薪酬。\n\n适合时薪员工、自由职业者，以及没有专门软件的小企业主做薪酬计算——一个页面即可替代满是 SUM 与 IF 加班逻辑的表格。",
    },
    formula: {
      expression: { en: "OT hours = max(0, daily hours − threshold); Pay = regular·rate + OT·rate·(1+otMult)", zh: "加班工时 = max(0, 日工时 − 阈值)；薪酬 = 正常工时·时薪 + 加班工时·时薪·(1+加班倍数)" },
      explanation: {
        en: "For each day, compute gross hours minus lunch break. Hours above the daily threshold (often 8) are overtime, paid at rate × (1 + overtime multiplier, e.g. 1.5). Sum regular and overtime across all days to get total pay.",
        zh: "每天先算总工时减午休。超过日阈值（通常为 8）的部分计为加班，按 时薪 × (1 + 加班倍数，如 1.5) 计酬。把各天的正常工时与加班工时分别汇总，再乘以对应费率得到总薪酬。",
      },
    },
    howToSteps: [
      { en: "Enter clock-in and clock-out for each workday.", zh: "为每个工作日输入上下班时间。" },
      { en: "Add a lunch-break length per shift if unpaid.", zh: "若午休无薪，为每班填入时长。" },
      { en: "Set the overtime threshold and multiplier (e.g. 1.5×).", zh: "设置加班阈值与倍数（如 1.5 倍）。" },
      { en: "Enter the hourly rate to see total pay.", zh: "输入时薪查看总薪酬。" },
    ],
    useCases: [
      { en: "Running weekly payroll for part-time cafe staff.", zh: "为咖啡店兼职员工做每周薪酬计算。" },
      { en: "Billing a freelancer's mixed regular and overtime hours.", zh: "为自由职业者结算正常与加班混合工时。" },
      { en: "Verifying a paycheck against employer timesheet totals.", zh: "把工资条与雇主考勤汇总核对。" },
      { en: "Forecasting labor cost for a scheduled shift pattern.", zh: "按排班模式预测人工成本。" },
    ],
    features: [
      { en: "Multi-day, multi-shift entry with per-shift lunch deduction.", zh: "支持多天多班次录入，每班可扣午休。" },
      { en: "Daily or weekly overtime threshold with configurable multiplier.", zh: "支持日或周加班阈值与可配置倍数。" },
      { en: "Outputs regular hours, OT hours, and total pay.", zh: "输出正常工时、加班工时与总薪酬。" },
    ],
    faq: [
      { q: { en: "How is overtime calculated on a time card?", zh: "工时卡的加班怎么算？" }, a: { en: "Hours worked above the daily threshold (commonly 8) or weekly threshold (commonly 40) are paid at the overtime rate — typically 1.5× the regular hourly rate. The calculator applies this automatically.", zh: "超过日阈值（通常 8 小时）或周阈值（通常 40 小时）的部分按加班费率支付，通常为正常时薪的 1.5 倍，计算器会自动套用。" } },
      { q: { en: "Is lunch break deducted from hours?", zh: "午休会从工时里扣吗？" }, a: { en: "Only if you mark it unpaid. Enter the break length and it is subtracted from gross hours before pay is computed.", zh: "仅当标记为无薪时才扣除。填入午休时长后，会先从总工时中扣除再计算薪酬。" } },
      { q: { en: "What is the standard overtime multiplier?", zh: "标准加班倍数是多少？" }, a: { en: "1.5× (time-and-a-half) is the most common statutory rate; some jurisdictions or contracts require 2× (double time) on holidays or beyond a certain daily hour count. Set the multiplier to match your local rule.", zh: "1.5 倍（一点五倍工资）是最常见的法定倍数；部分司法辖区或合同在假日或超过一定日工时后要求 2 倍。请按当地规定设置倍数。" } },
      { q: { en: "Can it handle overnight shifts?", zh: "支持跨夜班次吗？" }, a: { en: "Yes. If clock-out is earlier than clock-in, 24 hours are added so the shift is treated as overnight and counted correctly.", zh: "支持。若下班早于上班，会自动加 24 小时，按跨夜班次正确计入。" } },
      { q: { en: "Does it support multiple shifts per day?", zh: "一天支持多个班次吗？" }, a: { en: "Yes. Add as many clock-in/out pairs per day as needed; each is totalled separately and then summed.", zh: "支持。每天可添加任意多对上下班时间，分别累计后再求和。" } },
    ],
  },
  "discount-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator","percentage-change-calculator"],
    intro: {
      en: "The discount calculator works out the final price after one or more percentage discounts, plus the amount you saved. Enter the original price and a discount percentage (or stack two, like 20% + 10); the tool shows the sale price, the dollar savings, and the effective single discount for stacked offers.\n\nIt is built for shoppers decoding 'extra 15% off already-reduced' signage and for sellers setting a sale price that lands on a psychological target like $49.99. Sales tax is optional — toggle it on to see the final out-the-door total.",
      zh: "折扣计算器用于算出单次或多次百分比折扣后的最终价格及节省金额。输入原价与折扣比例（也可叠加两次，如 20% + 10%），工具会显示成交价、节省金额，以及叠加折扣对应的等效单次折扣。\n\n它既适合买家破解“在已降价基础上再 85 折”的标牌，也适合卖家把促销价定到 $49.99 这样的心理价位。可按需开启销售税，查看含税到手总价。",
    },
    formula: {
      expression: { en: "Sale Price = Original × (1 − d),  Savings = Original − Sale Price", zh: "成交价 = 原价 × (1 − d)，节省 = 原价 − 成交价" },
      explanation: {
        en: "A discount of d (as a decimal) removes that fraction of the price, so the remaining price is Original × (1 − d). For stacked discounts, multiply the remaining factors: a 20% then 10% discount leaves Original × 0.80 × 0.90 = 72% of the original, an effective 28% off.",
        zh: "折扣率 d（小数形式）表示从价格中扣除的比例，因此剩余价格为 原价 × (1 − d)。叠加折扣时把各剩余因子相乘：先 20% 再 10% 折扣后剩余 原价 × 0.80 × 0.90 = 原价的 72%，即等效 28% off。",
      },
    },
    howToSteps: [
      { en: "Enter the original (list) price.", zh: "输入原价（标价）。" },
      { en: "Enter the discount percentage (add a second discount if stacking).", zh: "输入折扣比例（叠加时填第二个折扣）。" },
      { en: "Optionally toggle sales tax on and enter the rate.", zh: "可选：开启销售税并输入税率。" },
      { en: "Read the sale price, savings, and effective discount.", zh: "查看成交价、节省金额与等效折扣。" },
    ],
    useCases: [
      { en: "Checking the real price of a $120 jacket marked '30% off, plus extra 10% at checkout'.", zh: "核对一件标价 $120、“七折再九折”外套的真实价格。" },
      { en: "Pricing a product so the after-discount total lands on $49.99.", zh: "定价使折后总价落在 $49.99。" },
      { en: "Comparing two store coupons to see which saves more.", zh: "比较两家商店优惠券哪个更省钱。" },
      { en: "Adding GST/VAT to see the final out-the-door cost.", zh: "叠加 GST/增值税查看最终到手价。" },
    ],
    features: [
      { en: "Handles single and stacked percentage discounts with effective-rate output.", zh: "支持单次与叠加百分比折扣，并输出等效折扣率。" },
      { en: "Optional sales-tax toggle for out-the-door totals.", zh: "可选销售税开关，便于查看含税总价。" },
      { en: "Live recalculation as you edit any field.", zh: "任一字段编辑后实时重算。" },
    ],
    faq: [
      { q: { en: "How is a discount calculated?", zh: "折扣怎么算？" }, a: { en: "Multiply the original price by (1 − discount%) to get the sale price. For example, 30% off $120 = $120 × 0.70 = $84.", zh: "用原价乘以 (1 − 折扣%) 得到成交价。例如 $120 打 30% off = $120 × 0.70 = $84。" } },
      { q: { en: "How do stacked discounts work?", zh: "叠加折扣怎么算？" }, a: { en: "Apply each discount to the remaining price in sequence. 20% then 10% leaves 0.80 × 0.90 = 0.72, i.e. an effective 28% off — not 30%.", zh: "依次对剩余价格施加每个折扣。先 20% 再 10% 剩余 0.80 × 0.90 = 0.72，即等效 28% off，而非 30%。" } },
      { q: { en: "Does the order of stacked discounts matter?", zh: "叠加折扣的顺序有影响吗？" }, a: { en: "No. Because you multiply the remaining factors, the final price is the same regardless of order; only the intermediate values differ.", zh: "没有。由于是对剩余因子相乘，无论顺序如何最终价格都相同，仅中间值不同。" } },
      { q: { en: "Can I include sales tax?", zh: "可以包含销售税吗？" }, a: { en: "Yes. Toggle tax on and enter the rate; the calculator applies it to the discounted sale price to show the out-the-door total.", zh: "可以。开启税并输入税率，计算器会将其作用于折后价，显示含税到手总价。" } },
      { q: { en: "Why does 'extra 10% off' sometimes save less than I expect?", zh: "为什么“再九折”有时省得比预期少？" }, a: { en: "The extra discount applies to the already-reduced price, not the original. 10% of the lower sale price is a smaller dollar amount than 10% of the original.", zh: "额外折扣作用于已降价后的价格，而非原价。较低成交价的 10% 在金额上小于原价的 10%。" } },
    ],
  },
  "monthly-payment-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator","mortgage-calculator","amortization-calculator","savings-calculator"],
    intro: {
      en: "The monthly payment calculator finds the recurring payment required to pay off any fixed-rate loan over a chosen term. Enter the amount, annual rate, and term; the tool returns the monthly payment and the total interest cost, with a per-payment breakdown.\n\nIt is the lightweight sibling of the full loan calculator — same math, focused on the single number that matters most for budgeting: what comes out of your account each month.",
      zh: "月供计算器用于求按固定利率、特定期限还清任意贷款所需的定期还款额。输入金额、年利率与期限，工具返回月供与总利息，并提供每期明细。\n\n它是完整贷款计算器的轻量版本——同一套数学，聚焦于预算中最关键的单一数字：每月从账户扣除多少。",
    },
    formula: {
      expression: { en: "M = P · r(1+r)^n / ((1+r)^n − 1)", zh: "月供 M = P · r(1+r)^n / ((1+r)^n − 1)" },
      explanation: {
        en: "This is the standard amortizing-loan payment: the present value of an annuity of n payments at periodic rate r equals the principal P. Solving for the payment M gives the formula above, where r is APR/12 and n is the number of months.",
        zh: "这是标准等额本息还款：n 期、周期利率 r 的年金现值等于本金 P。对还款额 M 求解即得上式，其中 r 为 APR/12，n 为月数。",
      },
    },
    howToSteps: [
      { en: "Enter the loan amount.", zh: "输入贷款金额。" },
      { en: "Enter the annual interest rate.", zh: "输入年利率。" },
      { en: "Enter the term in months or years.", zh: "输入期限（月或年）。" },
      { en: "Read the monthly payment and total interest.", zh: "查看月供与总利息。" },
    ],
    useCases: [
      { en: "Budgeting a personal loan's monthly impact.", zh: "为个人贷款的月度影响做预算。" },
      { en: "Comparing monthly payments across three loan offers.", zh: "比较三款贷款方案的月供。" },
      { en: "Checking what monthly payment a target loan amount implies.", zh: "核对目标贷款额对应的月供。" },
      { en: "Sizing a refinance against the current payment.", zh: "把再融资月供与现有月供对照。" },
    ],
    features: [
      { en: "Same amortizing formula as a full loan calculator, distilled to one number.", zh: "与完整贷款计算器同公式，浓缩为单一数字。" },
      { en: "Accepts term in months or years.", zh: "期限可按月或年输入。" },
      { en: "Live recalculation as you edit.", zh: "编辑即时重算。" },
    ],
    faq: [
      { q: { en: "How is a monthly loan payment calculated?", zh: "月供怎么算？" }, a: { en: "M = P·r·(1+r)^n / ((1+r)^n − 1), where P is the loan amount, r the monthly rate (APR/12), and n the number of monthly payments.", zh: "M = P·r·(1+r)^n / ((1+r)^n − 1)，其中 P 为贷款额、r 为月利率（APR/12）、n 为还款月数。" } },
      { q: { en: "Will a longer term lower my payment?", zh: "期限越长月供越低吗？" }, a: { en: "Yes. Spreading the principal over more months lowers each payment, but total interest rises because interest accrues over more periods.", zh: "是的。把本金分摊到更多月份会使每期还款降低，但计息期数增加，总利息上升。" } },
      { q: { en: "Does the rate need to be monthly?", zh: "利率要填月利率吗？" }, a: { en: "No. Enter the annual rate (APR); the calculator divides by 12 internally to get the monthly rate used in the formula.", zh: "不需要。填年利率（APR）即可，工具会内部除以 12 得到月利率再代入公式。" } },
      { q: { en: "Can I use this for any loan type?", zh: "适用于所有贷款类型吗？" }, a: { en: "For any fixed-rate amortizing loan, yes. Interest-only loans, balloon loans, and variable-rate loans use different formulas.", zh: "任何固定利率等额本息贷款都适用；只付利息、气球贷及浮动利率贷款需用其他公式。" } },
      { q: { en: "Why does the payment stay the same each month?", zh: "为什么每月还款额不变？" }, a: { en: "The formula solves for the constant payment that exactly pays off principal plus interest over the term. The principal/interest split within each payment changes, but the total stays fixed.", zh: "该公式求出的是在期限内恰好还清本息的恒定还款额。每期内部本息占比会变，但总额固定。" } },
    ],
  },
  "amortization-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator","mortgage-calculator","monthly-payment-calculator"],
    intro: {
      en: "The amortization calculator produces a full schedule showing how each payment splits between principal and interest, and how the remaining balance declines month by month until zero. Enter principal, rate, and term to generate the entire table.\n\nIt is the tool for understanding where your money goes over a loan's life, for planning extra payments ('how much interest do I save if I pay $100 more a month?'), and for accountants reconciling interest for a given period.",
      zh: "摊还计算器生成完整摊还表，显示每期还款中本金与利息如何分配，以及剩余余额如何逐月下降至零。输入本金、利率与期限即可生成整张表。\n\n适合了解贷款期内资金去向、规划提前还款（“每月多还 $100 能省多少利息？”），以及会计对特定期数的利息进行核对。",
    },
    formula: {
      expression: { en: "Interest_k = Balance_{k−1} · r;  Principal_k = M − Interest_k;  Balance_k = Balance_{k−1} − Principal_k", zh: "第 k 期利息 = 第 k−1 期余额 · r；第 k 期本金 = 月供 − 利息；第 k 期余额 = 上期余额 − 本期本金" },
      explanation: {
        en: "Each period, interest is charged on the remaining balance at the periodic rate r. The fixed payment M first covers that interest; the remainder reduces principal. Because the balance shrinks each period, the interest portion falls and the principal portion rises over time.",
        zh: "每期按周期利率 r 对剩余余额计息。固定月供 M 先覆盖该期利息，余下部分冲减本金。由于每期余额都在下降，利息占比逐期下降，本金占比逐期上升。",
      },
    },
    howToSteps: [
      { en: "Enter the loan principal.", zh: "输入贷款本金。" },
      { en: "Enter the annual rate and term.", zh: "输入年利率与期限。" },
      { en: "Generate the full amortization schedule.", zh: "生成完整摊还表。" },
      { en: "Optionally add an extra monthly payment to see interest savings.", zh: "可选：填入每月额外还款查看省息。" },
    ],
    useCases: [
      { en: "Seeing how much of payment 60 on a 30-year mortgage is interest.", zh: "查看 30 年房贷第 60 期中利息占多少。" },
      { en: "Measuring interest saved by a $100/month extra payment.", zh: "测算每月多还 $100 能省多少利息。" },
      { en: "Reconciling year-to-date loan interest for tax filing.", zh: "为报税核对年初至今的贷款利息。" },
      { en: "Confirming a payoff balance at a given month.", zh: "核对某月的结清余额。" },
    ],
    features: [
      { en: "Full per-payment schedule with principal, interest, and balance.", zh: "完整每期明细，含本金、利息与余额。" },
      { en: "Optional extra-payment scenario for interest savings.", zh: "可选额外还款情景以测算省息。" },
      { en: "Yearly interest totals for tax reconciliation.", zh: "按年汇总利息便于报税核对。" },
    ],
    faq: [
      { q: { en: "How is an amortization schedule calculated?", zh: "摊还表怎么算？" }, a: { en: "For each period, interest = remaining balance × periodic rate; principal = payment − interest; new balance = old balance − principal. Repeat until the balance reaches zero.", zh: "每期：利息 = 剩余余额 × 周期利率；本金 = 还款额 − 利息；新余额 = 旧余额 − 本金。重复直到余额归零。" } },
      { q: { en: "Why does interest decrease over time?", zh: "为什么利息随时间减少？" }, a: { en: "Interest is charged on the remaining balance, which shrinks as principal is repaid. A smaller balance generates less interest each period, so a larger share of the fixed payment goes to principal.", zh: "利息按剩余余额计收，而余额随本金偿还不断下降。余额越小，每期利息越少，固定还款中本金占比越大。" } },
      { q: { en: "How do extra payments affect the schedule?", zh: "额外还款对摊还有何影响？" }, a: { en: "Extra payments go entirely to principal, reducing the balance faster. This shortens the term and cuts total interest, because interest is computed on a smaller balance each subsequent period.", zh: "额外还款全部冲减本金，使余额下降更快，从而缩短期限并减少总利息，因为后续每期都在更小余额上计息。" } },
      { q: { en: "Can I export the schedule?", zh: "可以导出摊还表吗？" }, a: { en: "Yes. The full table can be copied as plain rows into a spreadsheet for further analysis or record-keeping.", zh: "可以。整张表可作为纯文本行复制到电子表格，便于后续分析或存档。" } },
      { q: { en: "Does it work for mortgages and auto loans?", zh: "适用于房贷和车贷吗？" }, a: { en: "Yes. Any fixed-rate amortizing loan follows the same per-period math, so the schedule is identical in structure regardless of loan purpose.", zh: "适用。任何固定利率等额本息贷款都遵循相同的逐期算法，无论用途如何，摊还表结构一致。" } },
    ],
  },
  "bmi-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmr-calculator","tdee-calculator","calorie-calculator","body-fat-calculator"],
    intro: {
      en: "The BMI calculator returns your Body Mass Index from height and weight, and classifies the result against the WHO standard ranges: underweight (<18.5), normal (18.5–24.9), overweight (25–29.9), and obese (30+). It accepts metric (cm, kg) or imperial (ft/in, lb) inputs and shows the formula so you can verify the math.\n\nBMI is a quick population-level screen for healthy weight; it is most useful as a tracking metric for an individual over time, not as a definitive measure of health, since it ignores muscle mass and body composition.",
      zh: "BMI 计算器根据身高体重返回身体质量指数，并按 WHO 标准区间分类：偏瘦（<18.5）、正常（18.5–24.9）、超重（25–29.9）、肥胖（30+）。支持公制（cm、kg）或英制（ft/in、lb）输入，并显示公式便于核对。\n\nBMI 是一种快速的群体级健康体重筛查指标，对个人而言最适合作为随时间跟踪的指标，而非健康的最终判定，因为它忽略肌肉量与体成分。",
    },
    formula: {
      expression: { en: "BMI = weight(kg) / height(m)²", zh: "BMI = 体重(kg) / 身高(m)²" },
      explanation: {
        en: "BMI normalizes body weight by the square of height, giving a height-independent index of mass. Dividing by height squared (rather than height) approximates body surface area scaling, which correlates better with body fat than raw weight does.",
        zh: "BMI 用身高的平方对体重做归一化，得到与身高无关的质量指数。之所以除以身高平方（而非身高），是为了近似体表面积缩放，这比单纯体重更能反映体脂水平。",
      },
    },
    howToSteps: [
      { en: "Enter your height (cm or ft/in).", zh: "输入身高（cm 或 ft/in）。" },
      { en: "Enter your weight (kg or lb).", zh: "输入体重（kg 或 lb）。" },
      { en: "Read your BMI and its WHO category.", zh: "查看 BMI 及其 WHO 分类。" },
      { en: "Track the value over time rather than relying on a single reading.", zh: "随时间跟踪该值，而非依赖单次读数。" },
    ],
    useCases: [
      { en: "Tracking BMI over a 12-week fitness program.", zh: "在 12 周健身计划中跟踪 BMI。" },
      { en: "Screening for a healthy weight range before a physical exam.", zh: "体检前筛查健康体重范围。" },
      { en: "Filling BMI on an insurance or medical intake form.", zh: "在保险或医疗登记表上填写 BMI。" },
      { en: "Monitoring a child's growth against percentile charts.", zh: "对照百分位图监测儿童生长。" },
    ],
    features: [
      { en: "Accepts metric and imperial inputs.", zh: "支持公制与英制输入。" },
      { en: "WHO category labelling with the standard thresholds.", zh: "按 WHO 标准阈值标注分类。" },
      { en: "Shows the formula so the result is verifiable.", zh: "显示公式，结果可核对。" },
    ],
    faq: [
      { q: { en: "How is BMI calculated?", zh: "BMI 怎么算？" }, a: { en: "BMI = weight in kilograms divided by height in meters squared (kg/m²). For imperial units, BMI = 703 × weight(lb) / height(in)².", zh: "BMI = 体重（千克）除以身高（米）的平方（kg/m²）。英制下为 BMI = 703 × 体重(lb) / 身高(in)²。" } },
      { q: { en: "What is a healthy BMI range?", zh: "健康 BMI 范围是多少？" }, a: { en: "The WHO classifies 18.5–24.9 as normal weight. Below 18.5 is underweight, 25–29.9 overweight, and 30 or above obese.", zh: "WHO 把 18.5–24.9 归为正常体重；低于 18.5 为偏瘦，25–29.9 为超重，30 及以上为肥胖。" } },
      { q: { en: "Is BMI accurate for athletes?", zh: "BMI 对运动员准确吗？" }, a: { en: "Not always. BMI cannot distinguish muscle from fat, so very muscular people can register as 'overweight' despite low body fat. Use body-fat percentage for a more accurate composition read in those cases.", zh: "不一定。BMI 无法区分肌肉与脂肪，肌肉发达者即便体脂低也可能被判为“超重”。这类情况请改用体脂率更准确反映身体成分。" } },
      { q: { en: "Does it work for children?", zh: "适用于儿童吗？" }, a: { en: "The formula is the same, but children's results are interpreted as percentiles rather than fixed categories, because healthy ranges change with age. Consult pediatric growth charts for children.", zh: "公式相同，但儿童结果按百分位解读而非固定分类，因为健康范围随年龄变化。请参考儿童生长曲线图。" } },
      { q: { en: "Why divide by height squared?", zh: "为什么除以身高的平方？" }, a: { en: "Squaring height approximates the two-dimensional scaling of body surface area, which correlates better with body fat than dividing by height once. This makes the index comparable across people of different heights.", zh: "身高平方近似体表面积的二维缩放，比除以一次身高更能反映体脂，使该指数在不同身高的人之间具有可比性。" } },
    ],
  },
  "bmr-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tdee-calculator","calorie-calculator","bmi-calculator","body-fat-calculator"],
    intro: {
      en: "The BMR calculator estimates your Basal Metabolic Rate — the calories your body burns at complete rest just to stay alive — using the Mifflin-St Jeor equation, the most accurate formula for the general population. Enter age, sex, height, and weight to get the daily calorie floor.\n\nBMR is the foundation of any calorie-based nutrition plan: add an activity factor to get Total Daily Energy Expenditure (TDEE), then subtract or add calories to lose or gain weight. Knowing your BMR is what makes a calorie target grounded rather than guessed.",
      zh: "BMR 计算器用 Mifflin-St Jeor 公式估算你的基础代谢率——身体在完全静息状态下维持生命所消耗的热量，该公式对普通人群最为准确。输入年龄、性别、身高与体重，得到每日热量下限。\n\nBMR 是任何基于热量的营养计划的基础：乘以活动系数得到每日总能量消耗（TDEE），再减或加热量以减脂或增肌。知道 BMR 才能让热量目标有据可依，而非凭感觉。",
    },
    formula: {
      expression: { en: "BMR (men) = 10·wt(kg) + 6.25·ht(cm) − 5·age + 5;  (women) − 161", zh: "BMR（男）= 10·体重(kg) + 6.25·身高(cm) − 5·年龄 + 5；（女）− 161" },
      explanation: {
        en: "The Mifflin-St Jeor equation estimates resting energy from weight, height, and age, with a sex-based constant. It predicts the calories needed to maintain basic functions (breathing, circulation, cell production) at complete rest over 24 hours.",
        zh: "Mifflin-St Jeor 公式根据体重、身高与年龄估算静息能量，并用性别相关常数修正。它预测在完全静息状态下 24 小时内维持基本功能（呼吸、循环、细胞生成）所需的热量。",
      },
    },
    howToSteps: [
      { en: "Enter your age and sex.", zh: "输入年龄与性别。" },
      { en: "Enter your height and weight.", zh: "输入身高与体重。" },
      { en: "Read your BMR — the resting daily calorie floor.", zh: "查看 BMR，即静息每日热量下限。" },
      { en: "Multiply by an activity factor (use the TDEE calculator) for your full burn.", zh: "乘以活动系数（用 TDEE 计算器）得到总消耗。" },
    ],
    useCases: [
      { en: "Setting a calorie baseline before a cut or bulk.", zh: "在减脂或增肌前设定热量基线。" },
      { en: "Estimating minimum intake so a diet never drops below safe levels.", zh: "估算最低摄入，避免饮食低于安全水平。" },
      { en: "Comparing BMR before and after a fitness program.", zh: "比较健身计划前后的 BMR。" },
      { en: "Educating patients on resting energy needs.", zh: "向患者科普静息能量需求。" },
    ],
    features: [
      { en: "Mifflin-St Jeor equation — current best-practice formula.", zh: "采用 Mifflin-St Jeor 公式，现行最佳实践。" },
      { en: "Metric and imperial input support.", zh: "支持公制与英制输入。" },
      { en: "Sex-specific constants for accuracy.", zh: "按性别使用不同常数，更准确。" },
    ],
    faq: [
      { q: { en: "How is BMR calculated?", zh: "BMR 怎么算？" }, a: { en: "Using Mifflin-St Jeor: BMR = 10×weight(kg) + 6.25×height(cm) − 5×age + 5 (men) or − 161 (women). It estimates calories burned at complete rest over 24 hours.", zh: "用 Mifflin-St Jeor 公式：BMR = 10×体重(kg) + 6.25×身高(cm) − 5×年龄 + 5（男）或 − 161（女），估算完全静息状态下 24 小时消耗的热量。" } },
      { q: { en: "What is the difference between BMR and TDEE?", zh: "BMR 和 TDEE 有何区别？" }, a: { en: "BMR is energy used at complete rest; TDEE multiplies BMR by an activity factor to estimate total daily burn including exercise and daily movement.", zh: "BMR 是完全静息时的能量消耗；TDEE 把 BMR 乘以活动系数，估算包括运动与日常活动在内的每日总消耗。" } },
      { q: { en: "Which BMR formula is most accurate?", zh: "哪个 BMR 公式最准？" }, a: { en: "Mifflin-St Jeor is generally the most accurate for the general population. The Harris-Benedict and Katch-McArdle (which uses body fat) formulas can be better in specific cases.", zh: "Mifflin-St Jeor 对普通人群通常最准。Harris-Benedict 与 Katch-McArdle（使用体脂率）在特定情况下可能更优。" } },
      { q: { en: "Should I ever eat below my BMR?", zh: "可以吃得低于 BMR 吗？" }, a: { en: "Generally no — BMR is the energy your body needs at rest. Prolonged intake below BMR can slow metabolism and cause nutrient deficiencies; consult a clinician for very low-calorie plans.", zh: "一般不建议。BMR 是静息所需能量，长期低于 BMR 摄入可能减缓代谢并导致营养缺乏；极低热量方案请咨询医生。" } },
      { q: { en: "Does muscle mass affect BMR?", zh: "肌肉量会影响 BMR 吗？" }, a: { en: "Yes. Muscle is metabolically active tissue, so more muscle raises BMR. The Mifflin-St Jeor formula captures this indirectly through weight; the Katch-McArdle formula uses lean body mass directly for greater precision.", zh: "会。肌肉是代谢活跃组织，肌肉越多 BMR 越高。Mifflin-St Jeor 通过体重间接体现；Katch-McArdle 直接使用瘦体重，精度更高。" } },
    ],
  },
  "tdee-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmr-calculator","calorie-calculator","bmi-calculator"],
    intro: {
      en: "The TDEE calculator estimates your Total Daily Energy Expenditure — the calories you burn in a day — by combining your BMR (from age, sex, height, weight) with an activity multiplier. Pick the level that matches your typical week, from sedentary to very active, and the tool returns your maintenance calories.\n\nTDEE is the key number for weight management: eat at maintenance to hold weight, eat below it to lose fat, eat above it to gain. Pair it with a calorie target and a macro split to turn a goal into a plan.",
      zh: "TDEE 计算器结合 BMR（由年龄、性别、身高、体重得出）与活动系数，估算你每日总能量消耗——即一天消耗的热量。选择与你典型一周相符的活动水平（从久坐到非常活跃），工具返回你的维持热量。\n\nTDEE 是体重管理的关键数字：按维持热量吃则体重不变，低于它则减脂，高于它则增重。配合热量目标与宏量配比，即可把目标变成计划。",
    },
    formula: {
      expression: { en: "TDEE = BMR × activity factor  (sedentary 1.2 … very active 1.725+)", zh: "TDEE = BMR × 活动系数（久坐 1.2 …… 非常活跃 1.725+）" },
      explanation: {
        en: "First compute BMR with the Mifflin-St Jeor equation, then multiply by an activity factor that reflects how much energy your lifestyle burns on top of resting metabolism — from 1.2 (desk-bound) up to roughly 1.9 (heavy labor or endurance training).",
        zh: "先用 Mifflin-St Jeor 公式算出 BMR，再乘以反映生活方式在静息代谢之上额外消耗的活动系数——从 1.2（久坐办公）到约 1.9（重体力劳动或耐力训练）。",
      },
    },
    howToSteps: [
      { en: "Enter age, sex, height, and weight.", zh: "输入年龄、性别、身高、体重。" },
      { en: "Select the activity level that matches an average week.", zh: "选择与你平均一周相符的活动水平。" },
      { en: "Read your maintenance calories (TDEE).", zh: "查看维持热量（TDEE）。" },
      { en: "Subtract or add calories for a loss or gain target.", zh: "按减脂或增肌目标减或加热量。" },
    ],
    useCases: [
      { en: "Setting a maintenance-calorie baseline.", zh: "设定维持热量基线。" },
      { en: "Calculating a 500-calorie deficit for fat loss.", zh: "计算减脂所需的 500 千卡缺口。" },
      { en: "Choosing a surplus for a clean bulk.", zh: "为干净增肌选择热量盈余。" },
      { en: "Comparing sedentary vs active day burn.", zh: "比较久坐与活跃日的消耗。" },
    ],
    features: [
      { en: "Combines Mifflin-St Jeor BMR with standard activity multipliers.", zh: "结合 Mifflin-St Jeor BMR 与标准活动系数。" },
      { en: "Five activity levels from sedentary to very active.", zh: "从久坐到非常活跃共五档活动水平。" },
      { en: "Shows maintenance, loss, and gain calorie targets together.", zh: "同时显示维持、减脂、增肌热量目标。" },
    ],
    faq: [
      { q: { en: "How is TDEE calculated?", zh: "TDEE 怎么算？" }, a: { en: "TDEE = BMR × activity factor. BMR is estimated with Mifflin-St Jeor; the factor ranges from 1.2 (sedentary) to about 1.9 (very active) and accounts for daily movement and exercise.", zh: "TDEE = BMR × 活动系数。BMR 用 Mifflin-St Jeor 估算，系数从 1.2（久坐）到约 1.9（非常活跃），用于计入日常活动与运动。" } },
      { q: { en: "Which activity level should I pick?", zh: "该选哪一档活动水平？" }, a: { en: "Pick the level that matches an average week, not your best day. Sedentary is desk work with no exercise; lightly active is 1–3 workouts/week; moderately active is 3–5; very active is 6–7; extra active is daily physical labor or endurance training.", zh: "按平均一周而非最好的一天选择：久坐为伏案且不运动；轻度活动为每周 1–3 次锻炼；中度为 3–5 次；非常活跃为 6–7 次；极高为每日体力劳动或耐力训练。" } },
      { q: { en: "How big a deficit for fat loss?", zh: "减脂缺口多大合适？" }, a: { en: "A 500-calorie daily deficit loses roughly 0.5 kg (1 lb) per week. Larger deficits accelerate loss but raise muscle-loss and adherence risks; smaller deficits are more sustainable.", zh: "每日 500 千卡缺口约每周减 0.5 kg（1 磅）。缺口越大减得越快，但掉肌与坚持风险更高；较小缺口更可持续。" } },
      { q: { en: "Are fitness trackers' TDEE estimates accurate?", zh: "运动手环的 TDEE 估计准吗？" }, a: { en: "Trackers usually estimate activity calories well but BMR less so, and they often overestimate exercise burn by 10–20%. Use them as a guide, not ground truth, and adjust based on real weight-change data.", zh: "手环对活动热量估计尚可，但对 BMR 较弱，且常把运动消耗高估 10–20%。请当作参考而非基准，并根据真实体重变化调整。" } },
      { q: { en: "Should I recompute TDEE as I lose weight?", zh: "减重后要重算 TDEE 吗？" }, a: { en: "Yes. BMR falls as weight falls, so the same activity produces a lower TDEE over time. Recompute every few kilograms to keep your deficit on target.", zh: "要。体重下降后 BMR 也下降，相同活动量下的 TDEE 随之降低。每减几公斤重算一次，以维持目标缺口。" } },
    ],
  },
  "calorie-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tdee-calculator","bmr-calculator","bmi-calculator"],
    intro: {
      en: "The calorie calculator turns a weight goal — lose, maintain, or gain — into a daily calorie target, grounded in your TDEE. Enter your stats and goal, and the tool returns calorie targets for different rates of change (mild, standard, aggressive), plus a macro split suggestion.\n\nIt bridges the gap between 'I want to lose 5 kg' and 'how many calories do I eat today?' by translating the goal rate into a concrete daily number, and showing how long the journey will take at each pace.",
      zh: "热量计算器根据减脂、维持或增肌目标，以 TDEE 为基础把它转化为每日热量目标。输入身体数据与目标，工具返回不同变化速率（温和、标准、激进）下的热量目标，并附宏量配比建议。\n\n它把“我想减 5 kg”与“今天该吃多少热量”衔接起来，把目标速率转化为具体每日数字，并显示每种节奏下所需时长。",
    },
    formula: {
      expression: { en: "Target = TDEE + goal delta  (e.g. −500 kcal/day for ~0.5 kg/week loss)", zh: "目标热量 = TDEE + 目标增量（如 −500 千卡/天对应每周约减 0.5 kg）" },
      explanation: {
        en: "Start from TDEE (maintenance). A daily deficit of D calories produces roughly D × 7 / 7700 kg of fat loss per week (7700 kcal ≈ 1 kg fat). A surplus of the same size drives gain at a similar rate. The tool offers several deltas to match different pace preferences.",
        zh: "以 TDEE（维持热量）为起点。每日缺口 D 千卡约每周减脂 D × 7 / 7700 kg（7700 千卡 ≈ 1 kg 脂肪）；同等盈余则以相近速率增重。工具提供多个增量以匹配不同节奏偏好。",
      },
    },
    howToSteps: [
      { en: "Enter age, sex, height, weight, and activity level.", zh: "输入年龄、性别、身高、体重与活动水平。" },
      { en: "Choose a goal: lose, maintain, or gain.", zh: "选择目标：减脂、维持或增肌。" },
      { en: "Pick a pace (mild, standard, aggressive).", zh: "选择节奏（温和、标准、激进）。" },
      { en: "Read the daily calorie target and macro suggestion.", zh: "查看每日热量目标与宏量建议。" },
    ],
    useCases: [
      { en: "Setting a 1,800-calorie target for a steady cut.", zh: "为稳步减脂设定 1800 千卡目标。" },
      { en: "Finding a surplus for a lean muscle bulk.", zh: "为精瘦增肌寻找热量盈余。" },
      { en: "Translating a 5 kg loss goal into a daily number.", zh: "把减 5 kg 的目标转化为每日数字。" },
      { en: "Comparing mild vs aggressive pace timelines.", zh: "比较温和与激进节奏的时间线。" },
    ],
    features: [
      { en: "Goal-aware: lose, maintain, or gain presets.", zh: "目标感知：减脂、维持、增肌预设。" },
      { en: "Multiple pace options per goal.", zh: "每个目标提供多种节奏。" },
      { en: "Optional macro split suggestion.", zh: "可选宏量配比建议。" },
    ],
    faq: [
      { q: { en: "How is a calorie target calculated?", zh: "热量目标怎么算？" }, a: { en: "Start from TDEE (your maintenance calories), then add a daily delta: subtract 500 for ~0.5 kg/week loss, add 300–500 for gain. One kg of fat is roughly 7,700 kcal.", zh: "以 TDEE（维持热量）为起点，再加每日增量：减 500 约每周减 0.5 kg，加 300–500 用于增肌。1 kg 脂肪约 7700 千卡。" } },
      { q: { en: "How many calories should I eat to lose weight?", zh: "减脂该吃多少热量？" }, a: { en: "Eat below your TDEE. A 500-calorie daily deficit yields about 0.5 kg per week; a 1,000-calorie deficit about 1 kg, though very large deficits are harder to sustain.", zh: "低于 TDEE 即可。每日缺口 500 千卡约每周减 0.5 kg；缺口 1000 千卡约减 1 kg，但过大缺口难以坚持。" } },
      { q: { en: "Are the macro suggestions fixed?", zh: "宏量建议是固定的吗？" }, a: { en: "No, they are a starting point based on common splits (e.g. 40% carb / 30% protein / 30% fat). Adjust to suit your preferences, training, and dietary restrictions.", zh: "不是，仅为基于常见配比（如 40% 碳水/30% 蛋白/30% 脂肪）的起点，可根据偏好、训练与饮食限制调整。" } },
      { q: { en: "Why isn't the loss exactly as predicted?", zh: "为什么实际减重与预测不符？" }, a: { en: "TDEE is an estimate, and metabolism adapts as you lose weight, water retention fluctuates, and tracking is imperfect. Reassess every 2–3 weeks using real weight-change data.", zh: "TDEE 只是估计，且减重时代谢会适应、水分波动、记录也不完美。每 2–3 周根据真实体重变化重新评估。" } },
      { q: { en: "Can I use this for muscle gain?", zh: "可以用于增肌吗？" }, a: { en: "Yes. Select 'gain' and a modest surplus (250–500 kcal/day) to support muscle growth while minimizing fat gain, paired with progressive resistance training.", zh: "可以。选择“增肌”并设适度盈余（每日 250–500 千卡）以支持肌肉增长并尽量减少脂肪增加，同时配合渐进抗阻训练。" } },
    ],
  },
  "body-fat-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmi-calculator","bmr-calculator","tdee-calculator","calorie-calculator"],
    intro: {
      en: "The body-fat calculator estimates your body fat percentage using the U.S. Navy circumference method — neck, waist, and (for women) hip measurements, plus height. It returns both the percentage and a category (essential, athletic, fitness, average, or high) so the number has context.\n\nUnlike BMI, body-fat percentage distinguishes fat from muscle, making it a better health marker for athletes and anyone whose BMI is misleading. It is best tracked as a trend over weeks, since a single measurement has a few percent of method error.",
      zh: "体脂率计算器采用美国海军围度法——颈围、腰围（女性还含臀围）加身高——估算体脂率，并同时返回百分比与分类（必需脂肪、运动、健身、平均、偏高），让数字有参照。\n\n与 BMI 不同，体脂率区分脂肪与肌肉，因此对运动员及 BMI 易误导的人是更好的健康指标。建议按周跟踪趋势，因为单次测量存在数个百分点的方法误差。",
    },
    formula: {
      expression: { en: "Men: BF% = 495 / (1.0324 − 0.19077·log₁₀(waist−neck) + 0.15456·log₁₀(height)) − 450", zh: "男：BF% = 495 / (1.0324 − 0.19077·log₁₀(腰围−颈围) + 0.15456·log₁₀(身高)) − 450" },
      explanation: {
        en: "The Navy method estimates body density from circumference measurements using log-linear regression, then converts density to body-fat percentage via the Siri equation (BF% = 495/density − 450). It captures abdominal fat, the most metabolically relevant depot, more directly than BMI.",
        zh: "海军围度法用对数线性回归由围度估算身体密度，再通过 Siri 公式（BF% = 495/密度 − 450）把密度换算为体脂率。它比 BMI 更直接地捕捉腹部脂肪——最具代谢相关性的脂肪库。",
      },
    },
    howToSteps: [
      { en: "Measure your neck and waist (and hip, if female) with a tape.", zh: "用软尺测量颈围、腰围（女性含臀围）。" },
      { en: "Enter your height and sex.", zh: "输入身高与性别。" },
      { en: "Read your body-fat percentage and its category.", zh: "查看体脂率及分类。" },
      { en: "Track the trend over weeks rather than relying on one reading.", zh: "按周跟踪趋势，而非依赖单次读数。" },
    ],
    useCases: [
      { en: "Tracking body composition during a cut.", zh: "在减脂期跟踪身体成分。" },
      { en: "Getting a better read than BMI for a muscular build.", zh: "为肌肉型体格获得比 BMI 更准确的读数。" },
      { en: "Setting a target body-fat percentage for a competition.", zh: "为比赛设定目标体脂率。" },
      { en: "Monitoring progress beyond the scale.", zh: "在体重秤之外监测进展。" },
    ],
    features: [
      { en: "U.S. Navy circumference method, the most accurate tape-based estimate.", zh: "采用美国海军围度法，基于软尺的最准估算。" },
      { en: "Sex-specific formulas (hip measurement for women).", zh: "按性别使用不同公式（女性需测臀围）。" },
      { en: "Category labelling for context.", zh: "附分类标注，便于参照。" },
    ],
    faq: [
      { q: { en: "How is body fat percentage calculated?", zh: "体脂率怎么算？" }, a: { en: "The U.S. Navy method uses circumference measurements: for men, BF% = 495 / (1.0324 − 0.19077·log₁₀(waist−neck) + 0.15456·log₁₀(height)) − 450. It estimates body density, then converts it via the Siri equation.", zh: "美国海军围度法用围度估算：男性 BF% = 495 / (1.0324 − 0.19077·log₁₀(腰围−颈围) + 0.15456·log₁₀(身高)) − 450。先估算身体密度，再通过 Siri 公式换算。" } },
      { q: { en: "How accurate is the tape method?", zh: "软尺法准吗？" }, a: { en: "Within about 3–4 percentage points for most people when measurements are taken consistently. DEXA scans are more accurate but the tape method is free and trackable at home.", zh: "测量一致时多数人误差约 3–4 个百分点。DEXA 扫描更准，但软尺法免费且可在家跟踪。" } },
      { q: { en: "When should I measure?", zh: "何时测量最佳？" }, a: { en: "Measure in the morning, before eating, after using the restroom, with the tape at consistent landmarks. This minimizes water- and food-related fluctuations.", zh: "建议早晨、进食前、如厕后，在固定解剖标志处测量，以尽量减少水分与饮食导致的波动。" } },
      { q: { en: "Is body-fat percentage better than BMI?", zh: "体脂率比 BMI 更好吗？" }, a: { en: "For active or muscular people, yes — it distinguishes fat from muscle, which BMI cannot. For population screening, BMI is simpler and sufficient. Use both for a fuller picture.", zh: "对活跃或肌肉型人群更好，因为它能区分脂肪与肌肉，而 BMI 不能；对群体筛查，BMI 更简单够用。两者结合更全面。" } },
      { q: { en: "What is a healthy body-fat range?", zh: "健康体脂范围是多少？" }, a: { en: "Typically 10–20% for men and 18–28% for women, varying with age. Essential fat is lower (2–5% men, 10–13% women); above 25% (men) or 32% (women) is generally considered elevated.", zh: "通常男性 10–20%、女性 18–28%，随年龄变化。必需脂肪更低（男 2–5%、女 10–13%）；男性超过 25%、女性超过 32% 一般视为偏高。" } },
    ],
  },
  "running-pace-calculator": {
    privacyMode: "local",
    relatedSlugs: ["calorie-calculator","bmi-calculator","tdee-calculator"],
    intro: {
      en: "The running pace calculator converts between pace (time per kilometer or mile), speed, and finish time for any race distance. Enter two of pace, distance, or time and the third is computed — works for 5K, 10K, half-marathon, marathon, or any custom distance.\n\nIt is the tool for setting a race strategy ('what pace do I need for a sub-2 half marathon?'), interpreting a workout split, and converting between min/km and min/mi when following training plans from another region.",
      zh: "配速计算器在配速（每公里或每英里用时）、速度与完赛时间之间相互换算，适用任意比赛距离。输入配速、距离、时间中的任意两项，第三项自动算出——支持 5K、10K、半马、全马或任意自定义距离。\n\n适合制定比赛策略（“半马破 2 需要多少配速？”）、解读训练分段配速，以及按异地训练计划在 min/km 与 min/mi 之间换算。",
    },
    formula: {
      expression: { en: "Pace = Time / Distance;   Speed = Distance / Time", zh: "配速 = 时间 / 距离；速度 = 距离 / 时间" },
      explanation: {
        en: "Pace is the time taken to cover one unit of distance, found by dividing total time by total distance. Speed is its reciprocal — distance per unit time. Converting between min/km and min/mi multiplies by the 1.60934 km-per-mile ratio.",
        zh: "配速是跑完单位距离所需时间，由总时间除以总距离得到。速度是其倒数——单位时间内跑过的距离。min/km 与 min/mi 之间按 1.60934（每英里公里数）换算。",
      },
    },
    howToSteps: [
      { en: "Enter your distance (pick a race preset or enter custom).", zh: "输入距离（选择比赛预设或自定义）。" },
      { en: "Enter your time or target pace.", zh: "输入时间或目标配速。" },
      { en: "Read the computed pace, speed, and splits.", zh: "查看算出的配速、速度与分段。" },
      { en: "Toggle units between km and miles as needed.", zh: "按需在公里与英里之间切换。" },
    ],
    useCases: [
      { en: "Finding the pace needed for a sub-2-hour half marathon.", zh: "计算半马破 2 小时所需配速。" },
      { en: "Converting a 5:00 min/km plan into min/mi.", zh: "把 5:00 min/km 的计划换算为 min/mi。" },
      { en: "Estimating a marathon finish from a recent 10K time.", zh: "由近期 10K 成绩估算全马完赛时间。" },
      { en: "Checking whether a 5K split was on target.", zh: "核对 5K 分段是否达标。" },
    ],
    features: [
      { en: "Solves pace, speed, distance, or time from any two inputs.", zh: "由任意两项输入解出配速、速度、距离或时间。" },
      { en: "Race presets for 5K, 10K, half, and full marathon.", zh: "内置 5K、10K、半马、全马比赛预设。" },
      { en: "Unit switching between km and miles.", zh: "支持公里与英里切换。" },
    ],
    faq: [
      { q: { en: "How is running pace calculated?", zh: "配速怎么算？" }, a: { en: "Pace = total time divided by total distance, expressed as minutes (and seconds) per kilometer or per mile. For example, 25 minutes over 5 km = 5:00 min/km.", zh: "配速 = 总时间除以总距离，以每公里或每英里多少分秒表示。例如 5 公里 25 分钟即 5:00 min/km。" } },
      { q: { en: "What pace do I need for a sub-2 half marathon?", zh: "半马破 2 需要多少配速？" }, a: { en: "A half marathon is 21.0975 km, so 2 hours requires 120 / 21.0975 ≈ 5:41 min/km (or about 9:09 min/mi).", zh: "半马为 21.0975 km，2 小时需要 120 / 21.0975 ≈ 5:41 min/km（约 9:09 min/mi）。" } },
      { q: { en: "How do I convert min/km to min/mi?", zh: "怎么把 min/km 换算成 min/mi？" }, a: { en: "Multiply min/km by 1.60934. For example, 5:00 min/km = 5 × 1.60934 ≈ 8:03 min/mi.", zh: "把 min/km 乘以 1.60934。例如 5:00 min/km = 5 × 1.60934 ≈ 8:03 min/mi。" } },
      { q: { en: "What is the difference between pace and speed?", zh: "配速和速度有何区别？" }, a: { en: "Pace is time per unit distance (min/km); speed is distance per unit time (km/h). They are reciprocals: a 5:00 min/km pace equals 12 km/h.", zh: "配速是单位距离的时间（min/km），速度是单位时间的距离（km/h），二者互为倒数：5:00 min/km 等于 12 km/h。" } },
      { q: { en: "Can it predict marathon time from a 10K?", zh: "能由 10K 预测全马成绩吗？" }, a: { en: "As a rough guide, multiply your 10K time by about 4.7 (the Riegel formula uses 1.06 × (42.195/10)^1.06). Real marathon time depends on endurance and pacing, so treat it as an estimate.", zh: "粗略估算可把 10K 成绩乘以约 4.7（Riegel 公式为 1.06 × (42.195/10)^1.06）。实际全马成绩取决于耐力与配速，仅供参考。" } },
    ],
  },
  "concrete-calculator": {
    privacyMode: "local",
    relatedSlugs: ["paint-calculator","tile-calculator","flooring-calculator"],
    intro: {
      en: "The concrete calculator estimates the volume of concrete needed for a slab, footing, column, or stairs, and converts that volume into the number of bags (40kg, 60kg, 80kg, or bulk cubic yards) to order. Enter dimensions and the tool returns cubic meters, cubic yards, and a bag count with waste allowance.\n\nIt is built for DIYers and small contractors pouring a patio, shed base, fence-post footings, or a driveway section — anyone who needs to order the right amount of concrete without an expensive shortfall or a wasteful surplus.",
      zh: "混凝土计算器用于估算楼板、基础、柱或楼梯等构件所需混凝土体积，并把体积换算为需订购的袋数（40kg、60kg、80kg 或散装立方码）。输入尺寸，工具返回立方米、立方码及含损耗裕量的袋数。\n\n适合 DIY 与小承包商浇筑露台、棚屋基础、围栏柱基或车道局部——任何需要恰好订购足量混凝土、避免昂贵短缺或浪费余量的场景。",
    },
    formula: {
      expression: { en: "Volume = length × width × thickness  (+ ~5–10% waste)", zh: "体积 = 长 × 宽 × 厚（再加约 5–10% 损耗）" },
      explanation: {
        en: "Concrete volume is the rectangular prism defined by the structure's dimensions, computed in cubic meters or cubic feet. A small waste factor covers spillage, uneven subgrade, and over-pour. Bag count divides the adjusted volume by the yield per bag (e.g. a 40kg bag yields about 0.0167 m³).",
        zh: "混凝土体积即由结构尺寸定义的长方体体积，以立方米或立方英尺计。少量损耗裕量用于覆盖洒落、地基不平与过量浇筑。袋数等于调整后体积除以每袋产量（如 40kg 袋约产 0.0167 m³）。",
      },
    },
    howToSteps: [
      { en: "Enter the dimensions (length, width, thickness) of the pour.", zh: "输入浇筑部位尺寸（长、宽、厚）。" },
      { en: "Pick the unit system (metric or imperial).", zh: "选择单位制（公制或英制）。" },
      { en: "Set a waste allowance (default 5–10%).", zh: "设置损耗裕量（默认 5–10%）。" },
      { en: "Read the volume and the bag count for your chosen bag size.", zh: "查看体积及所选袋装规格的袋数。" },
    ],
    useCases: [
      { en: "Ordering bags for a 3×4 m shed base slab.", zh: "为 3×4 米棚屋基础板订购袋装混凝土。" },
      { en: "Estimating cubic yards for a driveway pour from a ready-mix supplier.", zh: "向预拌供应商估算车道浇筑所需立方码。" },
      { en: "Calculating post-hole concrete for a 20-post fence.", zh: "计算 20 柱围栏的柱孔混凝土用量。" },
      { en: "Sizing a footing for a deck support post.", zh: "为露台支撑柱计算基础尺寸。" },
    ],
    features: [
      { en: "Supports slabs, footings, columns, and stairs in one tool.", zh: "一个工具支持楼板、基础、柱、楼梯。" },
      { en: "Outputs m³, yd³, and bag counts for 40/60/80 kg sizes.", zh: "输出 m³、yd³ 及 40/60/80kg 袋数。" },
      { en: "Adjustable waste factor.", zh: "可调损耗裕量。" },
    ],
    faq: [
      { q: { en: "How is concrete volume calculated?", zh: "混凝土体积怎么算？" }, a: { en: "Volume = length × width × thickness, in consistent units. Add 5–10% for waste and over-pour before converting to bag count or ordering ready-mix.", zh: "体积 = 长 × 宽 × 厚，单位需统一。换算袋数或订购预拌前再加 5–10% 损耗与过量裕量。" } },
      { q: { en: "How many bags of concrete per cubic meter?", zh: "一立方米需要多少袋混凝土？" }, a: { en: "About 60 bags of 40kg (each yielding ~0.0167 m³), 40 bags of 60kg, or 30 bags of 80kg. The calculator shows exact counts for the bag size you select.", zh: "约 60 袋 40kg（每袋约产 0.0167 m³）、40 袋 60kg 或 30 袋 80kg。计算器会按所选规格显示精确数量。" } },
      { q: { en: "Why add a waste allowance?", zh: "为什么要加损耗裕量？" }, a: { en: "Spillage, uneven subgrade, and slight over-pour all consume extra concrete. A 5–10% buffer prevents running short mid-pour, which weakens the slab if a cold joint forms.", zh: "洒落、地基不平与轻微过量浇筑都会多耗混凝土。5–10% 裕量可避免浇筑中途不够，否则形成冷缝会削弱楼板。" } },
      { q: { en: "Should I order bags or ready-mix?", zh: "该买袋装还是预拌？" }, a: { en: "For pours under about 1 m³, bags are practical. For larger pours, ready-mix delivered by truck is cheaper per cubic meter and avoids the labor of mixing hundreds of bags.", zh: "浇筑量约 1 m³ 以下用袋装更实用；更大用量用预拌罐车更便宜，且免于搅拌数百袋的人工。" } },
      { q: { en: "Does thickness affect strength?", zh: "厚度会影响强度吗？" }, a: { en: "Thickness affects load capacity, not the concrete's inherent strength (governed by the mix). A 100mm slab suits foot traffic; driveways typically need 125–150mm with reinforcement.", zh: "厚度影响承载能力，而非混凝土本身强度（强度由配比决定）。100mm 板适合步行；车道通常需 125–150mm 并配筋。" } },
    ],
  },
  "paint-calculator": {
    privacyMode: "local",
    relatedSlugs: ["concrete-calculator","tile-calculator","flooring-calculator"],
    intro: {
      en: "The paint calculator estimates how much paint you need for a room or an exterior wall, accounting for the number of coats and the paint's coverage rate. Enter wall dimensions (or room length × width × height), doors and windows to subtract, and the number of coats; the tool returns liters or gallons to buy.\n\nIt is the right tool to avoid the two classic mistakes: buying too little and stopping mid-wall, or buying too much and storing half-empty cans for years. A small surplus for touch-ups is built in.",
      zh: "油漆计算器根据涂刷遍数与油漆覆盖率，估算房间或外墙所需油漆量。输入墙面尺寸（或房间长×宽×高）、需扣除的门窗，以及涂刷遍数，工具返回需购买的升或加仑数。\n\n它专为避免两类经典失误：买太少刷到一半停下，或买太多留下半罐存放多年。内置少量余量供日后补漆。",
    },
    formula: {
      expression: { en: "Paint = (Wall area − openings) × coats / coverage per unit", zh: "油漆量 = (墙面面积 − 洞口) × 遍数 / 单位覆盖面积" },
      explanation: {
        en: "Compute total wall area, subtract doors and windows, then multiply by the number of coats. Divide by the paint's coverage (typically 10–12 m²/L per coat for interior emulsion) to get the volume. A small surplus covers touch-ups and roller waste.",
        zh: "先算墙面总面积，扣除门窗，再乘以遍数。除以油漆覆盖率（内墙乳胶漆单遍通常 10–12 m²/L）得到体积。少量余量用于补漆与滚筒损耗。",
      },
    },
    howToSteps: [
      { en: "Enter room dimensions or wall length and height.", zh: "输入房间尺寸或墙面长与高。" },
      { en: "Subtract doors and windows (count or area).", zh: "扣除门窗（按数量或面积）。" },
      { en: "Enter the number of coats (usually 2).", zh: "输入涂刷遍数（通常为 2）。" },
      { en: "Set the paint coverage from the can's label.", zh: "按罐身标签设置油漆覆盖率。" },
      { en: "Read liters or gallons to buy.", zh: "查看需购买的升或加仑数。" },
    ],
    useCases: [
      { en: "Painting a 4×5 m living room with 2.4 m ceilings.", zh: "为 4×5 米、层高 2.4 米的客厅刷漆。" },
      { en: "Estimating exterior paint for a two-story house.", zh: "估算两层住宅外墙油漆用量。" },
      { en: "Deciding between 1-coat and 2-coat premium paint.", zh: "在单遍与双遍高端漆之间抉择。" },
      { en: "Budgeting paint for an apartment refresh.", zh: "为整套房翻新估算油漆用量。" },
    ],
    features: [
      { en: "Room-mode (length × width × height) or direct wall-area mode.", zh: "支持房间模式（长×宽×高）或直接墙面面积模式。" },
      { en: "Subtracts doors and windows.", zh: "自动扣除门窗。" },
      { en: "Adjustable coverage and coats.", zh: "可调覆盖率与遍数。" },
    ],
    faq: [
      { q: { en: "How much paint do I need per square meter?", zh: "每平方米需要多少油漆？" }, a: { en: "Interior emulsion covers about 10–12 m² per liter per coat, so a 2-coat job needs roughly 0.17–0.20 L/m². Check your paint can for the exact coverage figure.", zh: "内墙乳胶漆单遍约 10–12 m²/L，双遍约需 0.17–0.20 L/m²。具体覆盖率以罐身标签为准。" } },
      { q: { en: "How is paint quantity calculated?", zh: "油漆用量怎么算？" }, a: { en: "(Total wall area − doors and windows) × number of coats ÷ coverage per liter. Add 5–10% for touch-ups and roller waste before buying.", zh: "(墙面总面积 − 门窗面积) × 遍数 ÷ 每升覆盖率。购买前再加 5–10% 余量用于补漆与滚筒损耗。" } },
      { q: { en: "How many coats do I need?", zh: "需要刷几遍？" }, a: { en: "Two coats is standard for an even finish over a similar color. Painting a light color over a dark one, or fresh drywall, may need three coats or a primer first.", zh: "在相近颜色上刷两遍即可获得均匀效果；浅色盖深色或新石膏板可能需要三遍或先打底漆。" } },
      { q: { en: "Should I subtract doors and windows?", zh: "要扣除门窗吗？" }, a: { en: "Yes. Subtract their area from the wall total so you don't overbuy. The leftover paint is enough for touch-ups from the built-in surplus.", zh: "要。从墙面总面积中扣除门窗面积以免多买；补漆所需由内置余量覆盖。" } },
      { q: { en: "Why buy a bit extra?", zh: "为什么多买一点？" }, a: { en: "Touch-ups are inevitable, and matching a custom color later from a new batch can be slightly off. A small leftover amount ensures the same batch for repairs.", zh: "补漆在所难免，且日后用新批次调同色可能略有色差。少量余量可保证用同批次修补。" } },
    ],
  },
  "tile-calculator": {
    privacyMode: "local",
    relatedSlugs: ["paint-calculator","flooring-calculator","concrete-calculator"],
    intro: {
      en: "The tile calculator estimates the number of tiles needed to cover a floor or wall, accounting for grout gaps, breakage waste, and pattern layout. Enter the surface dimensions and the tile size (or a tile's coverage), and the tool returns the tile count plus boxes to buy.\n\nIt handles the common patterns — straight lay, diagonal, herringbone — which affect waste differently, and helps you avoid the costly mistake of buying tiles from different batches that don't quite match.",
      zh: "瓷砖计算器根据缝隙、破损损耗与铺贴图案，估算覆盖地面或墙面所需瓷砖数量。输入饰面尺寸与单砖尺寸（或单砖覆盖面积），工具返回瓷砖数量及需购买的箱数。\n\n它处理常见的铺贴图案——直铺、对角、人字拼——不同图案损耗不同，并帮助避免买到不同批次、颜色略有差异的瓷砖这一昂贵失误。",
    },
    formula: {
      expression: { en: "Tiles = Surface area / (tile area adjusted for grout) × (1 + waste%)", zh: "瓷砖数 = 饰面面积 / (含缝单砖面积) × (1 + 损耗%)" },
      explanation: {
        en: "Divide the total surface area by the effective area per tile (tile face plus half the grout gap on each side). Add a waste percentage — typically 10% for straight lay, 15% for diagonal, and more for herringbone or pattern matching. Round up and divide by tiles per box for box count.",
        zh: "用饰面总面积除以每块砖的有效面积（砖面加每侧一半缝隙）。再加损耗百分比——直铺通常 10%、对角 15%、人字拼或对花更高。向上取整后除以每箱砖数得到箱数。",
      },
    },
    howToSteps: [
      { en: "Enter the floor or wall dimensions (length × width).", zh: "输入地面或墙面尺寸（长×宽）。" },
      { en: "Enter the tile size and grout gap.", zh: "输入瓷砖尺寸与缝隙宽度。" },
      { en: "Pick a layout pattern (straight, diagonal, herringbone).", zh: "选择铺贴图案（直铺、对角、人字拼）。" },
      { en: "Set waste percentage (default 10%).", zh: "设置损耗百分比（默认 10%）。" },
      { en: "Read tile count and boxes to buy.", zh: "查看瓷砖数量与需购箱数。" },
    ],
    useCases: [
      { en: "Tiling a 3×4 m bathroom floor with 30cm tiles.", zh: "用 30cm 砖铺 3×4 米卫生间地面。" },
      { en: "Estimating tiles for a kitchen splashback.", zh: "估算厨房挡水墙瓷砖用量。" },
      { en: "Comparing waste for straight vs herringbone layout.", zh: "比较直铺与人字拼的损耗。" },
      { en: "Ordering enough boxes from one batch to avoid color mismatch.", zh: "一次订购足量同批次瓷砖避免色差。" },
    ],
    features: [
      { en: "Accounts for grout gap in effective tile area.", zh: "在有效面积中计入缝隙。" },
      { en: "Pattern-aware waste percentages.", zh: "按图案设置损耗百分比。" },
      { en: "Outputs tile count and box count.", zh: "输出瓷砖数与箱数。" },
    ],
    faq: [
      { q: { en: "How is the number of tiles calculated?", zh: "瓷砖数量怎么算？" }, a: { en: "Divide the surface area by the effective area per tile (tile face plus half the grout gap each side), then multiply by (1 + waste%). Round up to whole tiles and divide by tiles per box for the box count.", zh: "用饰面面积除以每块砖的有效面积（砖面加每侧一半缝隙），再乘以 (1 + 损耗%)。向上取整后除以每箱砖数得到箱数。" } },
      { q: { en: "How much waste should I add?", zh: "该加多少损耗？" }, a: { en: "10% for straight lay, 15% for diagonal, and 15–20% for herringbone or pattern matching. Add more if the layout has many cuts around fixtures.", zh: "直铺 10%，对角 15%，人字拼或对花 15–20%；若围绕洁具有大量切割，应再加。" } },
      { q: { en: "Why buy extra from the same batch?", zh: "为什么要在同批次多买？" }, a: { en: "Tiles from different batches can vary slightly in shade and calibration. Buying enough from one batch — plus waste — ensures a consistent look and matching spares for future repairs.", zh: "不同批次的瓷砖在色调与尺寸校准上可能有细微差异。同批次一次购足（含损耗）可保证外观一致，并为日后修补留下匹配的备用砖。" } },
      { q: { en: "Does the grout gap matter?", zh: "缝隙宽度有影响吗？" }, a: { en: "Slightly. A wider grout gap reduces the number of tiles needed, but the effect is small unless tiles are tiny or gaps are unusually large.", zh: "略有影响。缝隙越宽所需瓷砖越少，但除非砖很小或缝异常宽，影响不大。" } },
      { q: { en: "Should I round up to full boxes?", zh: "要凑整箱购买吗？" }, a: { en: "Yes. Tiles are sold by the box, so round up to the next whole box. The surplus covers breakage and provides spares for future repairs.", zh: "要。瓷砖按箱出售，应向上凑整箱。余量可覆盖破损并为日后修补留备用砖。" } },
    ],
  },
  "flooring-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tile-calculator","paint-calculator","concrete-calculator"],
    intro: {
      en: "The flooring calculator estimates the quantity of flooring material — planks, tiles, sheets, or carpet — needed for a room, including a waste factor for cuts and mistakes. Enter the room dimensions and the plank/tile size, or the coverage per box, and the tool returns the area, the number of planks or boxes, and total cost given a unit price.\n\nIt is the right tool for laminate, vinyl plank, hardwood, engineered wood, and carpet jobs, where buying one box too few means a delayed install and color-mismatch risk on re-order.",
      zh: "地板计算器根据房间尺寸与单板/单砖尺寸或每箱覆盖面积，估算所需地板材料——地板条、瓷砖、卷材或地毯——的数量，并含切割与失误损耗。工具返回面积、板数或箱数，以及按单价计算的总成本。\n\n适用于强化复合、SPC、实木、工程木与地毯工程——少买一箱会延误安装，且补货存在色差风险。",
    },
    formula: {
      expression: { en: "Material = Room area × (1 + waste%)  ÷ coverage per box or per plank", zh: "材料量 = 房间面积 × (1 + 损耗%) ÷ 每箱或每板覆盖面积" },
      explanation: {
        en: "Start from the room's floor area, add a waste percentage (typically 5–10% for straight layouts, 10–15% for diagonal or patterned), then divide by the coverage of one box or one plank. Round up to whole boxes to ensure consistent dye lots.",
        zh: "先算房间地面面积，加损耗百分比（直铺通常 5–10%，对角或图案 10–15%），再除以每箱或每板覆盖面积。向上凑整箱以保证同批次色泽一致。",
      },
    },
    howToSteps: [
      { en: "Enter the room dimensions (or area directly).", zh: "输入房间尺寸（或直接面积）。" },
      { en: "Enter plank/tile size or box coverage.", zh: "输入地板/瓷砖尺寸或每箱覆盖面积。" },
      { en: "Set a waste percentage (default 10%).", zh: "设置损耗百分比（默认 10%）。" },
      { en: "Enter unit price to see total cost.", zh: "输入单价查看总成本。" },
      { en: "Read boxes to buy and total cost.", zh: "查看需购箱数与总成本。" },
    ],
    useCases: [
      { en: "Ordering laminate for a 25 m² living room.", zh: "为 25 m² 客厅订购强化复合地板。" },
      { en: "Estimating vinyl plank boxes for a kitchen.", zh: "估算厨房 SPC 地板箱数。" },
      { en: "Budgeting hardwood for an open-plan area.", zh: "为开放式区域实木地板做预算。" },
      { en: "Sizing carpet with 10% waste for a bedroom.", zh: "为卧室按 10% 损耗估算地毯用量。" },
    ],
    features: [
      { en: "Accepts plank size or direct box coverage.", zh: "支持按板尺寸或直接按每箱覆盖面积输入。" },
      { en: "Adjustable waste percentage by layout.", zh: "按铺贴方式可调损耗百分比。" },
      { en: "Cost estimate from a unit price.", zh: "按单价给出成本估算。" },
    ],
    faq: [
      { q: { en: "How much flooring do I need?", zh: "需要多少地板？" }, a: { en: "Room area × (1 + waste%). Use 5–10% waste for straight layouts and 10–15% for diagonal or patterned. Divide by box coverage and round up to whole boxes.", zh: "房间面积 × (1 + 损耗%)。直铺用 5–10% 损耗，对角或图案用 10–15%，再除以每箱覆盖面积并向上凑整箱。" } },
      { q: { en: "How is flooring waste calculated?", zh: "地板损耗怎么算？" }, a: { en: "Waste covers offcuts at walls and obstacles, mistakes, and future repairs. A 10% factor on a 20 m² room means ordering 22 m² of material.", zh: "损耗涵盖沿墙与障碍物的边角料、失误及日后修补。20 m² 房间按 10% 损耗即订购 22 m² 材料。" } },
      { q: { en: "Should I round up to full boxes?", zh: "要凑整箱吗？" }, a: { en: "Yes. Flooring is sold by the box, and re-ordering a single box risks a different dye lot. Rounding up also leaves spares for future repairs.", zh: "要。地板按箱出售，单箱补货存在不同批次色差风险；向上凑整还可留下备用板供日后修补。" } },
      { q: { en: "Does diagonal layout need more waste?", zh: "对角铺装需要更多损耗吗？" }, a: { en: "Yes. Diagonal and herringbone layouts create more offcuts at the edges, so use 10–15% waste instead of the 5% typical for straight lay.", zh: "需要。对角与人字拼在边缘产生更多边角料，损耗取 10–15%，高于直铺的 5%。" } },
      { q: { en: "Can I use this for carpet?", zh: "可以用于地毯吗？" }, a: { en: "Yes. Enter the room area and a waste percentage (usually 5–10%). Carpet is sold by the square meter or yard, so the area figure is what you order.", zh: "可以。输入房间面积与损耗百分比（通常 5–10%）。地毯按平方米或平方码出售，按面积订购即可。" } },
    ],
  },
};

import type { ToolContent } from "./tool-content";

export const ARITHMETIC_CONTENT: Record<string, ToolContent> = {
  "percentage-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-change-calculator", "discount-calculator", "fraction-calculator", "ratio-calculator"],
    description: { en: "Find a specified percentage of a number. Enter the percentage and the base value, then calculate the corresponding amount.", zh: "求某个数的指定百分比。输入百分比和基础数值，即可计算对应的量。" },
    intro: {
      en: "Use this calculator when you know the rate and want the amount it represents, such as the number of items in a sample. For example, 12.5% of 240 items is 30 items. To compare a starting value and an ending value, use Percentage Change Calculator.",
      zh: "已知百分比并想求对应数量时，可以使用这个工具。例如从 240 件物品中抽取 12.5%，相当于抽取 30 件。要比较起始值和结束值，请使用百分比变化计算器。",
    },
    formula: {
      expression: { en: "Amount = value × (percentage ÷ 100)", zh: "对应量 = 基础数值 ×（百分比 ÷ 100）" },
      explanation: { en: "Dividing 12.5 by 100 gives 0.125. Multiplying by the base value of 240 gives 30 in the same units as the input.", zh: "12.5 除以 100 得到 0.125，再乘以基础数值 240，得到 30，单位与输入相同。" },
    },
    howToSteps: [
      { en: "Enter 12.5 in Percentage. The field already displays the percent sign.", zh: "在「百分比」中输入 12.5，界面已显示百分号。" },
      { en: "Enter 240 in Value and click Calculate. The result is 30.", zh: "在「数值」中输入 240，点击「计算」，结果为 30。" },
      { en: "Use Copy result to save the displayed amount and the two inputs.", zh: "点击「复制结果」，可复制界面显示的结果和两个输入值。" },
    ],
    faq: [
      { q: { en: "Can I calculate a percentage over 100?", zh: "能计算超过 100% 的比例吗？" }, a: { en: "Yes. For example, 150% of 240 is 360 because 150 ÷ 100 equals 1.5.", zh: "可以。例如 150 除以 100 等于 1.5，因此 240 的 150% 是 360。" } },
      { q: { en: "Does the result include the original amount?", zh: "结果包含原始数值吗？" }, a: { en: "The main result is the percentage amount. To increase the original by that amount, add the two values. For a final sale price, use Discount Calculator.", zh: "主结果是百分比对应的量。要计算增加后的总量，请把结果加回原数值。要算折后价，请使用折扣计算器。" } },
    ],
  },
  "percentage-change-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator", "discount-calculator", "investment-return-calculator"],
    description: { en: "Compare two values in the same units. See the percentage change relative to the old value and the difference in the original units.", zh: "比较单位相同的两个数值，查看相对原值的百分比变化，以及以原单位表示的差值。" },
    intro: {
      en: "Percentage Change Calculator uses the old value as the baseline. For example, a drop from 80 to 60 orders is a difference of −20 orders and a change of −25%. Use the same units and comparable time periods for both values.",
      zh: "百分比变化计算器把原值作为基准。例如，订单从 80 单减少到 60 单，差值是 −20 单，变化比例是 −25%。请用相同单位和可比较的时间段。",
    },
    formula: {
      expression: { en: "Percentage change = (new value − old value) ÷ old value × 100", zh: "百分比变化 =（新值 − 原值）÷ 原值 × 100" },
      explanation: { en: "The tool subtracts the old value from the new value, then divides by the signed old value. A zero old value has no defined percentage change.", zh: "工具先用新值减去原值，再除以带符号的原值。原值为零时，百分比变化没有定义。" },
    },
    howToSteps: [
      { en: "Enter the baseline in Old value and the later measurement in New value.", zh: "在「原值」中填写基准值，在「新值」中填写之后测得的值。" },
      { en: "Click Calculate. Read the percentage and check the difference shown in the original units.", zh: "点击「计算」。查看百分比，并核对用原单位表示的差值。" },
      { en: "To measure the reverse change, swap the inputs and calculate again. The new baseline changes the percentage.", zh: "要计算反方向的变化，请交换两个输入后再计算。由于基准改变，百分比也会改变。" },
    ],
    faq: [
      { q: { en: "How should I read a result with a negative baseline?", zh: "怎样解读原值为负的结果？" }, a: { en: "A move from −50 to −25 is an increase of 25 units, while the formula gives −50% because the denominator is negative. Report the original values and the signed difference when the percentage alone could be misleading.", zh: "从 −50 变到 −25 时，数值增加 25 个单位。由于分母为负，公式结果是 −50%。如果单看百分比容易误解，请同时报告原值、新值和带符号的差值。" } },
      { q: { en: "Is the change from 20% to 25% five percent?", zh: "从 20% 变成 25%，是增加了 5% 吗？" }, a: { en: "The difference is 5 percentage points. Relative to the starting rate of 20%, the increase is 25%.", zh: "两者相差 5 个百分点。相对于起始的 20%，增幅为 25%。" } },
    ],
  },
  "fraction-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator", "ratio-calculator"],
    description: { en: "Add, subtract, multiply, or divide two fractions. Enter each numerator and denominator to see a simplified result and its decimal value.", zh: "对两个分数进行加、减、乘、除。分别输入分子和分母，可查看最简分数及对应小数。" },
    intro: {
      en: "The calculator takes two fractions with integer numerators and denominators. It computes the raw fraction and divides both parts by their greatest common divisor. Try 1/2 plus 1/3. With a common denominator of 6, this becomes 3/6 plus 2/6 and gives 5/6.",
      zh: "工具接受分子和分母均为整数的两个分数。计算得出原始分数后，再用最大公因数同时约分。以 1/2 加 1/3 为例，通分到分母 6 后是 3/6 加 2/6，结果为 5/6。",
    },
    howToSteps: [
      { en: "Enter the first fraction in the two fields for its numerator and denominator.", zh: "把第一个分数分别填入对应的分子和分母输入框。" },
      { en: "Choose the operation, then enter the second fraction the same way.", zh: "选择运算，再用同样的方式输入第二个分数。" },
      { en: "Click Calculate. Check the simplified result, the rounded decimal, and the raw fraction before reduction.", zh: "点击「计算」。核对最简分数、四舍五入后的小数，以及约分前的原始分数。" },
    ],
    faq: [
      { q: { en: "How do I enter a mixed number such as 2 1/3?", zh: "怎样输入 2 又 1/3 这样的带分数？" }, a: { en: "Convert it to an improper fraction first. For 2 1/3, enter 7 as the numerator and 3 as the denominator.", zh: "先转成假分数。2 又 1/3 等于 7/3，因此分子输入 7，分母输入 3。" } },
      { q: { en: "What inputs cause an undefined result?", zh: "哪些输入会导致结果没有定义？" }, a: { en: "Both denominators must be nonzero. For division, the second fraction must also have a nonzero numerator.", zh: "两个分母都必须非零。做除法时，作为除数的第二个分数，其分子也必须非零。" } },
    ],
  },
  "ratio-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator", "fraction-calculator"],
    description: { en: "Simplify two positive quantities as A:B, then scale the ratio to a chosen value of A.", zh: "把两个正数化简为 A:B，再按指定的 A 值等比例缩放。" },
    intro: {
      en: "The calculator reduces A:B by a common factor and also works out the equivalent B for a new A. If a mix uses 2 parts concentrate and 3 parts water, setting the target A to 10 gives 15 parts water.",
      zh: "工具把 A:B 按公因数化简，同时计算给定新 A 值后对应的 B。例如原配比是 2 份浓缩液和 3 份水，把目标 A 设成 10 后，对应 15 份水。",
    },
    formula: {
      expression: { en: "Scaled B = target A × original B ÷ original A", zh: "缩放后的 B = 目标 A × 原 B ÷ 原 A" },
      explanation: { en: "B divided by A tells you how many units of B go with one unit of A. Multiply that value by the new amount of A.", zh: "B 除以 A 表示每一份 A 对应多少 B。再乘以目标 A 的数量，就得到缩放后的 B。" },
    },
    howToSteps: [
      { en: "Enter the original quantities in Part A and Part B, keeping track of which quantity comes first.", zh: "在「A 项」和「B 项」中输入原始数量，并记清两者的顺序。" },
      { en: "Enter a positive target in Scale A to and click Calculate.", zh: "在「将 A 缩放到」中输入一个正数，再点击「计算」。" },
      { en: "Read the simplified ratio and the scaled ratio. For example, 16:24 simplifies to 2:3 and scales to 10:15 when A is set to 10.", zh: "查看化简比例和缩放比例。例如 16:24 化简为 2:3。把 A 设为 10 后，比例缩放为 10:15。" },
    ],
    faq: [
      { q: { en: "Can I scale to a target B?", zh: "能按目标 B 缩放吗？" }, a: { en: "Enter the original B in Part A and the original A in Part B. Scale the first part to the desired value of B, then read the output in that reversed order.", zh: "把原 B 填入「A 项」，把原 A 填入「B 项」。再把第一项缩放到所需的 B 值，按调换后的顺序读取结果。" } },
    ],
  },
  "average-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator", "ratio-calculator"],
    description: { en: "Find the arithmetic mean of up to five numbers. See the sum, count, minimum, and maximum alongside the result.", zh: "计算最多五个数的算术平均值，并查看总和、数量、最小值和最大值。" },
    intro: {
      en: "Use this calculator for a small group of equally weighted measurements. For example, readings of 12, 18, and 30 add up to 60. Dividing by the three readings gives an average of 20.",
      zh: "适合计算一组权重相同的少量测量值。例如，测量值 12、18 和 30 的总和是 60，除以测量次数 3，平均值为 20。",
    },
    formula: {
      expression: { en: "Mean = sum of entered values ÷ number of entered values", zh: "平均值 = 已输入数值之和 ÷ 已输入数值的个数" },
      explanation: { en: "Empty fields are skipped. An entered zero counts as a measurement and contributes zero to the sum.", zh: "空白字段会被跳过。输入的 0 算作一次测量，并以 0 计入总和。" },
    },
    howToSteps: [
      { en: "Enter one number per field, up to five. Clear any example values you do not want to include.", zh: "每个输入框填一个数，最多五个。清除不需要计入的示例数值。" },
      { en: "Click Calculate and check Count to confirm that the right number of measurements was included.", zh: "点击「计算」，核对「数量」，确认计入了正确次数的测量。" },
      { en: "Check the mean against the sum and count. The result also shows the smallest and largest inputs.", zh: "用总和和数量核对平均值。结果区也会显示输入中的最小值和最大值。" },
    ],
    faq: [
      { q: { en: "Can I average scores with different weights?", zh: "能计算权重不同的分数吗？" }, a: { en: "This calculator assigns each entered value equal weight. For a weighted mean, multiply each value by its weight, add those products, and divide by the sum of the weights.", zh: "此工具给每个输入值相同的权重。计算加权平均值时，应把每个值乘以各自权重，将乘积相加后再除以权重总和。" } },
    ],
  },
};

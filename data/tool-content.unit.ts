// unit 工具内容 —— 由内容工程并行填充
// 每个换算器正文唯一，含该类单位专属事实（公式、进制、定义基准等），治 thin content。
// 全部纯浏览器本地计算，无网络请求。
import type { ToolContent } from "./tool-content";

export const UNIT_CONTENT: Record<string, ToolContent> = {
  "length-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "weight-converter",
      "volume-converter",
      "temperature-converter",
      "data-storage-converter",
      "image-resize",
      "crop-pdf",
    ],
    formula: {
      expression: {
        en: "1 in = 0.0254 m = 2.54 cm | 1 ft = 0.3048 m | 1 yd = 0.9144 m | 1 mi = 1,609.344 m",
        zh: "1 英寸 = 0.0254 米 = 2.54 厘米 | 1 英尺 = 0.3048 米 | 1 码 = 0.9144 米 | 1 英里 = 1,609.344 米",
      },
      explanation: {
        en: "Every conversion passes through the SI meter as the canonical base unit: value_target = (value_source × factor_source) ÷ factor_target. Because the 1959 International Yard and Pound Agreement fixed 1 yard at exactly 0.9144 m, all eight metric and imperial distance factors in this workspace are exact terminating decimals with zero empirical rounding error.",
        zh: "所有长度换算均以国际单位制米（m）作为统一基准：目标值 =（源值 × 源系数）÷ 目标系数。由于 1959 年国际码与磅协议将 1 码精确定义为 0.9144 米，本工具内置的 8 个公英制长度系数全部为精确有限小数，不存在近似截断误差。",
      },
    },
    intro: {
      en: "ToolConv's length converter translates values across eight everyday metric and imperial distance units — millimeter (mm), centimeter (cm), meter (m), kilometer (km), inch (in), foot (ft), yard (yd), and statute mile (mi) — directly inside your browser with exact NIST and SI definitions. Both input boxes stay live in parallel, so typing into either the source or target field immediately recalculates the opposite side alongside the live mathematical formula and an eight-unit comparison table.\n\nMetric length scales cleanly by powers of ten around the meter (1 km = 1,000 m, 1 m = 100 cm = 1,000 mm), which simplifies architectural drawings, machining tolerances, and scientific notation. Imperial and US customary distances rely on historical subdivisions: 12 inches make 1 foot, 3 feet make 1 yard, and 1,760 yards (5,280 feet) make 1 statute mile. Ever since six national standards laboratories signed the 1959 International Yard and Pound Agreement setting 1 yard = 0.9144 m by definition, crossing between centimeters and inches or kilometers and miles follows exact rational ratios rather than approximate measurements.\n\nA common source of layout errors when translating CAD plans, furniture dimensions, or running routes is truncating reciprocal constants such as 0.3937 in/cm or 3.28 ft/m before multiplying large spans. Over a 100-meter building elevation or a 42.195-kilometer marathon course, using 3.28 instead of 1 ÷ 0.3048 introduces tens of centimeters of drift. Routing every pair through full double-precision meter factors and formatting the output cleanly removes rounding drift while letting you dial precision between Auto, 2, 4, 6, or 8 decimal places.",
      zh: "ToolConv 长度换算器在浏览器本地覆盖 8 个高频公制与英制距离单位——毫米（mm）、厘米（cm）、米（m）、公里（km）、英寸（in）、英尺（ft）、码（yd）与法定英里（mi），严格采用 NIST 与国际单位制（SI）精确定义。源输入框与目标输入框支持双向实时联动，修改任意一侧都会同步刷新另一侧数值、动态数学公式以及全部 8 个单位的同步换算矩阵。\n\n公制长度围绕基准单位“米”按十进制展开（1 km = 1,000 m，1 m = 100 cm = 1,000 mm），非常适合建筑施工图、机械加工公差和科学计算；英制与美制习惯长度则沿用非十进制比例：1 英尺 = 12 英寸、1 码 = 3 英尺、1 法定英里 = 1,760 码 = 5,280 英尺。1959 年国际码与磅协议将 1 码精确锚定为 0.9144 米后，1 英寸恰好等于 2.54 厘米、1 英里恰好等于 1,609.344 米，公英制互转从此成为精确有理数运算。\n\n在核对 CAD 尺寸、家具摆放空间或跑步里程时，最容易踩坑的是先用截断系数（如 3.28 ft/m 或 0.3937 in/cm）做近似乘法。面对 100 米建筑立面或 42.195 公里马拉松路线时，提前截断会产生肉眼可见的累积偏差。本工具通过高精度基准换算与清晰小数位控制（自动 / 2 / 4 / 6 / 8 位），帮助你快速获得可靠结果并一键分享当前换算参数。",
    },
    howToSteps: [
      { en: "Enter a distance in the From box, or edit the To box directly to back-calculate the starting measurement.", zh: "在源数值框输入距离，或直接在目标数值框中输入数值反向推算源长度。" },
      { en: "Pick any pair from the eight supported units (mm, cm, m, km, in, ft, yd, mi) and use Swap to flip direction immediately.", zh: "从 8 个内置单位（mm、cm、m、km、in、ft、yd、mi）中任选起止单位，点击“交换”一键反转方向。" },
      { en: "Inspect the live formula line to confirm whether the active pair multiplies or divides by an exact constant.", zh: "查看实时公式栏，快速确认当前单位对的精确乘除系数与关系。" },
      { en: "Choose Auto, 2, 4, 6, or 8 decimal places depending on whether you need quick rough figures or workshop tolerances.", zh: "按工程公差或日常估算需求，在自动、2、4、6、8 位小数间切换显示精度。" },
      { en: "Click any preset row in the reference table to populate common spans, or copy the result or ?from=&to=&v= share URL.", zh: "点击速查表任意行快速回填常用数值，或一键复制换算结果与可分享参数链接。" },
    ],
    useCases: [
      { en: "Translating woodworking and CNC drawings from fractional inches (such as 18.75 in = 476.25 mm) into shop-floor millimeters without cumulative rounding.", zh: "将木工或 CNC 图纸中的英寸尺寸（如 18.75 in = 476.25 mm）无误差换算为车间使用的毫米。" },
      { en: "Checking television, monitor, and shelving clearances — for example verifying whether a 65-inch diagonal frame fits inside a 150 cm cabinet opening.", zh: "核对电视、显示器与书柜预留空间，例如校验 65 英寸机身宽度是否能放进 150 厘米墙龛。" },
      { en: "Converting road-race and cycling distances such as 5 km (3.1069 mi), 10 km (6.2137 mi), and 26.2188 mi (42.195 km) for training plans.", zh: "将 5 公里（3.1069 英里）、10 公里（6.2137 英里）及 42.195 公里马拉松距离换算为训练计划所需单位。" },
      { en: "Comparing international architectural ceiling heights and doorway clearances between feet (9 ft = 2.7432 m) and metric building codes.", zh: "对照建筑规范中的净高与门洞尺寸，例如在 9 英尺（2.7432 米）与公制标准间快速核验。" },
      { en: "Sharing pre-filled dimension checks with teammates via URL query links like ?from=in&to=cm&v=24 while keeping calculations offline.", zh: "通过 ?from=in&to=cm&v=24 参数链接将预设尺寸换算直接发给同事复核，全程本地运行。" },
    ],
    features: [
      { en: "Covers all 8 core distance units: mm, cm, m, km, in, ft, yd, and mi.", zh: "完整支持 8 个核心长度单位：mm、cm、m、km、in、ft、yd、mi。" },
      { en: "Exact 1959 NIST factors (1 in = 25.4 mm, 1 ft = 0.3048 m, 1 mi = 1,609.344 m).", zh: "严格采用 1959 NIST 精确系数（1 in = 25.4 mm，1 ft = 0.3048 m，1 mi = 1,609.344 m）。" },
      { en: "Bidirectional editing in both fields with zero cursor jump or feedback loop.", zh: "双输入框实时双向联动，反算流畅无死循环或失焦抖动。" },
      { en: "Dynamic formula readout stripped of IEEE 754 trailing-digit noise.", zh: "动态实时公式栏自动消除 IEEE 754 浮点尾数噪音。" },
      { en: "Clickable 10-value reference table plus simultaneous 8-unit matrix with copy actions.", zh: "内置 10 档可点击常用数值对照表与全 8 单位同步换算矩阵。" },
      { en: "Shareable query parameters (?from=&to=&v=) and local offline execution with zero telemetry.", zh: "支持可分享 URL 参数（?from=&to=&v=），纯浏览器本地运行不上传任何输入。" },
    ],
    faq: [
      { q: { en: "Why is 1 inch defined as exactly 2.54 centimeters?", zh: "为什么 1 英寸精确等于 2.54 厘米？" }, a: { en: "In 1959, standards bodies from the United States, United Kingdom, Canada, Australia, New Zealand, and South Africa harmonized their national yards at exactly 0.9144 meter. Dividing 0.9144 m by 36 inches per yard yields 0.0254 m, or 2.54 cm exactly.", zh: "1959 年美、英、加、澳、新与南非六国计量机构签署协议，将国际码统一定义为精确 0.9144 米。按 1 码 = 36 英寸折算，1 英寸严格等于 0.0254 米即 2.54 厘米。" } },
      { q: { en: "How many feet and yards are inside one statute mile?", zh: "1 法定英里等于多少英尺和码？" }, a: { en: "One statute mile equals exactly 1,760 yards and 5,280 feet. Multiplying 5,280 ft by 0.3048 m/ft gives exactly 1,609.344 meters (1.609344 kilometers).", zh: "1 法定英里精确等于 1,760 码或 5,280 英尺。用 5,280 × 0.3048 米计算，可得精确的 1,609.344 米（1.609344 公里）。" } },
      { q: { en: "Does this length converter include nautical miles or US survey feet?", zh: "本长度换算器包含海里或美国测绘英尺吗？" }, a: { en: "No. This focused workspace includes the eight most common international metric and imperial units: mm, cm, m, km, in, ft, yd, and statute mi. Keeping the selector tight prevents accidentally choosing a specialized geodetic foot or marine mile during everyday measurements.", zh: "不包含。本页聚焦 8 个最常用的国际公制与英制长度单位（mm、cm、m、km、in、ft、yd、mi），避免在日常尺寸或工程测算中误选测绘英尺或海里造成 2 ppm 以上或 15% 的偏差。" } },
      { q: { en: "How do I convert centimeters back to inches cleanly without long repeating decimals?", zh: "把厘米换算回英寸时，为什么会出现无限小数？" }, a: { en: "Because 1 ÷ 2.54 = 50/127 is a repeating decimal in base 10 (0.3937007874...). The formula bar displays the exact divisor (in = cm ÷ 2.54), and the precision buttons let you round the displayed value to 2, 4, 6, or 8 decimal places cleanly.", zh: "因为 1 ÷ 2.54 = 50/127 在十进制下是循环小数（0.3937007874…）。本工具在公式栏以精确除法（in = cm ÷ 2.54）呈现，并通过精度按钮按需四舍五入至 2–8 位小数。" } },
      { q: { en: "Can I type in the Target field to find how many meters equal a fixed number of feet?", zh: "可以直接在目标框输入英尺来反推米数吗？" }, a: { en: "Yes. Both numeric boxes are editable. Entering 100 in the feet field immediately computes 30.48 in the meter box and updates all eight rows in the conversion table.", zh: "可以。两个输入框均支持直接编辑，例如在英尺框输入 100，米框会立即反算出 30.48，同时刷新全单位矩阵。" } },
      { q: { en: "Can I bookmark or share a specific length conversion?", zh: "可以收藏或分享某组具体的长度换算吗？" }, a: { en: "Yes. Click Copy share link to generate a URL with ?from=, &to=, and &v= query parameters. Opening that link preloads the same units and starting number locally in the browser.", zh: "可以。点击“复制分享链接”即可生成带 ?from=&to=&v= 参数的链接，他人打开后会自动载入相同单位与数值。" } },
    ],
  },

  "weight-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "length-converter",
      "volume-converter",
      "temperature-converter",
      "data-storage-converter",
      "compress-pdf",
      "image-compress",
    ],
    formula: {
      expression: {
        en: "1 lb = 0.45359237 kg | 1 oz = 0.028349523125 kg | 1 st = 14 lb = 6.35029318 kg | 1 t = 1,000 kg",
        zh: "1 磅 = 0.45359237 千克 | 1 盎司 = 0.028349523125 千克 | 1 英石 = 14 磅 = 6.35029318 千克 | 1 公吨 = 1,000 千克",
      },
      explanation: {
        en: "All seven mass units convert through the SI kilogram (kg): mass_target = (mass_source × kg_per_source) ÷ kg_per_target. The international avoirdupois pound is legally defined as exactly 0.45359237 kg, so 1 ounce (1/16 lb) is exactly 28.349523125 g and 1 UK stone (14 lb) is exactly 6.35029318 kg.",
        zh: "全部 7 个质量/重量单位均以国际单位制千克（kg）为中转基准：目标质量 =（源质量 × 源单位千克系数）÷ 目标单位千克系数。国际常衡磅在法定标准中精确等于 0.45359237 kg，因此 1 盎司（1/16 磅）与 1 英石（14 磅）均为精确数值。",
      },
    },
    intro: {
      en: "ToolConv's weight converter handles seven core metric and avoirdupois mass units — milligram (mg), gram (g), kilogram (kg), metric ton (t), ounce (oz), pound (lb), and stone (st) — completely inside your browser. Whether you are checking an airline baggage allowance, weighing baking ingredients, or verifying freight bills, both fields respond simultaneously as you type and display the exact conversion formula alongside a full seven-unit breakdown.\n\nIn everyday commerce and kitchen scales, people say 'weight' when they are measuring mass. Under the 2019 SI redefinition, the kilogram is anchored to the fixed numerical value of the Planck constant rather than a metal cylinder in Sèvres, while every decimal metric subdivision scales cleanly by factors of 1,000 (1 t = 1,000 kg, 1 kg = 1,000 g, 1 g = 1,000 mg). Across English-speaking markets, shipping and body-weight measurements rely on the international avoirdupois system: 16 ounces make 1 pound, and 14 pounds make 1 British stone.\n\nMistaking unit families is a classic source of billing and kitchen errors. A metric ton (tonne, symbol t) equals 1,000 kg (about 2,204.62 lb), which is roughly 10.2% heavier than a US short ton of 2,000 lb. Likewise, everyday postal and food ounces are avoirdupois ounces (28.3495 g), whereas bullion dealers quote precious metals in heavier troy ounces (31.1035 g). By labeling every unit explicitly with its SI or Imperial standard badge and keeping exact NIST factors under the hood, this workspace prevents ambiguous conversions.",
      zh: "ToolConv 重量换算器在浏览器本地覆盖 7 个最常用的公制与国际常衡质量单位——毫克（mg）、克（g）、千克（kg）、公吨（t）、盎司（oz）、磅（lb）与英石（st）。无论核对国际航班托运行李额度、换算烘焙原料克重还是核算跨境物流运费，两个输入框都支持双向实时计算，并同步给出动态公式与全部 7 个单位的对照结果。\n\n在日常生活与商业称重中，“重量”通常指代物理学中的质量。自 2019 年国际单位制重新定义以来，千克已直接锚定普朗克常数，公制体系内严格按 1,000 倍递进（1 公吨 = 1,000 千克，1 千克 = 1,000 克，1 克 = 1,000 毫克）。而在英美物流、健身与人体称重场景中，国际常衡制仍广泛使用：1 磅 = 16 盎司，1 英石 = 14 磅。\n\n跨体系混用单位极易引发运费核算与配比失误：公吨（t）为 1,000 千克（约 2,204.62 磅），比 2,000 磅的美制短吨重约 10.2%；日常食品与包裹所用的常衡盎司为 28.349523125 克，不同于贵金属交易的金衡盎司（约 31.1035 克）。本工具清晰标明 SI 与英制属性并采用 NIST 精确系数，让每次换算都准确透明。",
    },
    howToSteps: [
      { en: "Type a mass value into the From box, or click the To box to solve in reverse from a target weight limit.", zh: "在源数值框输入质量数值，或直接在目标数值框中输入目标限重进行反向计算。" },
      { en: "Select any pair among mg, g, kg, t, oz, lb, and st, or press Swap to invert the conversion direction.", zh: "在 mg、g、kg、t、oz、lb、st 七个单位中任选组合，点击“交换”即时调换方向。" },
      { en: "Review the formula banner to verify the exact kilogram or pound relationship behind the active unit pair.", zh: "查看动态公式栏，核对当前两个单位之间的精确换算倍率或除数。" },
      { en: "Switch between Auto, 2, 4, 6, and 8 decimals for rough luggage checks or fine laboratory gram readouts.", zh: "按需切换自动、2、4、6、8 位小数，兼顾行李估算与精细克重读取。" },
      { en: "Use the preset table for rapid 1 / 5 / 10 / 25 / 50 / 100 lookups, or copy any single row from the 7-unit matrix.", zh: "点击常用数值表快速填入 1 / 5 / 10 / 25 / 50 / 100 等参考值，或在全单位矩阵中一键复制。" },
    ],
    useCases: [
      { en: "Checking international airline checked-bag limits — converting 23 kg into 50.7063 lb or 50 lb into 22.6796 kg before heading to the airport.", zh: "出行前核对国际航班托运行李限重，例如将 23 kg 换算为 50.7063 lb，或将 50 lb 换算为 22.6796 kg。" },
      { en: "Converting US baking and coffee recipes from ounces (such as 8 oz butter = 226.796 g) to digital kitchen-scale grams.", zh: "将美式烘焙或咖啡配方中的盎司（如 8 oz 黄油 = 226.796 g）换算为电子秤使用的克。" },
      { en: "Translating UK personal weight expressed in stones (11 st = 154 lb = 69.8532 kg) into metric kilograms for fitness logs.", zh: "把英国常用的英石体重（如 11 st = 154 lb = 69.8532 kg）换算成千克记录健身数据。" },
      { en: "Estimating warehouse pallet loads in metric tons (2.5 t = 2,500 kg ≈ 5,511.56 lb) for cross-border freight quotes.", zh: "在跨境货运报价中将托盘公吨数（如 2.5 t = 2,500 kg ≈ 5,511.56 lb）精准换算为磅。" },
      { en: "Comparing dietary supplement dosages across milligrams and grams (1,500 mg = 1.5 g) without misplacing decimal points.", zh: "核对营养补剂或实验配方的毫克与克（如 1,500 mg = 1.5 g），避免小数点错位。" },
    ],
    features: [
      { en: "Supports 7 standard mass units: mg, g, kg, t (metric ton), oz, lb, and st.", zh: "内置 7 个常用质量单位：mg、g、kg、t（公吨）、oz、lb、st。" },
      { en: "NIST-exact avoirdupois definitions (1 lb = 0.45359237 kg, 1 oz = 28.349523125 g, 1 st = 14 lb).", zh: "遵循 NIST 精确常衡定义（1 lb = 0.45359237 kg，1 oz = 28.349523125 g，1 st = 14 lb）。" },
      { en: "Two-way real-time editing lets you solve kg→lb and lb→kg in the same screen.", zh: "支持双向实时编辑，在同一视图内完成 kg→lb 与 lb→kg 互推。" },
      { en: "All-units matrix updates all seven mass scales at once with one-click target selection and copy.", zh: "全单位同步换算矩阵一次呈现全部 7 个单位，支持一键设为目标或复制。" },
      { en: "Selectable decimal precision (Auto, 2, 4, 6, 8) avoids cluttered trailing digits.", zh: "支持自动 / 2 / 4 / 6 / 8 位精度切换，输出整洁易读。" },
      { en: "URL query sharing (?from=kg&to=lb&v=23) with client-side math and zero network requests.", zh: "支持 URL 参数分享（?from=kg&to=lb&v=23），纯本地计算无需联网传输数据。" },
    ],
    faq: [
      { q: { en: "Does this weight converter use standard ounces or troy ounces?", zh: "这里的盎司是常衡盎司还是贵金属金衡盎司？" }, a: { en: "It uses the international avoirdupois ounce: 1 oz = 1/16 lb = 28.349523125 g exactly. Troy ounces (31.1034768 g, used for gold and silver bullion) are not included in this 7-unit list so everyday kitchen and parcel conversions stay unambiguous.", zh: "本工具采用国际常衡盎司（1 oz = 1/16 lb = 精确 28.349523125 g），适用于食品、邮寄与日常称重；不包含黄金白银使用的金衡盎司（31.1034768 g），避免误混。" } },
      { q: { en: "How does a metric ton (t) differ from a US short ton?", zh: "公吨（t）和美制短吨有什么区别？" }, a: { en: "One metric ton (tonne, symbol t) equals exactly 1,000 kg, or about 2,204.6226 lb. A US short ton is 2,000 lb (907.1847 kg). This converter implements the SI metric ton (t = 1,000 kg).", zh: "1 公吨（符号 t）严格等于 1,000 kg，约合 2,204.6226 磅；而美制短吨为 2,000 磅（约 907.1847 kg）。本工具中的 t 为国际通用公吨。" } },
      { q: { en: "How many pounds and kilograms are in one stone?", zh: "1 英石等于多少磅和千克？" }, a: { en: "One British stone equals exactly 14 avoirdupois pounds, which converts to 14 × 0.45359237 = 6.35029318 kg exactly.", zh: "1 英石精确等于 14 磅，按 1 磅 = 0.45359237 千克计算，精确等于 6.35029318 千克。" } },
      { q: { en: "Why is 1 kilogram roughly 2.20462 pounds rather than an exact decimal?", zh: "为什么 1 千克约等于 2.20462 磅而不是有限小数？" }, a: { en: "Because the exact treaty definition goes the other way: 1 lb = 0.45359237 kg. Taking the reciprocal (1 ÷ 0.45359237) produces a non-terminating decimal starting with 2.2046226218..., which is why our formula bar shows lb = kg ÷ 0.45359237.", zh: "因为国际协议定义的精确方向是 1 lb = 0.45359237 kg，取倒数 1 ÷ 0.45359237 得到的是无限小数 2.2046226218…，因此本工具公式栏直接展示精确除法 lb = kg ÷ 0.45359237。" } },
      { q: { en: "What is the practical difference between mass and weight?", zh: "质量和重量在实际使用中有什么区别？" }, a: { en: "Mass (measured in kg, g, lb) measures how much matter an object contains and stays constant everywhere. Weight is gravitational force measured in newtons. Consumer scales calibrate gravitational pull into mass units, which is what this tool converts.", zh: "质量（kg、g、lb）表示物体所含物质的多少，不随地点改变；重量则是重力（单位为牛顿）。日常电子秤与磅秤显示的均为质量单位，也是本换算器处理的量。" } },
      { q: { en: "How many milligrams equal one ounce?", zh: "1 盎司等于多少毫克？" }, a: { en: "One avoirdupois ounce equals 28,349.523125 milligrams (28.349523125 grams). You can view milligrams, grams, kilograms, pounds, stones, and metric tons simultaneously in the bottom matrix.", zh: "1 常衡盎司精确等于 28,349.523125 毫克（28.349523125 克）。输入任意数值后，底部 7 单位矩阵会同步显示全部结果。" } },
    ],
  },

  "temperature-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "length-converter",
      "weight-converter",
      "volume-converter",
      "data-storage-converter",
      "csv-viewer",
      "json-formatter-validator",
    ],
    formula: {
      expression: {
        en: "°F = (°C × 9/5) + 32 | K = °C + 273.15 | °R = (°C + 273.15) × 9/5 = °F + 459.67",
        zh: "°F = (°C × 9/5) + 32 | K = °C + 273.15 | °R = (°C + 273.15) × 9/5 = °F + 459.67",
      },
      explanation: {
        en: "Temperature scales differ in both degree step size and zero offset, so converting them requires affine transforms rather than plain multiplication. Direct pairwise formulas are applied for Celsius, Fahrenheit, Kelvin, and Rankine (including K ↔ °R via 9/5 and °F ↔ °R via ±459.67) to eliminate intermediate floating-point drift.",
        zh: "不同温标的零点位置与每度间隔大小并不一致，因此不能仅靠单系数乘法换算，而必须执行仿射变换（先缩放再平移）。本工具对摄氏、华氏、开尔文与兰氏度全部采用直连配对公式（含 K ↔ °R 的 9/5 倍与 °F ↔ °R 的 ±459.67 平移），避免多跳运算产生浮点漂移。",
      },
    },
    intro: {
      en: "ToolConv's temperature converter translates readings across all four standard thermal scales — Celsius (°C), Fahrenheit (°F), Kelvin (K), and Rankine (°R) — locally in your browser. Unlike distance or mass, temperature cannot be converted with a single multiplier because each scale places zero at a different physical benchmark: water freezing, a historical brine mixture, or absolute zero.\n\nUnder standard sea-level pressure, pure water freezes at 0 °C (32 °F, 273.15 K, 491.67 °R) and boils at 100 °C (212 °F, 373.15 K, 671.67 °R). One Celsius degree spans the exact same temperature interval as 1 Kelvin, while 1 Fahrenheit degree matches 1 Rankine degree — exactly 5/9 the size of a Celsius or Kelvin step. Notice also the SI typography rule: Kelvin is an absolute thermodynamic unit written simply as K without a degree sign, whereas °C, °F, and °R carry the degree symbol.\n\nBecause thermodynamic temperature has a hard physical floor at absolute zero (0 K = −273.15 °C = −459.67 °F = 0 °R), entering a value below that floor triggers a non-blocking alert banner in this workspace while still showing the pure mathematical result. Combined with bidirectional input boxes, a live formula line, and quick thermal checkpoints (−40°, 0°, 20°, 37°, 100°, 180°, 200°), you can verify kitchen oven settings, weather forecasts, clinical thermometers, and HVAC engineering calculations in seconds.",
      zh: "ToolConv 温度换算器在浏览器本地支持全部 4 种国际常用温标——摄氏度（°C）、华氏度（°F）、开尔文（K）与兰氏度（°R）。与长度或重量不同，温度换算无法通过单一比例系数完成，因为各温标的零点基准截然不同，分别对应水的冰点、历史盐冰混合物或热力学绝对零度。\n\n在标准大气压下，纯水冰点为 0 °C（32 °F / 273.15 K / 491.67 °R），沸点为 100 °C（212 °F / 373.15 K / 671.67 °R）。每 1 °C 与每 1 K 的温差完全相等，每 1 °F 与每 1 °R 的温差完全相等，且后者恰好是前者的 5/9。遵循 SI 书写规范，开尔文作为绝对热力学温标直接写作 K，不加度数符号，而 °C、°F、°R 保留度数符号。\n\n由于热力学温度存在绝对零度物理下限（0 K = −273.15 °C = −459.67 °F = 0 °R），当输入低于该下限的数值时，本工具会弹出清晰友好的非阻塞提示条，同时保留纯数学换算结果。搭配双向输入框、实时公式、以及内置常用温度点（−40°、0°、20°、37°、100°、180°、200°），可快速核对烤箱温度、天气预报、体温刻度与暖通热力学数据。",
    },
    howToSteps: [
      { en: "Enter a positive, zero, or negative temperature in the From field, or type directly into the To field for reverse lookup.", zh: "在源数值框输入正数、零或负温度，或直接在目标框输入数值进行反向换算。" },
      { en: "Select any pair of °C, °F, K, or °R and click Swap to reverse the transformation direction.", zh: "在 °C、°F、K、°R 四个温标中任选组合，点击“交换”一键反转方向。" },
      { en: "Read the exact affine equation in the live formula bar — for instance °C = (°F − 32) × 5/9.", zh: "在实时公式栏查看精确仿射公式（如 °C = (°F − 32) × 5/9），确认先加减还是先乘除。" },
      { en: "Watch for the amber absolute-zero notice whenever a reading drops below 0 K (−273.15 °C or −459.67 °F).", zh: "若输入低于 0 K（−273.15 °C 或 −459.67 °F），界面会展示醒目的绝对零度边界提示。" },
      { en: "Click built-in checkpoints like −40, 0, 20, 37, 100, 180, or 200 in the reference table, or copy any of the four scale values.", zh: "点击速查表中的 −40、0、20、37、100、180、200 等常用刻度一键填入，或复制任意温标结果。" },
    ],
    useCases: [
      { en: "Setting metric ovens for American baking recipes: 350 °F = 176.67 °C, 375 °F = 190.56 °C, and 400 °F = 204.44 °C.", zh: "将美式烘焙食谱中的华氏烤箱温度换算为公制刻度：350 °F ≈ 176.67 °C，400 °F ≈ 204.44 °C。" },
      { en: "Checking fever and body-temperature readings across thermometers: 37 °C = 98.6 °F and 38.5 °C = 101.3 °F.", zh: "对照体温计读数，例如正常体温 37 °C = 98.6 °F、发烧阈值 38.5 °C = 101.3 °F。" },
      { en: "Interpreting international weather forecasts and winter cold snaps, including the exact −40 °C = −40 °F crossover point.", zh: "阅读跨国天气预报与寒潮预警，快速换算零下温度（如 −40 °C = −40 °F 唯一重合点）。" },
      { en: "Converting laboratory cryogenics and color-temperature references in Kelvin — such as 77 K liquid nitrogen (−196.15 °C) or 273.15 K freezing point.", zh: "换算实验室低温或热力学开尔文数据，如液氮沸点 77 K（−196.15 °C）或水冰点 273.15 K。" },
      { en: "Translating US HVAC, aerospace, and steam-table Rankine values (518.67 °R = 59 °F = 15 °C) into SI Kelvin.", zh: "将美国暖通、航空或蒸汽工程表中的兰氏度（如 518.67 °R = 59 °F = 15 °C）换算为 SI 开尔文。" },
    ],
    features: [
      { en: "All 4 standard thermal scales: Celsius (°C), Fahrenheit (°F), Kelvin (K), and Rankine (°R).", zh: "支持 4 种标准温标：摄氏度（°C）、华氏度（°F）、开尔文（K）、兰氏度（°R）。" },
      { en: "Direct pairwise affine formulas eliminate multi-step rounding artifacts (e.g. 0 K = 0 °R exact).", zh: "直连配对仿射公式消除多步舍入漂移（例如 0 K 严格等于 0 °R）。" },
      { en: "Non-blocking absolute-zero physical boundary warning below −273.15 °C / −459.67 °F / 0 K / 0 °R.", zh: "内置非阻塞绝对零度物理下限检测，低于 −273.15 °C / −459.67 °F / 0 K / 0 °R 自动提醒。" },
      { en: "Preloaded thermal reference table (−40, 0, 20, 37, 100, 180, 200) clickable to fill.", zh: "预设常用温度速查表（−40、0、20、37、100、180、200），点击即回填。" },
      { en: "Simultaneous 4-scale readout with decimal precision toggle (Auto, 2, 4, 6, 8) and one-click copy.", zh: "四温标同步矩阵实时联动，支持精度切换与一键复制结果。" },
      { en: "Shareable query links (?from=celsius&to=fahrenheit&v=180) computed offline in-browser.", zh: "支持可分享链接（?from=celsius&to=fahrenheit&v=180），纯前端离线运算。" },
    ],
    faq: [
      { q: { en: "At what exact point do Celsius and Fahrenheit read the same number?", zh: "摄氏度与华氏度在什么数值完全相等？" }, a: { en: "At −40 degrees. Setting C = F inside F = (C × 9/5) + 32 gives −4/5 C = 32, so −40 °C = −40 °F = 233.15 K = 419.67 °R. It is the only intersection between the two scales.", zh: "在 −40° 时完全相等。将 C = F 代入 F = C × 9/5 + 32 可解得 −40 °C = −40 °F（对应 233.15 K / 419.67 °R），这是两种温标的唯一交点。" } },
      { q: { en: "Why does 0 °C equal 273.15 K instead of 273 K?", zh: "为什么 0 °C 等于 273.15 K 而不是 273 K？" }, a: { en: "By SI definition, the offset between Celsius and Kelvin is exactly 273.15. Dropping the .15 introduces a 0.15 K error that violates exact thermodynamic reference points.", zh: "根据国际单位制定义，摄氏与开尔文的零点偏移严格为 273.15。省略小数部分会引入 0.15 K 的系统误差。" } },
      { q: { en: "What is the Rankine (°R) scale used for?", zh: "兰氏度（°R）主要用于哪些领域？" }, a: { en: "Rankine is the Fahrenheit counterpart to Kelvin: it starts at absolute zero (0 °R = 0 K) while keeping each degree equal in size to 1 °F. US mechanical, aerospace, and HVAC engineers still encounter Rankine in ideal-gas and heat-transfer equations.", zh: "兰氏度相当于华氏体系的“开尔文”：零点设在绝对零度（0 °R = 0 K），而每 1 °R 的温差与 1 °F 相同，常见于美国机械、航空与暖通热力学公式。" } },
      { q: { en: "What happens if I type a temperature below absolute zero, like −300 °C?", zh: "如果输入低于绝对零度的数值（例如 −300 °C）会怎样？" }, a: { en: "The workspace displays an amber physical-boundary notice reminding you that classical thermodynamic temperatures cannot drop below 0 K (−273.15 °C), while still keeping the mathematical conversion visible in case you are testing formulas.", zh: "界面会弹出醒目的琥珀色物理边界提示，提醒该值低于绝对零度（0 K / −273.15 °C），同时不阻断计算，仍保留数学换算结果便于公式核验。" } },
      { q: { en: "Why is a temperature difference of 10 °C equal to 18 °F rather than 50 °F?", zh: "为什么 10 °C 的温差等于 18 °F 而不是 50 °F？" }, a: { en: "An absolute reading of 10 °C equals 50 °F because of the +32 zero offset. A temperature interval (ΔT) cancels the offset, so Δ°F = Δ°C × 9/5 = 18 °F. Always distinguish point temperatures from temperature changes.", zh: "温度读数 10 °C 因包含 +32 零点偏移而等于 50 °F；而“温差 ΔT”在相减时会抵消零点偏移，仅按 9/5 比例换算，因此 10 °C 的温差等于 18 °F。" } },
      { q: { en: "How do I convert a 180 °C fanless baking recipe to Fahrenheit?", zh: "烘焙食谱里的 180 °C 对应多少华氏度？" }, a: { en: "Multiply 180 by 9/5 (= 324) and add 32 to get 356 °F (commonly rounded to 350 °F on US ovens). You can click the 180 °C row in the reference table above to verify immediately.", zh: "按 180 × 9/5 + 32 计算得精确值 356 °F（美式烤箱通常就近设为 350 °F）。可直接点击上方速查表中的 180 行一键验证。" } },
    ],
  },

  "speed-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "length-converter",
      "time-converter",
      "temperature-converter",
      "pressure-converter",
      "area-converter",
      "video-to-gif",
    ],
    formula: {
      expression: {
        en: "1 m/s = 3.6 km/h | 1 mph = 0.44704 m/s = 1.609344 km/h | 1 kn = 1.852 km/h | 1 ft/s = 0.3048 m/s | 1 Mach ≈ 340.29 m/s (sea level)",
        zh: "1 m/s = 3.6 km/h | 1 mph = 0.44704 m/s = 1.609344 km/h | 1 节 = 1.852 km/h | 1 ft/s = 0.3048 m/s | 1 马赫 ≈ 340.29 m/s（海平面标准）",
      },
      explanation: {
        en: "Velocity combines distance over elapsed time, so this engine routes every calculation through the SI meter per second (m/s). Highway, imperial, and marine factors (km/h, mph, ft/s, and knot) follow exact international distance definitions, while Mach uses the International Standard Atmosphere (ISA) dry-air sea-level speed of sound at 15 °C: 340.29 m/s.",
        zh: "速度是位移与时间的比值，本引擎统一以国际单位制米/秒（m/s）为中转基准。km/h、mph、ft/s 与节均遵循精确国际长度定义（零近似误差），而马赫采用国际标准大气（ISA）海平面 15 °C 干燥空气音速近似基准 340.29 m/s。",
      },
    },
    intro: {
      en: "Roadways, weather bulletins, wind tunnels, and cockpit displays each report velocity in a different scale. This browser-based speed calculator moves cleanly across six practical velocity scales — meter per second (m/s), kilometer per hour (km/h), mile per hour (mph), foot per second (ft/s), knot (kn), and sea-level standard Mach — without transmitting a single digit off your device.\n\nFive of the six scales share exact rational relationships anchored to the international meter and second. Multiplying m/s by 3.6 yields km/h because 3,600 seconds pass per hour across 1,000 meters per kilometer. On North American and British highways, 1 mph equals exactly 1.609344 km/h (0.44704 m/s), while ballistics and aerodynamics tables often use 1 ft/s = 0.3048 m/s. Pilots and sailors standardize on the knot: exactly 1 international nautical mile (1,852 meters) per hour, or 1.852 km/h, which aligns neatly with one arc-minute of latitude on navigational charts.\n\nMach behaves differently from the other five scales because it expresses a dimensionless ratio against local acoustic speed rather than a fixed velocity. In dry air, acoustic speed scales with the square root of absolute temperature: at sea level (15 °C, 288.15 K) the ISA standard figure is approximately 340.29 m/s (1,225.04 km/h or 761.21 mph), whereas in the −56.5 °C stratosphere at commercial jet cruise altitude it drops near 295 m/s. This workspace labels Mach explicitly with its 340.29 m/s sea-level reference so aerospace readers never confuse ground-level benchmarks with high-altitude true airspeed.",
      zh: "公路限速牌、气象风速通报、风洞实验与航空仪表各自采用不同的速度体系。本页面在浏览器本地覆盖 6 个高频实用速度单位——米/秒（m/s）、公里/小时（km/h）、英里/小时（mph）、英尺/秒（ft/s）、节（kn）以及海平面标准马赫（Mach），全程离线运算，无需服务器交互。\n\n前 5 个单位之间全部存在精确有理数关系：1 m/s 严格等于 3.6 km/h（来自 3,600 秒/小时 ÷ 1,000 米/公里）；英美公路常用的 1 mph 精确等于 1.609344 km/h（0.44704 m/s）；工程与弹道测试中常用的 1 ft/s 精确等于 0.3048 m/s；航空与航海通用的 1 节（kn）严格定义为每小时 1 国际海里（1,852 米），即 1.852 km/h，刚好对应海图上每小时 1 弧分纬度。\n\n马赫数与上述 5 个绝对速度单位不同，它是物体速率与当地音速的无量纲比值。干燥空气中的音速随绝对温度的平方根变化：在国际标准大气（ISA）海平面 15 °C 条件下约为 340.29 m/s（约 1,225.04 km/h 或 761.21 mph），而在万米平流层（−56.5 °C）则会降至约 295 m/s。本工具在界面标题、下拉菜单与公式中均清晰标注 340.29 m/s 海平面标准口径，避免将地面参考值与高空真空速混为一谈。",
    },
    howToSteps: [
      { en: "Key in a velocity inside the left input box, or overwrite the right output box to reverse-solve the original pace.", zh: "在左侧输入框键入速度，或直接改写右侧输出框反向求解原始速度。" },
      { en: "Choose any starting and ending scale among m/s, km/h, mph, ft/s, kn, and Mach; hit Swap to flip the direction.", zh: "在 m/s、km/h、mph、ft/s、kn 与 Mach 六个单位间自由配对，点击“交换”一键倒置方向。" },
      { en: "Check the formula strip directly underneath the summary to inspect the active multiplier or divisor.", zh: "查看摘要下方的实时公式条，核对当前换算对应的精确乘数或除数。" },
      { en: "Pick your preferred rounding depth (Auto, 2, 4, 6, or 8 decimal digits) for road estimates or telemetry sheets.", zh: "根据公路估算或遥测记录需求，在自动或 2/4/6/8 位小数之间切换显示精度。" },
      { en: "Tap a speed checkpoint (such as 30, 60, 100, or 120) from the quick lookup table, or copy the query link for collaborators.", zh: "点击速查表中的 30、60、100、120 等常用节点快速填入，或复制带参数的分享链接。" },
    ],
    useCases: [
      { en: "Reading rental-car dashboards abroad: 50 km/h urban zones equal 31.07 mph, 100 km/h equals 62.14 mph, and 120 km/h highway limits equal 74.56 mph.", zh: "海外自驾对照限速标识：城区 50 km/h ≈ 31.07 mph，100 km/h ≈ 62.14 mph，高速 120 km/h ≈ 74.56 mph。" },
      { en: "Decoding coastal gale warnings and aviation METAR bulletins: a 35-knot crosswind equals 64.82 km/h, 40.28 mph, or 18.01 m/s.", zh: "解读航海大风预警与航空 METAR 报文：35 节阵风折合 64.82 km/h、40.28 mph 或 18.01 m/s。" },
      { en: "Checking sports radar and projectile specifications: a 100 mph baseball fastball travels at 146.67 ft/s or 44.70 m/s.", zh: "核对体育测速雷达与射弹参数：100 mph 棒球速球约合 146.67 ft/s 或 44.70 m/s。" },
      { en: "Estimating standard sea-level supersonic thresholds: Mach 1 equals 340.29 m/s (1,225.04 km/h, 661.47 kn), and Mach 2 equals 2,450.09 km/h.", zh: "估算海平面标准音速与超音速参考值：1 马赫 = 340.29 m/s（1,225.04 km/h / 661.47 节），2 马赫 ≈ 2,450.09 km/h。" },
      { en: "Translating meteorology wind-tunnel airflow targets between 15 m/s (54 km/h) and imperial ft/s (49.21 ft/s) for lab reports.", zh: "在实验报告中将风洞流速 15 m/s（54 km/h）换算为英制 49.21 ft/s。" },
    ],
    features: [
      { en: "Six dedicated velocity scales: m/s, km/h, mph, ft/s, kn (knots), and Mach (sea-level 340.29 m/s).", zh: "覆盖 6 个实用速度单位：m/s、km/h、mph、ft/s、kn（节）与海平面标准 Mach（340.29 m/s）。" },
      { en: "Exact SI, imperial, and nautical definitions (1 kn = 1.852 km/h, 1 mph = 1.609344 km/h).", zh: "遵循精确 SI、英制与航海定义（1 节 = 1.852 km/h，1 mph = 1.609344 km/h）。" },
      { en: "Explicit ISA sea-level Mach reference badge displayed directly inside the workspace header.", zh: "工作区顶部明确标注 Mach 海平面标准音速参考口径（340.29 m/s），防止高空误读。" },
      { en: "Live two-way numeric inputs allow solving km/h → mph and mph → km/h simultaneously.", zh: "左右数值框双向实时同步，正算反推一屏完成。" },
      { en: "Ten built-in speed checkpoints (1 to 500) plus a six-unit side-by-side readout table.", zh: "内置 10 档常用速度速查节点（1–500）与全 6 单位同步换算矩阵。" },
      { en: "URL query sync (?from=kph&to=mph&v=100) with zero server calls or external tracking.", zh: "支持 URL 参数同步分享（?from=kph&to=mph&v=100），全程浏览器本地运算。" },
    ],
    faq: [
      { q: { en: "What exact constant links miles per hour to kilometers per hour?", zh: "英里/小时（mph）与公里/小时（km/h）的精确换算系数是多少？" }, a: { en: "Because the international statute mile equals exactly 1,609.344 meters, 1 mph equals exactly 1.609344 km/h (0.44704 m/s). Thus 60 mph is 96.56064 km/h and 100 km/h is roughly 62.1371 mph.", zh: "由于国际法定英里精确等于 1,609.344 米，1 mph 严格等于 1.609344 km/h（0.44704 m/s）。因此 60 mph = 96.56064 km/h，100 km/h ≈ 62.1371 mph。" } },
      { q: { en: "Why do pilots and mariners measure speed in knots instead of mph?", zh: "为什么航空与航海坚持用“节”而不用 mph？" }, a: { en: "One knot equals 1 international nautical mile (1,852 m) per hour, or exactly 1.852 km/h. Since one nautical mile approximates one arc-minute of Earth's latitude, plotting distance and heading on nautical charts becomes much simpler in knots.", zh: "1 节严格等于每小时 1 国际海里（1,852 米），即 1.852 km/h。因为 1 海里近似对应地球子午线 1 弧分纬度，用节测算航程与航向在海图和航图上非常直观。" } },
      { q: { en: "Why does this page note 340.29 m/s beside Mach?", zh: "为什么界面特意在马赫旁注明 340.29 m/s？" }, a: { en: "Mach is the ratio of an object's velocity to the local speed of sound, which falls as air gets colder at higher altitudes. To convert Mach into fixed units like km/h or knots, a reference condition is required; this tool adopts the International Standard Atmosphere (ISA) sea-level value of 340.29 m/s at 15 °C dry air.", zh: "马赫数是物体速度与当地音速的比值，音速会随高空气温下降而变小。将其换算为 km/h 或节必须指定参考大气条件，本工具统一采用国际标准大气（ISA）海平面 15 °C 干燥空气基准 340.29 m/s。" } },
      { q: { en: "How do I convert meters per second to km/h mentally?", zh: "如何快速心算米/秒（m/s）与公里/小时（km/h）的互转？" }, a: { en: "Multiply m/s by 3.6 to get km/h, or divide km/h by 3.6 to get m/s. For example, 10 m/s equals exactly 36 km/h, and 72 km/h equals exactly 20 m/s.", zh: "m/s 乘以 3.6 即得 km/h，km/h 除以 3.6 即得 m/s。例如 10 m/s = 36 km/h，72 km/h = 20 m/s。" } },
      { q: { en: "Does this speed tool calculate running pace in min/km or min/mile?", zh: "这个速度工具能直接算跑步配速（分/公里或分/英里）吗？" }, a: { en: "No. Running pace is the inverse of speed (time per unit distance), whereas this tool converts linear speed scales (distance per unit time: m/s, km/h, mph, ft/s, kn, and sea-level Mach). To find min/km from km/h, divide 60 by your km/h figure.", zh: "不包含。跑步配速是速度的倒数（单位距离耗时），本工具专注线性速度单位（m/s、km/h、mph、ft/s、kn 与海平面马赫）。若需由 km/h 推算分/公里，可直接用 60 除以 km/h 数值。" } },
      { q: { en: "How many feet per second equal 100 miles per hour?", zh: "100 英里/小时等于多少英尺/秒？" }, a: { en: "Since 1 mile = 5,280 feet and 1 hour = 3,600 seconds, 1 mph = 5,280 ÷ 3,600 = 22/15 ft/s (≈ 1.466667 ft/s). Therefore 100 mph equals 146.6667 ft/s.", zh: "按 1 英里 = 5,280 英尺、1 小时 = 3,600 秒折算，1 mph = 5,280 ÷ 3,600 = 22/15 ft/s（约 1.466667 ft/s），故 100 mph 约等于 146.6667 ft/s。" } },
    ],
  },

  "area-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "length-converter",
      "volume-converter",
      "pressure-converter",
      "energy-converter",
      "image-crop",
      "crop-pdf",
    ],
    formula: {
      expression: {
        en: "1 km² = 100 ha = 1,000,000 m² | 1 in² = 645.16 mm² | 1 ft² = 144 in² = 0.09290304 m² | 1 acre = 43,560 ft² = 4,046.8564224 m²",
        zh: "1 km² = 100 公顷 = 1,000,000 m² | 1 in² = 645.16 mm² | 1 ft² = 144 in² = 0.09290304 m² | 1 英亩 = 43,560 ft² = 4,046.8564224 m²",
      },
      explanation: {
        en: "Surface area scales as the square of linear length, so every factor in this workspace squares the exact 1959 NIST/SI linear definition against 1 square meter (m²): 1 in² = 0.0254² m² = 6.4516 × 10⁻⁴ m², 1 ft² = 0.3048² m² = 0.09290304 m², and 1 acre = 43,560 ft² = 4,046.8564224 m² exactly.",
        zh: "面积按长度的平方缩放，因此本工具中所有系数均基于 1959 NIST 与 SI 精确长度定义平方后换算至平方米（m²）：1 平方英寸 = 0.0254² m² = 645.16 mm²，1 平方英尺 = 0.3048² m² = 0.09290304 m²，1 英亩 = 43,560 ft² = 4,046.8564224 m²，均为精确有限小数。",
      },
    },
    intro: {
      en: "Measuring a PCB trace, pricing apartment floor plans, or auditing agricultural acreage all require squaring distances without dropping decimal precision. This client-side area converter handles nine international metric and imperial surface units — square millimeter (mm²), square centimeter (cm²), square meter (m²), square kilometer (km²), square inch (in²), square foot (ft²), square yard (yd²), acre, and hectare (ha) — directly inside your browser.\n\nBecause area is two-dimensional, linear multipliers square rapidly across orders of magnitude. While 1 meter contains 100 centimeters and 1,000 millimeters, 1 square meter holds 10,000 cm² and 1,000,000 mm². Likewise, 1 square kilometer equals 1,000,000 m², or exactly 100 hectares (where 1 ha is a 100 m × 100 m parcel). Across imperial construction and land records, 144 square inches form 1 square foot, 9 square feet form 1 square yard, and 43,560 square feet (4,840 square yards) form 1 international acre.\n\nSquaring truncated linear constants is the leading source of costly material-takeoff mistakes. Using 10.76 ft²/m² instead of the exact reciprocal 1 ÷ 0.09290304 (≈ 10.76391042 ft²/m²) understates a 2,500 m² warehouse roof by nearly 10 square feet of sheeting. Routing all nine units through exact double-precision square-meter factors — from 1 in² = 645.16 mm² for gasket and circuit cross-sections up to 1 acre = 0.40468564224 ha for property deeds — ensures accurate estimates from micro-parts to farmland.",
      zh: "无论是核算印刷电路板铜箔截面、核对住宅套内面积还是评估农田地块规模，面积换算都需要严格按平方比例运算。本工具在浏览器本地覆盖 9 个国际通用公制与英制面积单位——平方毫米（mm²）、平方厘米（cm²）、平方米（m²）、平方公里（km²）、平方英寸（in²）、平方英尺（ft²）、平方码（yd²）、英亩（acre）与公顷（ha）。\n\n由于面积是二维量，相邻长度级差在平方后会迅速放大：1 米等于 100 厘米、1,000 毫米，而 1 平方米等于 10,000 cm²、1,000,000 mm²；1 平方公里等于 100 公顷（1 公顷即 100 m × 100 m = 10,000 m²）。在英美建筑与土地体系中，1 平方英尺 = 144 平方英寸，1 平方码 = 9 平方英尺，1 国际英亩 = 43,560 平方英尺（4,840 平方码）。\n\n工程算量中最常见的偏差来自直接使用截断系数：例如用 10.76 ft²/m² 替代精确倒数 1 ÷ 0.09290304（约 10.76391042 ft²/m²），在 2,500 平方米厂房屋面估算中就会少算近 10 平方英尺材料。本页以精确平方米因子贯穿全部 9 个单位——小到 1 in² = 645.16 mm² 的垫片与线缆截面积，大到 1 英亩 = 0.40468564224 公顷的地块换算——均做到高精度无漂移。",
    },
    howToSteps: [
      { en: "Type a surface measurement in the left source box, or edit the right target box to back-solve the required span.", zh: "在左侧源框输入面积，或直接修改右侧目标框反推所需原始面积。" },
      { en: "Select any pair from the nine units (mm², cm², m², km², in², ft², yd², acre, ha) and press Swap whenever you want to invert direction.", zh: "在 mm²、cm²、m²、km²、in²、ft²、yd²、acre、ha 九个单位中任选组合，随时点击“交换”反转。" },
      { en: "Verify the exact squared ratio in the formula bar — such as mm² = in² × 645.16 or ft² = yd² × 9.", zh: "查看公式栏核对精确平方关系，例如 mm² = in² × 645.16 或 ft² = yd² × 9。" },
      { en: "Dial precision between Auto, 2, 4, 6, and 8 decimal digits to match engineering specs or real-estate listings.", zh: "按工程图纸或房产挂牌展示需要，自由切换自动或 2/4/6/8 位小数。" },
      { en: "Click any decimal preset row (0.1 to 1,000) to populate quickly, or grab any unit row directly from the 9-unit matrix.", zh: "点击 0.1 至 1,000 速查预设行一键回填，或从下方 9 单位同步矩阵中直接复制任意结果。" },
    ],
    useCases: [
      { en: "Translating international apartment listings: a 95 m² flat equals 1,022.57 ft², and a 2,400 ft² house equals 222.97 m².", zh: "对比海内外房产面积：95 m² 公寓约合 1,022.57 ft²，2,400 ft² 独栋约合 222.97 m²。" },
      { en: "Ordering carpet, turf, or paving tiles across imperial and metric catalogs: 50 yd² equals 450 ft² or 41.81 m².", zh: "跨公英制建材目录核算地毯、草皮或地砖用量：50 yd² = 450 ft² ≈ 41.81 m²。" },
      { en: "Checking mechanical seals, optical sensors, and PCB footprints between square inches and square millimeters (1.5 in² = 967.74 mm²).", zh: "核对机械密封圈、传感器芯片与电路板焊盘面积：1.5 in² 精确等于 967.74 mm²。" },
      { en: "Converting rural land parcels and solar-farm footprints between acres and hectares (25 acres = 10.1171 ha; 10 ha = 24.7105 acres).", zh: "在农林用地与光伏场站评估中互转英亩与公顷（25 英亩 ≈ 10.1171 公顷，10 公顷 ≈ 24.7105 英亩）。" },
      { en: "Mapping city parks or watershed basins from square kilometers into hectares and acres (1 km² = 100 ha ≈ 247.1054 acres).", zh: "将公园绿地或流域面积从平方公里换算为公顷与英亩（1 km² = 100 公顷 ≈ 247.1054 英亩）。" },
    ],
    features: [
      { en: "Nine verified surface units: mm², cm², m², km², in², ft², yd², acre, and hectare (ha).", zh: "内置 9 个常用面积单位：mm²、cm²、m²、km²、in²、ft²、yd²、acre 与 ha。" },
      { en: "Exact NIST squared constants (1 in² = 645.16 mm², 1 ft² = 0.09290304 m², 1 acre = 4,046.8564224 m²).", zh: "采用 NIST 精确平方系数（1 in² = 645.16 mm²，1 ft² = 0.09290304 m²，1 acre = 4,046.8564224 m²）。" },
      { en: "Parallel bidirectional editing keeps source and target boxes live without page reloads.", zh: "双向实时编辑，修改任意一侧立即联动刷新，零延迟无刷新。" },
      { en: "Simultaneous nine-unit grid compares micro-units (mm², in²) and land units (acre, ha) together.", zh: "9 单位同步对照矩阵同时呈现微尺度（mm²、in²）与地块尺度（acre、ha）。" },
      { en: "Ten clickable decimal checkpoints plus adjustable rounding (Auto, 2, 4, 6, or 8 places).", zh: "内置 10 档可点击常用面积对照表，并支持自动 / 2 / 4 / 6 / 8 位小数控制。" },
      { en: "Offline browser arithmetic with shareable query URLs (?from=sqm&to=sqft&v=100).", zh: "纯浏览器离线计算，支持带参数分享链接（?from=sqm&to=sqft&v=100）。" },
    ],
    faq: [
      { q: { en: "How many square millimeters are inside one square inch?", zh: "1 平方英寸精确等于多少平方毫米？" }, a: { en: "Exactly 645.16 mm². Since 1 inch is defined as exactly 25.4 mm, squaring 25.4 gives 25.4 × 25.4 = 645.16 mm² (or 6.4516 cm²) with zero rounding.", zh: "精确等于 645.16 mm²。因为 1 英寸严格定义为 25.4 毫米，平方后 25.4 × 25.4 = 645.16 mm²（即 6.4516 cm²），没有任何近似误差。" } },
      { q: { en: "How many square feet make one square meter and one acre?", zh: "1 平方米和 1 英亩分别等于多少平方英尺？" }, a: { en: "One square meter equals 1 ÷ 0.09290304 ≈ 10.7639104 ft². One international acre equals exactly 43,560 ft² (4,840 yd²), which is 4,046.8564224 m².", zh: "1 平方米等于 1 ÷ 0.09290304 ≈ 10.7639104 平方英尺；1 国际英亩精确等于 43,560 平方英尺（4,840 平方码），折合 4,046.8564224 平方米。" } },
      { q: { en: "Does this area converter include regional units like Chinese mu, Japanese tsubo, or square miles?", zh: "本面积换算器包含中国亩、日本坪或平方英里吗？" }, a: { en: "No. To keep the selector focused and unambiguous, this workspace covers the nine international SI, metric, and imperial units: mm², cm², m², km², in², ft², yd², acre, and ha. Regional cadastral units (whose legal definitions can vary across jurisdictions) are intentionally excluded.", zh: "不包含。为保证选项精炼且定义无地区歧义，本工具聚焦 9 个国际通用公制与英制面积单位（mm²、cm²、m²、km²、in²、ft²、yd²、acre、ha），未混入不同地区可能存在口径差异的传统地籍单位。" } },
      { q: { en: "What is the exact relationship between a hectare and a square kilometer?", zh: "公顷（ha）与平方公里（km²）是什么换算关系？" }, a: { en: "One hectare equals 10,000 m² (a 100 m × 100 m square), while 1 square kilometer equals 1,000,000 m² (1,000 m × 1,000 m). Therefore 1 km² equals exactly 100 hectares.", zh: "1 公顷 = 10,000 m²（100 m × 100 m），而 1 平方公里 = 1,000,000 m²（1,000 m × 1,000 m），因此 1 平方公里严格等于 100 公顷。" } },
      { q: { en: "Why does 1 square foot equal 144 square inches instead of 12?", zh: "为什么 1 平方英尺等于 144 平方英寸而不是 12？" }, a: { en: "Because both width and height scale by 12: a 1 ft × 1 ft tile spans 12 in × 12 in = 144 in². Similarly, 1 yd² spans 3 ft × 3 ft = 9 ft² = 1,296 in².", zh: "因为长和宽两个维度同时扩大 12 倍：1 英尺 × 1 英尺 = 12 英寸 × 12 英寸 = 144 平方英寸。同理，1 平方码 = 3 × 3 = 9 平方英尺。" } },
      { q: { en: "How many acres fit inside one hectare?", zh: "1 公顷约等于多少英亩？" }, a: { en: "Dividing 10,000 m² by 4,046.8564224 m² per acre yields approximately 2.4710538 acres. Conversely, 1 acre equals exactly 0.40468564224 hectares.", zh: "用 10,000 m² 除以 4,046.8564224 m²/英亩，可得 1 公顷 ≈ 2.4710538 英亩；反过来 1 英亩精确等于 0.40468564224 公顷。" } },
    ],
  },

  "volume-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "weight-converter",
      "length-converter",
      "temperature-converter",
      "data-storage-converter",
      "image-resize",
      "csv-viewer",
    ],
    formula: {
      expression: {
        en: "1 m³ = 1,000 L = 100,000 cL | 1 US gal = 3.785411784 L = 4 US qt = 8 US pt = 16 US cup = 128 US fl oz = 256 US tbsp = 768 US tsp",
        zh: "1 立方米 = 1,000 升 = 100,000 厘升 | 1 美制加仑 = 3.785411784 升 = 4 夸脱 = 8 品脱 = 16 杯 = 128 液量盎司 = 256 汤匙 = 768 茶匙",
      },
      explanation: {
        en: "Metric liquid capacities route through the liter (1 L = 1,000 mL = 100 cL = 0.001 m³). Every non-metric unit in this tool follows the exact NIST US customary liquid chain anchored to 1 US gallon = 231 in³ = 3.785411784 L, yielding exact fractions down to 1 US teaspoon = 1/768 US gallon (4.92892159375 mL).",
        zh: "公制容积以升（L）为中转基准（1 L = 1,000 mL = 100 cL = 0.001 m³）。本工具全部非公制单位均遵循 NIST 精确美制习惯液体换算链：1 美制加仑 = 231 立方英寸 = 3.785411784 升，逐级精确细分至 1 美制茶匙 = 1/768 加仑（4.92892159375 毫升）。",
      },
    },
    intro: {
      en: "ToolConv's volume converter handles eleven metric and US customary liquid capacity units — milliliter (mL), centiliter (cL), liter (L), cubic meter (m³), US gallon (US gal), US quart (US qt), US pint (US pt), US cup (US cup), US fluid ounce (US fl oz), US tablespoon (US tbsp), and US teaspoon (US tsp) — entirely inside your browser. Every dropdown option is labeled with its system so kitchen, beverage, and tank calculations never confuse US customary measures with UK imperial sizes.\n\nMetric volume connects directly to geometry: 1 cubic meter holds exactly 1,000 liters, 1 liter holds 100 centiliters (common on European wine and beverage bottles such as 75 cL = 750 mL) and 1,000 milliliters. The US customary liquid hierarchy divides cleanly by powers of two and three from the 231-cubic-inch gallon: 1 US gal = 4 US qt = 8 US pt = 16 US cups = 128 US fl oz = 256 US tbsp = 768 US tsp. Using the exact NIST factor 3.785411784 L/gal guarantees that 16 US cups add up to 1 US gallon and 48 US teaspoons equal 1 US cup with zero drift.\n\nThe most frequent liquid-conversion pitfall happens when readers assume a 'gallon' or 'pint' is universal worldwide. A UK imperial gallon is 4.54609 L — roughly 20.1% larger than a US customary gallon — and a UK pint is 568.26 mL compared to a US pint of 473.18 mL. Similarly, US nutrition labels sometimes round a 'legal cup' to 240 mL, whereas NIST customary recipes define 1 US cup as 236.5882365 mL (8 US fl oz). This converter strictly applies NIST US customary definitions and states them clearly on every line.",
      zh: "ToolConv 体积换算器在浏览器本地支持 11 个公制与美制习惯液体容积单位——毫升（mL）、厘升（cL）、升（L）、立方米（m³），以及美制加仑（US gal）、美制夸脱（US qt）、美制品脱（US pt）、美制杯（US cup）、美制液量盎司（US fl oz）、美制汤匙（US tbsp）与美制茶匙（US tsp）。所有美制选项均明确标注 US，防止烘焙、调酒或储罐计算时与英制液体体系混淆。\n\n公制容积与几何体积严格对应：1 立方米精确等于 1,000 升，1 升等于 100 厘升（常见于欧洲酒饮瓶身标注，如 75 cL = 750 mL）与 1,000 毫升。美制习惯液体体系从 231 立方英寸加仑逐级细分：1 美制加仑 = 4 夸脱 = 8 品脱 = 16 美制杯 = 128 液量盎司 = 256 汤匙 = 768 茶匙。基于 NIST 精确系数 3.785411784 L/US gal，16 杯严格凑满 1 加仑，48 茶匙严格等于 1 杯，无任何截断误差。\n\n容积换算最容易出错的地方在于把各国“加仑”或“品脱”混为一谈：英制加仑为 4.54609 升，比美制加仑大出约 20.1%；英制品脱为 568.26 毫升，远大于美制品脱的 473.18 毫升。此外，美国食品营养标签常用 240 mL 近似“法定杯”，而 NIST 习惯标准定义为 236.5882365 mL（8 美制液量盎司）。本页严格采用 NIST 美制习惯定义并在全界面明示。",
    },
    howToSteps: [
      { en: "Enter a liquid quantity in the From box, or edit the To box directly to scale a recipe backward from your container size.", zh: "在源数值框输入容积，或直接修改目标框数值按容器容量反向推算配料量。" },
      { en: "Pick any pair across metric (mL, cL, L, m³) and US customary (US gal, qt, pt, cup, fl oz, tbsp, tsp) units.", zh: "在公制（mL、cL、L、m³）与美制（US gal、qt、pt、cup、fl oz、tbsp、tsp）间任选起止单位。" },
      { en: "Check the live formula bar to confirm exact ratios such as 1 US cup = 16 US tbsp = 48 US tsp.", zh: "通过实时公式栏快速核对精确换算比例（如 1 美制杯 = 16 汤匙 = 48 茶匙）。" },
      { en: "Select Auto, 2, 4, 6, or 8 decimal places depending on whether you are pouring coffee or dosing lab solutions.", zh: "按厨房量杯估算或实验精密配液需求，切换自动或 2/4/6/8 位小数。" },
      { en: "Tap a row in the 10-value preset table or copy any line from the 11-unit simultaneous matrix.", zh: "点击 10 档常用数值对照表快速回填，或在 11 单位同步矩阵中一键复制任意结果。" },
    ],
    useCases: [
      { en: "Scaling US baking and sauce recipes into metric milliliters — e.g. 1.5 US cups milk = 354.88 mL and 2 US tbsp oil = 29.57 mL.", zh: "将美式烘焙与酱汁配方换算为毫升，例如 1.5 美制杯牛奶 = 354.88 mL、2 美制汤匙油 = 29.57 mL。" },
      { en: "Reading European beverage and spirits bottles labeled in centiliters (70 cL = 700 mL = 23.67 US fl oz; 75 cL = 750 mL).", zh: "换算欧洲红酒或烈酒瓶身常见的厘升标量，如 70 cL = 700 mL ≈ 23.67 美制液量盎司、75 cL = 750 mL。" },
      { en: "Converting aquarium, rainwater tank, or pool capacities from cubic meters to US gallons (1 m³ ≈ 264.172 US gal).", zh: "将水族箱、蓄水池或泳池的立方米容积换算为美制加仑（1 m³ ≈ 264.172 US gal）。" },
      { en: "Doubling or halving kitchen spoon measures across teaspoons, tablespoons, fluid ounces, and cups without mental-math slips.", zh: "翻倍或减半食谱用量时，在茶匙、汤匙、液量盎司与杯之间无误互转。" },
      { en: "Comparing US fuel prices per gallon against metric liter pricing (1 US gal = 3.7854 L) while traveling.", zh: "自驾出行时对照美制加仑油价与公制升单价（1 美制加仑 = 3.7854 升）。" },
    ],
    features: [
      { en: "11 verified liquid volume units: mL, cL, L, m³, plus US gal, qt, pt, cup, fl oz, tbsp, and tsp.", zh: "内置 11 个常用容积单位：mL、cL、L、m³ 及美制 gal、qt、pt、cup、fl oz、tbsp、tsp。" },
      { en: "NIST-exact US customary ratios down to 1 US fl oz = 29.5735295625 mL and 1 US tsp = 1/48 US cup.", zh: "严格遵循 NIST 美制精确比例（1 美制液量盎司 = 29.5735295625 mL，1 茶匙 = 1/48 杯）。" },
      { en: "Clear US customary vs Metric badges prevent silent UK/US gallon mix-ups.", zh: "清晰标注 US 与公制标签，避免误把英制加仑与美制加仑混算。" },
      { en: "Bidirectional editing, unit Swap, dynamic formula bar, and 10-step quick reference table.", zh: "支持双向实时输入、单位交换、实时公式栏与 10 档可点击常用数值表。" },
      { en: "Simultaneous 11-unit matrix lets you read spoons, cups, and liters in one glance.", zh: "11 单位同步矩阵同屏展示茶匙、汤匙、杯、毫升与升，无需反复切换。" },
      { en: "Shareable query parameters (?from=cup&to=ml&v=2) running 100% locally in your browser.", zh: "支持 ?from=cup&to=ml&v=2 可分享参数链接，纯本地运行零上传。" },
    ],
    faq: [
      { q: { en: "Are the gallon, pint, cup, and spoon units here US customary or UK imperial?", zh: "这里的加仑、品脱、杯和汤匙是美制还是英制？" }, a: { en: "Every non-metric unit in this converter is strictly US customary (labeled US gal, US qt, US pt, US cup, US fl oz, US tbsp, US tsp). UK imperial liquid units (such as the 4.54609 L imperial gallon) are not included in the dropdown to prevent accidental 20% recipe or tank errors.", zh: "本页全部非公制单位均为严格的美制习惯液体单位（已逐一标注 US）。下拉列表未混入英制加仑（4.54609 L），以避免产生约 20% 的误算风险。" } },
      { q: { en: "How many tablespoons and teaspoons are in 1 US cup?", zh: "1 美制杯等于多少汤匙和茶匙？" }, a: { en: "1 US cup equals exactly 8 US fluid ounces, 16 US tablespoons, or 48 US teaspoons — and 3 US teaspoons equal exactly 1 US tablespoon.", zh: "1 美制杯严格等于 8 美制液量盎司、16 美制汤匙或 48 美制茶匙；每 1 美制汤匙严格等于 3 美制茶匙。" } },
      { q: { en: "Why does 1 US cup convert to 236.588 mL instead of 240 mL?", zh: "为什么 1 美制杯换算结果是 236.588 毫升而不是 240 毫升？" }, a: { en: "NIST defines the US customary cup as 1/16 of a US gallon (3.785411784 L ÷ 16 = 0.2365882365 L = 236.5882365 mL). The 240 mL figure is a rounded 'US legal cup' used specifically on FDA nutrition labels, not the exact customary measuring chain.", zh: "NIST 将美制习惯杯精确定义为 1/16 美制加仑（3.785411784 L ÷ 16 = 236.5882365 mL）。240 mL 是美国食品营养标签使用的圆整“法定杯”，与美制加仑/夸脱/品脱体系不成整数倍关系。" } },
      { q: { en: "What is a centiliter (cL) and where is it used?", zh: "厘升（cL）是什么单位，常见于哪里？" }, a: { en: "One centiliter equals 0.01 liter, or 10 milliliters (100 cL = 1 L). It is widely printed on European wine, spirits, and cocktail specs — for example a 75 cL wine bottle holds 750 mL, and a 5 cL spirit shot holds 50 mL.", zh: "1 厘升 = 0.01 升 = 10 毫升（100 cL = 1 L），广泛用于欧洲红酒、烈酒与鸡尾酒配方，例如 75 cL 葡萄酒即 750 mL，5 cL 烈酒即 50 mL。" } },
      { q: { en: "How many liters fit inside one cubic meter?", zh: "1 立方米等于多少升？" }, a: { en: "Exactly 1,000 liters. Since 1 liter is defined as 1 cubic decimeter (10 cm × 10 cm × 10 cm = 1,000 cm³) and 1 meter equals 10 decimeters, 1 m³ = 10³ L = 1,000 L = 1,000,000 mL.", zh: "精确等于 1,000 升。因为 1 升定义为 1 立方分米（10 cm 立方），而 1 米 = 10 分米，因此 1 m³ = 1,000 L = 1,000,000 mL。" } },
      { q: { en: "Can I use this volume converter for dry ingredients like flour?", zh: "可以用这个体积换算器直接把面粉杯数转成克吗？" }, a: { en: "No — cups, liters, and milliliters measure volume, while grams measure mass. Converting volume to weight depends on ingredient density (water is ~1 g/mL, but all-purpose flour is ~0.53 g/mL). Use this tool for liquid volume conversions and the Weight Converter for mass.", zh: "不能直接换算。杯与毫升属于体积，克属于质量，二者换算依赖食材密度（水约 1 g/mL，中筋面粉仅约 0.53 g/mL）。本页用于容积换算，质量换算请使用重量换算器。" } },
    ],
  },

  "time-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "speed-converter",
      "length-converter",
      "data-storage-converter",
      "energy-converter",
      "jwt-decoder",
      "json-formatter-validator",
    ],
    formula: {
      expression: {
        en: "1 s = 1,000 ms | 1 min = 60 s | 1 h = 3,600 s | 1 d = 86,400 s | 1 wk = 604,800 s | 1 avg Gregorian yr = 365.2425 d = 31,556,952 s (12 mo)",
        zh: "1 秒 = 1,000 毫秒 | 1 分 = 60 秒 | 1 小时 = 3,600 秒 | 1 天 = 86,400 秒 | 1 周 = 604,800 秒 | 1 平均格里高利年 = 365.2425 天 = 31,556,952 秒（12 个月）",
      },
      explanation: {
        en: "Every duration routes through the SI base second (s): milliseconds (0.001 s), minutes (60 s), hours (3,600 s), days (86,400 s), and weeks (604,800 s) use exact integer factors. Because real calendar months vary from 28 to 31 days and leap years add an extra day, months and years here follow the exact average Gregorian calendar year: 365.2425 days = 31,556,952 s, with 1 average month = 1/12 year = 2,629,746 s (30.436875 days).",
        zh: "全部时长以国际单位制基本单位“秒（s）”中转：毫秒（0.001 s）、分钟（60 s）、小时（3,600 s）、天（86,400 s）与周（604,800 s）均为精确整数倍率。由于真实日历月份含 28–31 天且存在闰年，本工具的“月”与“年”统一采用精确平均格里高利历口径：1 年 = 365.2425 天 = 31,556,952 秒，1 平均月 = 1/12 年 = 2,629,746 秒（30.436875 天）。",
      },
    },
    intro: {
      en: "Debugging JWT expirations, tuning API timeouts, estimating sprint capacity, and planning multi-year service SLAs all require jumping smoothly between sub-second spans and calendar intervals. This local duration converter spans eight practical time units — millisecond (ms), second (s), minute (min), hour (h), day (d), week (wk), average Gregorian month (mo), and average Gregorian year (yr) — entirely within browser memory.\n\nFrom milliseconds through weeks, every ratio is fixed by exact SI and civil definitions: 1,000 ms equal 1 s, 60 s equal 1 min, 60 min equal 1 h (3,600 s), 24 h equal 1 day (86,400 s), and 7 days equal 1 week (604,800 s). Software engineers routinely rely on these exact products when configuring Redis TTLs, HTTP Cache-Control max-age headers, or browser timer intervals without introducing off-by-one arithmetic mistakes.\n\nLarger calendar spans require an explicit averaging rule because no single calendar month lasts the same number of days and leap years recur 97 times every 400 years under the Gregorian cycle. Rather than using a rough 30-day month or 365-day year that drifts out of sync over multi-year projections, this tool anchors 1 year to the exact Gregorian average of 365.2425 days (31,556,952 seconds) and 1 month to 1/12 of that year (30.436875 days, or 2,629,746 seconds) — and displays that convention clearly in the header and formula bar.",
      zh: "排查 JWT 令牌有效期、配置接口超时、排期迭代工时或核算多年服务 SLA 时，经常需要在毫秒级响应与天/周/年等长周期之间频繁换算。本工具在浏览器本地覆盖 8 个高频时长单位——毫秒（ms）、秒（s）、分钟（min）、小时（h）、天（d）、周（wk）、平均格里高利月（mo）与平均格里高利年（yr）。\n\n从毫秒到周，所有换算倍率均为精确定义：1 秒 = 1,000 毫秒，1 分钟 = 60 秒，1 小时 = 3,600 秒，1 天 = 86,400 秒，1 周 = 604,800 秒。开发者在设置 Redis TTL、HTTP Cache-Control max-age 或前端定时器间隔时，可以直接通过精确换算避免少乘一个 60 或 1000。\n\n跨越月与年时则必须明确平均口径，因为自然月介于 28 至 31 天之间，且公历每 400 年有 97 个闰年。与其采用容易随年限累积误差的“30 天/月”或“365 天/年”粗略估算，本页将 1 年精确锚定为格里高利历平均值 365.2425 天（31,556,952 秒），1 平均月严格取其 1/12（30.436875 天 = 2,629,746 秒），并在顶部徽章与公式区透明标注。",
    },
    howToSteps: [
      { en: "Enter any duration inside the From input, or edit the To box directly to back-calculate how many hours or milliseconds meet a target budget.", zh: "在源框输入时长，或直接编辑目标框反推达成目标周期所需的小时或毫秒数。" },
      { en: "Pick any pair across ms, s, min, h, d, wk, mo, and yr, and click Swap whenever you want to invert the units.", zh: "在 ms、s、min、h、d、wk、mo、yr 八个单位中自由搭配，点击“交换”一键倒置。" },
      { en: "Check the formula banner to verify exact products (such as 86,400 s/day) or Gregorian calendar averages.", zh: "查看公式栏确认精确倍率（如 86,400 秒/天）或格里高利历平均换算关系。" },
      { en: "Toggle decimal output across Auto, 2, 4, 6, or 8 places for clean Cache-Control integers or fractional day ratios.", zh: "按接口配置整数或项目天数小数需求，在自动或 2/4/6/8 位精度间切换。" },
      { en: "Click quick rows like 12, 24, 60, 168, 365, 1000, or 3600 to preload common intervals, or share the ?from=&to=&v= link.", zh: "点击 12、24、60、168、365、1000、3600 等常用节点快速填入，或复制带参数的分享链接。" },
    ],
    useCases: [
      { en: "Configuring HTTP Cache-Control max-age and JWT expiry claims: 7 days = 604,800 s, 24 hours = 86,400 s, and 30 days = 2,592,000 s.", zh: "配置 HTTP Cache-Control max-age 与 JWT 过期时间：7 天 = 604,800 秒，24 小时 = 86,400 秒，30 天 = 2,592,000 秒。" },
      { en: "Translating JavaScript timer delays and API latency budgets: 2,500 ms = 2.5 s, 90,000 ms = 1.5 min, and 3,600,000 ms = 1 h.", zh: "换算前端定时器与 API 超时阈值：2,500 ms = 2.5 s，90,000 ms = 1.5 min，3,600,000 ms = 1 h。" },
      { en: "Converting workweek and SLA uptime targets: 168 hours = 1 week, and 99.9% annual uptime allows roughly 8.766 hours (525.95 minutes) of downtime per average Gregorian year.", zh: "核算运维 SLA 可用性指标：168 小时 = 1 周，99.9% 年可用性在一个平均格里高利年内对应约 8.766 小时（525.95 分钟）停机预算。" },
      { en: "Estimating billing cycles and subscription renewals across weeks, average months (30.4369 days), and years (52.1775 weeks).", zh: "估算跨周、平均月（30.4369 天）与平均年（52.1775 周）的订阅计费与项目周期。" },
      { en: "Checking audio, video, and animation frame durations — for instance 1,000 ms = 1 s or 15 minutes = 900,000 ms.", zh: "核对音视频与动画时间轴时长，例如 1,000 ms = 1 秒、15 分钟 = 900,000 毫秒。" },
    ],
    features: [
      { en: "Covers 8 core time units: ms, s, min, h, d, wk, average Gregorian month, and average Gregorian year.", zh: "支持 8 个核心时间单位：ms、s、min、h、d、wk、平均格里高利月与平均格里高利年。" },
      { en: "Exact integer chains from milliseconds to weeks (1 d = 86,400 s, 1 wk = 604,800 s, 1 s = 1,000 ms).", zh: "毫秒至周全部采用精确整数倍率（1 天 = 86,400 秒，1 周 = 604,800 秒，1 秒 = 1,000 毫秒）。" },
      { en: "Transparent Gregorian calendar average (365.2425 days/yr; 1 mo = 1/12 yr) stated in the workspace badge.", zh: "工作区顶部明确标注格里高利平均年（365.2425 天，1 月 = 1/12 年），口径透明。" },
      { en: "Bidirectional editing lets you solve hours → seconds or seconds → days in real time.", zh: "支持双向实时编辑，随时在正算与反推之间无缝切换。" },
      { en: "Ten developer-friendly quick rows (1, 5, 12, 24, 30, 60, 168, 365, 1000, 3600) plus an 8-unit matrix.", zh: "内置 10 档高频时长速查节点（1–3600）与全 8 单位同步换算矩阵。" },
      { en: "100% browser-side execution with shareable query links (?from=day&to=s&v=7).", zh: "纯浏览器端本地计算，支持可分享链接（?from=day&to=s&v=7）。" },
    ],
    faq: [
      { q: { en: "Why does 1 year equal 365.2425 days (31,556,952 seconds) here instead of 365 days?", zh: "为什么这里的 1 年是 365.2425 天（31,556,952 秒）而不是 365 天？" }, a: { en: "Under the Gregorian calendar, 97 of every 400 years are leap years (divisible by 4, except century years unless divisible by 400). That produces an exact 400-year mean of 365 + 97/400 = 365.2425 days = 31,556,952 seconds, avoiding leap-year drift over multi-year spans.", zh: "公历每 400 年包含 97 个闰年（四年一闰、百年不闰、四百年再闰），精确平均值为 365 + 97/400 = 365.2425 天 = 31,556,952 秒，适合跨多年估算并减少闰年漂移。" } },
      { q: { en: "How many days and seconds are in one average month in this converter?", zh: "本换算器中 1 个平均月等于多少天和多少秒？" }, a: { en: "One average month is defined as exactly 1/12 of an average Gregorian year: 31,556,952 ÷ 12 = 2,629,746 seconds, or exactly 30.436875 days. Exact calendar-date differences (e.g. February vs July) should use calendar date arithmetic.", zh: "本页将 1 平均月精确定义为平均格里高利年的 1/12：31,556,952 ÷ 12 = 2,629,746 秒，即 30.436875 天。若需精确计算某两个自然日之间的天数，应按具体日历日期相减。" } },
      { q: { en: "Does this time converter include nanoseconds, microseconds, or a Julian year toggle?", zh: "本时间换算器包含纳秒、微秒或儒略年切换选项吗？" }, a: { en: "No. This streamlined 8-unit converter focuses on milliseconds (ms) through average Gregorian years (yr) without extra sub-millisecond or astronomical-year toggles, keeping everyday engineering and scheduling lookups fast and unambiguous.", zh: "不包含。本页精简聚焦毫秒（ms）到平均格里高利年（yr）的 8 个最常用时间单位，不设纳秒/微秒或天文儒略年开关，确保工程配置与日常排期直观高效。" } },
      { q: { en: "How many milliseconds are in one hour and one day?", zh: "1 小时和 1 天分别等于多少毫秒？" }, a: { en: "One hour equals 3,600 × 1,000 = 3,600,000 milliseconds. One day equals 86,400 × 1,000 = 86,400,000 milliseconds — useful when working with JavaScript Date timestamps.", zh: "1 小时 = 3,600 × 1,000 = 3,600,000 毫秒；1 天 = 86,400 × 1,000 = 86,400,000 毫秒，在处理 JavaScript 毫秒时间戳时非常常用。" } },
      { q: { en: "How many seconds are in a week for cache expiration headers?", zh: "设置缓存过期时间时，1 周等于多少秒？" }, a: { en: "Exactly 604,800 seconds (7 days × 24 hours × 3,600 seconds). Setting Cache-Control: max-age=604800 caches a response for one full week.", zh: "精确等于 604,800 秒（7 × 24 × 3,600）。在 HTTP 响应头设置 Cache-Control: max-age=604800 即可精确缓存整整一周。" } },
      { q: { en: "Does this converter account for leap seconds or daylight saving time?", zh: "这里的换算会考虑闰秒或夏令时吗？" }, a: { en: "No. Standard unit conversion treats every minute as 60 seconds and every day as 24 hours (86,400 seconds), independent of local timezone transitions or occasional UTC leap seconds.", zh: "不会。物理与工程时长换算固定按 1 分 = 60 秒、1 天 = 24 小时（86,400 秒）计算，不受地区夏令时拨表或偶发 UTC 闰秒影响。" } },
    ],
  },

  "data-storage-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "length-converter",
      "weight-converter",
      "volume-converter",
      "temperature-converter",
      "image-compress",
      "compress-pdf",
      "json-formatter-validator",
      "csv-viewer",
    ],
    formula: {
      expression: {
        en: "1 B = 8 b | SI (base 1000): 1 KB = 10³ B, 1 GB = 10⁹ B, 1 PB = 10¹⁵ B | IEC (base 1024): 1 KiB = 2¹⁰ B, 1 GiB = 2³⁰ B, 1 PiB = 2⁵⁰ B",
        zh: "1 B = 8 b | SI（1000 进制）：1 KB = 10³ B，1 GB = 10⁹ B，1 PB = 10¹⁵ B | IEC（1024 进制）：1 KiB = 2¹⁰ B，1 GiB = 2³⁰ B，1 PiB = 2⁵⁰ B",
      },
      explanation: {
        en: "Every unit converts through exact byte counts: bytes = value × factor_source, then target = bytes ÷ factor_target. Decimal SI prefixes (KB, MB, GB, TB, PB) multiply strictly by powers of 1,000, whereas binary IEC prefixes (KiB, MiB, GiB, TiB, PiB) multiply strictly by powers of 1,024 — keeping 1 PiB (2⁵⁰ = 1,125,899,906,842,624 bytes) exact inside IEEE 754 safe integers.",
        zh: "全部 12 个单位以精确字节数（Byte）为统一基准换算。十进制 SI 前缀（KB、MB、GB、TB、PB）严格按 1,000 的幂递增，二进制 IEC 前缀（KiB、MiB、GiB、TiB、PiB）严格按 1,024 的幂递增，最高至 1 PiB（2⁵⁰ = 1,125,899,906,842,624 字节）仍完全处于 IEEE 754 安全整数范围内无损计算。",
      },
    },
    intro: {
      en: "ToolConv's data storage converter translates across twelve exact digital capacity units — bit (b), Byte (B), five SI decimal units (KB, MB, GB, TB, PB in powers of 1,000), and five IEC binary units (KiB, MiB, GiB, TiB, PiB in powers of 1,024) — directly inside your browser. By pairing GB and GiB side by side by default and tagging every row with an explicit SI or IEC badge, it resolves the #1 source of confusion in disk sizing, cloud billing, and memory allocation.\n\nWhy does a brand-new 1 TB NVMe drive show only 931.32 GB in Windows Explorer? Hardware vendors and cloud object stores (like S3) measure storage with SI decimal prefixes where 1 TB = 1,000⁴ = 1,000,000,000,000 bytes. Windows and many Linux utilities, however, divide by binary powers of 1,024 (1 GiB = 1,073,741,824 bytes) while still displaying the label 'GB'. Dividing 10¹² bytes by 2³⁰ gives 931.3226 GiB — nothing is missing on the drive, only the base convention differs. At petabyte scale, the gap widens dramatically: 1 PiB is 12.59% larger than 1 PB.\n\nBits and bytes create a second frequent pitfall when estimating transfer budgets or storage footprints. Because 1 Byte equals exactly 8 bits, a 100 MB archive contains 800,000,000 bits, whereas 100 MiB contains 838,860,800 bits. This workspace keeps standard large byte integers readable (for example 1 TB = 1,000,000,000,000 B instead of abrupt scientific notation), offers clickable binary/decimal presets (1, 8, 16, 64, 128, 256, 512, 1000, 1024), and lets you copy or share any exact conversion link.",
      zh: "ToolConv 数据存储换算器在浏览器本地支持 12 个精确数字容量单位——比特（b）、字节（B）、5 个 SI 十进制单位（KB、MB、GB、TB、PB，按 1,000 进制）与 5 个 IEC 二进制单位（KiB、MiB、GiB、TiB、PiB，按 1,024 进制）。默认直接呈现 GB 与 GiB 对照，并为每个单位标注 SI / IEC 标签，彻底厘清硬盘标称容量、云存储账单与内存容量之间的进制差异。\n\n为什么标称 1 TB 的固态硬盘在 Windows 里只显示 931.32 GB？硬盘厂商与主流云对象存储（如 S3）遵循国际单位制十进制标准，1 TB = 10¹² = 1,000,000,000,000 字节；而 Windows 与许多系统工具按 1,024 进制（1 GiB = 2³⁰ 字节）计算却沿用“GB”字样，10¹² ÷ 2³⁰ 恰好约等于 931.3226 GiB——硬盘并未缩水，只是底数约定不同。到了 PB 级别，这一差距会进一步放大到 12.59%（1 PiB ≈ 1.1259 PB）。\n\n在评估下载体积与文件大小时，比特（b）与字节（B）的 8 倍关系也常引发误判：1 Byte 严格等于 8 bits，因此 100 MB 文件包含 8 亿比特，而 100 MiB 包含 8.388608 亿比特。本工具对 1 TB 级别的大字节数保持千分位直读（避免过早切换科学计数法），内置 1、8、16、64、128、256、512、1000、1024 常用数值速查表，并支持一键复制与链接分享。",
    },
    howToSteps: [
      { en: "Type a capacity in the From box, or enter your target OS/cloud quota in the To box to solve backward.", zh: "在源数值框输入容量数值，或在目标框输入系统/云盘配额进行反向换算。" },
      { en: "Pick any pair across bits (b), bytes (B), SI decimal (KB–PB), and IEC binary (KiB–PiB) units.", zh: "在比特（b）、字节（B）、SI 十进制（KB–PB）与 IEC 二进制（KiB–PiB）间自由选择单位对。" },
      { en: "Verify the exact power-of-1000 or power-of-1024 divisor shown in the live formula bar.", zh: "查看实时公式栏，确认当前换算是按 1,000 进制还是 1,024 进制执行。" },
      { en: "Pick Auto, 2, 4, 6, or 8 decimals to inspect either crisp storage quotes or exact byte-level fractions.", zh: "切换自动 / 2 / 4 / 6 / 8 位小数，按需获取简洁容量估值或精细小数。" },
      { en: "Click presets like 64, 256, 512, 1000, or 1024 in the reference table, or copy any value from the 12-unit matrix.", zh: "点击 64、256、512、1000、1024 等速查预设行，或在 12 单位全矩阵中一键复制。" },
    ],
    useCases: [
      { en: "Verifying usable disk capacity before provisioning servers: 1 TB (SI) = 931.3226 GiB (IEC) and 4 TB = 3.638 TiB.", zh: "服务器装机前核对实际可用磁盘容量：1 TB（SI）= 931.3226 GiB（IEC），4 TB ≈ 3.638 TiB。" },
      { en: "Reconciling cloud block-storage bills (priced in GiB) against object-storage or CDN invoices (priced in decimal GB).", zh: "核对云平台账单差异，将按 GiB 计费的块存储卷与按十进制 GB 计费的对象存储/流量账单统一口径。" },
      { en: "Calculating exact payload sizes in bits and bytes for download budgets (e.g. 500 MB file = 4,000,000,000 bits).", zh: "计算文件传输的比特与字节总量，例如 500 MB 压缩包折合 4,000,000,000 比特。" },
      { en: "Translating Kubernetes memory limits (512 MiB = 536.87 MB; 16 GiB = 17.1799 GB) into human-readable decimal figures.", zh: "将 Kubernetes 内存配额（512 MiB = 536.87 MB，16 GiB ≈ 17.1799 GB）换算为十进制容量做容量规划。" },
      { en: "Sizing enterprise data lakes and backup archives at petabyte scale where 1 PiB = 1.1259 PB (125.9 TB difference).", zh: "在数据湖与冷备归档规划中精确换算 PB 与 PiB（1 PiB = 1.1259 PB，差值高达 125.9 TB）。" },
    ],
    features: [
      { en: "12 storage units: bit (b), Byte (B), SI decimal KB–PB (1000ⁿ), and IEC binary KiB–PiB (1024ⁿ).", zh: "完整支持 12 个单位：bit、Byte、SI 十进制 KB–PB（1000ⁿ）与 IEC 二进制 KiB–PiB（1024ⁿ）。" },
      { en: "Explicit SI (1000) vs IEC (1024) labels on every dropdown item and matrix row.", zh: "下拉列表与全单位矩阵逐行标注 SI（1000）与 IEC（1024）标准，杜绝歧义。" },
      { en: "Exact integer arithmetic up to 1 PiB (1,125,899,906,842,624 bytes) with readable grouping.", zh: "最高至 1 PiB（1,125,899,906,842,624 字节）保持精确整数换算与易读千分位显示。" },
      { en: "Bidirectional editing, live formula readout, and 9-step binary/decimal preset table.", zh: "支持双向实时编辑、动态公式显示与 9 档二进制/十进制常用数值表。" },
      { en: "Simultaneous 12-unit matrix shows bits, bytes, SI, and IEC side by side with one-click copy.", zh: "12 单位同步矩阵同屏对比比特、字节、SI 与 IEC，支持一键设为目标或复制。" },
      { en: "Shareable URL state (?from=tb&to=gib&v=1) computed locally in your browser with zero uploads.", zh: "支持 ?from=tb&to=gib&v=1 链接分享，纯浏览器本地运算不发起任何网络请求。" },
    ],
    faq: [
      { q: { en: "Why does my 1 TB hard drive show around 931 GB on Windows?", zh: "为什么 1 TB 硬盘在 Windows 里只显示约 931 GB？" }, a: { en: "Storage makers advertise decimal terabytes (1 TB = 1,000,000,000,000 bytes), while Windows reports binary gibibytes (1 GiB = 1,073,741,824 bytes) using the old 'GB' label. Dividing 10¹² by 2³⁰ equals 931.3226 GiB — all bytes are present.", zh: "硬盘厂商按十进制标称（1 TB = 10¹² 字节），而 Windows 按二进制 GiB（2³⁰ 字节）换算却仍显示“GB”。10¹² ÷ 2³⁰ ≈ 931.3226 GiB，实际字节数分毫不差。" } },
      { q: { en: "What is the exact difference between KB and KiB, or PB and PiB?", zh: "KB 与 KiB、PB 与 PiB 的精确差异是多少？" }, a: { en: "SI decimal prefixes advance by 1,000 per step (1 KB = 1,000 B; 1 PB = 10¹⁵ B), whereas IEC binary prefixes advance by 1,024 per step (1 KiB = 1,024 B; 1 PiB = 2⁵⁰ B). The gap grows from 2.4% at KB/KiB to 7.37% at GB/GiB and 12.59% at PB/PiB.", zh: "SI 十进制前缀每级乘以 1,000（1 KB = 1,000 B，1 PB = 10¹⁵ B）；IEC 二进制前缀每级乘以 1,024（1 KiB = 1,024 B，1 PiB = 2⁵⁰ B）。两者差距从 KB/KiB 的 2.4% 扩大到 GB/GiB 的 7.37%，到 PB/PiB 时高达 12.59%。" } },
      { q: { en: "How many bits are in a byte, and why does that matter for downloads?", zh: "1 字节等于多少比特，下载测速时为何要除以 8？" }, a: { en: "One byte equals exactly 8 bits (1 B = 8 b). Network speeds are usually quoted in megabits or gigabits per second, while file sizes are measured in bytes. Converting a file's MB size into bits (× 8,000,000) lets you estimate minimum transfer duration accurately.", zh: "1 字节严格等于 8 比特（1 B = 8 b）。宽带带宽通常以比特/秒（Mbps/Gbps）计，而文件大小以字节（MB/GB）计，换算下载耗时需先统一到比特或字节。" } },
      { q: { en: "Does this converter include network-rate units like Mbps or Gbps?", zh: "本换算器包含 Mbps、Gbps 这类网络速率单位吗？" }, a: { en: "No. This tool focuses specifically on data capacity across 12 units: bit (b), Byte (B), KB–PB (SI), and KiB–PiB (IEC). To estimate transfer time, convert your file size to bits or bytes here and divide by your connection speed.", zh: "不包含。本页聚焦 12 个数据容量单位（b、B、KB–PB 与 KiB–PiB）。如需估算传输时间，可先在此将文件大小换算为比特或字节，再除以链路带宽。" } },
      { q: { en: "Why do RAM sticks use 1024-based capacities while SSDs use 1000-based capacities?", zh: "为什么内存条按 1024 进制制造而固态硬盘按 1000 进制标称？" }, a: { en: "DRAM chips are addressed by binary rows and columns, so a 16 GB DIMM physically holds 16 GiB (16 × 2³⁰ bytes). Flash and spinning-disk vendors follow the SI standard adopted by JEDEC and storage trade associations, selling decimal GB and TB.", zh: "内存芯片按二进制地址线寻址，物理容量天然是 2 的幂（16 GB 内存条实为 16 GiB）；而固态硬盘与机械硬盘厂商遵循 SI 十进制标称惯例（1000 的幂）。" } },
      { q: { en: "How many bytes are in 1 MiB versus 1 MB?", zh: "1 MiB 和 1 MB 分别等于多少字节？" }, a: { en: "1 MiB (mebibyte) equals 1,024 × 1,024 = 1,048,576 bytes exactly. 1 MB (megabyte) equals 1,000 × 1,000 = 1,000,000 bytes exactly — a difference of 48,576 bytes (4.86%).", zh: "1 MiB 严格等于 1,024 × 1,024 = 1,048,576 字节；1 MB 严格等于 1,000 × 1,000 = 1,000,000 字节，两者相差 48,576 字节（约 4.86%）。" } },
    ],
  },

  "pressure-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "area-converter",
      "weight-converter",
      "temperature-converter",
      "energy-converter",
      "length-converter",
      "speed-converter",
    ],
    formula: {
      expression: {
        en: "1 bar = 1,000 mbar (hPa) = 100 kPa = 100,000 Pa | 1 atm = 101,325 Pa = 760 Torr | 1 psi ≈ 6,894.7573 Pa | 1 mmHg = 133.322387415 Pa",
        zh: "1 bar = 1,000 mbar（hPa）= 100 kPa = 100,000 Pa | 1 atm = 101,325 Pa = 760 Torr | 1 psi ≈ 6,894.7573 Pa | 1 mmHg = 133.322387415 Pa",
      },
      explanation: {
        en: "Every pressure scale resolves through the SI pascal (1 Pa = 1 N/m²). Exact decimal factors govern Pa, kPa, MPa, mbar (identical to hPa = 100 Pa), and bar (100,000 Pa); standard atmosphere is fixed at 101,325 Pa, Torr is defined as exactly 101,325 ÷ 760 Pa, conventional mmHg follows NIST SP 811 at 133.322387415 Pa, and psi is computed directly from (0.45359237 × 9.80665) ÷ 0.0254² Pa.",
        zh: "全部 9 个压力单位以国际单位制帕斯卡（1 Pa = 1 N/m²）为基准中转：Pa、kPa、MPa、mbar（与气象百帕 hPa 严格相等，100 Pa）及 bar（100,000 Pa）均为十进制精确值；标准大气压固定为 101,325 Pa，托（Torr）精确为 101,325 ÷ 760 Pa，毫米汞柱遵循 NIST SP 811 约定值 133.322387415 Pa，PSI 由 (0.45359237 × 9.80665) ÷ 0.0254² 精确推算。",
      },
    },
    intro: {
      en: "Tire gauges read in psi or bar, synoptic weather maps plot isobars in millibars (hPa), sphygmomanometers report mmHg, vacuum chambers specify Torr, and hydraulic catalogs list MPa. This in-browser pressure calculator unifies nine widely used stress and fluid-pressure scales — pascal (Pa), kilopascal (kPa), megapascal (MPa), millibar / hectopascal (mbar), bar, pound per square inch (psi), standard atmosphere (atm), millimeter of mercury (mmHg), and Torr — with NIST and SI definitions.\n\nIn the International System, pressure is force divided by area (1 Pa = 1 N/m²). Because 1 pascal is tiny (roughly the weight of a dollar bill resting flat on a table), engineers work with kilopascals (1,000 Pa), megapascals (1,000,000 Pa), or bars (100,000 Pa = 0.1 MPa). Meteorologists favor millibars because 1 mbar equals exactly 1 hectopascal (100 Pa), putting standard sea-level pressure at a clean 1,013.25 mbar (1 atm = 101,325 Pa).\n\nHigh-vacuum labs and clinical monitors also reveal a subtle metrology distinction rarely explained by generic calculators: Torr and mmHg are nearly — but not strictly — identical. One Torr is defined mathematically as exactly 1/760 of a standard atmosphere (101,325 ÷ 760 ≈ 133.32236842 Pa), whereas the conventional millimeter of mercury (mmHg) at 0 °C equals 133.322387415 Pa under NIST SP 811 — a tiny 0.000014% gap that matters in precision vacuum instrumentation. Keeping both units distinct alongside psi, bar, and MPa gives engineers clean, transparent numbers without silent rounding.",
      zh: "汽车胎压表常用 PSI 或 bar，天气气压图常用毫巴（mbar / hPa），血压计沿用毫米汞柱（mmHg），真空腔体常用托（Torr），而液压与材料手册偏向 MPa。本工具在浏览器本地汇聚 9 个高频压力/压强单位——帕斯卡（Pa）、千帕（kPa）、兆帕（MPa）、毫巴/百帕（mbar）、巴（bar）、磅/平方英寸（psi）、标准大气压（atm）、毫米汞柱（mmHg）与托（Torr），全部依据 NIST 与 SI 权威定义计算。\n\n在国际单位制中，压强定义为单位面积承受的垂直力（1 Pa = 1 N/m²）。由于 1 帕斯卡非常微小，工程现场通常采用千帕（1,000 Pa）、兆帕（1,000,000 Pa）或巴（100,000 Pa = 0.1 MPa）；气象领域偏爱毫巴（mbar），因为它与百帕（hPa）严格 1:1 相等，海平面标准大气压恰好是易读的 1,013.25 mbar（1 atm = 101,325 Pa）。\n\n精密真空与医学测量中还隐藏着一个鲜为人知的计量细节：Torr 与 mmHg 极为接近，却并非完全等价。1 Torr 在数学上严格定义为 1/760 标准大气压（101,325 ÷ 760 ≈ 133.32236842 Pa），而 NIST SP 811 中的常规 0 °C 毫米汞柱定义为 133.322387415 Pa，二者相差约 0.000014%。本工作区将二者分别独立列出，满足日常查表与精密科研的双重需求。",
    },
    howToSteps: [
      { en: "Input a gauge or absolute pressure reading on the left, or type directly into the right box to back-calculate the equivalent load.", zh: "在左侧输入压力读数，或直接改写右侧数值框反算等效压力值。" },
      { en: "Choose any pair among Pa, kPa, MPa, mbar, bar, psi, atm, mmHg, and Torr, using Swap to reverse direction anytime.", zh: "在 Pa、kPa、MPa、mbar、bar、psi、atm、mmHg、Torr 九个单位间任选起止，随时点击“交换”反转。" },
      { en: "Read the dynamic formula bar to confirm exact definitions like 1 bar = 1,000 mbar or 1 atm = 760 Torr.", zh: "查看动态公式栏，快速验证如 1 bar = 1,000 mbar 或 1 atm = 760 Torr 等精确换算关系。" },
      { en: "Adjust decimal precision (Auto, 2, 4, 6, or 8 places) for workshop tire inflation or vacuum-chamber telemetry.", zh: "在自动、2、4、6、8 位小数之间切换，兼顾胎压快查与真空度精细读数。" },
      { en: "Click realistic checkpoints (32, 35, 120, or 1013.25) in the preset table, or copy any unit from the 9-row matrix.", zh: "点击速查表中的 32、35、120、1013.25 等实用刻度快速填入，或在 9 单位矩阵中一键复制。" },
    ],
    useCases: [
      { en: "Setting passenger-car and bicycle tire pressures across standards: 32 psi = 2.2063 bar = 220.63 kPa, and 35 psi = 2.4132 bar.", zh: "核对汽车与自行车胎压标准：32 psi ≈ 2.2063 bar（220.63 kPa），35 psi ≈ 2.4132 bar。" },
      { en: "Reading barometric weather charts and hurricane central pressures: 1,013.25 mbar (hPa) = 1 atm = 760 Torr = 101.325 kPa.", zh: "解读天气气压图与台风中心气压：1,013.25 mbar（hPa）= 1 atm = 760 Torr = 101.325 kPa。" },
      { en: "Converting clinical blood-pressure readings from 120 mmHg (16.00 kPa) and 80 mmHg (10.67 kPa) for SI medical reports.", zh: "将临床血压读数 120 mmHg（约 16.00 kPa）与 80 mmHg（约 10.67 kPa）换算为公制千帕记录。" },
      { en: "Checking pneumatic shop-air lines and espresso boilers: 9 bar extraction pressure equals 130.53 psi or 0.9 MPa.", zh: "核对气动管路与意式咖啡机萃取压力：9 bar 约合 130.53 psi 或 0.9 MPa。" },
      { en: "Translating laboratory vacuum specs between millibars, pascals, and Torr (1 Torr = 1.33322 mbar = 133.322 Pa).", zh: "在实验真空系统调试中互转 Torr、毫巴与帕斯卡（1 Torr ≈ 1.33322 mbar ≈ 133.322 Pa）。" },
    ],
    features: [
      { en: "Nine engineering, medical, and weather scales: Pa, kPa, MPa, mbar (hPa), bar, psi, atm, mmHg, and Torr.", zh: "覆盖 9 个工程、医疗与气象压力单位：Pa、kPa、MPa、mbar（hPa）、bar、psi、atm、mmHg、Torr。" },
      { en: "Exact SI/NIST factors: 1 atm = 101,325 Pa = 760 Torr, 1 bar = 100,000 Pa = 1,000 mbar, 1 mmHg = 133.322387415 Pa.", zh: "严格采用 SI/NIST 定义：1 atm = 101,325 Pa = 760 Torr，1 bar = 100,000 Pa = 1,000 mbar，1 mmHg = 133.322387415 Pa。" },
      { en: "Preserves the subtle metrology distinction between Torr (1/760 atm) and conventional mmHg.", zh: "如实区分 Torr（精确 1/760 atm）与常规 mmHg，避免精密真空场景产生隐蔽偏差。" },
      { en: "Domain-tuned quick reference values (including 32, 35, 120, and 1013.25) clickable to load.", zh: "预置贴合真实场景的速查刻度（含 32、35、120、1013.25），点击一键填入。" },
      { en: "Bidirectional editing, live dynamic formula strip, and simultaneous 9-unit comparison table.", zh: "支持双向实时编辑、动态公式条与全 9 单位同步对照矩阵。" },
      { en: "Shareable query parameters (?from=bar&to=psi&v=2.5) computed completely offline in your browser.", zh: "支持可分享 URL 参数（?from=bar&to=psi&v=2.5），纯本地运算零上传。" },
    ],
    faq: [
      { q: { en: "How do bar and standard atmosphere (atm) differ?", zh: "巴（bar）和标准大气压（atm）有什么区别？" }, a: { en: "One bar is defined as exactly 100,000 Pa (100 kPa), whereas 1 standard atmosphere equals exactly 101,325 Pa (101.325 kPa). That means 1 atm equals exactly 1.01325 bar — about 1.325% higher than 1 bar.", zh: "1 bar 严格定义为 100,000 Pa（100 kPa），而 1 标准大气压（atm）严格等于 101,325 Pa（101.325 kPa）。因此 1 atm 精确等于 1.01325 bar，比 1 bar 高出 1.325%。" } },
      { q: { en: "Is 1 millibar (mbar) exactly equal to 1 hectopascal (hPa)?", zh: "1 毫巴（mbar）和 1 百帕（hPa）完全相等吗？" }, a: { en: "Yes. Since 1 bar = 100,000 Pa, one thousandth of a bar (1 mbar) equals 100 Pa, which is identical to 1 hectopascal (1 hPa). That is why modern weather forecasts switched seamlessly from mbar to hPa without changing any numerical values.", zh: "完全相等。1 bar = 100,000 Pa，因此千分之一巴（1 mbar）= 100 Pa，与 1 百帕（1 hPa）数值 1:1 完全一致，这也是气象预报从 mbar 平滑切换为 hPa 而读数不变的原因。" } },
      { q: { en: "What is the exact difference between Torr and mmHg in this converter?", zh: "这里的 Torr 和 mmHg 有什么细微区别？" }, a: { en: "1 Torr is defined as exactly 1/760 of a standard atmosphere (101,325 ÷ 760 ≈ 133.32236842 Pa). Conventional 1 mmHg is fixed by NIST at 133.322387415 Pa (based on mercury density at 0 °C and standard gravity). They agree to six significant figures (within 0.000014%) for everyday readings.", zh: "1 Torr 严格定义为 1/760 atm（101,325 ÷ 760 ≈ 133.32236842 Pa），而 NIST 常规 1 mmHg 定义为 133.322387415 Pa（基于 0 °C 汞密度与标准重力）。日常前六位有效数字完全一致（仅差约 0.000014%）。" } },
      { q: { en: "How many PSI equal 1 bar, and how is PSI derived?", zh: "1 bar 等于多少 PSI，PSI 的精确定义是什么？" }, a: { en: "One pound-force per square inch (psi) equals (0.45359237 kg × 9.80665 m/s²) ÷ (0.0254 m)² ≈ 6,894.757293 Pa. Dividing 100,000 Pa by 1 psi yields 1 bar ≈ 14.50377377 psi.", zh: "1 磅力/平方英寸（psi）由 (0.45359237 kg × 9.80665 m/s²) ÷ (0.0254 m)² 推得，约等于 6,894.757293 Pa；因此 1 bar = 100,000 Pa ÷ 1 psi ≈ 14.50377377 psi。" } },
      { q: { en: "Does this tool include kgf/cm², mmH₂O, inches of mercury, or a gauge-vs-absolute offset?", zh: "本工具包含 kgf/cm²、毫米水柱、英寸汞柱或表压/绝压偏移切换吗？" }, a: { en: "No. This converter performs pure unit-scale conversions across its nine built-in units (Pa, kPa, MPa, mbar, bar, psi, atm, mmHg, Torr) without adding or subtracting ambient atmospheric pressure. If you need absolute pressure from a gauge reading, add local atmospheric pressure (~101.325 kPa or ~14.696 psi) before or after converting.", zh: "不包含。本页专注 9 个内置压力单位（Pa、kPa、MPa、mbar、bar、psi、atm、mmHg、Torr）的纯比例换算，不内置表压/绝压加减偏移。若需由表压求绝对压力，请在换算前后自行加上当地大气压（海平面约 101.325 kPa 或 14.696 psi）。" } },
      { q: { en: "How do I convert 32 psi car tire pressure into bar and kPa?", zh: "汽车胎压 32 psi 换算成 bar 和 kPa 是多少？" }, a: { en: "32 psi equals approximately 2.2063 bar or 220.63 kPa. Select psi as the source unit and click the 32 preset row to inspect all nine pressure equivalents immediately.", zh: "32 psi 约等于 2.2063 bar 或 220.63 kPa。将源单位切为 psi 后点击速查表中的 32 行，即可同时查看全部 9 个单位结果。" } },
    ],
  },

  "energy-converter": {
    privacyMode: "local",
    relatedSlugs: [
      "pressure-converter",
      "temperature-converter",
      "weight-converter",
      "time-converter",
      "length-converter",
      "csv-viewer",
    ],
    formula: {
      expression: {
        en: "1 kJ = 1,000 J | 1 cal = 4.184 J | 1 kcal = 4,184 J | 1 Wh = 3,600 J | 1 kWh = 3.6 MJ | 1 BTU = 1,055.05585262 J | 1 ft·lbf ≈ 1.3558179 J | 1 eV = 1.602176634 × 10⁻¹⁹ J",
        zh: "1 kJ = 1,000 J | 1 cal = 4.184 J | 1 kcal = 4,184 J | 1 Wh = 3,600 J | 1 kWh = 3.6 MJ | 1 BTU = 1,055.05585262 J | 1 ft·lbf ≈ 1.3558179 J | 1 eV = 1.602176634 × 10⁻¹⁹ J",
      },
      explanation: {
        en: "Mechanical work, electrical consumption, dietary heat, HVAC load, and subatomic energy all reduce to the SI joule (1 J = 1 N·m = 1 W·s). This converter uses exact SI/NIST constants: thermochemical calorie = 4.184 J, kilowatt-hour = 3,600,000 J, International Table BTU = 1,055.05585262 J, 2019 SI electronvolt = 1.602176634 × 10⁻¹⁹ J, and foot-pound = 0.45359237 × 9.80665 × 0.3048 = 1.3558179483314004 J.",
        zh: "机械功、电能消耗、膳食热量、暖通冷暖负荷与粒子能量本质上均归结为国际单位制焦耳（1 J = 1 N·m = 1 W·s）。本引擎全部采用 SI/NIST 精确常量：热化学卡 = 4.184 J，千瓦时 = 3,600,000 J，国际表 BTU = 1,055.05585262 J，2019 SI 电子伏特 = 1.602176634 × 10⁻¹⁹ J，英尺磅 = 0.45359237 × 9.80665 × 0.3048 = 1.3558179483314004 J。",
      },
    },
    intro: {
      en: "Utility meters bill electricity in kilowatt-hours, nutrition panels quote kilocalories or kilojoules, air conditioners advertise cooling loads in BTU, mechanical engineers measure work in foot-pounds, and semiconductor physicists calculate bandgaps in electronvolts. This browser-based energy converter bridges nine distinct scales — joule (J), kilojoule (kJ), calorie (cal), kilocalorie (kcal), watt-hour (Wh), kilowatt-hour (kWh), British thermal unit (BTU), electronvolt (eV), and foot-pound (ft·lbf) — spanning twenty-five orders of magnitude locally.\n\nRouting every unit through the SI joule highlights how tightly these domains connect. Because 1 watt equals 1 joule per second, running a 1,000 W appliance for 3,600 seconds consumes exactly 1 kWh = 3,600,000 J (3.6 MJ). In thermal and nutrition tables, the thermochemical calorie is fixed at exactly 4.184 J, making 1 food Calorie (1 kcal) equal to 4.184 kJ. Mechanical work in US customary standards uses the foot-pound (1 ft·lbf = 1.3558179483314004 J, the energy required to lift 1 pound-force by 1 foot), while heating and cooling equipment relies on the International Table BTU (1,055.05585262 J).\n\nTwo recurring pitfalls trip up energy conversions across fields. First, everyday food packaging capitalizes 'Calorie' to mean 1 kilocalorie (1,000 small calories), so confusing cal with kcal creates a thousandfold error. Second, electrical consumers often confuse power (kW, an instantaneous rate) with energy (kWh, power accumulated over time). By labeling every symbol clearly and formatting extreme scientific values such as electronvolts (1.602176634 × 10⁻¹⁹ J) cleanly without losing precision, this workspace prevents unit mix-ups from power grids down to quantum physics.",
      zh: "电表按千瓦时（kWh）计费，食品营养表标注千卡（kcal）或千焦（kJ），空调铭牌标示英热单位（BTU），机械工程与弹道测试常用英尺磅（ft·lbf），半导体与粒子物理则以电子伏特（eV）衡量能隙。本工具在浏览器本地打通 9 个跨领域能量单位——焦耳（J）、千焦（kJ）、卡（cal）、千卡（kcal）、瓦时（Wh）、千瓦时（kWh）、英热单位（BTU）、电子伏特（eV）与英尺磅（ft·lbf），单屏横跨 25 个数量级。\n\n统一以国际单位制焦耳（J）中转，可以直观呈现不同学科间的内在联系：1 瓦等于 1 焦耳/秒，因此 1,000 瓦电器运行 3,600 秒恰好消耗 1 kWh = 3,600,000 J（3.6 MJ）；营养学与化学中热化学卡精确定义为 4.184 J，1 大卡（kcal）即 4.184 kJ；美制机械功单位英尺磅（1 ft·lbf = 1.3558179483314004 J）代表将 1 磅力举高 1 英尺所做的功；暖通制冷常用的国际表 BTU 精确等于 1,055.05585262 J。\n\n能量换算中最易踩坑的两点在于：其一，食品标签上的“大卡/Calorie”实际是千卡（kcal = 1,000 cal），误用小卡会差出 1,000 倍；其二，千瓦（kW）是瞬时功率，千瓦时（kWh）才是累计能量。本页清晰区分全部符号，并对电子伏特等极小量级（1.602176634 × 10⁻¹⁹ J）提供整洁的科学计数法格式化输出。",
    },
    howToSteps: [
      { en: "Enter an energy figure into the left field, or type into the right field to back-solve the required fuel, food, or battery input.", zh: "在左侧输入能量数值，或直接在右侧输入目标能量反推所需电量、热量或机械功。" },
      { en: "Choose any starting and ending scale among J, kJ, cal, kcal, Wh, kWh, BTU, eV, and ft·lbf; press Swap to invert.", zh: "在 J、kJ、cal、kcal、Wh、kWh、BTU、eV 与 ft·lbf 九个单位间自由组合，随时点击“交换”。" },
      { en: "Inspect the live formula readout to verify exact relationships such as 1 kWh = 3,600,000 J or 1 kcal = 4.184 kJ.", zh: "查看动态公式栏，核对如 1 kWh = 3,600,000 J 或 1 kcal = 4.184 kJ 等精确关系。" },
      { en: "Pick Auto, 2, 4, 6, or 8 decimals; extreme atomic ratios like eV ↔ J automatically switch to tidy scientific notation.", zh: "按需切换自动或 2/4/6/8 位小数；eV ↔ J 等极端跨数量级结果会自动采用清晰科学计数法。" },
      { en: "Use the ten decimal quick-reference rows (0.1 to 1,000) or copy any converted scale from the nine-unit matrix below.", zh: "点击 0.1 至 1,000 速查预设行快速回填，或在下方 9 单位同步矩阵中一键复制结果。" },
    ],
    useCases: [
      { en: "Comparing international nutrition labels: a 500 kcal meal delivers exactly 2,092 kJ (2,092,000 J) of dietary energy.", zh: "对照海内外食品营养成分表：500 千卡（大卡）餐食精确等于 2,092 kJ（2,092,000 J）。" },
      { en: "Sizing home batteries and portable power stations: a 2.5 kWh LiFePO4 pack stores 2,500 Wh = 9,000 kJ ≈ 8,530.36 BTU.", zh: "核算户用储能与户外电源容量：2.5 kWh 电池组储电 2,500 Wh = 9,000 kJ ≈ 8,530.36 BTU。" },
      { en: "Converting mechanical impact and kinetic energy between imperial foot-pounds and SI joules (100 ft·lbf = 135.58 J).", zh: "将机械冲击功与动能从英尺磅换算为国际单位制焦耳（100 ft·lbf ≈ 135.58 J）。" },
      { en: "Translating HVAC heating and cooling capacity over one hour: 12,000 BTU equals 3.51685 kWh (12,660.67 kJ).", zh: "核算暖通空调 1 小时冷暖能耗：12,000 BTU 约合 3.51685 kWh（12,660.67 kJ）。" },
      { en: "Expressing photon or semiconductor bandgap energies in joules using scientific notation (e.g. 1.12 eV silicon bandgap ≈ 1.7944 × 10⁻¹⁹ J).", zh: "以科学计数法换算光子或半导体禁带能量（如硅禁带宽度 1.12 eV ≈ 1.7944 × 10⁻¹⁹ J）。" },
    ],
    features: [
      { en: "Nine cross-discipline energy scales: J, kJ, cal, kcal, Wh, kWh, BTU, eV, and ft·lbf.", zh: "覆盖 9 个跨学科能量单位：J、kJ、cal、kcal、Wh、kWh、BTU、eV 与 ft·lbf。" },
      { en: "Exact 2019 SI & NIST constants (1 eV = 1.602176634 × 10⁻¹⁹ J, 1 ft·lbf = 1.3558179483314004 J, 1 kWh = 3.6 MJ).", zh: "严格采用 2019 SI 与 NIST 精确常量（1 eV = 1.602176634 × 10⁻¹⁹ J，1 ft·lbf = 1.3558179483314004 J，1 kWh = 3.6 MJ）。" },
      { en: "Automatic scientific notation for extreme quantum-to-grid ratios without floating-point clutter.", zh: "量子到电网 25 个数量级自动适配清晰科学计数法，消除冗余尾数噪音。" },
      { en: "Explicit distinction between small calories (cal = 4.184 J) and food kilocalories (kcal = 4,184 J).", zh: "清晰区分小卡（cal = 4.184 J）与膳食大卡（kcal = 4,184 J），杜绝千倍误算。" },
      { en: "Bidirectional editing, live dynamic formula strip, 10-step quick table, and 9-unit simultaneous readout.", zh: "支持双向实时编辑、动态公式条、10 档速查表与 9 单位同步对照矩阵。" },
      { en: "Offline client-side arithmetic with shareable query links (?from=kwh&to=btu&v=10).", zh: "纯客户端离线计算，支持可分享链接（?from=kwh&to=btu&v=10）。" },
    ],
    faq: [
      { q: { en: "How is a foot-pound (ft·lbf) converted to joules?", zh: "英尺磅（ft·lbf）是如何换算为焦耳的？" }, a: { en: "One foot-pound of work equals lifting 1 pound-force (0.45359237 kg × 9.80665 m/s² ≈ 4.4482216 N) over 1 international foot (0.3048 m). Multiplying those exact constants gives 1 ft·lbf = 1.3558179483314004 J.", zh: "1 英尺磅等于将 1 磅力（0.45359237 kg × 9.80665 m/s² ≈ 4.4482216 N）沿力方向移动 1 国际英尺（0.3048 m）所做的功，精确乘积为 1.3558179483314004 J。" } },
      { q: { en: "Why does a nutrition 'Calorie' equal 1,000 small calories?", zh: "为什么食品标签上的“大卡（Calorie）”等于 1,000 小卡？" }, a: { en: "Nutrition labels write Calorie with a capital C to stand for 1 kilocalorie (kcal) = 1,000 thermochemical calories = 4,184 J = 4.184 kJ. When converting food energy here, pick kcal rather than cal to match packaging numbers.", zh: "营养学习惯用大写 Calorie 表示 1 千卡（kcal）= 1,000 热化学小卡 = 4,184 J = 4.184 kJ。换算食品热量时请选择 kcal（千卡）而非 cal（小卡）。" } },
      { q: { en: "How many BTU are inside 1 kilowatt-hour (kWh)?", zh: "1 千瓦时（kWh）等于多少英热单位（BTU）？" }, a: { en: "Dividing 3,600,000 J (1 kWh) by 1,055.05585262 J (1 International Table BTU) yields approximately 3,412.1416 BTU. HVAC engineers use this ratio to compare electric heaters against gas furnaces.", zh: "用 3,600,000 J（1 kWh）除以 1,055.05585262 J（国际表 BTU），可得 1 kWh ≈ 3,412.1416 BTU，常用于对比电暖器与燃气采暖热值。" } },
      { q: { en: "What is the difference between kW and kWh?", zh: "千瓦（kW）和千瓦时（kWh）有什么本质区别？" }, a: { en: "Kilowatt (kW) measures power — the rate of energy transfer per second — whereas kilowatt-hour (kWh) measures total energy delivered over time. A 2 kW kettle running for 0.5 hours uses 1 kWh (3.6 MJ) of energy.", zh: "千瓦（kW）是功率，表示每秒消耗或输出的能量速率；千瓦时（kWh）是能量，等于功率乘以时间。2 kW 电水壶烧水 0.5 小时耗能 1 kWh（3.6 MJ）。" } },
      { q: { en: "Can I enter scientific notation like 1.3e13 eV in the input box?", zh: "输入框支持直接键入像 1.3e13 这样的科学计数法吗？" }, a: { en: "Yes. Both numeric fields accept standard decimal numbers, comma-grouped figures, and scientific notation such as 1.3e13 (13 TeV in electronvolts, which converts cleanly to ~2.0828 × 10⁻⁶ J).", zh: "支持。两个数值输入框均支持常规小数、千分位数字以及科学计数法，例如输入 1.3e13 eV（即 13 TeV），可直接换算为约 2.0828 × 10⁻⁶ J。" } },
      { q: { en: "Why did the 2019 SI redefinition make the electronvolt exact?", zh: "为什么 2019 年国际单位制重新定义后电子伏特变成了精确常量？" }, a: { en: "In May 2019, the BIPM fixed the elementary electric charge at exactly 1.602176634 × 10⁻¹⁹ coulombs. Because 1 eV is that charge accelerated across 1 volt, 1 eV = 1.602176634 × 10⁻¹⁹ J is now exact by definition.", zh: "2019 年 5 月国际计量局将基本电荷精确固定为 1.602176634 × 10⁻¹⁹ 库仑，因此 1 电子伏特（基本电荷经 1 伏特加速获得的能量）在定义上严格等于 1.602176634 × 10⁻¹⁹ J。" } },
    ],
  },
};

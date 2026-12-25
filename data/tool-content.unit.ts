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
    relatedSlugs: ["length-converter", "time-converter", "temperature-converter", "pressure-converter", "area-converter"],
    intro: {
      en: "ToolConv's speed converter translates between m/s, km/h, mph, knots, feet per second, and Mach number. Speed is a derived unit — length divided by time — so every conversion factors through metres-per-second as the canonical base, and the factors are exact where the underlying length definitions are exact (1 km/h = 1000/3600 m/s exactly).\n\nA few specifics worth knowing: 1 knot equals exactly 1 nautical mile per hour (1852/3600 m/s ≈ 0.51444 m/s), making it the standard in aviation and maritime contexts. Mach number is dimensionless — it's the ratio of an object's speed to the local speed of sound, which itself varies with air temperature and altitude, so 'Mach 1' is about 340 m/s at sea level but drops at altitude.",
      zh: "ToolConv 速度换算器在 m/s、km/h、mph、节、英尺每秒与马赫数之间互转。速度是导出单位——长度除以时间——因此所有换算都以“米每秒”为基准量，凡是底层长度定义精确的地方，因子也精确（1 km/h=精确 1000/3600 m/s）。\n\n几个值得了解的细节：1 节恰好等于 1 海里每小时（1852/3600 m/s≈0.51444 m/s），是航空与航海的标准单位；马赫数是无量纲的——它等于物体速度与当地音速之比，而音速随空气温度与海拔变化，所以“1 马赫”在海平面约 340 m/s，高空则会降低。",
    },
    howToSteps: [
      { en: "Type the speed value to convert.", zh: "输入要换算的速度值。" },
      { en: "Pick the source unit (km/h, mph, knots, m/s, fps, or Mach).", zh: "选择原始单位（km/h、mph、节、m/s、fps 或马赫）。" },
      { en: "Choose one or more target units; results update live.", zh: "选择一个或多个目标单位，结果实时更新。" },
      { en: "For Mach, note the assumed speed-of-sound reference shown beside the result.", zh: "选择马赫时，注意结果旁标注的参考音速值。" },
      { en: "Click any result to copy it.", zh: "点击任意结果即可复制。" },
    ],
    useCases: [
      { en: "Converting a European car's 0–100 km/h figure to 0–60 mph for a US reader.", zh: "把欧洲车型的 0–100 km/h 换算成 0–60 mph，面向美国读者。" },
      { en: "Translating wind speed from knots in an aviation METAR to m/s.", zh: "把航空气象报文 METAR 中以节计的风速换算成 m/s。" },
      { en: "Checking whether a 30 m/s treadmill pace matches a 6:00/km running split.", zh: "核对 30 m/s 的跑台速度是否对应 6:00/公里的配速。" },
      { en: "Comparing Mach 0.85 cruise speed of a jet to km/h for a blog post.", zh: "把喷气机 0.85 马赫巡航速度换算成 km/h，用于博文。" },
    ],
    features: [
      { en: "Converts through m/s as canonical base for consistency.", zh: "以 m/s 为基准量统一换算，保证一致。" },
      { en: "Includes knots, fps, and Mach alongside everyday km/h and mph.", zh: "除 km/h、mph 外，含节、英尺每秒与马赫。" },
      { en: "Mach result shows the assumed speed-of-sound reference.", zh: "马赫结果会显示所采用的参考音速。" },
      { en: "All math is local JavaScript; no server round-trip.", zh: "全部为本地 JavaScript 计算，无服务器往返。" },
    ],
    faq: [
      { q: { en: "How many km/h is 1 mph?", zh: "1 mph 等于多少 km/h？" }, a: { en: "1 mph = 1.609344 km/h exactly, because 1 mile is defined as exactly 1609.344 m. So 60 mph ≈ 96.56 km/h.", zh: "1 mph=精确 1.609344 km/h，因为 1 英里精确定义为 1609.344 米。所以 60 mph≈96.56 km/h。" } },
      { q: { en: "Why is 1 knot 1.852 km/h?", zh: "为什么 1 节等于 1.852 km/h？" }, a: { en: "1 knot = 1 nautical mile per hour, and 1 nautical mile is defined as exactly 1852 m. Therefore 1 knot = 1852/1000 = 1.852 km/h exactly.", zh: "1 节=1 海里每小时，而 1 海里精确定义为 1852 米，所以 1 节=1852/1000=精确 1.852 km/h。" } },
      { q: { en: "Is Mach a fixed speed?", zh: "马赫是固定速度吗？" }, a: { en: "No. Mach number is a ratio to the local speed of sound, which depends on air temperature (≈340 m/s at 15°C sea level, lower at altitude). 'Mach 1' is only meaningful relative to the conditions where it's measured.", zh: "不是。马赫数是相对于当地音速的比值，音速取决于气温（15°C 海平面约 340 m/s，高空更低）。“1 马赫”只有在指明测量条件时才有意义。" } },
      { q: { en: "Why does the tool use m/s as the base unit?", zh: "工具为什么以 m/s 为基准单位？" }, a: { en: "Because speed = length ÷ time, and the metre and second are SI base units. Routing every conversion through m/s keeps the factor chain exact and avoids floating-point drift between unit pairs.", zh: "因为速度=长度÷时间，而米与秒是国际单位制基本单位。所有换算都经 m/s 中转，可保持因子链精确，避免单位对之间的浮点漂移。" } },
      { q: { en: "Are speed conversions uploaded anywhere?", zh: "速度换算会上传吗？" }, a: { en: "No. The factor table and arithmetic are embedded in the page; you can disable your network after load and it still works.", zh: "不会。因子表与运算都嵌入页面，加载后断网仍可使用。" } },
      { q: { en: "What's the difference between m/s and km/h numerically?", zh: "m/s 与 km/h 数值上差多少？" }, a: { en: "1 m/s = 3.6 km/h exactly. So 10 m/s = 36 km/h, and 100 km/h ≈ 27.78 m/s. The 3.6 factor comes from dividing by 1000 m per km and multiplying by 3600 s per hour.", zh: "1 m/s=精确 3.6 km/h。所以 10 m/s=36 km/h，100 km/h≈27.78 m/s。3.6 这个系数来自每公里 1000 米、每小时 3600 秒的换算。" } },
    ],
  },

  "area-converter": {
    privacyMode: "local",
    relatedSlugs: ["length-converter", "volume-converter", "data-storage-converter", "pressure-converter", "energy-converter"],
    intro: {
      en: "ToolConv's area converter switches between square metric units (mm² to km²), hectares and acres, square imperial units (sq in, sq ft, sq yd, sq mi), and East Asian units like the Chinese mu (亩) and Japanese tsubo (坪). All conversions are computed locally from exact square-length factors, so 1 acre always resolves to 4046.8564224 m² exactly.\n\nArea is length squared, which means conversion factors are the squares of the linear factors — 1 m² = 10.7639 ft² because (1/0.3048)² ≈ 10.7639. The hectare (10,000 m²) and acre (4046.856… m²) are the working units of agriculture and real estate; the Chinese mu is defined as exactly 666.6̄ m² (1/15 hectare).",
      zh: "ToolConv 面积换算器在公制平方单位（mm² 到 km²）、公顷与英亩、英制平方单位（平方英寸、平方英尺、平方码、平方英里），以及东亚单位如中国亩、日本坪之间互转。所有换算由精确的平方长度因子本地计算，1 英亩恒等于精确 4046.8564224 m²。\n\n面积是长度的平方，所以换算因子是线性因子的平方——1 m²=10.7639 ft²，因为 (1/0.3048)²≈10.7639。公顷（1 万 m²）与英亩（4046.856… m²）是农业与房地产的常用单位；中国亩则精确定义为 666.6̄ m²（1/15 公顷）。",
    },
    howToSteps: [
      { en: "Enter the area value to convert.", zh: "输入要换算的面积值。" },
      { en: "Select the source unit (m², ha, acre, sq ft, mu, tsubo, etc.).", zh: "选择原始单位（m²、公顷、英亩、平方英尺、亩、坪等）。" },
      { en: "Pick target unit(s); live results appear as you type.", zh: "选择目标单位，输入时实时显示结果。" },
      { en: "Adjust decimal precision for cadastral or rough use.", zh: "按地籍精度或粗略使用调整小数位。" },
      { en: "Click a result to copy.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Converting a US property listing in acres to hectares for an international buyer.", zh: "把美国房源的英亩数换算成公顷，供国际买家参考。" },
      { en: "Translating a Chinese land parcel quoted in mu to square metres for a surveyor.", zh: "把以亩计的中国地块换算成平方米，供测绘使用。" },
      { en: "Computing floor area in sq ft for a Hong Kong flat listed in tsubo-style Japanese units.", zh: "把以日式坪计的香港物业换算成平方英尺面积。" },
      { en: "Converting a farm's hectares to acres for a USDA report.", zh: "把农场公顷数换算成英亩，用于美国农业部报告。" },
    ],
    features: [
      { en: "Includes East Asian units: Chinese mu, Japanese tsubo, Korean pyeong.", zh: "含东亚单位：中国亩、日本坪、朝鲜平。" },
      { en: "Exact factors: 1 acre = 4046.8564224 m², 1 ha = 10000 m², 1 mu = 666.6̄ m².", zh: "精确因子：1 英亩=4046.8564224 m²，1 公顷=1 万 m²，1 亩=666.6̄ m²。" },
      { en: "Multi-target live conversion.", zh: "多目标实时换算。" },
      { en: "Fully offline, no data leaves the browser.", zh: "完全离线，数据不离开浏览器。" },
    ],
    faq: [
      { q: { en: "How big is an acre in square metres?", zh: "1 英亩等于多少平方米？" }, a: { en: "1 acre = 4046.8564224 m² exactly. It derives from 1 chain × 1 furlong (66 ft × 660 ft = 43560 sq ft), and since the foot is defined as exactly 0.3048 m, the result is exact.", zh: "1 英亩=精确 4046.8564224 m²。它源自 1 链×1 浪（66 英尺×660 英尺=43560 平方英尺），由于英尺精确为 0.3048 米，结果为精确值。" } },
      { q: { en: "How many square metres is one Chinese mu?", zh: "1 中国亩等于多少平方米？" }, a: { en: "1 mu = 666.6̄ m² (i.e. 2000/3 m²) exactly, defined as 1/15 of a hectare. So 15 mu = 1 hectare = 10000 m².", zh: "1 亩=666.6̄ m²（即 2000/3 m²），精确定义为 1/15 公顷。所以 15 亩=1 公顷=1 万 m²。" } },
      { q: { en: "What is a tsubo (坪)?", zh: "坪是什么单位？" }, a: { en: "A Japanese tsubo = 400/121 m² ≈ 3.3058 m², defined as 2 ken × 1 ken where 1 ken = 6 shaku. It's the standard unit for Japanese and Taiwanese real estate.", zh: "日本坪=400/121 m²≈3.3058 m²，定义为 2 间×1 间（1 间=6 尺），是日本与中国台湾房地产的常用单位。" } },
      { q: { en: "Why does the area factor differ from the length factor?", zh: "为什么面积因子与长度因子不同？" }, a: { en: "Area is length squared, so conversion factors are squared. 1 m = 3.28084 ft, but 1 m² = 3.28084² = 10.7639 ft². Forgetting to square is the most common area-conversion mistake.", zh: "面积是长度的平方，故换算因子也要平方。1 m=3.28084 ft，但 1 m²=3.28084²=10.7639 ft²。忘记平方是面积换算最常见的错误。" } },
      { q: { en: "Is a hectare the same as a square kilometre?", zh: "公顷与平方公里一样吗？" }, a: { en: "No. 1 hectare = 10000 m² (a 100 m × 100 m square). 1 km² = 1,000,000 m² = 100 hectares. They differ by a factor of 100.", zh: "不一样。1 公顷=1 万 m²（100 m×100 m 的正方形）；1 km²=100 万 m²=100 公顷，相差 100 倍。" } },
      { q: { en: "Are area conversions processed on a server?", zh: "面积换算在服务器上处理吗？" }, a: { en: "No. The factor table is shipped with the page and all arithmetic runs in your browser; your inputs never travel over the network.", zh: "不会。因子表随页面下发，运算全部在浏览器完成，输入不会经过网络。" } },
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
    relatedSlugs: ["speed-converter", "length-converter", "data-storage-converter", "weight-converter", "area-converter"],
    intro: {
      en: "ToolConv's time converter moves between units from nanoseconds and microseconds up through seconds, minutes, hours, days, weeks, months, and years — including Julian and Gregorian year variants. Conversions run locally against exact factors wherever the unit is defined exactly: 1 minute = 60 s, 1 hour = 3600 s, 1 day = 86400 s, all exact by SI definition.\n\nThe messy parts are the larger units. A calendar month ranges from 28 to 31 days, so 'month' as a unit is only meaningful as an average: the Julian year defines 1 year = 365.25 days = 31,557,600 s, while the Gregorian calendar year averages 365.2425 days. For scientific work, the SI Brochure defines the second as the duration of 9,192,631,770 periods of radiation from caesium-133 — the only time unit that's a true SI base unit.",
      zh: "ToolConv 时间换算器覆盖从纳秒、微秒到秒、分、时、天、周、月、年，含儒略年与格里高利年等变体。凡定义精确处均本地精确换算：1 分=60 秒，1 时=3600 秒，1 天=86400 秒，均为国际单位制定义上的精确值。\n\n麻烦在于较大单位。历法月份从 28 到 31 天不等，所以“月”作为单位只能取平均：儒略年定义 1 年=365.25 天=31,557,600 秒，而格里高利历年平均为 365.2425 天。科学上，国际单位制手册把秒定义为铯-133 原子辐射 9,192,631,770 个周期的时间——秒是唯一真正的国际单位制基本时间单位。",
    },
    howToSteps: [
      { en: "Enter the duration value to convert.", zh: "输入要换算的时长。" },
      { en: "Select the source unit (ns, µs, s, min, h, day, week, month, year).", zh: "选择原始单位（纳秒、微秒、秒、分、时、天、周、月、年）。" },
      { en: "Pick target unit(s); results recompute as you type.", zh: "选择目标单位，输入时实时重算。" },
      { en: "For month/year, note which average (Julian 365.25 or Gregorian 365.2425) is applied.", zh: "选择月或年时，留意采用的是儒略 365.25 还是格里高利 365.2425 平均值。" },
      { en: "Click any result to copy.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Converting a 90,000 ms API latency into seconds for a performance report.", zh: "把 90,000 毫秒的接口延迟换算成秒，用于性能报告。" },
      { en: "Translating a 6-week project timeline into working days.", zh: "把 6 周的项目周期换算成工作日。" },
      { en: "Computing how many seconds are in a 365-day year for a billing system.", zh: "为计费系统计算 365 天的一年共有多少秒。" },
      { en: "Converting frame durations (16.67 ms at 60 fps) into microseconds for a render budget.", zh: "把帧时长（60 fps 下 16.67 毫秒）换算成微秒，用于渲染预算。" },
    ],
    features: [
      { en: "Spans 11 orders of magnitude, from nanoseconds to years.", zh: "跨越 11 个数量级，从纳秒到年。" },
      { en: "Labels month/year averages (Julian 365.25 vs Gregorian 365.2425).", zh: "标注月/年的平均口径（儒略 365.25 与格里高利 365.2425）。" },
      { en: "Exact factors for s/min/h/day; SI second respected.", zh: "秒/分/时/天采用精确因子，遵循国际单位制秒定义。" },
      { en: "100% local — no network traffic for any value.", zh: "完全本地，任意数值都不产生网络流量。" },
    ],
    faq: [
      { q: { en: "How many seconds are in a day?", zh: "一天有多少秒？" }, a: { en: "1 day = 86,400 seconds exactly (24 × 60 × 60). A Julian year of 365.25 days therefore equals 31,557,600 seconds.", zh: "1 天=精确 86,400 秒（24×60×60）。一个 365.25 天的儒略年因此等于 31,557,600 秒。" } },
      { q: { en: "How is the second actually defined?", zh: "秒究竟是如何定义的？" }, a: { en: "The SI second is defined as 9,192,631,770 periods of the radiation emitted when a caesium-133 atom transitions between two hyperfine ground states. It's the only base time unit in the SI system; all others (minute, hour, day) are non-SI units accepted for use with the SI.", zh: "国际单位制秒定义为铯-133 原子两个超精细基态能级之间跃迁辐射的 9,192,631,770 个周期。它是国际单位制中唯一的基本时间单位，其余（分、时、天）均为可与国际单位制并用的非国际单位制单位。" } },
      { q: { en: "Is a month a fixed number of seconds?", zh: "1 个月等于固定的秒数吗？" }, a: { en: "No. Calendar months range from 28 to 31 days. As a conversion unit we use the average: 1 month = 1/12 year. For a Julian year that's 2,629,800 s; for a Gregorian year ≈ 2,629,746 s. The tool labels which average it uses.", zh: "不是。历法月份从 28 到 31 天不等。作为换算单位只能取平均：1 月=1/12 年。儒略年下约为 2,629,800 秒，格里高利年下约 2,629,746 秒，工具会标注所用口径。" } },
      { q: { en: "What's a leap second?", zh: "什么是闰秒？" }, a: { en: "A leap second is an occasional 1-second adjustment (usually on June 30 or December 31) to keep UTC aligned with Earth's rotation, which is gradually slowing. On a leap-second day, the last minute has 61 seconds, so that day = 86,401 s, not 86,400.", zh: "闰秒是为让协调世界时（UTC）与逐渐变慢的地球自转保持一致，偶尔在 6 月 30 日或 12 月 31 日加插的 1 秒。含闰秒的那天最后一分钟有 61 秒，故当天为 86,401 秒而非 86,400 秒。" } },
      { q: { en: "Julian year vs Gregorian year — what's the difference?", zh: "儒略年与格里高利年有何区别？" }, a: { en: "A Julian year = 365.25 days (used in astronomy, e.g. a light-year is based on it). The Gregorian calendar year averages 365.2425 days, closer to the true tropical year of ~365.2422 days. The 0.0075-day difference accumulates over centuries.", zh: "儒略年=365.25 天（天文学使用，光年的定义即基于此）；格里高利历年平均 365.2425 天，更接近真实回归年约 365.2422 天。两者相差 0.0075 天，几百年累积后影响显著。" } },
      { q: { en: "Does the converter send my inputs anywhere?", zh: "换算器会发送我的输入吗？" }, a: { en: "No. The factor table is embedded and arithmetic is plain JavaScript, so time conversions work fully offline.", zh: "不会。因子表嵌入页面，运算为纯 JavaScript，时间换算可完全离线工作。" } },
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
    relatedSlugs: ["area-converter", "weight-converter", "temperature-converter", "energy-converter", "length-converter"],
    intro: {
      en: "ToolConv's pressure converter switches between pascals (Pa), kilopascals, bar, atmospheres (atm), psi, torr/mmHg, and the engineering units kgf/cm² and mmH₂O. Pressure is force per unit area (Pa = N/m²), so it's a derived unit chaining mass, length, and time — yet the conversion factors between these named units are mostly exact: 1 atm = 101,325 Pa exactly, 1 bar = 100,000 Pa exactly, 1 torr = 1/760 atm exactly.\n\nThe historical quirk: psi (pounds per square inch) and kgf/cm² mix imperial mass with metric area, while mmHg (torr) originates from the height of a mercury column in a barometer — 760 mmHg = 1 atm, which defined standard atmospheric pressure before the SI pascal existed. Tire pressures, blood pressure, and weather reports each favour a different unit, which is why a converter that handles all of them locally is useful.",
      zh: "ToolConv 压力换算器在帕斯卡（Pa）、千帕、巴、标准大气压（atm）、psi、托/毫米汞柱，以及工程单位 kgf/cm²、毫米水柱之间互转。压力是单位面积上的力（Pa=N/m²），属导出单位，串联质量、长度与时间——但这些命名单位之间的换算因子大多是精确的：1 atm=精确 101,325 Pa，1 bar=精确 100,000 Pa，1 托=精确 1/760 atm。\n\n历史趣闻：psi（磅每平方英寸）与 kgf/cm² 把英制质量与公制面积混搭；mmHg（托）源自气压计中水银柱的高度——760 mmHg=1 atm，在国际单位制帕斯卡出现之前，标准大气压正是这样定义的。胎压、血压、天气预报各偏爱不同单位，这正是能本地一次性处理全部单位的换算器之所以有用之处。",
    },
    howToSteps: [
      { en: "Enter the pressure value to convert.", zh: "输入要换算的压力值。" },
      { en: "Select the source unit (Pa, kPa, bar, atm, psi, mmHg, kgf/cm², etc.).", zh: "选择原始单位（Pa、kPa、bar、atm、psi、mmHg、kgf/cm² 等）。" },
      { en: "Choose target unit(s); results recalculate live.", zh: "选择目标单位，结果实时重算。" },
      { en: "For gauge vs absolute pressure, note the label carefully.", zh: "区分表压与绝对压力时，请仔细阅读标注。" },
      { en: "Click any result to copy.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Converting tire pressure 32 psi to kPa for a metric vehicle manual.", zh: "把 32 psi 胎压换算成 kPa，用于公制车辆手册。" },
      { en: "Translating a weather report's 1013 hPa into inches of mercury for a US pilot.", zh: "把天气预报的 1013 hPa 换算成英寸汞柱，供美国飞行员使用。" },
      { en: "Converting 120/80 mmHg blood pressure into kPa for a medical record.", zh: "把 120/80 mmHg 血压换算成 kPa，用于病历。" },
      { en: "Checking a 6 bar compressor spec against an 87 psi pneumatic tool rating.", zh: "核对 6 bar 空压机与 87 psi 气动工具的匹配。" },
    ],
    features: [
      { en: "Covers SI, imperial, and engineering pressure units in one place.", zh: "一处涵盖国际单位制、英制与工程压力单位。" },
      { en: "Exact factors: 1 atm = 101325 Pa, 1 bar = 100000 Pa, 1 torr = 1/760 atm.", zh: "精确因子：1 atm=101325 Pa，1 bar=100000 Pa，1 托=1/760 atm。" },
      { en: "Includes mmHg, mmH₂O, and kgf/cm² for medical and industrial use.", zh: "含 mmHg、mmH₂O、kgf/cm²，服务医疗与工业用途。" },
      { en: "All conversion is local; nothing is uploaded.", zh: "全部本地换算，不上传任何数据。" },
    ],
    faq: [
      { q: { en: "What is the difference between bar and atm?", zh: "bar 与 atm 有何区别？" }, a: { en: "1 bar = 100,000 Pa exactly (a round metric unit). 1 atm = 101,325 Pa exactly (the historical standard atmospheric pressure). 1 atm ≈ 1.01325 bar — they're close but not equal, which is why divers and engineers don't mix them.", zh: "1 bar=精确 100,000 Pa（圆整的公制单位）；1 atm=精确 101,325 Pa（历史上的标准大气压）。1 atm≈1.01325 bar，两者接近但不相等，潜水员与工程师不会混用。" } },
      { q: { en: "How many pascals are in 1 psi?", zh: "1 psi 等于多少帕？" }, a: { en: "1 psi = 1 pound-force per square inch = 6894.757293168 Pa (≈ 6.895 kPa). The factor derives from 1 lbf = 4.4482216152605 N and 1 in² = 0.00064516 m² exactly.", zh: "1 psi=1 磅力每平方英寸=6894.757293168 Pa（≈6.895 kPa），由 1 磅力=4.4482216152605 牛与 1 平方英寸=精确 0.00064516 m² 推得。" } },
      { q: { en: "Is mmHg the same as torr?", zh: "mmHg 与托相同吗？" }, a: { en: "Almost. 1 torr = 1/760 atm = 133.322368421... Pa exactly. 1 mmHg is defined by the height of a mercury column and equals ≈133.322387 Pa, differing by about 0.000014%. For everyday use they're interchangeable; the tool uses the exact torr definition.", zh: "近似相同。1 托=1/760 atm=精确 133.322368421… Pa；1 mmHg 由水银柱高度定义，约 133.322387 Pa，相差约 0.000014%。日常使用可互换，工具采用精确的托定义。" } },
      { q: { en: "Why is blood pressure measured in mmHg?", zh: "为什么血压用 mmHg？" }, a: { en: "Because the original sphygmomanometer used a mercury column whose height directly indicated pressure — 120 mmHg literally meant a 120 mm column of mercury. The unit stuck even though modern digital monitors no longer use mercury.", zh: "因为早期血压计使用水银柱，其高度直接反映压力——120 mmHg 字面意思就是 120 毫米高的水银柱。即便现代电子血压计已不再用水银，这个单位仍沿用至今。" } },
      { q: { en: "What's the difference between gauge and absolute pressure?", zh: "表压与绝对压力有何区别？" }, a: { en: "Gauge pressure (psig, barg) is measured relative to local atmospheric pressure, so it reads 0 at ambient. Absolute pressure (psia, bara) is measured relative to a perfect vacuum. Absolute = gauge + atmospheric (≈101.325 kPa at sea level). Mixing them up is a common engineering error.", zh: "表压（psig、barg）以当地大气压为参考，环境压力下读数为 0；绝对压力（psia、bara）以完全真空为参考。绝对压力=表压+大气压（海平面约 101.325 kPa）。两者混用是常见的工程错误。" } },
      { q: { en: "Does the pressure converter upload my data?", zh: "压力换算器会上传数据吗？" }, a: { en: "No. All factors are bundled in the page and conversion is plain local math; nothing about your input is sent over the network.", zh: "不会。所有因子都打包在页面里，换算是纯本地数学运算，输入不会经过网络。" } },
    ],
  },

  "energy-converter": {
    privacyMode: "local",
    relatedSlugs: ["weight-converter", "temperature-converter", "pressure-converter", "length-converter", "time-converter"],
    intro: {
      en: "ToolConv's energy converter moves between joules (J), kilojoules, calories (cal), kilocalories (kcal, the food Calorie), watt-hours (Wh) and kilowatt-hours (kWh), electronvolts (eV), and BTU. Energy has many domain-specific units because chemists, nutritionists, electrical engineers, and physicists each adopted their own — but they all measure the same physical quantity, and the conversion factors are mostly exact: 1 cal = 4.184 J exactly (thermochemical calorie), 1 kWh = 3,600,000 J exactly, 1 eV = 1.602176634×10⁻¹⁹ J exactly.\n\nThe common confusions: the 'Calorie' on a food label is actually a kilocalorie (1000 cal), capitalized to distinguish it. The BTU has several slightly different definitions; we use the International Table BTU = 1055.05585262 J. And 1 kWh is not '1 kW' — kilowatt is power (rate), kilowatt-hour is energy (power × time), which is why your electricity bill is measured in kWh.",
      zh: "ToolConv 能量换算器在焦耳（J）、千焦、卡（cal）、千卡（kcal，即食物卡路里）、瓦时（Wh）与千瓦时（kWh）、电子伏特（eV）、英热单位（BTU）之间互转。能量之所以有众多单位，是因为化学家、营养学家、电气工程师与物理学家各自采用不同体系——但它们度量的是同一物理量，且换算因子大多精确：1 卡=精确 4.184 J（热化学卡），1 kWh=精确 3,600,000 J，1 eV=精确 1.602176634×10⁻¹⁹ J。\n\n常见混淆：食品标签上的“卡路里”实为千卡（1000 cal），以首字母大写区分；BTU 有多种略有差异的定义，本工具采用国际表 BTU=1055.05585262 J；而 1 kWh 并非“1 kW”——千瓦是功率（速率），千瓦时才是能量（功率×时间），这正是电费以 kWh 计量的原因。",
    },
    howToSteps: [
      { en: "Enter the energy value to convert.", zh: "输入要换算的能量值。" },
      { en: "Pick the source unit (J, cal, kcal, Wh, kWh, eV, BTU).", zh: "选择原始单位（J、cal、kcal、Wh、kWh、eV、BTU）。" },
      { en: "Choose target unit(s); results update live.", zh: "选择目标单位，结果实时更新。" },
      { en: "For food labels, use kcal (Calorie) — not cal — to avoid a 1000× error.", zh: "食品标签请用 kcal（大卡）而非 cal，避免 1000 倍误差。" },
      { en: "Click any result to copy.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Converting a 250 kcal snack into kilojoules for an EU nutrition label.", zh: "把 250 千卡的零食换算成千焦，用于欧盟营养标签。" },
      { en: "Translating a 10 kWh battery capacity into watt-hours for a spec sheet.", zh: "把 10 kWh 的电池容量换算成瓦时，用于规格表。" },
      { en: "Converting a physics particle energy of 13 TeV into joules for a paper.", zh: "把 13 TeV 的物理粒子能量换算成焦耳，用于论文。" },
      { en: "Checking how many joules are in a 9000 BTU/h air conditioner running for an hour.", zh: "计算 9000 BTU/h 空调运行 1 小时折合多少焦耳。" },
    ],
    features: [
      { en: "Spans 24 orders of magnitude, from electronvolts to kWh.", zh: "跨越 24 个数量级，从电子伏特到千瓦时。" },
      { en: "Exact factors: 1 cal = 4.184 J, 1 kWh = 3.6 MJ, 1 eV = 1.602176634e-19 J.", zh: "精确因子：1 cal=4.184 J，1 kWh=3.6 MJ，1 eV=1.602176634e-19 J。" },
      { en: "Distinguishes cal vs kcal (food Calorie) explicitly.", zh: "明确区分 cal 与 kcal（食物卡路里）。" },
      { en: "Fully local computation; no server round-trip.", zh: "完全本地计算，无服务器往返。" },
    ],
    faq: [
      { q: { en: "Is a food Calorie the same as a calorie?", zh: "食物卡路里和卡一样吗？" }, a: { en: "No. The 'Calorie' (capital C) on food labels is a kilocalorie = 1000 small calories = 4184 J. So a 250-Calorie bar contains about 1.046 million joules. This 1000× mix-up is one of the most common nutrition errors.", zh: "不一样。食品标签上的“Calorie”（大写 C）是千卡=1000 小卡=4184 J。一根 250 大卡的能量棒约含 104.6 万焦耳。1000 倍的混淆是最常见的营养错误之一。" } },
      { q: { en: "How many joules are in 1 kWh?", zh: "1 kWh 等于多少焦耳？" }, a: { en: "1 kWh = 1000 W × 3600 s = 3,600,000 J = 3.6 MJ exactly. This is why electricity bills use kWh — a joule is too small a unit for household consumption.", zh: "1 kWh=1000 W×3600 s=精确 3,600,000 J=3.6 MJ。电费之所以用 kWh，是因为焦耳作为家用能耗单位过小。" } },
      { q: { en: "What's the difference between kWh and kW?", zh: "kWh 与 kW 有何区别？" }, a: { en: "kW is power (energy per unit time, the rate at which energy flows). kWh is energy (power × time). A 2 kW heater running for 3 hours consumes 6 kWh of energy. Confusing them is like confusing speed (km/h) with distance (km).", zh: "kW 是功率（单位时间的能量，即能量流动速率）；kWh 是能量（功率×时间）。一台 2 kW 加热器运行 3 小时耗能 6 kWh。混用二者如同把速度（km/h）与距离（km）混为一谈。" } },
      { q: { en: "What is an electronvolt?", zh: "电子伏特是什么？" }, a: { en: "1 eV is the kinetic energy gained by a single electron accelerated through 1 volt of potential difference, defined as exactly 1.602176634×10⁻¹⁹ J. Particle physicists use eV (and MeV, GeV, TeV) because joules are inconveniently large at atomic scale.", zh: "1 eV 是一个电子经 1 伏特电势差加速所获得的动能，精确定义为 1.602176634×10⁻¹⁹ J。粒子物理学家使用 eV（及 MeV、GeV、TeV），因为焦耳在原子尺度下过大不便。" } },
      { q: { en: "How is the calorie defined?", zh: "卡路里如何定义？" }, a: { en: "The thermochemical calorie is defined as exactly 4.184 J. Historically it was the energy to warm 1 g of water by 1°C, but that depends on the starting temperature, so the modern definition pins it to an exact joule value instead.", zh: "热化学卡定义为精确 4.184 J。历史上它指让 1 克水升温 1°C 所需能量，但该值依赖起始温度，故现代定义直接将其固定为精确的焦耳值。" } },
      { q: { en: "Are energy conversions sent to a server?", zh: "能量换算会发到服务器吗？" }, a: { en: "No. The factor table and arithmetic are embedded in the page; you can disconnect the network after load and keep converting.", zh: "不会。因子表与运算都嵌入页面，加载后断网仍可继续换算。" } },
    ],
  },
};

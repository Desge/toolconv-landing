// unit 工具内容 —— 由内容工程并行填充
// 每个换算器正文唯一，含该类单位专属事实（公式、进制、定义基准等），治 thin content。
// 全部纯浏览器本地计算，无网络请求。
import type { ToolContent } from "./tool-content";

export const UNIT_CONTENT: Record<string, ToolContent> = {
  "length-converter": {
    privacyMode: "local",
    relatedSlugs: ["area-converter", "volume-converter", "speed-converter", "weight-converter", "data-storage-converter"],
    intro: {
      en: "ToolConv's length converter handles metric, imperial, and US survey units — from nanometers and ångströms up to miles, nautical miles, and astronomical units — using exact conversion factors evaluated locally in your browser. There is no server call: the factor table is bundled into the page, so you can convert 3.28084 ft/m or 0.9144 m/yd offline without leaking what you're measuring.\n\nThe metric system is built on powers of ten with the metre as the base, while the imperial system inherited non-decimal ratios (12 inches per foot, 3 feet per yard, 1760 yards per mile). Because the international yard was redefined as exactly 0.9144 metre in 1959, every metric↔imperial length conversion is now an exact rational number rather than a physical approximation — which is why 1 inch is exactly 25.4 mm, not 'about 25.4'.",
      zh: "ToolConv 长度换算器覆盖公制、英制与美国测绘单位——从纳米、埃（Å）到英里、海里乃至天文单位（AU），所有换算因子都内置在页面里，由浏览器本地纯函数计算，断网也能用，你的输入不会离开设备。\n\n公制以米为基准、按十进制展开；英制则继承了非十进制的比例（1 英尺=12 英寸，1 码=3 英尺，1 英里=1760 码）。1959 年国际码被精确定义为 0.9144 米后，所有公制与英制之间的长度换算都成了精确的有理数——所以 1 英寸恰好等于 25.4 毫米，而不是“约 25.4”。",
    },
    howToSteps: [
      { en: "Type or paste the numeric value you want to convert.", zh: "输入或粘贴需要换算的数值。" },
      { en: "Select the source unit (e.g. metres, feet, miles).", zh: "选择原始单位（如米、英尺、英里）。" },
      { en: "Pick one or more target units — the result updates live.", zh: "选择一个或多个目标单位，结果实时更新。" },
      { en: "Use the precision control to switch between 2 and 9 decimal places.", zh: "用精度控件在 2 到 9 位小数间切换。" },
      { en: "Copy any result cell with one click to paste into your document.", zh: "点击任意结果格一键复制，粘到文档里使用。" },
    ],
    useCases: [
      { en: "Converting building plans drawn in feet/inches to millimetres for a metric CNC machine.", zh: "把以英尺/英寸绘制的建筑图换算成毫米，供公制 CNC 机床加工。" },
      { en: "Translating running race distances — 5K, 10K, marathon — into miles for a US audience.", zh: "把 5 公里、10 公里、马拉松等跑步距离换算成英里，面向美国读者展示。" },
      { en: "Checking whether a 55-inch TV actually fits a 1250 mm media unit.", zh: "核对 55 英寸电视是否能放进 1250 毫米宽的电视柜。" },
      { en: "Converting nautical-mile trip distances to kilometres for a land-side itinerary.", zh: "把海里航程换算成公里，衔接陆路行程。" },
    ],
    features: [
      { en: "Exact rational factors — 1 in = 25.4 mm exactly, no rounding drift.", zh: "精确有理因子——1 英寸恰好等于 25.4 毫米，无舍入累积误差。" },
      { en: "28 units from ångströms to astronomical units, including US survey feet.", zh: "覆盖从埃到天文单位共 28 种单位，含美国测绘英尺。" },
      { en: "Adjustable precision (2–9 decimals) for engineering and lay use cases.", zh: "精度可调（2–9 位小数），兼顾工程与日常用途。" },
      { en: "Pure client-side evaluation; works fully offline after first load.", zh: "纯客户端求值，首次加载后可完全离线使用。" },
    ],
    faq: [
      { q: { en: "Is 1 inch exactly 25.4 mm?", zh: "1 英寸正好是 25.4 毫米吗？" }, a: { en: "Yes. Since the 1959 international yard and pound agreement defined 1 yard as exactly 0.9144 m, one inch (1/36 of a yard) is exactly 25.4 mm — not an approximation.", zh: "是的。自 1959 年国际码与磅协议把 1 码精确定义为 0.9144 米后，1 英寸（1/36 码）恰好等于 25.4 毫米，不是近似值。" } },
      { q: { en: "What's the difference between a US survey foot and an international foot?", zh: "美国测绘英尺与国际英尺有何区别？" }, a: { en: "The international foot is exactly 0.3048 m. The US survey foot is defined as 1200/3937 m ≈ 0.3048006 m, a difference of about 2 ppm — relevant only for large-scale geodetic surveys, not everyday measurements.", zh: "国际英尺精确为 0.3048 米；美国测绘英尺定义为 1200/3937 米，约 0.3048006 米，两者相差约百万分之二（2 ppm），仅在大尺度大地测量中有意义，日常量测可忽略。" } },
      { q: { en: "Why is a nautical mile 1852 m?", zh: "为什么海里是 1852 米？" }, a: { en: "One nautical mile equals one minute of latitude along a meridian, standardized in 1929 as exactly 1852 m. It makes navigation charts line up with angular coordinates (1° latitude ≈ 60 nautical miles).", zh: "1 海里对应经线上 1 角分的弧长，1929 年被标准化为精确的 1852 米，使航海图与角度坐标对齐——纬度每差 1°约等于 60 海里。" } },
      { q: { en: "How many feet are in a mile?", zh: "1 英里等于多少英尺？" }, a: { en: "1 statute mile = 1760 yards = 5280 feet exactly. A nautical mile is different and equals 6076.12 feet.", zh: "1 法定英里=1760 码=精确 5280 英尺；海里不同，约等于 6076.12 英尺。" } },
      { q: { en: "Are my conversions sent to a server?", zh: "换算结果会上传服务器吗？" }, a: { en: "No. The conversion factor table and the arithmetic both live in the page's JavaScript, so the numbers you enter never leave your browser.", zh: "不会。换算因子表与计算都在页面 JavaScript 中完成，你输入的数值不会离开浏览器。" } },
      { q: { en: "Why do my metric results show floating-point noise like 2.5400000001?", zh: "为什么公制结果会出现 2.5400000001 这类浮点噪声？" }, a: { en: "JavaScript uses IEEE-754 double precision, so some decimal fractions can't be stored exactly. The precision control rounds the displayed result; the underlying value is correct to about 15 significant figures.", zh: "JavaScript 采用 IEEE-754 双精度浮点，部分十进制小数无法精确存储。精度控件会对显示值取整，底层结果仍保留约 15 位有效数字的准确性。" } },
    ],
  },

  "weight-converter": {
    privacyMode: "local",
    relatedSlugs: ["volume-converter", "length-converter", "temperature-converter", "energy-converter", "area-converter"],
    intro: {
      en: "ToolConv's weight converter moves between metric mass (micrograms to tonnes), avoirdupois weight (grains, ounces, pounds, US tons), troy weight for precious metals, and carat for gemstones — all computed locally with exact factors so a 100 oz gold bar reads the same on every device.\n\nNote the physics distinction: mass (kg) is an intrinsic property, while weight (newtons) is a force that depends on gravity. This tool converts units of mass, which is what scales and recipes use. The kilogram itself is now defined by the Planck constant since the 2019 SI redefinition, making every gram derived from a fundamental constant rather than a physical prototype in a Paris vault.",
      zh: "ToolConv 重量换算器在公制质量（微克到吨）、常衡制（格令、盎司、磅、美吨）、贵金属专用的金衡制，以及宝石专用的克拉之间互转，全部本地精确计算，一根 100 盎司金条在任意设备上结果一致。\n\n需注意物理学上的区分：质量（千克）是物体固有属性，而重量（牛顿）是依赖重力的力。本工具换算的是质量单位，也是秤与食谱所用的量。自 2019 年国际单位制重新定义后，千克本身由普朗克常数确定，每一克都源自基本物理常数，而非巴黎地下室里的实体原器。",
    },
    howToSteps: [
      { en: "Enter the value you need to convert.", zh: "输入需要换算的数值。" },
      { en: "Pick the source unit (gram, ounce, pound, troy oz, carat, etc.).", zh: "选择原始单位（克、盎司、磅、金衡盎司、克拉等）。" },
      { en: "Select target unit(s); results recalculate as you type.", zh: "选择目标单位，输入时结果实时重算。" },
      { en: "Adjust decimal precision if you need more or fewer digits.", zh: "如需调整小数位数，可改变精度设置。" },
      { en: "Click a result to copy it to your clipboard.", zh: "点击结果即可复制到剪贴板。" },
    ],
    useCases: [
      { en: "Converting a jewelry spec sheet between troy ounces and grams for international clients.", zh: "在金衡盎司与克之间换算珠宝规格表，服务国际客户。" },
      { en: "Scaling a US recipe that lists flour in cups/ounces to grams for a European kitchen.", zh: "把美式食谱中以杯/盎司计量的面粉换算成克，供欧式厨房使用。" },
      { en: "Calculating shipping weight of a 250 lb pallet in kilograms for an air-freight quote.", zh: "把 250 磅的托盘重量换算成千克，用于空运报价。" },
      { en: "Checking gold bullion pricing per gram when spot price is quoted per troy ounce.", zh: "金价以金衡盎司报价时，换算成每克单价核对。" },
    ],
    features: [
      { en: "Covers avoirdupois, troy, and carat systems in one tool.", zh: "一个工具覆盖常衡、金衡与克拉三套体系。" },
      { en: "Exact factors: 1 lb = 0.45359237 kg exactly, 1 troy oz = 31.1034768 g exactly.", zh: "精确因子：1 磅=精确 0.45359237 千克，1 金衡盎司=精确 31.1034768 克。" },
      { en: "Live multi-target conversion with copy-on-click.", zh: "多目标实时换算，点击即复制。" },
      { en: "100% local — no data leaves your device.", zh: "完全本地处理，数据不离开设备。" },
    ],
    faq: [
      { q: { en: "What's the difference between an ounce and a troy ounce?", zh: "盎司和金衡盎司有何区别？" }, a: { en: "A standard avoirdupois ounce is 28.349523125 g; a troy ounce is 31.1034768 g — about 9.7% heavier. Precious metals are always quoted in troy ounces, so a '100 oz' silver bar weighs more than 100 standard ounces.", zh: "常衡盎司为 28.349523125 克，金衡盎司为 31.1034768 克，约重 9.7%。贵金属始终以金衡盎司报价，所以“100 盎司”银条比 100 常衡盎司更重。" } },
      { q: { en: "Is a US ton the same as a metric tonne?", zh: "美吨和公制吨一样吗？" }, a: { en: "No. 1 US (short) ton = 2000 lb ≈ 907.185 kg. 1 metric tonne = 1000 kg. The UK long ton = 2240 lb ≈ 1016 kg. Always check which 'ton' a document refers to.", zh: "不一样。美制短吨=2000 磅≈907.185 千克；公制吨=1000 千克；英制长吨=2240 磅≈1016 千克。务必核对文档指的是哪种“吨”。" } },
      { q: { en: "Are mass and weight the same thing?", zh: "质量和重量是一回事吗？" }, a: { en: "No. Mass (kg) measures the amount of matter and is constant everywhere; weight (newtons) is the gravitational force on that mass and varies with local g. Scales and recipes use mass units, which is what this converter handles.", zh: "不是。质量（千克）度量物质的量，处处恒定；重量（牛顿）是该质量所受重力，随当地 g 变化。秤与食谱用的是质量单位，本工具换算的正是质量。" } },
      { q: { en: "How many carats are in a gram?", zh: "1 克等于多少克拉？" }, a: { en: "1 carat = 0.2 g exactly, so 1 gram = 5 carats. The carat was standardized to exactly 200 mg in 1907.", zh: "1 克拉=精确 0.2 克，所以 1 克=5 克拉。1907 年克拉被标准化为精确 200 毫克。" } },
      { q: { en: "Why is 1 lb defined as 0.45359237 kg exactly?", zh: "为什么 1 磅精确定义为 0.45359237 千克？" }, a: { en: "The 1959 international yard and pound agreement fixed 1 lb = 0.45359237 kg by definition. Before that, the UK and US pounds differed by a tiny amount; the agreement unified them.", zh: "1959 年国际码与磅协议把 1 磅精确定义为 0.45359237 千克。此前英美两国的磅存在微小差异，该协议统一了定义。" } },
      { q: { en: "Does the converter send my values anywhere?", zh: "换算器会发送我的数值吗？" }, a: { en: "No. All arithmetic is plain JavaScript in your browser tab; nothing is uploaded or logged remotely.", zh: "不会。所有运算都是浏览器标签页内的纯 JavaScript，不上传、不远程记录。" } },
    ],
  },

  "temperature-converter": {
    privacyMode: "local",
    relatedSlugs: ["speed-converter", "length-converter", "weight-converter", "energy-converter", "pressure-converter"],
    intro: {
      en: "ToolConv's temperature converter switches between Celsius, Fahrenheit, Kelvin, and Rankine. Unlike length or weight, temperature conversions are not simple multiplications — each scale has a different zero point, so the math uses affine transforms (multiply then add/subtract) rather than a single ratio.\n\nThe key facts: water freezes at 0°C / 32°F / 273.15 K and boils at 100°C / 212°F / 373.15 K. The Celsius→Fahrenheit formula is °F = °C × 9/5 + 32; Celsius→Kelvin is simply K = °C + 273.15. Kelvin and Rankine are absolute scales starting at absolute zero (0 K = −273.15°C), and are used in thermodynamics and engineering where negative temperatures would be meaningless.",
      zh: "ToolConv 温度换算器在摄氏、华氏、开尔文与兰氏度之间互转。与长度或重量不同，温度换算不是简单乘法——每种温标零点不同，必须用仿射变换（先乘后加减），而非单一比例系数。\n\n关键事实：水冰点为 0°C / 32°F / 273.15 K，沸点为 100°C / 212°F / 373.15 K。摄氏转华氏公式为 °F = °C × 9/5 + 32；摄氏转开尔文则直接 K = °C + 273.15。开尔文与兰氏度是绝对温标，零点为绝对零度（0 K = −273.15°C），用于热力学与工程中不能出现负温度的场景。",
    },
    howToSteps: [
      { en: "Enter the temperature value to convert.", zh: "输入要换算的温度值。" },
      { en: "Choose the source scale (°C, °F, K, or °R).", zh: "选择原始温标（°C、°F、K 或 °R）。" },
      { en: "Select target scale(s); the formula is applied instantly.", zh: "选择目标温标，公式即时套用。" },
      { en: "For negative inputs, the tool correctly handles below-freezing values.", zh: "输入负值时，工具可正确处理零下温度。" },
      { en: "Copy the converted value with one click.", zh: "一键复制换算结果。" },
    ],
    useCases: [
      { en: "Translating a US weather forecast in °F to °C for a European audience.", zh: "把美国华氏天气预报换算成摄氏，面向欧洲读者。" },
      { en: "Converting a 350°F baking recipe to °C for a metric oven.", zh: "把 350°F 的烘焙食谱换算成摄氏，用于公制烤箱。" },
      { en: "Switching a thermodynamics homework value between Kelvin and Rankine.", zh: "在热力学作业里把开尔文与兰氏度互转。" },
      { en: "Checking absolute-zero approximations in Celsius for a physics demo.", zh: "为物理演示核对绝对零度的摄氏近似值。" },
    ],
    features: [
      { en: "Correct affine-transform math — handles zero-point offset, not just ratios.", zh: "正确的仿射变换——处理零点偏移，而非仅按比例。" },
      { en: "Supports °C, °F, K, and °R with proper absolute-zero handling.", zh: "支持 °C、°F、K、°R，并正确处理绝对零度。" },
      { en: "Works offline; the formulas are pure JavaScript.", zh: "可离线使用，公式为纯 JavaScript。" },
      { en: "No input sent to any server.", zh: "输入不发送至任何服务器。" },
    ],
    faq: [
      { q: { en: "What is the formula to convert Celsius to Fahrenheit?", zh: "摄氏转华氏的公式是什么？" }, a: { en: "°F = °C × 9/5 + 32. Equivalently °F = °C × 1.8 + 32. For example, 20°C → 68°F. Note the +32 offset is required because the two scales have different zero points.", zh: "°F = °C × 9/5 + 32，等价于 °F = °C × 1.8 + 32。例如 20°C=68°F。注意 +32 偏移必不可少，因为两种温标零点不同。" } },
      { q: { en: "Why isn't temperature conversion just multiplication?", zh: "为什么温度换算不是单纯乘法？" }, a: { en: "Because Celsius and Fahrenheit have different zero points: 0°C (freezing) equals 32°F, not 0°F. You must first scale the interval (×9/5) and then shift the origin (+32). Kelvin and Celsius share the same 1-degree interval but differ only by the 273.15 offset.", zh: "因为摄氏与华氏零点不同：0°C（冰点）对应 32°F 而非 0°F。必须先按比例缩放温差（×9/5），再平移原点（+32）。开尔文与摄氏每度间隔相同，仅相差 273.15 的偏移。" } },
      { q: { en: "Is 0°C the same as 273 K?", zh: "0°C 等于 273 K 吗？" }, a: { en: "Almost — precisely 0°C = 273.15 K. The 273.15 offset is exact by definition. Using 273 introduces a 0.15 K error, which matters in scientific work.", zh: "近似但不精确——0°C 严格等于 273.15 K，273.15 这个偏移是定义上的精确值。用 273 会引入 0.15 K 误差，科学计算中不可忽略。" } },
      { q: { en: "At what temperature do Celsius and Fahrenheit read the same?", zh: "摄氏与华氏在什么温度读数相同？" }, a: { en: "At −40°. Since °F = °C × 9/5 + 32, solving °C = °F gives −40°C = −40°F. It's the only point where the two scales coincide.", zh: "在 −40° 时相同。由 °F = °C × 9/5 + 32 解 °C = °F，得 −40°C = −40°F，这是两温标唯一的交点。" } },
      { q: { en: "Can temperature go below 0 K?", zh: "温度能低于 0 K 吗？" }, a: { en: "No. 0 K is absolute zero — the point of minimum thermal energy. Negative Kelvin temperatures don't exist in the conventional sense (though some quantum systems show 'negative temperature' as a statistical artifact, that's hotter than infinity, not colder than zero).", zh: "不能。0 K 为绝对零度，是热能最低点，常规意义上不存在负开尔文温度（某些量子系统出现的“负温度”是统计意义上的异常态，比无穷大还热，并非比零度更冷）。" } },
      { q: { en: "Does the tool upload my temperature values?", zh: "工具会上传我的温度数值吗？" }, a: { en: "No. Conversion runs as a local function in your browser; no network request is made for any value you enter.", zh: "不会。换算在浏览器中作为本地函数运行，你输入的任何数值都不会发起网络请求。" } },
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
    relatedSlugs: ["length-converter", "area-converter", "weight-converter", "pressure-converter", "temperature-converter"],
    intro: {
      en: "ToolConv's volume converter handles metric units (mL, L, m³), US customary cups/pints/quarts/gallons, imperial (UK) liquid units, and cooking measures (tablespoon, teaspoon, fluid ounce). It computes locally from exact factors wherever the definitions are exact — notably, 1 US gallon = 3.785411784 L exactly, while 1 imperial gallon = 4.54609 L exactly.\n\nThe recurring gotcha: US and imperial liquid units are not the same. A US gallon is about 3.785 L, an imperial gallon is about 4.546 L — a 20% difference that has sunk more than one recipe. Volume is length cubed, so 1 m³ = 1000 L exactly and 1 L = 1000 cm³, but the US fluid ounce (29.5735 mL) and imperial fluid ounce (28.4131 mL) differ because they descend from different historical gallon definitions.",
      zh: "ToolConv 体积换算器覆盖公制单位（mL、L、m³）、美制杯/品脱/夸脱/加仑、英制（UK）液体单位，以及烹饪计量（汤匙、茶匙、液量盎司）。凡定义精确处均本地精确计算——例如 1 美加仑=精确 3.785411784 L，而 1 英制加仑=精确 4.54609 L。\n\n常见陷阱：美制与英制液体单位并不相同。美加仑约 3.785 L，英制加仑约 4.546 L，相差约 20%，曾毁掉不少食谱。体积是长度的立方，故 1 m³=精确 1000 L，1 L=1000 cm³；但美制液量盎司（29.5735 mL）与英制液量盎司（28.4131 mL）不同，因二者源自不同的历史加仑定义。",
    },
    howToSteps: [
      { en: "Enter the volume to convert.", zh: "输入要换算的体积。" },
      { en: "Pick the source unit (L, mL, US gallon, UK gallon, cup, tbsp, etc.).", zh: "选择原始单位（L、mL、美加仑、英加仑、杯、汤匙等）。" },
      { en: "Choose target unit(s); results update instantly.", zh: "选择目标单位，结果即时更新。" },
      { en: "Watch the US/UK flag on gallon/cup units to avoid mixing systems.", zh: "留意加仑/杯单位上的 US/UK 标识，避免混用两套体系。" },
      { en: "Click any result to copy it.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Scaling a US recipe calling for '1 cup' milk into millilitres for a metric kitchen.", zh: "把美式食谱中的“1 杯”牛奶换算成毫升，供公制厨房使用。" },
      { en: "Converting a UK fuel-economy figure in imperial gallons to US gallons.", zh: "把以英制加仑计的英国油耗换算成美加仑。" },
      { en: "Translating an industrial 5000 L tank spec into cubic metres for a CAD model.", zh: "把 5000 L 的工业储罐规格换算成立方米，用于 CAD 建模。" },
      { en: "Converting 2 tablespoons of an ingredient to teaspoons for a dosing chart.", zh: "把 2 汤匙的配料换算成茶匙，用于剂量表。" },
    ],
    features: [
      { en: "Separates US and imperial liquid systems to prevent recipe disasters.", zh: "区分美制与英制液体体系，避免食谱出错。" },
      { en: "Exact factors: 1 US gallon = 3.785411784 L, 1 imperial gallon = 4.54609 L.", zh: "精确因子：1 美加仑=3.785411784 L，1 英制加仑=4.54609 L。" },
      { en: "Includes cooking units: cup, tbsp, tsp, fl oz.", zh: "含烹饪单位：杯、汤匙、茶匙、液量盎司。" },
      { en: "All computation is local; nothing is uploaded.", zh: "全部本地计算，不上传任何数据。" },
    ],
    faq: [
      { q: { en: "Why are US and imperial gallons different?", zh: "美加仑和英制加仑为何不同？" }, a: { en: "They descend from different historical definitions. 1 US gallon = 3.785411784 L (231 cubic inches), while 1 imperial gallon = 4.54609 L (the volume of 10 lb of water at 4°C). The imperial gallon is about 20% larger.", zh: "二者源自不同历史定义。1 美加仑=3.785411784 L（231 立方英寸）；1 英制加仑=4.54609 L（4°C 时 10 磅水的体积）。英制加仑约大 20%。" } },
      { q: { en: "How many millilitres is 1 US cup?", zh: "1 美制杯等于多少毫升？" }, a: { en: "1 US legal cup = 240 mL exactly. The US 'customary' cup is 236.5882365 mL (8 US fl oz). Most modern recipes use the 240 mL cup; the tool labels which one it applies.", zh: "1 美制法定杯=精确 240 mL；美制“习惯杯”为 236.5882365 mL（8 美制液量盎司）。现代食谱多用 240 mL 杯，工具会标注采用的是哪一种。" } },
      { q: { en: "Is 1 tablespoon the same everywhere?", zh: "1 汤匙全球都一样吗？" }, a: { en: "No. 1 US tbsp = 14.7868 mL (½ fl oz), 1 metric tbsp = 15 mL exactly, 1 Australian tbsp = 20 mL, and 1 UK tbsp = 15 mL (historically 17.7582 mL). The tool uses the US and metric variants and labels them clearly.", zh: "不一样。1 美制汤匙=14.7868 mL（½ 液量盎司），公制汤匙=精确 15 mL，澳大利亚汤匙=20 mL，英制汤匙=15 mL（旧制 17.7582 mL）。工具采用美制与公制两种并明确标注。" } },
      { q: { en: "Why is 1 litre exactly 1000 cm³?", zh: "为什么 1 升恰好是 1000 立方厘米？" }, a: { en: "The litre was redefined in 1964 as exactly 1 cubic decimetre (1 dm³), which equals 1000 cm³. (From 1901–1964 it was defined as the volume of 1 kg of water at 4°C, which introduced tiny variations.)", zh: "1964 年升被重新定义为精确 1 立方分米（1 dm³），即 1000 cm³。1901–1964 年间曾定义为 4°C 时 1 千克水的体积，存在微小偏差。" } },
      { q: { en: "How many litres are in a cubic metre?", zh: "1 立方米等于多少升？" }, a: { en: "1 m³ = 1000 L exactly, because 1 m = 10 dm and 1 dm³ = 1 L, so 10³ = 1000 litres per cubic metre.", zh: "1 m³=精确 1000 L，因为 1 m=10 dm，而 1 dm³=1 L，所以 10 的立方=1000 升。" } },
      { q: { en: "Are my volume inputs sent to a server?", zh: "体积输入会发到服务器吗？" }, a: { en: "No. Volume conversion is a pure in-browser function; you can use it with the network fully disconnected.", zh: "不会。体积换算是纯浏览器函数，完全断网也能使用。" } },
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
    relatedSlugs: ["length-converter", "time-converter", "speed-converter", "area-converter", "volume-converter"],
    intro: {
      en: "ToolConv's data-storage converter distinguishes decimal (SI) prefixes (kB, MB, GB, TB — powers of 1000) from binary prefixes (KiB, MiB, GiB, TiB — powers of 1024), and includes bit/byte conversions for network rates. All math is local, which matters because the kB-vs-KiB ambiguity is exactly the kind of detail that causes a '1 TB drive shows only 931 GB' support ticket.\n\nThe recurring confusion: operating systems have historically used 'KB' to mean 1024 bytes (a binary kibibyte), while storage vendors use 'KB' to mean 1000 bytes (a decimal kilobyte). The IEC binary prefixes (KiB, MiB, GiB) were introduced in 1998 to remove that ambiguity. So 1 GB = 10⁹ bytes = 0.9313 GiB, and a '1 TB' hard drive holds 10¹² bytes but shows as ~931 GiB in an OS using binary units. This tool always labels which system it's using.",
      zh: "ToolConv 存储换算器区分十进制（国际单位制）前缀（kB、MB、GB、TB——以 1000 为底）与二进制前缀（KiB、MiB、GiB、TiB——以 1024 为底），并包含用于网络速率的比特/字节换算。全部本地计算——kB 与 KiB 的混淆正是“1 TB 硬盘只显示 931 GB”这类工单的根源，值得严谨处理。\n\n长期以来的混淆：操作系统历来用“KB”表示 1024 字节（二进制 kibibyte），而存储厂商用“KB”表示 1000 字节（十进制 kilobyte）。1998 年 IEC 引入二进制前缀（KiB、MiB、GiB）正是为消除歧义。所以 1 GB=10⁹ 字节=0.9313 GiB，一块标称“1 TB”的硬盘实际容量为 10¹² 字节，但在使用二进制单位的系统里只显示约 931 GiB。本工具始终标注使用的是哪套体系。",
    },
    howToSteps: [
      { en: "Enter the data size to convert.", zh: "输入要换算的数据大小。" },
      { en: "Pick the source unit — note the KB (1000) vs KiB (1024) distinction.", zh: "选择原始单位，注意 KB（1000）与 KiB（1024）的区别。" },
      { en: "Choose target unit(s); results update live.", zh: "选择目标单位，结果实时更新。" },
      { en: "Toggle between byte and bit output for network-rate calculations.", zh: "在字节与比特输出间切换，用于网络速率计算。" },
      { en: "Click any result to copy.", zh: "点击结果复制。" },
    ],
    useCases: [
      { en: "Explaining why a 1 TB drive shows only 931 GB in the OS.", zh: "解释为什么 1 TB 硬盘在系统里只显示 931 GB。" },
      { en: "Converting a 500 GiB cloud disk into decimal GB for a billing summary.", zh: "把 500 GiB 的云盘换算成十进制 GB，用于账单汇总。" },
      { en: "Translating a 1 Gbps network link into MB/s for a download-time estimate.", zh: "把 1 Gbps 网络带宽换算成 MB/s，估算下载时间。" },
      { en: "Checking how many 4 KiB blocks fit in a 2 MB cache.", zh: "计算 2 MB 缓存能容纳多少个 4 KiB 块。" },
    ],
    features: [
      { en: "Explicitly separates SI (KB=1000) from binary (KiB=1024) prefixes.", zh: "明确区分国际单位制（KB=1000）与二进制（KiB=1024）前缀。" },
      { en: "Includes bit/byte conversions for network throughput (bps, Kbps, Gbps).", zh: "含用于网络吞吐的比特/字节换算（bps、Kbps、Gbps）。" },
      { en: "Shows the exact byte count alongside each converted value.", zh: "每个换算结果旁显示精确字节数。" },
      { en: "Pure local arithmetic; no server calls.", zh: "纯本地运算，无服务器调用。" },
    ],
    faq: [
      { q: { en: "Why does my 1 TB drive show only 931 GB?", zh: "为什么 1 TB 硬盘只显示 931 GB？" }, a: { en: "Drive vendors use decimal SI units: 1 TB = 10¹² bytes. Most operating systems display in binary units but label them 'GB': 1 TB ÷ 1024³ ≈ 931.3 'GB' (really GiB). The actual bytes are identical — only the prefix convention differs.", zh: "硬盘厂商用十进制国际单位制：1 TB=10¹² 字节。多数操作系统用二进制单位显示却标作“GB”：1 TB÷1024³≈931.3“GB”（实为 GiB）。实际字节数完全相同，仅前缀约定不同。" } },
      { q: { en: "What's the difference between KB and KiB?", zh: "KB 与 KiB 有何区别？" }, a: { en: "1 KB = 1000 bytes (decimal, SI). 1 KiB = 1024 bytes (binary, IEC). The IEC introduced KiB/MiB/GiB in 1998 to disambiguate, because 'KB' had been used for both 1000 and 1024 historically.", zh: "1 KB=1000 字节（十进制，国际单位制）；1 KiB=1024 字节（二进制，IEC）。IEC 于 1998 年引入 KiB/MiB/GiB 以消除歧义，因为历史上“KB”曾被同时用于 1000 和 1024。" } },
      { q: { en: "How many bytes are in 1 MiB?", zh: "1 MiB 等于多少字节？" }, a: { en: "1 MiB = 1024 × 1024 = 1,048,576 bytes exactly. 1 MB (decimal) = 1,000,000 bytes exactly. The difference is about 4.86%.", zh: "1 MiB=1024×1024=精确 1,048,576 字节；1 MB（十进制）=精确 1,000,000 字节，相差约 4.86%。" } },
      { q: { en: "Is a gigabit the same as a gigabyte?", zh: "吉比特与吉字节一样吗？" }, a: { en: "No. 1 gigabit (Gb) = 10⁹ bits. 1 gigabyte (GB) = 10⁹ bytes = 8 × 10⁹ bits. A '1 Gbps' network link therefore transfers at most 125 MB/s (1 Gbit ÷ 8 = 0.125 GB), before protocol overhead.", zh: "不一样。1 吉比特=10⁹ 比特；1 吉字节=10⁹ 字节=8×10⁹ 比特。“1 Gbps”的链路理论最高 125 MB/s（1 Gbit÷8=0.125 GB），尚未扣除协议开销。" } },
      { q: { en: "Why do RAM sizes come in powers of 1024?", zh: "为什么内存容量以 1024 为底？" }, a: { en: "Memory is addressed by binary lines, so capacities naturally fall on powers of 2. A '16 GB' DIMM is actually 16 GiB = 2³⁴ bytes. Disk storage, by contrast, is marketed in decimal SI units, which is why the conventions diverge.", zh: "内存按二进制地址线寻址，容量自然落在 2 的幂上。一根“16 GB”内存条实为 16 GiB=2³⁴ 字节；硬盘则按十进制国际单位制标称，故两套约定出现分歧。" } },
      { q: { en: "Does the tool upload my storage values?", zh: "工具会上传存储数值吗？" }, a: { en: "No. Every prefix factor is hardcoded in the page and all division runs locally; nothing about your input travels over the network.", zh: "不会。所有前缀因子都硬编码在页面里，除法运算全部本地完成，输入不会经过网络。" } },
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

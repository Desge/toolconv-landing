// unit 工具内容 —— 由内容工程并行填充
// 每个换算器正文唯一，含该类单位专属事实（公式、进制、定义基准等），治 thin content。
// 全部纯浏览器本地计算，无网络请求。
import type { ToolContent } from "./tool-content";

export const UNIT_CONTENT: Record<string, ToolContent> = {
  "length-converter": {
    privacyMode: "local",
    relatedSlugs: ["area-converter", "volume-converter", "weight-converter"],
    description: { en: "Convert a single length between meters, kilometers, centimeters, millimeters, inches, feet, yards, and miles.", zh: "在米、千米、厘米、毫米、英寸、英尺、码和英里之间换算单个长度数值。" },
    intro: {
      en: "Length Converter converts the input to meters first, then divides by the number of meters in one target unit. For example, one inch is exactly 2.54 cm, so a 72-inch shelf is 182.88 cm wide. The main result updates as you edit, and the table lists equivalents in the other supported units.",
      zh: "长度换算先把输入值换成米，再除以每个目标单位对应的米数。例如一英寸等于 2.54 厘米，所以 72 英寸宽的架子等于 182.88 厘米。修改输入时主结果会实时更新，下方表格会列出其他支持单位的对应值。",
    },
    howToSteps: [
      { en: "Enter a single number in Value. For a decimal, use a period, such as 1.5.", zh: "在「输入数值」中填写一个数。小数请使用小数点，例如 1.5。" },
      { en: "Choose the source unit under From and the desired unit under To. For the shelf example, enter 72, choose Inch, then choose Centimeter.", zh: "在「从」选择原单位，在「到」选择目标单位。以架子为例，输入 72，再选择英寸和厘米。" },
      { en: "Check the result and its unit. Swap reverses the selected units and recalculates from the same input number.", zh: "核对结果及单位。「交换」会调换所选单位，并用同一个输入数值重新计算。" },
    ],
    faq: [
      { q: { en: "How can I enter 5 ft 6 in?", zh: "如何输入 5 英尺 6 英寸？" }, a: { en: "Combine the parts in one unit first. Five feet are 60 inches, so enter 66 inches to get 167.64 cm.", zh: "先把各部分合成同一单位。5 英尺等于 60 英寸，因此可以输入 66 英寸，得出 167.64 厘米。" } },
      { q: { en: "How are small or large results displayed?", zh: "很小或很大的数值会怎样显示？" }, a: { en: "The display rounds ordinary values to at most eight decimal places and uses scientific notation for very small or very large values.", zh: "普通数值最多显示八位小数。数值很小或很大时，界面会用科学记数法表示。" } },
    ],
  },

  "weight-converter": {
    privacyMode: "local",
    relatedSlugs: ["volume-converter", "length-converter", "temperature-converter", "energy-converter", "area-converter"],
    intro: {
      en: "The weight converter switches a single numeric value between kilogram, gram, milligram, pound, ounce, stone, and metric ton. It converts through kilograms as the base unit, so 1 lb is treated as exactly 0.45359237 kg.\n\nThe result updates as you type, and the lower table lists the converted value in every supported unit at once. It converts these seven mass units only — there are no troy ounces, carats, grains, micrograms, or US short tons, and results are not click-to-copy.",
      zh: "重量换算在千克、克、毫克、磅、盎司、英石和公吨之间换算单个数值。工具以千克为基准单位，其中 1 磅按精确的 0.45359237 千克计算。\n\n输入时结果实时更新，下方表格会同时列出所有支持单位的结果。工具只包含这七种质量单位，不含金衡盎司、克拉、格令、微克或美制短吨，结果也没有点击复制功能。",
    },
    howToSteps: [
      { en: "Enter a number in Value; decimals use a period such as 1.5.", zh: "在「输入数值」中输入一个数，小数使用小数点，例如 1.5。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the result and the table of all seven units; use Swap to reverse From and To.", zh: "查看结果及七种单位的换算表；点击「交换」可对调起点与目标单位。" },
    ],
    useCases: [
      { en: "Converting a shipping weight from pounds to kilograms.", zh: "把以磅计的包裹重量换算为千克。" },
      { en: "Checking a recipe quantity between grams and ounces.", zh: "核对食谱中克与盎司的换算。" },
      { en: "Converting a large metric ton figure to kilograms for a quote.", zh: "把公吨报价换算为千克。" },
    ],
    features: [
      { en: "Converts among kg, g, mg, lb, oz, stone, and metric ton.", zh: "支持千克、克、毫克、磅、盎司、英石和公吨互换。" },
      { en: "Shows a live result plus a table of all supported units.", zh: "实时显示结果，并列出全部支持单位的换算表。" },
      { en: "Formats ordinary values up to eight decimals and uses scientific notation for very large or very small results.", zh: "普通数值最多显示八位小数，极大或极小结果用科学记数法。" },
    ],
    faq: [
      { q: { en: "Does it include troy ounces or carats?", zh: "支持金衡盎司或克拉吗？" }, a: { en: "No. The supported list is kg, g, mg, lb, oz, stone, and metric ton only.", zh: "不支持。单位列表只有 kg、g、mg、lb、oz、英石和公吨。" } },
      { q: { en: "Is a US ton supported?", zh: "支持美制短吨吗？" }, a: { en: "No. Only the metric ton (t) is included, equal to 1000 kg.", zh: "不支持。工具只包含公吨（t，等于 1000 kg）。" } },
      { q: { en: "Why is the result not copyable by clicking?", zh: "为什么不能点击结果复制？" }, a: { en: "The result panel has no copy-on-click behavior; use your browser's normal text selection if you need to copy a value.", zh: "结果面板没有点击复制功能；如需复制数值，请使用浏览器常规文本选择。" } },
    ],
  },

  "temperature-converter": {
    privacyMode: "local",
    relatedSlugs: ["speed-converter", "length-converter", "weight-converter", "energy-converter", "pressure-converter"],
    intro: {
      en: "The temperature converter switches a single value between Celsius, Fahrenheit, Kelvin, and Rankine. Because the scales have different zero points, each conversion applies a scale-and-offset formula rather than a simple ratio.\n\nThe result updates as you edit, and the lower table shows the value in all four scales. Use From and To to choose the two highlighted units and Swap to reverse them; the tool has no copy button or decimal-precision selector.",
      zh: "温度换算在摄氏度、华氏度、开尔文和兰氏度之间换算单个数值。由于各温标零点不同，换算使用带偏移的公式，而不是简单比例。\n\n输入修改时结果实时更新，下方表格会同时列出四种温标的结果。可用「从」与「到」选择两个高亮单位，并用「交换」反转；工具没有复制按钮或小数精度选择器。",
    },
    howToSteps: [
      { en: "Enter the temperature value.", zh: "输入温度数值。" },
      { en: "Choose the source scale under From and the target scale under To.", zh: "在「从」选择原始温标，在「到」选择目标温标。" },
      { en: "Read the main result and the table showing all four scales.", zh: "查看主结果及显示四种温标的表格。" },
    ],
    useCases: [
      { en: "Converting an oven temperature from Fahrenheit to Celsius.", zh: "把烤箱温度从华氏度换算为摄氏度。" },
      { en: "Translating a weather forecast value between °C and °F.", zh: "在 °C 与 °F 之间转换天气预报数值。" },
      { en: "Checking a physics value in Kelvin and Rankine.", zh: "核对以开尔文和兰氏度表示的数值。" },
    ],
    features: [
      { en: "Handles Celsius, Fahrenheit, Kelvin, and Rankine with affine formulas.", zh: "用仿射公式处理摄氏、华氏、开尔文和兰氏度。" },
      { en: "Updates the main result and four-unit table as you type.", zh: "输入时同步更新主结果与四单位表格。" },
      { en: "Runs locally in the browser without uploading values.", zh: "在浏览器本地计算，不上传数值。" },
    ],
    faq: [
      { q: { en: "What formula converts Celsius to Fahrenheit?", zh: "摄氏转华氏用什么公式？" }, a: { en: "°F = °C × 9/5 + 32. For example, 20°C becomes 68°F.", zh: "°F = °C × 9/5 + 32。例如 20°C 等于 68°F。" } },
      { q: { en: "Does the tool convert below freezing?", zh: "可以换算零下温度吗？" }, a: { en: "Yes. Negative Celsius and Fahrenheit values are accepted and converted with the same formulas.", zh: "可以。摄氏与华氏的负值同样按公式换算。" } },
      { q: { en: "Can I pick more than one target scale?", zh: "可以选择多个目标温标吗？" }, a: { en: "The To selector highlights one target, while the table below lists all four units at once.", zh: "「到」选择器高亮一个目标单位，下方表格则同时列出全部四种单位。" } },
    ],
  },

  "speed-converter": {
    privacyMode: "local",
    relatedSlugs: ["length-converter", "time-converter", "temperature-converter", "pressure-converter", "area-converter"],
    intro: {
      en: "The speed converter switches a value between meters per second, kilometers per hour, miles per hour, feet per second, and knots. Every unit is converted through meters per second as the base.\n\nThe result updates immediately and the table shows all five units. Mach number is not included, and there is no click-to-copy action.",
      zh: "速度换算在米/秒、公里/小时、英里/小时、英尺/秒和节之间换算单个数值，所有单位都以米/秒为基准换算。\n\n结果即时更新，表格列出全部五个单位。工具不包含马赫数，也没有点击复制功能。",
    },
    howToSteps: [
      { en: "Enter the speed value.", zh: "输入速度数值。" },
      { en: "Pick the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the main result and the table of all five speed units.", zh: "查看主结果和五个速度单位的换算表。" },
    ],
    useCases: [
      { en: "Converting a car speed between km/h and mph.", zh: "在 km/h 与 mph 之间换算车速。" },
      { en: "Translating a wind or aviation speed between knots and km/h.", zh: "在节与公里/小时之间换算风速或航空速度。" },
      { en: "Converting meters per second to feet per second.", zh: "把米/秒换算为英尺/秒。" },
    ],
    features: [
      { en: "Covers m/s, km/h, mph, ft/s, and knots.", zh: "覆盖 m/s、km/h、mph、ft/s 和节。" },
      { en: "Uses m/s as the common base and updates live.", zh: "以 m/s 为统一基准，输入时实时更新。" },
      { en: "Lists every supported unit in one conversion table.", zh: "在同一换算表中列出所有支持单位。" },
    ],
    faq: [
      { q: { en: "How fast is 1 mph in km/h?", zh: "1 mph 等于多少 km/h？" }, a: { en: "1 mph = 1.609344 km/h, because 1 mile is exactly 1609.344 meters.", zh: "1 mph = 1.609344 km/h，因为 1 英里精确等于 1609.344 米。" } },
      { q: { en: "Is Mach number supported?", zh: "支持马赫数吗？" }, a: { en: "No. The five units are m/s, km/h, mph, ft/s, and knots only.", zh: "不支持。工具只有 m/s、km/h、mph、ft/s 和节这五个单位。" } },
      { q: { en: "How many km/h is 1 knot?", zh: "1 节是多少 km/h？" }, a: { en: "1 knot = 1.852 km/h, using the standard nautical mile of 1852 meters.", zh: "1 节 = 1.852 km/h，按 1 海里等于 1852 米计算。" } },
    ],
  },

  "area-converter": {
    privacyMode: "local",
    relatedSlugs: ["length-converter", "volume-converter", "data-storage-converter", "pressure-converter", "energy-converter"],
    intro: {
      en: "The area converter switches a value among square meters, square kilometers, square centimeters, square feet, square yards, acres, and hectares. Each unit converts through square meters using squared length factors.\n\nThe result and the seven-unit table update as you type. The supported list does not include square inches, square miles, mu, tsubo, or pyeong, and there is no copy or precision control.",
      zh: "面积换算在平方米、平方公里、平方厘米、平方英尺、平方码、英亩和公顷之间换算数值，各面积单位都按长度因子的平方经平方米换算。\n\n结果与七单位表格随输入实时更新。支持列表不包含平方英寸、平方英里、亩、坪或平，也没有复制或精度控件。",
    },
    howToSteps: [
      { en: "Enter the area value.", zh: "输入面积数值。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the result and the table listing all seven supported area units.", zh: "查看结果和列出全部七种面积单位的表格。" },
    ],
    useCases: [
      { en: "Converting a property area between square meters and square feet.", zh: "在平方米与平方英尺之间换算房产面积。" },
      { en: "Checking a land parcel listed in acres or hectares.", zh: "核对以英亩或公顷标注的地块面积。" },
      { en: "Converting a large site from square kilometers to hectares.", zh: "把大面积地块从平方公里换算为公顷。" },
    ],
    features: [
      { en: "Includes square meters, square kilometers, square centimeters, square feet, square yards, acres, and hectares.", zh: "包含平方米、平方公里、平方厘米、平方英尺、平方码、英亩和公顷。" },
      { en: "Shows the selected result and every supported equivalent at once.", zh: "同时显示所选结果与所有支持单位的对应值。" },
      { en: "Uses exact fixed factors such as 1 acre = 4046.8564224 m².", zh: "使用固定精确因子，例如 1 英亩 = 4046.8564224 m²。" },
    ],
    faq: [
      { q: { en: "Does it include mu, tsubo, or pyeong?", zh: "包含亩、坪或平吗？" }, a: { en: "No. Only the seven metric and imperial area units listed in the From and To menus are available.", zh: "不包含。工具只有「从」和「到」菜单中列出的七种公制与英制面积单位。" } },
      { q: { en: "How many square meters is one acre?", zh: "1 英亩是多少平方米？" }, a: { en: "1 acre = 4046.8564224 m² exactly, based on 43,560 square feet with 1 ft = 0.3048 m.", zh: "1 英亩 = 4046.8564224 m²，由 43,560 平方英尺和 1 英尺 = 0.3048 米得到。" } },
      { q: { en: "How many hectares is one square kilometer?", zh: "1 平方公里是多少公顷？" }, a: { en: "1 km² = 100 hectares, because 1 km² is 1,000,000 m² and 1 hectare is 10,000 m².", zh: "1 km² = 100 公顷，因为 1 平方公里为 1,000,000 m²，1 公顷为 10,000 m²。" } },
    ],
  },

  "volume-converter": {
    privacyMode: "local",
    relatedSlugs: ["length-converter", "area-converter", "weight-converter", "pressure-converter", "temperature-converter"],
    intro: {
      en: "The volume converter switches a value among liters, milliliters, cubic meters, US gallon, US quart, US pint, US cup, and US fluid ounce. All units convert through liters using fixed factors.\n\nOnly US customary liquid measures are included; imperial UK gallons and cooking spoons such as tablespoons or teaspoons are not in the unit list. Results are not click-to-copy and there is no precision setting.",
      zh: "体积换算在升、毫升、立方米、美制加仑、美制夸脱、美制品脱、美制杯和美制液体盎司之间换算数值，各单位的因子都以升为基准。\n\n工具只包含美制液量单位，不含英制（UK）加仑，也没有汤匙、茶匙等烹饪勺单位。结果没有点击复制功能，也没有精度设置。",
    },
    howToSteps: [
      { en: "Enter the volume value.", zh: "输入体积数值。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the result and the table showing all eight volume units.", zh: "查看结果和显示全部八个体积单位的表格。" },
    ],
    useCases: [
      { en: "Converting a recipe quantity between liters and US cups.", zh: "把食谱用量在升与美制杯之间换算。" },
      { en: "Converting a tank volume from cubic meters to liters.", zh: "把储罐体积从立方米换算为升。" },
      { en: "Checking a container size in US gallons and fluid ounces.", zh: "核对美制加仑与液体盎司标注的容器容量。" },
    ],
    features: [
      { en: "Covers liters, milliliters, cubic meters, US gallon, quart, pint, cup, and fluid ounce.", zh: "覆盖升、毫升、立方米、美制加仑、夸脱、品脱、杯和液体盎司。" },
      { en: "Uses fixed factors such as 1 US gallon = 3.785411784 L.", zh: "使用固定因子，例如 1 美制加仑 = 3.785411784 L。" },
      { en: "Updates the main result and full table together.", zh: "同步更新主结果与完整换算表。" },
    ],
    faq: [
      { q: { en: "Does it support imperial UK gallons?", zh: "支持英制（UK）加仑吗？" }, a: { en: "No. The only gallon, quart, pint, cup, and fluid ounce units are US measures.", zh: "不支持。工具中的加仑、夸脱、品脱、杯和液体盎司均为美制单位。" } },
      { q: { en: "Can I convert tablespoons or teaspoons?", zh: "可以换算汤匙或茶匙吗？" }, a: { en: "No. The supported list has eight units and does not include tablespoons or teaspoons.", zh: "不可以。支持列表只有八个单位，不含汤匙或茶匙。" } },
      { q: { en: "How many milliliters are in 1 US cup?", zh: "1 美制杯是多少毫升？" }, a: { en: "The US customary cup used here is 236.5882365 mL (0.2365882365 L).", zh: "这里采用美制杯，等于 236.5882365 mL（0.2365882365 L）。" } },
    ],
  },

  "time-converter": {
    privacyMode: "local",
    relatedSlugs: ["speed-converter", "length-converter", "data-storage-converter", "weight-converter", "area-converter"],
    intro: {
      en: "The time converter switches a value among seconds, minutes, hours, days, weeks, months, and years. Seconds, minutes, hours, days, and weeks use exact fixed factors.\n\nThe month and year entries use fixed average factors: 1 month = 2,629,746 seconds (the Gregorian average month) and 1 year = 31,556,952 seconds (365.2425 days). There are no nanoseconds, microseconds, or Julian-year options, and no copy action.",
      zh: "时间换算在秒、分钟、小时、天、周、月、年之间换算数值；秒、分钟、小时、天和周使用精确固定因子。\n\n月和年使用固定平均因子：1 月 = 2,629,746 秒（格里高利历平均月），1 年 = 31,556,952 秒（365.2425 天）。工具不包含纳秒、微秒或儒略年选项，也没有复制功能。",
    },
    howToSteps: [
      { en: "Enter the duration value.", zh: "输入时长数值。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the result and the table of all seven supported time units.", zh: "查看结果和全部七种支持时间单位的表格。" },
    ],
    useCases: [
      { en: "Converting a project duration from weeks to days.", zh: "把项目周期从周换算为天。" },
      { en: "Checking how many hours a number of days represents.", zh: "核对若干天等于多少小时。" },
      { en: "Converting a long period between average months and years.", zh: "按平均月与年换算较长周期。" },
    ],
    features: [
      { en: "Covers seconds, minutes, hours, days, weeks, average months, and average years.", zh: "覆盖秒、分钟、小时、天、周、平均月和平均年。" },
      { en: "Shows all seven units in the table as you type.", zh: "输入时在表格中同步显示全部七个单位。" },
      { en: "Uses a fixed Gregorian average month and year factor.", zh: "使用固定的格里高利历平均月与年平均因子。" },
    ],
    faq: [
      { q: { en: "Is a month treated as 30 days?", zh: "一个月按 30 天计算吗？" }, a: { en: "No. A month is 2,629,746 seconds, which is 365.2425 ÷ 12 days, about 30.44 days.", zh: "不是。一个月为 2,629,746 秒，即 365.2425 ÷ 12 天，约 30.44 天。" } },
      { q: { en: "Does it support nanoseconds or microseconds?", zh: "支持纳秒或微秒吗？" }, a: { en: "No. The smallest supported unit is the second.", zh: "不支持。最小支持单位是秒。" } },
      { q: { en: "Can I choose Julian or Gregorian years?", zh: "可以选择儒略年或格里高利年吗？" }, a: { en: "No. The year factor is fixed at 31,556,952 seconds (365.2425 days).", zh: "不能。年因子固定为 31,556,952 秒（365.2425 天）。" } },
    ],
  },

  "data-storage-converter": {
    privacyMode: "local",
    relatedSlugs: ["length-converter", "time-converter", "speed-converter", "area-converter", "volume-converter"],
    intro: {
      en: "The data storage converter switches a value among decimal byte units (B, KB, MB, GB, TB, each using powers of 1000) and binary units (KiB, MiB, GiB, TiB, each using powers of 1024). It converts only byte-based storage units.\n\nThere is no bit output and no bit/byte toggle for network rates; bps, Kbps, and Gbps are not supported. The table lists all nine units, and results are not click-to-copy.",
      zh: "数据存储换算在十进制字节单位（B、KB、MB、GB、TB，按 1000 的幂）与二进制单位（KiB、MiB、GiB、TiB，按 1024 的幂）之间换算数值，只处理以字节为基础的单位。\n\n工具没有 bit 输出，也没有用于网络速率的 bit/byte 切换；不支持 bps、Kbps、Gbps。表格列出全部九个单位，结果没有点击复制功能。",
    },
    howToSteps: [
      { en: "Enter the storage value.", zh: "输入存储数值。" },
      { en: "Choose the source unit, noting KB (1000 bytes) versus KiB (1024 bytes).", zh: "选择原始单位，注意区分 KB（1000 字节）与 KiB（1024 字节）。" },
      { en: "Read the result and the table covering all nine byte units.", zh: "查看结果和覆盖全部九个字节单位的表格。" },
    ],
    useCases: [
      { en: "Comparing decimal GB with binary GiB for a storage size.", zh: "比较存储容量的十进制 GB 与二进制 GiB。" },
      { en: "Converting bytes into MB or MiB for a file size.", zh: "把字节数换算为 MB 或 MiB 文件大小。" },
      { en: "Understanding why a 1 TB drive reports about 931 GiB in binary units.", zh: "理解为何 1 TB 硬盘在二进制单位下约为 931 GiB。" },
    ],
    features: [
      { en: "Separates decimal KB/MB/GB/TB (×1000) from binary KiB/MiB/GiB/TiB (×1024).", zh: "区分十进制 KB/MB/GB/TB（×1000）与二进制 KiB/MiB/GiB/TiB（×1024）。" },
      { en: "Includes bytes and both unit families in one conversion table.", zh: "在同一表格中包含字节与两套单位。" },
      { en: "Runs locally and updates as you type.", zh: "本地运行，输入时实时更新。" },
    ],
    faq: [
      { q: { en: "Does it convert bits or Mbps?", zh: "可以换算 bit 或 Mbps 吗？" }, a: { en: "No. All nine supported units are byte-based; there are no bit units or network-rate conversions.", zh: "不可以。九个支持单位都以字节为基础，不含 bit 单位或网络速率换算。" } },
      { q: { en: "What is the difference between KB and KiB?", zh: "KB 与 KiB 有什么区别？" }, a: { en: "1 KB = 1,000 bytes in this tool, while 1 KiB = 1,024 bytes.", zh: "在本工具中 1 KB = 1,000 字节，而 1 KiB = 1,024 字节。" } },
      { q: { en: "How many bytes are in 1 MiB?", zh: "1 MiB 是多少字节？" }, a: { en: "1 MiB = 1,024 × 1,024 = 1,048,576 bytes. 1 MB here is 1,000,000 bytes.", zh: "1 MiB = 1,024 × 1,024 = 1,048,576 字节；这里的 1 MB 为 1,000,000 字节。" } },
    ],
  },

  "pressure-converter": {
    privacyMode: "local",
    relatedSlugs: ["area-converter", "weight-converter", "temperature-converter", "energy-converter", "length-converter"],
    intro: {
      en: "The pressure converter switches a value among pascal, kilopascal, megapascal, bar, psi, atmosphere, and millimeter of mercury. Each unit converts through pascals using fixed factors.\n\nThe tool does not include kgf/cm², mmH₂O, a separate torr unit, or a gauge-versus-absolute pressure toggle. It converts the numeric pressure value you enter and does not adjust for atmospheric pressure.",
      zh: "压力换算在帕斯卡、千帕、兆帕、巴、psi、大气压和毫米汞柱之间换算数值，所有单位都以帕斯卡为基准使用固定因子。\n\n工具不包含 kgf/cm²、mmH₂O、单独的 torr 单位，也没有表压/绝压切换；它只换算输入的压力数值，不自动做大气压修正。",
    },
    howToSteps: [
      { en: "Enter the pressure value.", zh: "输入压力数值。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the result and the table of all seven pressure units.", zh: "查看结果和全部七种压力单位的表格。" },
    ],
    useCases: [
      { en: "Converting tire pressure between psi and kPa or bar.", zh: "在 psi、kPa 或 bar 之间换算胎压。" },
      { en: "Converting bar to psi for a compressor or tool specification.", zh: "把空压机或工具规格中的 bar 换算为 psi。" },
      { en: "Checking atmospheric pressure between atm, bar, and mmHg.", zh: "在 atm、bar 与 mmHg 之间核对大气压数值。" },
    ],
    features: [
      { en: "Covers Pa, kPa, MPa, bar, psi, atm, and mmHg.", zh: "覆盖 Pa、kPa、MPa、bar、psi、atm 和 mmHg。" },
      { en: "Uses fixed factors such as 1 atm = 101,325 Pa and 1 bar = 100,000 Pa.", zh: "使用固定因子，例如 1 atm = 101,325 Pa、1 bar = 100,000 Pa。" },
      { en: "Shows all seven equivalents in one table.", zh: "在同一表格中显示全部七种单位的结果。" },
    ],
    faq: [
      { q: { en: "Does it include kgf/cm² or mmH₂O?", zh: "包含 kgf/cm² 或 mmH₂O 吗？" }, a: { en: "No. Only Pa, kPa, MPa, bar, psi, atm, and mmHg are available.", zh: "不包含。工具只提供 Pa、kPa、MPa、bar、psi、atm 和 mmHg。" } },
      { q: { en: "How many pascals are in 1 psi?", zh: "1 psi 是多少帕？" }, a: { en: "The converter uses 1 psi = 6894.757293 Pa.", zh: "换算器使用 1 psi = 6894.757293 Pa。" } },
      { q: { en: "Does it convert gauge pressure to absolute pressure?", zh: "会把表压换算为绝压吗？" }, a: { en: "No. There is no gauge/absolute switch; add or subtract atmospheric pressure yourself if needed.", zh: "不会。工具没有表压/绝压切换；如需换算请自行加上或减去大气压。" } },
    ],
  },

  "energy-converter": {
    privacyMode: "local",
    relatedSlugs: ["weight-converter", "temperature-converter", "pressure-converter", "length-converter", "time-converter"],
    intro: {
      en: "The energy converter switches a value among joules, kilojoules, calories, kilocalories, watt-hours, kilowatt-hours, BTU, and electronvolts. All units convert through joules with fixed factors.\n\nThe result and the eight-unit table update as you type. Results are not click-to-copy, and no precision selector is provided.",
      zh: "能量换算在焦耳、千焦、卡、千卡、瓦时、千瓦时、英热单位和电子伏特之间换算数值，所有单位都以焦耳为基准使用固定因子。\n\n结果与八单位表格随输入实时更新。结果没有点击复制功能，也没有精度选择器。",
    },
    howToSteps: [
      { en: "Enter the energy value.", zh: "输入能量数值。" },
      { en: "Choose the source unit under From and the target unit under To.", zh: "在「从」选择原始单位，在「到」选择目标单位。" },
      { en: "Read the main result and the table of all eight supported energy units.", zh: "查看主结果和全部八种支持能量单位的表格。" },
    ],
    useCases: [
      { en: "Converting kilocalories on a food label to kilojoules.", zh: "把食品标签上的千卡换算为千焦。" },
      { en: "Checking a battery capacity between kWh and watt-hours.", zh: "在 kWh 与瓦时之间核对电池容量。" },
      { en: "Converting BTU to joules for an appliance specification.", zh: "把设备规格中的 BTU 换算为焦耳。" },
    ],
    features: [
      { en: "Covers J, kJ, cal, kcal, Wh, kWh, BTU, and eV.", zh: "覆盖 J、kJ、cal、kcal、Wh、kWh、BTU 和 eV。" },
      { en: "Distinguishes calories (cal) from food-label kilocalories (kcal).", zh: "区分小卡（cal）与食品标签千卡（kcal）。" },
      { en: "Uses fixed factors such as 1 cal = 4.184 J and 1 kWh = 3,600,000 J.", zh: "使用固定因子，例如 1 cal = 4.184 J、1 kWh = 3,600,000 J。" },
    ],
    faq: [
      { q: { en: "Is a food-label Calorie the same as a calorie?", zh: "食品标签上的 Calorie 和小卡一样吗？" }, a: { en: "No. A food-label Calorie is a kilocalorie (kcal) = 1000 cal = 4184 J; the tool lists kcal separately.", zh: "不一样。食品标签的 Calorie 是千卡（kcal）= 1000 cal = 4184 J；工具将 kcal 单独列出。" } },
      { q: { en: "How many joules are in 1 kWh?", zh: "1 kWh 等于多少焦耳？" }, a: { en: "1 kWh = 3,600,000 J, because 1 watt-hour is 3600 J and 1 kWh is 1000 watt-hours.", zh: "1 kWh = 3,600,000 J，因为 1 瓦时为 3600 J，1 kWh 为 1000 瓦时。" } },
      { q: { en: "Can I click a result to copy it?", zh: "可以点击结果复制吗？" }, a: { en: "No. The result rows are display-only; select the text manually if you need to copy a value.", zh: "不可以。结果行只用于显示；如需复制请手动选中文本。" } },
    ],
  },
};

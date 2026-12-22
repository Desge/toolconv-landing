// 计算器类工具内容（calc 分类）—— 由内容工程并行填充
// 含 formula 字段，GEO 动作 G4：LLM 引用 "how is X calculated" 的关键事实块
import type { ToolContent } from "./tool-content";

export const CALC_CONTENT: Record<string, ToolContent> = {
  "age-calculator": {
    privacyMode: "local",
    relatedSlugs: ["date-difference-calculator", "add-subtract-days-calculator", "business-days-calculator"],
    intro: {
      en: "The age calculator shows the calendar interval between a birth date and a target date as completed years, months, and days, plus the total elapsed months and days. Dates are compared in UTC calendar days, so leap years and month lengths are handled without time-zone drift.\n\nThe target date defaults to 2026-06-30 in the form; enter any date on or after the birth date, such as a future milestone date or an \"as of\" date on a form.",
      zh: "年龄计算器把出生日期与目标日期之间的日历间隔显示为完整年、月、日，并给出相隔总月数和总天数。日期按 UTC 日历天比较，因此闰年与月份天数不会因时区产生偏差。\n\n表单中的目标日期初始值为 2026-06-30；可输入不早于出生日期的任意日期，例如未来生日或表格要求的“截至某日”。",
    },
    formula: {
      expression: { en: "Age = Target date − Birth date (completed years, months, days)", zh: "年龄 = 目标日期 − 出生日期（完整年、月、日）" },
      explanation: {
        en: "The tool subtracts the birth date from the target date at the day, month, and year level, borrowing from the previous month when the target day is earlier than the birth day. It also reports total months (completed years × 12 + completed months) and total elapsed days.",
        zh: "工具按日、月、年逐级用目标日期减去出生日期；目标日小于出生日时向上一月借位。结果还会显示总月数（完整年 × 12 + 完整月）和相隔总天数。",
      },
    },
    howToSteps: [
      { en: "Enter the birth date in the first field.", zh: "在第一个输入框填写出生日期。" },
      { en: "Enter the target date on or after the birth date.", zh: "填写不早于出生日期的目标日期。" },
      { en: "Select Calculate to read the exact age, total months, and total days; use Copy result to copy all values.", zh: "点击「计算」查看精确年龄、总月数与总天数；点击「复制结果」可复制全部数值。" },
    ],
    useCases: [
      { en: "Filling an \"age as of\" date on a school, visa, or insurance form.", zh: "填写学校、签证或保险表格中要求的“截至某日年龄”。" },
      { en: "Checking how many days have passed since a birth date for a milestone post.", zh: "统计从出生日期至某个里程碑日期的相隔天数。" },
      { en: "Checking the age a child will be on a future appointment date.", zh: "核对儿童在未来预约日期当天的年龄。" },
    ],
    features: [
      { en: "Returns completed years, months, and days together with total months and total days.", zh: "同时返回完整年月日、总月数和总天数。" },
      { en: "Accepts any valid target date on or after the birth date.", zh: "目标日期可为出生日期当天或之后的任意有效日期。" },
      { en: "Runs locally in the browser and includes a Copy result action.", zh: "在浏览器本地计算，并提供「复制结果」按钮。" },
    ],
    faq: [
      { q: { en: "How is the exact age calculated?", zh: "精确年龄怎么计算？" }, a: { en: "The calculator subtracts day, month, and year values in UTC calendar days and borrows from the previous month when needed. The main result shows completed years, months, and remaining days.", zh: "计算器按 UTC 日历天逐级相减日、月、年，必要时向上一月借位；主结果显示完整年、月与剩余天数。" } },
      { q: { en: "Does it count leap years?", zh: "会计入闰年吗？" }, a: { en: "Yes. Because it subtracts real UTC calendar dates, 29 February is included in the total-days count when it falls in the interval.", zh: "会。由于按真实 UTC 日历日期相减，区间内的 2 月 29 日会计入总天数。" } },
      { q: { en: "What if the target date is before the birth date?", zh: "目标日期早于出生日期会怎样？" }, a: { en: "The calculation stops with an alert asking for a target date after the birth date. Enter a later date instead.", zh: "工具会显示错误提示，要求目标日期晚于出生日期；请改填较晚的日期。" } },
    ],
  },
  "date-difference-calculator": {
    privacyMode: "local",
    relatedSlugs: ["age-calculator", "add-subtract-days-calculator", "business-days-calculator", "hours-calculator"],
    intro: {
      en: "The date difference calculator reports the number of calendar days between a start date and an end date. It also shows the same span as weeks plus remaining days, an inclusive count that adds the end date, and both dates in the selected language format.\n\nEnter the dates in any valid order with the end date on or after the start date. The calculation uses UTC calendar days and does not count weekdays, weekends, or public holidays separately.",
      zh: "日期差计算器显示开始日期与结束日期之间相隔的日历天数，同时给出按周加剩余天数表示的跨度、把结束日期也计入的含首尾天数，以及按当前语言格式化的两个日期。\n\n结束日期必须不早于开始日期。计算按 UTC 日历天进行，不单独统计工作日、周末或法定节假日。",
    },
    formula: {
      expression: { en: "Total days = End date − Start date (UTC calendar days); inclusive days = total days + 1", zh: "相差天数 = 结束日期 − 开始日期（UTC 日历天）；含首尾天数 = 相差天数 + 1" },
      explanation: {
        en: "Dates are converted to UTC midnight so daylight-saving changes do not alter the count. The inclusive figure adds one day to count both the start and end date.",
        zh: "日期先换算为 UTC 零点，因此夏令时变化不会影响计数。含首尾天数在差值上加 1，把开始日期和结束日期都算进去。",
      },
    },
    howToSteps: [
      { en: "Choose the start date.", zh: "选择开始日期。" },
      { en: "Choose the end date on or after the start date.", zh: "选择不早于开始日期的结束日期。" },
      { en: "Select Calculate to read total days, weeks and days, inclusive days, and both formatted dates.", zh: "点击「计算」，查看相差天数、周和天、含首尾天数及格式化后的起止日期。" },
    ],
    useCases: [
      { en: "Counting calendar days between a project kickoff and launch date.", zh: "统计项目启动日到上线日之间的日历天数。" },
      { en: "Checking how many days a contract, warranty, or notice period spans.", zh: "核对合同、保修期或通知期的天数。" },
      { en: "Converting an elapsed day count into whole weeks plus days.", zh: "把相隔天数换算为整周加剩余天数。" },
    ],
    features: [
      { en: "Shows elapsed days, weeks plus days, and inclusive days in one result.", zh: "同时显示相隔天数、周和天与含首尾天数。" },
      { en: "Uses UTC calendar dates to avoid daylight-saving shifts.", zh: "按 UTC 日历日期计算，避免夏令时偏移。" },
      { en: "Rejects an end date that is earlier than the start date.", zh: "结束日期早于开始日期时给出错误提示。" },
    ],
    faq: [
      { q: { en: "Does the total include both the start and end dates?", zh: "相差天数包含开始和结束日期吗？" }, a: { en: "No. The total is the elapsed difference between the dates. The inclusive days row adds one so both endpoints are counted.", zh: "不包含。主结果是两个日期之间的差值；「含首尾天数」一行会加 1，把开始和结束日期都算上。" } },
      { q: { en: "Are weekends or holidays excluded?", zh: "会排除周末或节假日吗？" }, a: { en: "No. This tool counts every calendar day. Use the business days calculator if you need to count Monday to Friday only.", zh: "不会，本工具统计全部日历天。若只统计周一至周五，请使用工作日计算器。" } },
      { q: { en: "What happens if the end date is earlier?", zh: "结束日期更早会怎样？" }, a: { en: "The tool shows an error and clears the result. Swap the dates so the end date is on or after the start date.", zh: "工具会报错并清空结果，请调换日期，使结束日期不早于开始日期。" } },
    ],
  },
  "add-subtract-days-calculator": {
    privacyMode: "local",
    relatedSlugs: ["date-difference-calculator", "business-days-calculator", "age-calculator"],
    intro: {
      en: "The add/subtract days calculator moves a starting date forward or backward by a number of calendar days. Choose Add days or Subtract days, enter a non-negative day count, and the result date appears with the applied day offset.\n\nIt is limited to whole calendar days: there are no week, month, or year units and no business-day skipping. Use the date difference calculator to count days between dates, or the business days calculator for weekday counts.",
      zh: "日期加减计算器把开始日期向前或向后移动指定日历天数。选择「增加天数」或「减少天数」，输入非负整数天数，即可看到结果日期与应用的带符号天数。\n\n本工具只支持整天日历运算，不提供周、月、年单位，也不跳过周末。若需统计两日期之间的天数，请用日期差计算器；若只数工作日，请用工作日计算器。",
    },
    formula: {
      expression: { en: "Result date = Start date ± calendar days", zh: "结果日期 = 开始日期 ± 日历天数" },
      explanation: {
        en: "The tool adds or subtracts the entered whole number of days using UTC date arithmetic. The result row shows the signed number of calendar days applied.",
        zh: "工具用 UTC 日期运算加上或减去输入的整天数；结果区会显示带正负号的日历天数。",
      },
    },
    howToSteps: [
      { en: "Pick the starting date.", zh: "选择开始日期。" },
      { en: "Choose Add days or Subtract days, then enter a non-negative whole number of days.", zh: "选择「增加天数」或「减少天数」，再输入非负整数天数。" },
      { en: "Select Calculate to see the result date and the applied calendar-day offset.", zh: "点击「计算」，查看结果日期和带符号的日历天数。" },
    ],
    useCases: [
      { en: "Finding the date 30 calendar days after a deadline start.", zh: "计算某期限起点之后第 30 个日历日的日期。" },
      { en: "Finding the date 90 days before an event date.", zh: "计算某活动日期前 90 天的日期。" },
      { en: "Checking a warranty or renewal date a fixed number of days out.", zh: "核对固定天数后的保修或续期日期。" },
    ],
    features: [
      { en: "Adds or subtracts any whole number of calendar days.", zh: "支持加减任意整天日历天数。" },
      { en: "Handles month and year boundaries using UTC dates.", zh: "按 UTC 日期跨月、跨年计算。" },
      { en: "Shows both the result and the signed day offset.", zh: "同时显示结果日期与带符号天数。" },
    ],
    faq: [
      { q: { en: "Can I subtract days instead of adding?", zh: "可以减去天数吗？" }, a: { en: "Yes. Choose Subtract days and enter the day count; the result date moves that many calendar days earlier.", zh: "可以。选择「减少天数」并输入天数，结果日期会向前移动相应日历天。" } },
      { q: { en: "Can I enter negative days?", zh: "可以输入负数吗？" }, a: { en: "No. The days field accepts zero or positive values; use the Add or Subtract control for the direction.", zh: "不可以。天数只能为 0 或正数，增减方向由「增加/减少」选择控制。" } },
      { q: { en: "Does it skip weekends or count business days?", zh: "会跳过周末或按工作日计算吗？" }, a: { en: "No. Every calendar day is counted. For Monday-to-Friday counts, use the business days calculator.", zh: "不会，每一天都计入。若只需周一至周五，请使用工作日计算器。" } },
    ],
  },
  "business-days-calculator": {
    privacyMode: "local",
    relatedSlugs: ["add-subtract-days-calculator", "date-difference-calculator", "hours-calculator"],
    intro: {
      en: "The business days calculator counts Monday-to-Friday dates between a start date and an end date, including both dates when they fall on weekdays. It also reports the full calendar-day total and the number of weekend days in the interval.\n\nPublic holidays are not built in and there is no holiday list field; subtract any holidays you need to exclude by hand. The end date must be on or after the start date.",
      zh: "工作日计算器统计开始日期与结束日期之间的周一至周五日期，开始和结束日期若为工作日也会计入。结果同时给出区间日历天数和周末天数。\n\n工具未内置法定节假日，也没有节假日列表输入框；如需排除节假日，请自行从结果中减去对应天数。结束日期必须不早于开始日期。",
    },
    formula: {
      expression: { en: "Business days = count of Monday–Friday dates from start through end, inclusive", zh: "工作日 = 从开始日期到结束日期（含首尾）之间周一至周五的天数" },
      explanation: {
        en: "The calculator walks each UTC date from the start date to the end date inclusive and counts Monday through Friday. Calendar days and weekend days are reported in the result rows.",
        zh: "计算器逐个遍历从开始日期到结束日期（含两端）的 UTC 日期，统计周一到周五的天数；结果同时列出日历天数和周末天数。",
      },
    },
    howToSteps: [
      { en: "Pick the start date.", zh: "选择开始日期。" },
      { en: "Pick the end date on or after the start date.", zh: "选择不早于开始日期的结束日期。" },
      { en: "Select Calculate to read business days, calendar days, and weekend days.", zh: "点击「计算」，查看工作日、日历天数和周末天数。" },
    ],
    useCases: [
      { en: "Checking the number of weekdays in a project or SLA window.", zh: "核对项目或服务期限内的周一至周五天数。" },
      { en: "Estimating working days in a payroll or billing period.", zh: "估算薪资或账期内的上班天数。" },
      { en: "Separating weekday and weekend counts for planning.", zh: "分别为工作日与周末做计划统计。" },
    ],
    features: [
      { en: "Counts Monday–Friday dates inclusive of both endpoints.", zh: "按周一至周五统计，并包含首尾日期。" },
      { en: "Reports calendar days and weekend days alongside business days.", zh: "同时给出日历天数和周末天数。" },
      { en: "Runs entirely in the browser using UTC calendar dates.", zh: "在浏览器本地按 UTC 日历日期计算。" },
    ],
    faq: [
      { q: { en: "Are public holidays excluded?", zh: "会排除法定节假日吗？" }, a: { en: "No. Only Saturdays and Sundays are excluded automatically. Subtract any public holidays you observe from the business-day result.", zh: "不会。工具只自动排除周六和周日；请自行从工作日结果中扣除你所在地区的节假日。" } },
      { q: { en: "Are the start and end dates included?", zh: "开始和结束日期都算进去吗？" }, a: { en: "Yes. If either date is a weekday it is counted, and the calendar-days row also includes both endpoints.", zh: "是的。若首尾日期是工作日都会被计入，日历天数也包含首尾两端。" } },
      { q: { en: "Can it add a number of business days to a date?", zh: "能把若干工作日加到某日期上吗？" }, a: { en: "No. This tool only counts weekdays between two dates. Use Add/Subtract Days for calendar-day offsets.", zh: "不能。本工具只统计两个日期之间的工作日；如需偏移日期，请使用日期加减计算器。" } },
    ],
  },
  "hours-calculator": {
    privacyMode: "local",
    relatedSlugs: ["time-card-calculator", "business-days-calculator", "date-difference-calculator"],
    intro: {
      en: "The hours calculator finds the time between a start hour and an end hour, returning hours and minutes, decimal hours, and the break length used. Enter decimal clock hours such as 9 or 17.5, and an optional break in minutes.\n\nIf the end value is lower than the start value, the shift is treated as overnight and 24 hours are added automatically. Times are decimal-hour fields only; the form does not include a 12/24-hour or AM/PM toggle.",
      zh: "小时计算器计算开始小时与结束小时之间的时长，返回时分表示、十进制小时和所用休息分钟。输入十进制钟点，如 9 或 17.5，并可填写休息分钟数。\n\n若结束值小于开始值，工具会按跨夜班自动加 24 小时。时间字段仅接受十进制小时，表单没有 12/24 小时或 AM/PM 切换。",
    },
    formula: {
      expression: { en: "Worked hours = End hour − Start hour (− break minutes); add 24 hours if End < Start", zh: "工作时长 = 结束小时 − 开始小时（减去休息分钟）；结束小于开始时加 24 小时" },
      explanation: {
        en: "Start and end are entered as decimal clock hours, such as 17.5 for 17:30. If the end value is smaller than the start value, the calculator treats the shift as crossing midnight and adds 24 hours before subtracting the break.",
        zh: "开始与结束时间使用十进制小时输入，例如 17.5 表示 17:30。若结束值小于开始值，则按跨午夜处理，加 24 小时后再扣除休息时间。",
      },
    },
    howToSteps: [
      { en: "Enter the start hour and end hour as decimal clock values, e.g. 9 and 17.5.", zh: "输入开始和结束小时（十进制钟点），例如 9 和 17.5。" },
      { en: "Enter the break in minutes if it should be deducted.", zh: "如需扣除休息，填写休息分钟数。" },
      { en: "Select Calculate to read the worked time and decimal hours; Copy result copies both.", zh: "点击「计算」查看工作时长与十进制小时；「复制结果」会复制这两项。" },
    ],
    useCases: [
      { en: "Turning a 9:00–17:30 shift with a 30-minute break into decimal hours.", zh: "把 9:00–17:30 且休息 30 分钟的班次换算为十进制小时。" },
      { en: "Checking an overnight shift that ends after midnight.", zh: "核对跨午夜结束的夜班时长。" },
      { en: "Preparing hours for a timesheet or freelance invoice.", zh: "为工时表或自由职业账单准备小时数。" },
    ],
    features: [
      { en: "Handles overnight shifts by adding 24 hours when the end is earlier.", zh: "结束小时更早时自动加 24 小时处理跨夜班。" },
      { en: "Reports h m duration, decimal hours, and break minutes.", zh: "同时显示时分时长、十进制小时与休息分钟。" },
      { en: "Rejects a break that is longer than the elapsed time.", zh: "休息时长超过经过时间时给出错误提示。" },
    ],
    faq: [
      { q: { en: "How do I enter 5:30 PM?", zh: "下午 5:30 怎么输入？" }, a: { en: "Enter 17.5 in the end-hour field. There is no AM/PM toggle, so convert clock times to decimal 24-hour values first.", zh: "在结束小时中输入 17.5。工具没有 AM/PM 切换，请先换算为 24 小时制小数值。" } },
      { q: { en: "Does it handle overnight shifts?", zh: "支持跨夜班吗？" }, a: { en: "Yes. When the end value is lower than the start value, 24 hours are added automatically before the break is deducted.", zh: "支持。结束值小于开始值时，会先自动加 24 小时再扣除休息时间。" } },
      { q: { en: "Can I enter minutes directly?", zh: "可以直接输入分钟吗？" }, a: { en: "Only for the break field. Start and end are decimal hours, so 17 hours 30 minutes is entered as 17.5.", zh: "只有休息字段使用分钟；开始和结束为十进制小时，因此 17 小时 30 分钟应输入 17.5。" } },
    ],
  },
  "loan-calculator": {
    privacyMode: "local",
    relatedSlugs: ["mortgage-calculator", "monthly-payment-calculator", "amortization-calculator", "simple-interest-calculator"],
    intro: {
      en: "The loan calculator estimates the fixed monthly payment for a loan from the amount borrowed, annual interest rate, and term in years. It also shows the loan principal, total interest, and total payments over the term.\n\nThe result is an estimate for a fixed-rate amortizing loan. The tool does not build a full amortization schedule, include fees, or model extra payments; the result includes a note that taxes, fees, insurance, and lender terms are not included.",
      zh: "贷款计算器根据借款金额、年利率和贷款年限估算固定月供，同时显示贷款本金、总利息与总还款额。\n\n结果适用于固定利率等额摊还贷款的估算；工具不生成完整摊还表，也不计入手续费或额外还款。结果中注明未包含税费、保险、手续费和具体贷款机构条款。",
    },
    formula: {
      expression: { en: "M = P × r(1+r)^n / ((1+r)^n − 1), where r = annual rate / 12 and n = years × 12", zh: "月供 = 本金 × r(1+r)^n / ((1+r)^n − 1)，其中 r = 年利率 / 12，n = 年数 × 12" },
      explanation: {
        en: "The monthly rate is the annual rate divided by 12 and the term is converted from years to months. When the annual rate is 0%, the payment is simply principal divided by months.",
        zh: "月利率为年利率除以 12，期限由年换算为月。年利率为 0% 时，月供等于本金除以月数。",
      },
    },
    howToSteps: [
      { en: "Enter the loan amount.", zh: "输入贷款金额。" },
      { en: "Enter the annual interest rate and the loan term in years.", zh: "输入年利率与贷款年限。" },
      { en: "Select Calculate to read the monthly payment, loan amount, total interest, and total payments.", zh: "点击「计算」，查看月供、贷款本金、总利息与总还款。" },
    ],
    useCases: [
      { en: "Comparing fixed-rate personal or auto loan offers by monthly payment.", zh: "按月供比较固定利率个人贷款或车贷方案。" },
      { en: "Estimating total interest over different loan terms in years.", zh: "估算不同年限下的总利息。" },
      { en: "Checking the monthly cost of a borrow amount before applying.", zh: "申请前核对某借款金额的月供负担。" },
    ],
    features: [
      { en: "Uses the standard fixed-rate amortizing payment formula, including the 0% rate case.", zh: "采用标准固定利率摊还公式，并处理 0% 利率情况。" },
      { en: "Shows monthly payment, loan amount, total interest, and total payments.", zh: "同时显示月供、贷款本金、总利息和总还款。" },
      { en: "Works locally and notes that fees, insurance, and lender terms are excluded.", zh: "本地计算，并注明未包含税费、保险与贷款机构条款。" },
    ],
    faq: [
      { q: { en: "Which term unit should I enter?", zh: "期限单位是什么？" }, a: { en: "Years. The field is labeled years and the calculator converts the term to months internally.", zh: "年。字段标为年，工具会在内部换算为月数。" } },
      { q: { en: "Does the result include fees or insurance?", zh: "结果包含手续费或保险吗？" }, a: { en: "No. It covers principal and interest only and shows a reminder that taxes, fees, insurance, and lender terms are excluded.", zh: "不包含。结果只估算本金与利息，并提示未包含税费、保险、手续费和贷款机构条款。" } },
      { q: { en: "Can I add an extra monthly payment?", zh: "可以添加每月额外还款吗？" }, a: { en: "No. This calculator does not have an extra-payment field or amortization schedule; it returns the fixed payment and interest totals.", zh: "不可以。本工具没有额外还款字段或摊还表，只返回固定月供与利息总额。" } },
    ],
  },
  "mortgage-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator", "amortization-calculator", "monthly-payment-calculator", "compound-interest-calculator"],
    intro: {
      en: "The mortgage calculator estimates the monthly principal-and-interest payment from a home price, down payment amount, annual interest rate, and loan term in years. It also shows the loan amount, total interest, and total payments.\n\nThe estimate covers principal and interest only. Property taxes, home insurance, HOA fees, and PMI are not fields in this tool and are not included; the result displays a note reminding you to verify additional costs with the lender.",
      zh: "房贷计算器根据房价、首付金额、年利率和贷款年限估算每月本金与利息还款，同时显示贷款本金、总利息与总还款。\n\n估算只包含本金和利息，工具没有房产税、房屋保险、物业费或 PMI 字段，也不计入这些费用；结果会提示你向贷款机构核实额外成本。",
    },
    formula: {
      expression: { en: "Loan amount = Home price − Down payment; M = P × r(1+r)^n / ((1+r)^n − 1)", zh: "贷款本金 = 房价 − 首付；月供 = 本金 × r(1+r)^n / ((1+r)^n − 1)" },
      explanation: {
        en: "The calculator subtracts the down payment from the home price to get the principal, converts the annual rate and term in years to monthly values, and applies the fixed-rate amortizing payment formula. Down payment must be less than the home price.",
        zh: "工具用房价减去首付得到本金，将年利率与年数换算为月利率和月数，再套用固定利率等额摊还公式。首付必须小于房价。",
      },
    },
    howToSteps: [
      { en: "Enter the home price and the down payment amount.", zh: "输入房价和首付金额。" },
      { en: "Enter the annual interest rate and the loan term in years.", zh: "输入年利率和贷款年限。" },
      { en: "Select Calculate to read the monthly payment, loan amount, total interest, and total payments.", zh: "点击「计算」，查看月供、贷款本金、总利息和总还款。" },
    ],
    useCases: [
      { en: "Checking the principal-and-interest payment for a home price and down payment.", zh: "根据房价与首付核对本金加利息月供。" },
      { en: "Comparing 15-year and 30-year terms for the same loan amount.", zh: "比较相同贷款金额下 15 年与 30 年期的差异。" },
      { en: "Seeing how a larger down payment reduces the loan amount and interest.", zh: "查看提高首付如何减少贷款本金和利息。" },
    ],
    features: [
      { en: "Derives the loan amount from home price minus down payment.", zh: "按房价减首付计算贷款本金。" },
      { en: "Shows monthly payment, total interest, and total payments.", zh: "显示月供、总利息和总还款。" },
      { en: "Notes that taxes, insurance, fees, and lender terms are excluded.", zh: "提示未包含税费、保险、手续费和贷款机构条款。" },
    ],
    faq: [
      { q: { en: "Is the down payment entered as an amount or a percentage?", zh: "首付按金额还是比例输入？" }, a: { en: "As a currency amount. The field is labeled Down payment with a currency prefix, not a percentage.", zh: "按金额输入。字段为带货币前缀的「首付」，不是百分比。" } },
      { q: { en: "Does the result include property tax and insurance?", zh: "结果包含房产税和保险吗？" }, a: { en: "No. The calculator only computes principal and interest. Add taxes, insurance, and fees separately when budgeting.", zh: "不包含。本工具只计算本金与利息；做预算时请另行加上税费和保险。" } },
      { q: { en: "What if the down payment is larger than the home price?", zh: "首付大于房价会怎样？" }, a: { en: "The tool shows an error requiring the down payment to be less than the home price.", zh: "工具会报错，要求首付小于房价。" } },
    ],
  },
  "compound-interest-calculator": {
    privacyMode: "local",
    relatedSlugs: ["simple-interest-calculator", "savings-calculator", "investment-return-calculator", "loan-calculator"],
    intro: {
      en: "The compound interest calculator projects the future value of a single starting amount when interest is added to the balance at a chosen compounding frequency. Enter the principal, annual rate, years, and compounds per year; the result shows the future value, interest earned, and total growth percentage.\n\nThere is no recurring contribution field and no principal/contribution breakdown. Negative annual rates are accepted, and compounds per year is a free numeric field rather than a fixed preset list.",
      zh: "复利计算器按选定的每年复利次数，估算一笔初始本金在未来增长后的终值。输入本金、年收益率、年数和每年复利次数，结果会显示终值、获得利息和总增长率。\n\n工具没有定期追加投入字段，也不拆分本金与追加投入；年收益率可为负数，每年复利次数是可自由输入的数值，而不是固定预设列表。",
    },
    formula: {
      expression: { en: "A = P(1 + r/n)^(n·t)", zh: "终值 = P(1 + r/n)^(n·t)" },
      explanation: {
        en: "P is the starting principal, r is the annual rate as a decimal, n is the number of compounding periods per year, and t is the number of years. Interest earned is the final value minus the principal; total growth is interest divided by principal.",
        zh: "P 为本金，r 为年利率小数，n 为每年复利次数，t 为年数。获得利息为终值减本金；总增长率为利息除以本金。",
      },
    },
    howToSteps: [
      { en: "Enter the starting principal.", zh: "输入初始本金。" },
      { en: "Enter the annual rate, number of years, and compounds per year.", zh: "输入年收益率、年数和每年复利次数。" },
      { en: "Select Calculate to read the future value, interest earned, and total growth percentage.", zh: "点击「计算」，查看终值、获得利息和总增长率。" },
    ],
    useCases: [
      { en: "Projecting how a lump sum grows over several years at a fixed annual rate.", zh: "估算一笔整笔资金按固定年收益率在若干年后的价值。" },
      { en: "Comparing different compounding frequencies for the same nominal rate.", zh: "比较同一名义利率下不同复利次数的结果。" },
      { en: "Checking the growth percentage from interest alone without added deposits.", zh: "查看不含追加存入时仅靠利息产生的增长比例。" },
    ],
    features: [
      { en: "Supports any positive integer compounding frequency per year.", zh: "支持任意正整数作为每年复利次数。" },
      { en: "Reports future value, interest earned, and total growth percentage.", zh: "显示终值、获得利息与总增长率。" },
      { en: "Accepts zero or negative annual rates and runs locally.", zh: "支持 0 或负年收益率，全部本地计算。" },
    ],
    faq: [
      { q: { en: "Does the calculator include monthly contributions?", zh: "会计算每月追加投入吗？" }, a: { en: "No. It compounds one starting principal only. Use the savings calculator for a plan with recurring monthly deposits.", zh: "不会。本工具只计算一笔初始本金的复利；如需每月存入，请使用储蓄计算器。" } },
      { q: { en: "Can I enter weekly or daily compounding?", zh: "可以输入每周或每日复利吗？" }, a: { en: "Yes. Compounds per year is a numeric field: enter 365 for daily, 52 for weekly, 12 for monthly, or any other positive integer.", zh: "可以。每年复利次数是数值输入框：每日可填 365，每周可填 52，每月可填 12，也可填其他正整数。" } },
      { q: { en: "What does total growth show?", zh: "总增长率表示什么？" }, a: { en: "It is the percentage change from the starting principal to the future value, or 0% when the principal is zero.", zh: "它是终值相对初始本金的百分比变化；本金为 0 时显示 0%。" } },
    ],
  },
  "simple-interest-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator", "loan-calculator", "savings-calculator"],
    intro: {
      en: "The simple interest calculator computes interest charged only on the original principal. Enter the principal, annual rate, and time in years; the result shows interest, principal, and the combined total amount.\n\nThe time field is in years only, and the rate is annual. There is no months input and no compounding in this tool; for interest-on-interest use the compound interest calculator.",
      zh: "单利计算器只按原始本金计算利息。输入本金、年利率和年数，结果会显示利息、本金和本息合计。\n\n期限字段仅以年为单位，利率为年利率；本工具没有月份输入，也不计算复利。如需利滚利，请使用复利计算器。",
    },
    formula: {
      expression: { en: "Interest = P × r × t; Total amount = P + Interest", zh: "利息 = 本金 × 年利率 × 年数；本息合计 = 本金 + 利息" },
      explanation: {
        en: "P is the principal, r is the annual rate as a decimal, and t is the time in years. Interest is not added to the principal for later periods, so growth stays linear.",
        zh: "P 为本金，r 为年利率小数，t 为年数。利息不会加入本金继续生息，因此增长保持线性。",
      },
    },
    howToSteps: [
      { en: "Enter the principal amount.", zh: "输入本金金额。" },
      { en: "Enter the annual interest rate and the time in years.", zh: "输入年利率和年数。" },
      { en: "Select Calculate to read the total amount, interest, and principal.", zh: "点击「计算」，查看本息合计、利息和本金。" },
    ],
    useCases: [
      { en: "Calculating interest on a short-term simple-interest loan.", zh: "计算短期单利贷款的利息。" },
      { en: "Estimating interest for a fixed term expressed in years.", zh: "估算按年表示的固定期限利息。" },
      { en: "Checking interest-only calculations where no compounding applies.", zh: "核对不计复利的利息计算。" },
    ],
    features: [
      { en: "Uses the linear simple-interest formula with annual rate and years.", zh: "按年利率和年数套用线性单利公式。" },
      { en: "Shows interest, principal, and total amount due.", zh: "显示利息、本金和本息合计。" },
      { en: "Runs locally in the browser.", zh: "在浏览器本地计算。" },
    ],
    faq: [
      { q: { en: "Can I enter the time in months?", zh: "期限可以按月输入吗？" }, a: { en: "No. The term field is in years. Convert months to years yourself, for example 6 months = 0.5 years.", zh: "不可以，期限字段以年为单位。请先把月数换算为年，例如 6 个月等于 0.5 年。" } },
      { q: { en: "Is the rate monthly or annual?", zh: "利率按月还是按年？" }, a: { en: "Annual. For a fraction of a year, enter the fractional year in the years field; for 6 months at 6% enter 0.5 years.", zh: "按年。不足一年时请在年数字段输入小数，例如 6% 年利率下的 6 个月可填 0.5。" } },
      { q: { en: "Why is simple interest lower than compound interest?", zh: "为什么单利低于复利？" }, a: { en: "Simple interest is always calculated on the original principal only, while compound interest adds earlier interest to the balance so it earns interest too.", zh: "单利始终只按原始本金计息；复利会把先前利息加入本金继续计息，因此时间越长差距越大。" } },
    ],
  },
  "savings-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator", "investment-return-calculator", "monthly-payment-calculator"],
    intro: {
      en: "The savings calculator projects how an initial balance plus a fixed monthly contribution grows at an annual interest rate, compounded monthly. It returns the final balance, total contributions, and interest earned.\n\nUse it for one scenario at a time. There is no separate target-balance field, goal tracker, or inflation adjustment; change the inputs to compare scenarios, and subtract expected inflation from the annual rate if you want a rough real-return view.",
      zh: "储蓄计算器按月复利，估算初始储蓄加固定每月存入在年利率下的增长结果，返回最终余额、总存入和获得利息。\n\n一次只计算一个方案；工具没有目标余额字段、目标追踪或通胀调整。可修改输入比较不同方案；若想看大致实际收益，可在输入年利率前先扣除预期通胀。",
    },
    formula: {
      expression: { en: "FV = P(1+r)^t + PMT × ((1+r)^t − 1) / r, where r = annual rate / 12 and t = years × 12", zh: "终值 = P(1+r)^t + PMT × ((1+r)^t − 1) / r，其中 r = 年利率 / 12，t = 年数 × 12" },
      explanation: {
        en: "Each month the balance earns one month of interest and then the monthly contribution is added, so deposits are treated as end-of-month contributions. Total contributions are the starting balance plus all monthly deposits.",
        zh: "余额每月先计一个月利息，再加入当月存入，因此视为月末存入。总存入等于初始储蓄加上全部每月存入。",
      },
    },
    howToSteps: [
      { en: "Enter the initial savings balance.", zh: "输入初始储蓄余额。" },
      { en: "Enter the monthly contribution, annual interest rate, and number of years.", zh: "输入每月存入、年利率和年数。" },
      { en: "Select Calculate to read the final balance, total contributions, and interest earned.", zh: "点击「计算」，查看最终余额、总存入和获得利息。" },
    ],
    useCases: [
      { en: "Projecting an emergency fund with a fixed monthly deposit.", zh: "估算固定每月存入下的应急储蓄增长。" },
      { en: "Checking how a house deposit grows over five years.", zh: "查看购房首付在五年内的积累。" },
      { en: "Comparing a lower savings rate with a higher expected return.", zh: "比较较低储蓄利率与较高预期回报的差异。" },
    ],
    features: [
      { en: "Combines an initial balance with monthly contributions compounded monthly.", zh: "组合初始储蓄与每月存入，按月复利计算。" },
      { en: "Splits the final balance into total contributions and interest earned.", zh: "把最终余额拆分为总存入与获得利息。" },
      { en: "Accepts zero or negative annual rates for scenario checks.", zh: "支持 0 或负年利率，便于情景核对。" },
    ],
    faq: [
      { q: { en: "When are monthly contributions added?", zh: "每月存入在什么时候计入？" }, a: { en: "At the end of each month, after that month's interest is applied. This is an ordinary-annuity timing.", zh: "每月计息之后再加入，即月末存入（普通年金方式）。" } },
      { q: { en: "Can I set a target balance?", zh: "可以设置目标余额吗？" }, a: { en: "No. The tool projects the result of the inputs you enter. Adjust the monthly contribution or years to see how a target could be reached.", zh: "不能。工具只按输入推算结果；可调整每月存入或年数来观察如何接近目标。" } },
      { q: { en: "Is inflation included?", zh: "会考虑通胀吗？" }, a: { en: "No. Results use the nominal annual rate. For a rough real-terms estimate, subtract expected inflation from the rate before entering it.", zh: "不会。结果按名义年利率计算；如需粗略实际收益，可在输入前从年利率中扣除预期通胀。" } },
    ],
  },
  "investment-return-calculator": {
    privacyMode: "local",
    relatedSlugs: ["compound-interest-calculator", "savings-calculator", "percentage-change-calculator"],
    intro: {
      en: "The investment return calculator measures the gain or loss on an investment from its starting value, ending value, and any additional contributions. It returns the ROI percentage, the net gain or loss, and the total invested amount.\n\nThe tool does not ask for a holding period and does not calculate an annualized CAGR. Multiplying contributions must be entered as one total; the starting value plus contributions must be greater than zero.",
      zh: "投资回报计算器根据期初价值、期末价值和追加投入计算收益或亏损，返回投资回报率（ROI）、净收益或亏损和投入总额。\n\n工具不要求持有期限，也不计算年化复合增长率（CAGR）。追加投入按一个合计数填写；期初价值与追加投入之和必须大于 0。",
    },
    formula: {
      expression: { en: "ROI = (Ending value − Starting value − Contributions) / (Starting value + Contributions) × 100", zh: "投资回报率 =（期末价值 − 期初价值 − 追加投入）/（期初价值 + 追加投入）× 100" },
      explanation: {
        en: "The invested amount is the starting value plus additional contributions. Net gain or loss is the ending value minus that invested amount, and ROI expresses it as a percentage of invested amount.",
        zh: "投入金额为期初价值加追加投入；净收益或亏损为期末价值减投入金额，ROI 表示净收益占投入金额的百分比。",
      },
    },
    howToSteps: [
      { en: "Enter the starting value of the investment.", zh: "输入投资的期初价值。" },
      { en: "Enter the ending value and total additional contributions.", zh: "输入期末价值和追加投入总额。" },
      { en: "Select Calculate to read ROI, net gain or loss, and invested amount.", zh: "点击「计算」，查看 ROI、净收益或亏损与投入金额。" },
    ],
    useCases: [
      { en: "Checking the percentage return after an investment's value changes.", zh: "核对投资价值变化后的百分比回报。" },
      { en: "Separating market gain from money added during the period.", zh: "把市场收益与期间追加投入区分开。" },
      { en: "Comparing simple ROI across two investments with similar input totals.", zh: "比较投入总额相近的两个投资方案。" },
    ],
    features: [
      { en: "Accounts for additional contributions in both gain and invested amount.", zh: "在收益与投入金额中都计入追加投入。" },
      { en: "Reports ROI, absolute gain or loss, and invested amount together.", zh: "同时显示 ROI、绝对盈亏和投入金额。" },
      { en: "Rejects input where starting value plus contributions is zero.", zh: "期初价值与追加投入之和为 0 时提示错误。" },
    ],
    faq: [
      { q: { en: "Does the tool calculate annualized return or CAGR?", zh: "工具会计算年化回报或 CAGR 吗？" }, a: { en: "No. It only has starting value, ending value, and additional contributions fields, so the result is total ROI without a time factor.", zh: "不会。工具只有期初价值、期末价值和追加投入字段，因此结果是未考虑时间的总 ROI。" } },
      { q: { en: "How do contributions affect ROI?", zh: "追加投入如何影响 ROI？" }, a: { en: "Contributions are added to the invested amount and subtracted from ending value when calculating gain, so they reduce ROI unless the ending value grew by more than the amount added.", zh: "追加投入既计入投入金额，又从期末价值中扣除后再算收益；因此若期末增值不超过追加金额，ROI 会被拉低。" } },
      { q: { en: "What if the investment lost money?", zh: "投资亏损时显示什么？" }, a: { en: "Net gain or loss and ROI are shown as negative values when the ending value is below the invested amount.", zh: "期末价值低于投入金额时，净收益/亏损与 ROI 会显示为负值。" } },
    ],
  },
  "time-card-calculator": {
    privacyMode: "local",
    relatedSlugs: ["hours-calculator", "business-days-calculator"],
    intro: {
      en: "The time card calculator totals hours entered for five day fields and splits the total into regular and overtime hours at a chosen threshold. Enter daily hours as decimals such as 8 or 7.5, and set the overtime-after hours (40 by default).\n\nIt does not use clock-in/clock-out times, deduct per-shift breaks, apply a pay rate or overtime multiplier, or support more than five day fields. Every day field can be left at 0.",
      zh: "工时卡计算器汇总五个每日小时字段，并按设定阈值拆分为常规工时与加班工时。每日小时以十进制输入，如 8 或 7.5；加班阈值默认 40 小时。\n\n工具不使用上下班打卡时间，不按班次扣休息，不计算时薪或加班倍率，也不支持超过五个每日字段。各天小时可填 0。",
    },
    formula: {
      expression: { en: "Total = sum of five daily hour fields; Overtime = max(0, Total − threshold)", zh: "总工时 = 五个每日小时字段之和；加班工时 = max(0, 总工时 − 阈值)" },
      explanation: {
        en: "The five day fields accept hours as decimal numbers. Hours above the weekly threshold are reported as overtime; regular hours are capped at the threshold.",
        zh: "五个每日字段以十进制小时输入。周总工时超过阈值部分显示为加班，常规工时以阈值为上限。",
      },
    },
    howToSteps: [
      { en: "Enter hours worked in each of the five day fields, using decimals such as 7.5.", zh: "在五个「第 N 天小时」字段中输入工时，可用 7.5 这类小数。" },
      { en: "Set the overtime-after threshold in hours.", zh: "设置加班阈值（小时）。" },
      { en: "Select Calculate to read total hours, regular hours, and overtime.", zh: "点击「计算」，查看总工时、常规工时和加班工时。" },
    ],
    useCases: [
      { en: "Totalling a five-day work week of decimal hours.", zh: "汇总五天工作周的十进制工时。" },
      { en: "Splitting weekly hours into regular and overtime at a 40-hour threshold.", zh: "按 40 小时阈值拆分每周常规与加班工时。" },
      { en: "Checking a timesheet total before submitting it.", zh: "提交工时表前核对总工时。" },
    ],
    features: [
      { en: "Totals five daily hour fields and applies a weekly overtime threshold.", zh: "汇总五个每日工时字段并按周阈值计算加班。" },
      { en: "Shows total hours in h m form with regular and overtime numbers.", zh: "以时分形式显示总工时，并给出常规与加班小时数。" },
      { en: "Accepts decimal hours and runs locally.", zh: "支持十进制小时，全部本地计算。" },
    ],
    faq: [
      { q: { en: "Does it calculate pay or use a pay rate?", zh: "会按时薪计算工资吗？" }, a: { en: "No. It only reports hours: total, regular, and overtime. There is no hourly rate or pay field.", zh: "不会。工具只统计总工时、常规工时和加班工时，没有时薪或工资字段。" } },
      { q: { en: "Are lunch breaks deducted automatically?", zh: "会自动扣除午休吗？" }, a: { en: "No. Enter hours net of breaks in each day field; there is no separate break input.", zh: "不会。请在各天字段中直接填写扣除休息后的工时，工具没有单独的休息输入。" } },
      { q: { en: "How is overtime defined?", zh: "加班如何计算？" }, a: { en: "Overtime is the amount by which the five-day total exceeds the overtime-after threshold; regular hours stop at the threshold.", zh: "加班工时等于五天总工时超过阈值的部分，常规工时不超过阈值。" } },
    ],
  },
  "discount-calculator": {
    privacyMode: "local",
    relatedSlugs: ["percentage-calculator", "percentage-change-calculator"],
    intro: {
      en: "The discount calculator computes the final price after one percentage discount, including an optional tax rate. Enter the original price, discount percent, and tax percent; the result shows the final price, amount saved, price before tax, and tax amount.\n\nOnly one discount rate is supported; there is no second stacked discount or tax on/off toggle. Leave tax at 0 to skip tax.",
      zh: "折扣计算器计算单次百分比折扣后的最终价格，并可叠加税率。输入原价、折扣百分比和税率，结果会显示最终价格、节省金额、税前价格和税额。\n\n工具只支持一个折扣率，没有第二次叠加折扣，也没有税率开关；不需要计税时把税率填 0 即可。",
    },
    formula: {
      expression: { en: "Final price = Original price × (1 − discount % / 100) × (1 + tax % / 100)", zh: "最终价格 = 原价 ×（1 − 折扣 % / 100）×（1 + 税率 % / 100）" },
      explanation: {
        en: "The discount is applied to the original price to get the pre-tax price. Tax, if entered, is then applied to that discounted price. Savings are measured from the original price to the pre-tax price.",
        zh: "折扣先作用于原价得到税前价格；填写税率后，税额按折后价计算。节省金额按原价与税前价格之差计算。",
      },
    },
    howToSteps: [
      { en: "Enter the original price.", zh: "输入原价。" },
      { en: "Enter the discount percentage and, if needed, the tax rate.", zh: "输入折扣百分比，并按需填写税率。" },
      { en: "Select Calculate to read final price, savings, pre-tax price, and tax amount.", zh: "点击「计算」，查看最终价格、节省金额、税前价格和税额。" },
    ],
    useCases: [
      { en: "Checking the sale price and savings for a marked-down item.", zh: "核对打折商品的售价与节省金额。" },
      { en: "Estimating a final price including sales tax or VAT.", zh: "估算含销售税或增值税的最终价格。" },
      { en: "Verifying the tax portion of a discounted purchase.", zh: "核对折后购买中的税额。" },
    ],
    features: [
      { en: "Applies one discount percentage and an optional tax rate.", zh: "计算单次折扣百分比和可选税率。" },
      { en: "Shows final price, savings, price before tax, and tax amount.", zh: "显示最终价格、节省金额、税前价格和税额。" },
      { en: "Validates that the discount is between 0 and 100.", zh: "校验折扣是否在 0–100 之间。" },
    ],
    faq: [
      { q: { en: "Can I stack two discounts?", zh: "可以叠加两次折扣吗？" }, a: { en: "No. There is one discount field. For two sequential discounts, multiply the remaining percentages yourself and enter the combined rate.", zh: "不能。工具只有一个折扣字段；如需连续两次折扣，可自行相乘后把等效折扣率填入。" } },
      { q: { en: "Is tax applied before or after the discount?", zh: "税率在折扣前还是折扣后计算？" }, a: { en: "After. Tax is applied to the discounted pre-tax price, and the tax amount is reported separately.", zh: "折扣后。税额按折后税前价格计算，并在结果中单独列出税额。" } },
      { q: { en: "How is the saved amount calculated?", zh: "节省金额怎么算？" }, a: { en: "It is the original price minus the pre-tax discounted price. Tax added afterward is not counted as savings.", zh: "节省金额等于原价减折后税前价格；之后加的税不计入节省金额。" } },
    ],
  },
  "monthly-payment-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator", "mortgage-calculator", "amortization-calculator", "savings-calculator"],
    intro: {
      en: "The monthly payment calculator estimates the fixed monthly payment for a loan from the amount, annual interest rate, and term in years. The result also shows total interest, total payments, and the first month's interest and principal split.\n\nThe term field is in years only. The tool returns summary figures and the first-month split, not a full payment-by-payment schedule.",
      zh: "月供计算器根据贷款金额、年利率和贷款年限估算固定月供，并显示总利息、总还款以及首月利息和本金拆分。\n\n期限字段只接受年数。工具返回摘要数据与首月拆分，不生成逐月完整摊还表。",
    },
    formula: {
      expression: { en: "M = P × r(1+r)^n / ((1+r)^n − 1), where r = annual rate / 12 and n = years × 12", zh: "月供 = 本金 × r(1+r)^n / ((1+r)^n − 1)，其中 r = 年利率 / 12，n = 年数 × 12" },
      explanation: {
        en: "The calculator converts the annual interest rate to a monthly rate and the term in years to months. It then reports the fixed monthly payment plus total interest and payments, with first-month interest and principal split rows.",
        zh: "工具将年利率换算为月利率、年数换算为月数，再给出固定月供、总利息和总还款，并附首月利息与首月本金拆分。",
      },
    },
    howToSteps: [
      { en: "Enter the loan amount.", zh: "输入贷款金额。" },
      { en: "Enter the annual interest rate and the term in years.", zh: "输入年利率和贷款年限。" },
      { en: "Select Calculate to read the monthly payment, totals, and first-month split.", zh: "点击「计算」，查看月供、总额与首月拆分。" },
    ],
    useCases: [
      { en: "Budgeting the monthly cost of a fixed-rate loan.", zh: "为固定利率贷款规划每月还款。" },
      { en: "Comparing monthly payments for different loan amounts or rates.", zh: "比较不同金额或利率下的月供。" },
      { en: "Estimating how much of the first payment goes to interest versus principal.", zh: "估算首月还款中利息与本金的占比。" },
    ],
    features: [
      { en: "Uses the fixed-rate amortizing payment formula.", zh: "采用固定利率等额摊还公式。" },
      { en: "Shows payment, total interest, total payments, and first-month split.", zh: "显示月供、总利息、总还款和首月拆分。" },
      { en: "Takes the loan term in years and converts it to months internally.", zh: "贷款期限按年输入并在内部换算为月数。" },
    ],
    faq: [
      { q: { en: "Can I enter the term in months?", zh: "期限可以按月输入吗？" }, a: { en: "No. The term field is in years. Convert months to years first, for example 18 months = 1.5 years.", zh: "不可以，期限字段以年为单位。请先换算月数，例如 18 个月等于 1.5 年。" } },
      { q: { en: "Does a longer term lower the monthly payment?", zh: "期限越长月供越低吗？" }, a: { en: "Yes, for the same rate and principal. A longer term spreads repayment over more months but increases total interest.", zh: "在利率和本金相同的情况下是的。期限越长月供越低，但总利息会增加。" } },
      { q: { en: "Where is the full amortization schedule?", zh: "完整摊还表在哪里？" }, a: { en: "This tool only shows totals and the first-month split. Use the amortization calculator for the same summary; neither tool generates a complete schedule.", zh: "本工具只显示总额与首月拆分；摊还计算器也只提供同样的摘要，目前不生成完整摊还表。" } },
    ],
  },
  "amortization-calculator": {
    privacyMode: "local",
    relatedSlugs: ["loan-calculator", "mortgage-calculator", "monthly-payment-calculator"],
    intro: {
      en: "The amortization calculator estimates a fixed-rate loan's monthly payment, total interest, total payments, and the first-month interest/principal split. Enter the loan amount, annual rate, and term in years.\n\nThis version shows a first-month summary rather than a full month-by-month schedule. There are no extra-payment, yearly-total, or schedule export controls; the result notes that the summary covers the first-month split only.",
      zh: "摊还计算器估算固定利率贷款的月供、总利息、总还款和首月利息/本金拆分。输入贷款金额、年利率和年限即可计算。\n\n当前版本只展示首月摘要，不生成逐月完整摊还表，也没有额外还款、年度汇总或导出控件；结果说明会注明仅展示首月拆分。",
    },
    formula: {
      expression: { en: "M = P × r(1+r)^n / ((1+r)^n − 1); First-month interest = P × r", zh: "月供 = P × r(1+r)^n / ((1+r)^n − 1)；首月利息 = P × r" },
      explanation: {
        en: "The calculator uses the fixed-rate payment formula and reports the first month's interest from the original principal and the remaining part of that payment that goes to principal. It does not iterate a full schedule.",
        zh: "工具按固定利率月供公式计算，并用初始本金求出首月利息及首月还款中的本金部分；不会逐期迭代生成完整摊还表。",
      },
    },
    howToSteps: [
      { en: "Enter the loan amount.", zh: "输入贷款金额。" },
      { en: "Enter the annual interest rate and the loan term in years.", zh: "输入年利率与贷款年限。" },
      { en: "Select Calculate to read the monthly payment, totals, and first-month split.", zh: "点击「计算」，查看月供、总额与首月拆分。" },
    ],
    useCases: [
      { en: "Getting the fixed monthly payment and total interest for a loan.", zh: "获取贷款的固定月供与总利息。" },
      { en: "Checking how much of the first payment is interest on a new loan.", zh: "核对新贷款首月还款中的利息金额。" },
      { en: "Comparing loan amounts and rates before speaking with a lender.", zh: "与贷款机构沟通前比较金额与利率方案。" },
    ],
    features: [
      { en: "Shows monthly payment, total interest, total payments, and first-month split.", zh: "显示月供、总利息、总还款与首月拆分。" },
      { en: "Clearly labels the output as a first-month summary rather than a full schedule.", zh: "明确说明结果为首月摘要，而非完整摊还表。" },
      { en: "Runs locally with a copy-result action.", zh: "本地计算，并提供复制结果按钮。" },
    ],
    faq: [
      { q: { en: "Does it generate a full amortization table?", zh: "会生成完整摊还表吗？" }, a: { en: "No. It reports the first-month interest and principal split plus loan totals. The result note states that a full schedule is not included.", zh: "不会。工具只给出首月利息与本金拆分及贷款总额，结果说明中也会注明不包含完整摊还表。" } },
      { q: { en: "Can I test an extra monthly payment?", zh: "可以测试每月额外还款吗？" }, a: { en: "No. There is no extra-payment field in this tool.", zh: "不可以，本工具没有额外还款字段。" } },
      { q: { en: "Why is the first-month interest high?", zh: "为什么首月利息较高？" }, a: { en: "Interest is based on the full remaining principal at the start of the loan, which is highest before any principal has been repaid.", zh: "首月利息按尚未偿还的完整本金计算，而贷款开始时本金最高。" } },
    ],
  },
  "bmi-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmr-calculator", "tdee-calculator", "calorie-calculator", "body-fat-calculator"],
    intro: {
      en: "The BMI calculator computes Body Mass Index from weight in kilograms and height in centimeters using BMI = kg / m². It also reports a screening category based on the 18.5 and 25 thresholds and the 18.5–24.9 healthy range reference.\n\nBoth inputs are metric only: enter weight in kg and height in cm. The result is a screening estimate, not a diagnosis, and the tool displays that note below the result.",
      zh: "BMI 计算器根据体重（kg）和身高（cm）按 BMI = kg / m² 计算身体质量指数，并按 18.5 与 25 阈值给出筛查分类及 18.5–24.9 健康范围参考。\n\n两个字段都只使用公制：体重填 kg、身高填 cm。结果仅作筛查估算而非医学诊断，工具会在结果下方显示该提示。",
    },
    formula: {
      expression: { en: "BMI = weight(kg) / height(m)²", zh: "BMI = 体重(kg) / 身高(m)²" },
      explanation: {
        en: "BMI normalizes body weight by the square of height, giving a height-independent index of mass. Dividing by height squared (rather than height) approximates body surface area scaling, which correlates better with body fat than raw weight does.",
        zh: "BMI 用身高的平方对体重做归一化，得到与身高无关的质量指数。之所以除以身高平方（而非身高），是为了近似体表面积缩放，这比单纯体重更能反映体脂水平。",
      },
    },
    howToSteps: [
      { en: "Enter weight in kilograms.", zh: "输入体重（千克）。" },
      { en: "Enter height in centimeters.", zh: "输入身高（厘米）。" },
      { en: "Select Calculate to read BMI, screening category, and the healthy range reference.", zh: "点击「计算」，查看 BMI、筛查分类和健康范围参考。" },
    ],
    useCases: [
      { en: "Tracking BMI over time while recording metric height and weight.", zh: "在记录公制身高体重时跟踪 BMI 变化。" },
      { en: "Checking the standard BMI screening category for a weight and height.", zh: "核对某身高体重对应的标准 BMI 筛查分类。" },
      { en: "Preparing metric measurements for a health form that asks for BMI.", zh: "为要求 BMI 的健康表格准备公制数据。" },
    ],
    features: [
      { en: "Uses metric weight and height fields and the kg/m² formula.", zh: "使用公制体重和身高输入，按 kg/m² 公式计算。" },
      { en: "Displays a screening category and the 18.5–24.9 healthy range reference.", zh: "显示筛查分类与 18.5–24.9 健康范围参考。" },
      { en: "Includes a note that BMI is a screening estimate, not a diagnosis.", zh: "注明 BMI 只是筛查估算，不等同于医学诊断。" },
    ],
    faq: [
      { q: { en: "Can I enter pounds or feet and inches?", zh: "可以输入磅或英尺英寸吗？" }, a: { en: "No. The fields accept kilograms and centimeters only. Convert imperial measurements to metric before entering them.", zh: "不可以，字段只接受千克和厘米。请先把英制单位换算为公制再输入。" } },
      { q: { en: "What do the categories mean?", zh: "分类代表什么？" }, a: { en: "The result uses screening labels around the 18.5 and 25 thresholds: below 18.5, 18.5 to under 25, 25 to under 30, and 30 or above. The row shows a translated category label for the locale.", zh: "结果按 18.5 和 25 阈值给出筛查标签：低于 18.5、18.5 至 25 以下、25 至 30 以下、30 及以上；界面会按当前语言显示分类文字。" } },
      { q: { en: "Is BMI accurate for athletes?", zh: "BMI 对运动员准确吗？" }, a: { en: "Not necessarily. BMI does not distinguish muscle from fat, so muscular people can fall into a higher category. Use it as a screening aid, not a body-composition measurement.", zh: "不一定。BMI 无法区分肌肉与脂肪，肌肉量大的人可能落入较高分类。请把它作为筛查参考，而不是体成分测量。" } },
    ],
  },
  "bmr-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tdee-calculator", "calorie-calculator", "bmi-calculator", "body-fat-calculator"],
    intro: {
      en: "The BMR calculator estimates resting calorie needs with the Mifflin-St Jeor equation from sex, weight in kilograms, height in centimeters, and age in years. The main result is daily BMR in kcal/day.\n\nThe result rows also show the BMR, a reference row 300 kcal below it labeled Mild fat loss, and a reference row 300 kcal above it labeled Mild gain. These rows are simple ±300 kcal offsets from the BMR output, not activity-adjusted targets, and the page notes that estimates are planning aids rather than medical advice.",
      zh: "BMR 计算器根据性别、体重（kg）、身高（cm）和年龄，用 Mifflin-St Jeor 公式估算静息热量需求，主结果为每日基础代谢率（kcal/天）。\n\n结果行还会显示 BMR、比 BMR 低 300 kcal 的「温和减脂」参考值，以及高 300 kcal 的「温和增重」参考值。这些只是基于 BMR 的简单 ±300 kcal 偏移，并非按活动量调整的目标；页面同时注明估算仅作计划参考，不构成医疗建议。",
    },
    formula: {
      expression: { en: "BMR (men) = 10·wt(kg) + 6.25·ht(cm) − 5·age + 5;  (women) − 161", zh: "BMR（男）= 10·体重(kg) + 6.25·身高(cm) − 5·年龄 + 5；（女）− 161" },
      explanation: {
        en: "The Mifflin-St Jeor equation estimates resting energy from weight, height, and age, with a sex-based constant. It predicts the calories needed to maintain basic functions (breathing, circulation, cell production) at complete rest over 24 hours.",
        zh: "Mifflin-St Jeor 公式根据体重、身高与年龄估算静息能量，并用性别相关常数修正。它预测在完全静息状态下 24 小时内维持基本功能（呼吸、循环、细胞生成）所需的热量。",
      },
    },
    howToSteps: [
      { en: "Choose sex.", zh: "选择性别。" },
      { en: "Enter weight in kilograms, height in centimeters, and age in years.", zh: "输入体重（kg）、身高（cm）和年龄。" },
      { en: "Select Calculate to read BMR and the ±300 kcal reference rows.", zh: "点击「计算」，查看 BMR 与 ±300 kcal 参考行。" },
    ],
    useCases: [
      { en: "Establishing a resting calorie estimate before planning meals.", zh: "规划饮食前建立静息热量估算基线。" },
      { en: "Comparing BMR estimates after weight or age changes.", zh: "体重或年龄变化后比较 BMR 估算。" },
      { en: "Using BMR as an input for a separate TDEE calculation.", zh: "把 BMR 作为进一步估算每日总消耗的输入。" },
    ],
    features: [
      { en: "Uses the Mifflin-St Jeor equation with sex-specific constants.", zh: "使用带性别常数的 Mifflin-St Jeor 公式。" },
      { en: "Reports BMR in kcal/day with ±300 kcal reference rows.", zh: "以 kcal/天显示 BMR，并附 ±300 kcal 参考行。" },
      { en: "Accepts metric fields only and shows a medical-advice disclaimer.", zh: "仅接受公制字段，并显示非医疗建议提示。" },
    ],
    faq: [
      { q: { en: "Can I enter imperial units?", zh: "可以输入英制单位吗？" }, a: { en: "No. Weight is in kg and height is in cm. Convert pounds and inches before entering values.", zh: "不可以，体重为 kg、身高为 cm。请先把磅和英寸换算后再输入。" } },
      { q: { en: "Are the loss and gain rows my calorie targets?", zh: "减脂和增重行是热量目标吗？" }, a: { en: "They are simply BMR minus 300 and BMR plus 300 kcal as reference numbers. For activity-adjusted maintenance calories, use the TDEE calculator.", zh: "它们只是 BMR 减 300 和 BMR 加 300 kcal 的参考值；如需按活动量调整的维持热量，请使用每日总消耗计算器。" } },
      { q: { en: "What is the difference between BMR and TDEE?", zh: "BMR 与 TDEE 有什么区别？" }, a: { en: "BMR estimates calories at rest. TDEE multiplies BMR by an activity factor to estimate total daily burn.", zh: "BMR 估算静息状态热量；TDEE 在 BMR 上乘以活动系数，估算每日总消耗。" } },
    ],
  },
  "tdee-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmr-calculator", "calorie-calculator", "bmi-calculator"],
    intro: {
      en: "The TDEE calculator multiplies a Mifflin-St Jeor BMR estimate by one of five activity factors to estimate daily maintenance calories. The factors are Sedentary (1.2), Light activity (1.375), Moderate activity (1.55), Very active (1.725), and Athlete (1.9).\n\nThe result also shows BMR and two fixed reference rows: Mild fat loss (maintenance − 300 kcal) and Mild gain (maintenance + 300 kcal). There is no custom deficit or surplus input.",
      zh: "TDEE 计算器用 Mifflin-St Jeor 公式估算 BMR，再乘以五档活动系数之一，估算每日维持热量。活动水平为久坐（1.2）、轻度活动（1.375）、中等活动（1.55）、高强度活动（1.725）和运动员级（1.9）。\n\n结果还会显示 BMR 以及两个固定参考行：「温和减脂」（维持热量 − 300 kcal）和「温和增重」（维持热量 + 300 kcal）。工具没有自定义热量缺口或盈余输入。",
    },
    formula: {
      expression: { en: "TDEE = BMR × activity factor  (sedentary 1.2 … very active 1.725+)", zh: "TDEE = BMR × 活动系数（久坐 1.2 …… 非常活跃 1.725+）" },
      explanation: {
        en: "First compute BMR with the Mifflin-St Jeor equation, then multiply by an activity factor that reflects how much energy your lifestyle burns on top of resting metabolism — from 1.2 (desk-bound) up to roughly 1.9 (heavy labor or endurance training).",
        zh: "先用 Mifflin-St Jeor 公式算出 BMR，再乘以反映生活方式在静息代谢之上额外消耗的活动系数——从 1.2（久坐办公）到约 1.9（重体力劳动或耐力训练）。",
      },
    },
    howToSteps: [
      { en: "Choose sex and enter weight in kg, height in cm, and age.", zh: "选择性别，并输入体重（kg）、身高（cm）和年龄。" },
      { en: "Choose the activity level that matches an average week.", zh: "选择符合平均一周情况的活动水平。" },
      { en: "Select Calculate to read maintenance calories, BMR, and ±300 kcal references.", zh: "点击「计算」，查看维持热量、BMR 与 ±300 kcal 参考值。" },
    ],
    useCases: [
      { en: "Estimating maintenance calories before setting a nutrition plan.", zh: "制定饮食计划前估算维持热量。" },
      { en: "Comparing sedentary and active estimates for the same body measurements.", zh: "比较相同身体数据下久坐与活跃水平的估算差异。" },
      { en: "Getting a rough ±300 kcal starting range for loss or gain.", zh: "获得减脂或增重的大致 ±300 kcal 起始范围。" },
    ],
    features: [
      { en: "Combines Mifflin-St Jeor BMR with five selectable activity factors.", zh: "组合 Mifflin-St Jeor BMR 与五档可选活动系数。" },
      { en: "Shows maintenance calories, BMR, and fixed ±300 kcal reference rows.", zh: "显示维持热量、BMR 与固定 ±300 kcal 参考行。" },
      { en: "Uses metric fields and includes a planning-aid disclaimer.", zh: "使用公制字段，并注明仅作计划参考。" },
    ],
    faq: [
      { q: { en: "Which activity level should I choose?", zh: "该选哪档活动水平？" }, a: { en: "Choose the level matching an average week: Sedentary is mostly sitting, Light is light exercise, Moderate is regular activity, Very active is frequent intense activity, and Athlete is the highest factor at 1.9.", zh: "按平均一周而非最好的一天选择：久坐多为静坐，轻度为轻量锻炼，中度为规律活动，高强度为频繁高强度活动，运动员级为最高系数 1.9。" } },
      { q: { en: "Can I set a 500-calorie deficit here?", zh: "可以在这里设置 500 千卡缺口吗？" }, a: { en: "No. The tool always shows fixed −300 and +300 kcal reference rows; it does not accept a custom deficit or surplus.", zh: "不能。工具固定显示 −300 与 +300 kcal 参考行，不接受自定义缺口或盈余。" } },
      { q: { en: "Why do my tracker and TDEE results differ?", zh: "为什么手环与 TDEE 结果不同？" }, a: { en: "Trackers and equations estimate activity differently. Treat either as a starting estimate and adjust using real weight trends over several weeks.", zh: "手环与公式对活动的估算方式不同。请把结果作为起始估算，并根据数周真实体重变化调整。" } },
    ],
  },
  "calorie-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tdee-calculator", "bmr-calculator", "bmi-calculator"],
    intro: {
      en: "The calorie calculator uses the same inputs as the TDEE tool — sex, weight in kg, height in cm, age, and one of five activity factors — and reports estimated maintenance calories. It also shows BMR and fixed reference rows for Mild fat loss (−300 kcal) and Mild gain (+300 kcal).\n\nThere is no goal selector, pace preset, or macro split in this workspace. Use the maintenance value and the ±300 kcal rows as planning references; the page states that nutrition estimates are not medical advice.",
      zh: "热量计算器使用与 TDEE 工具相同的输入：性别、体重（kg）、身高（cm）、年龄和五档活动系数之一，输出估算的维持热量，并显示 BMR 以及「温和减脂」（−300 kcal）和「温和增重」（+300 kcal）固定参考行。\n\n当前工作区没有目标选择、进度预设或宏量营养素分配。请把维持热量与 ±300 kcal 行作为计划参考；页面注明营养估算不构成医疗建议。",
    },
    formula: {
      expression: { en: "Target = TDEE + goal delta  (e.g. −500 kcal/day for ~0.5 kg/week loss)", zh: "目标热量 = TDEE + 目标增量（如 −500 千卡/天对应每周约减 0.5 kg）" },
      explanation: {
        en: "Start from TDEE (maintenance). A daily deficit of D calories produces roughly D × 7 / 7700 kg of fat loss per week (7700 kcal ≈ 1 kg fat). A surplus of the same size drives gain at a similar rate. The tool offers several deltas to match different pace preferences.",
        zh: "以 TDEE（维持热量）为起点。每日缺口 D 千卡约每周减脂 D × 7 / 7700 kg（7700 千卡 ≈ 1 kg 脂肪）；同等盈余则以相近速率增重。工具提供多个增量以匹配不同节奏偏好。",
      },
    },
    howToSteps: [
      { en: "Choose sex and enter weight in kg, height in cm, and age.", zh: "选择性别，并输入体重（kg）、身高（cm）和年龄。" },
      { en: "Select an activity level from Sedentary to Athlete.", zh: "从久坐到运动员级选择活动水平。" },
      { en: "Select Calculate to read maintenance calories, BMR, and the two ±300 kcal reference rows.", zh: "点击「计算」，查看维持热量、BMR 与两个 ±300 kcal 参考行。" },
    ],
    useCases: [
      { en: "Getting a maintenance-calorie baseline for meal planning.", zh: "为饮食规划获取维持热量基线。" },
      { en: "Comparing maintenance estimates across two activity levels.", zh: "比较两种活动水平下的维持热量估算。" },
      { en: "Using the −300 kcal row as a conservative starting reference.", zh: "把 −300 kcal 行作为较保守的起始参考。" },
    ],
    features: [
      { en: "Estimates maintenance calories from Mifflin-St Jeor BMR and an activity factor.", zh: "基于 Mifflin-St Jeor BMR 与活动系数估算维持热量。" },
      { en: "Shows BMR and fixed ±300 kcal reference rows.", zh: "显示 BMR 与固定 ±300 kcal 参考行。" },
      { en: "Accepts metric measurements and includes a medical-advice disclaimer.", zh: "接受公制数据，并附带非医疗建议提示。" },
    ],
    faq: [
      { q: { en: "Can I choose a lose, maintain, or gain goal?", zh: "可以选择减脂、维持或增重目标吗？" }, a: { en: "No. The workspace has no goal selector. It always reports maintenance calories with fixed −300 and +300 kcal reference rows.", zh: "不能。当前工作区没有目标选择，始终显示维持热量及固定 −300、+300 kcal 参考行。" } },
      { q: { en: "Does it suggest a macro split?", zh: "会给出宏量营养素分配吗？" }, a: { en: "No. Protein, carbohydrate, and fat targets are not part of this calculator.", zh: "不会。本计算器不提供蛋白质、碳水或脂肪目标。" } },
      { q: { en: "How accurate is the estimate?", zh: "估算有多准确？" }, a: { en: "It is an equation-based estimate using an activity multiplier. Individual metabolism varies, so compare with real weight trends and adjust over time.", zh: "这是基于公式和活动系数的估算，个体代谢存在差异；请结合实际体重趋势调整。" } },
    ],
  },
  "body-fat-calculator": {
    privacyMode: "local",
    relatedSlugs: ["bmi-calculator", "bmr-calculator", "tdee-calculator", "calorie-calculator"],
    intro: {
      en: "The body fat calculator estimates body fat percentage with the U.S. Navy circumference method from sex, height, waist, neck, and hip measurements. It also reports an estimated lean-mass percentage and labels the formula as US Navy.\n\nThe Hip field is labeled \"Hip (female formula)\" and is required by the form even when sex is male; the male formula ignores it. The result gives a percentage estimate, not a category grade, and the tool notes that tape-measure formulas vary by body type.",
      zh: "体脂率计算器按美军围度法，根据性别、身高、腰围、颈围和臀围估算体脂率，并显示估算瘦体重占比及公式名称 US Navy。\n\n臀围字段标为「臀围（女性公式）」，即使选择男性表单仍要求填写，但男性公式不会使用它。结果只给出百分比估算，不提供体脂分类评级；工具还注明围度公式会因体型不同产生偏差。",
    },
    formula: {
      expression: { en: "Men: BF% = 495 / (1.0324 − 0.19077·log10(waist − neck) + 0.15456·log10(height)) − 450; Women: BF% = 495 / (1.29579 − 0.35004·log10(waist + hip − neck) + 0.221·log10(height)) − 450", zh: "男性：体脂率 = 495 /（1.0324 − 0.19077·log10(腰围 − 颈围) + 0.15456·log10(身高)）− 450；女性：体脂率 = 495 /（1.29579 − 0.35004·log10(腰围 + 臀围 − 颈围) + 0.221·log10(身高)）− 450" },
      explanation: {
        en: "All measurements are in centimeters. The male formula uses waist, neck, and height; the female formula also uses hip. The form requires a hip value for both sexes, but the male calculation ignores it.",
        zh: "所有围度与身高均以厘米为单位。男性公式使用腰围、颈围和身高；女性公式还使用臀围。表单对两种性别都要求填写臀围，但男性计算不会使用该值。",
      },
    },
    howToSteps: [
      { en: "Choose sex and enter height in centimeters.", zh: "选择性别并输入身高（cm）。" },
      { en: "Enter waist and neck measurements in centimeters, plus a hip value (used only by the female formula).", zh: "输入腰围和颈围（cm），并填写臀围（仅女性公式使用）。" },
      { en: "Select Calculate to read estimated body fat, lean-mass estimate, and formula name.", zh: "点击「计算」，查看估算体脂率、瘦体重估算与公式名称。" },
    ],
    useCases: [
      { en: "Tracking a tape-measure body-fat estimate over several weeks.", zh: "按周围度体脂估算进行数周趋势跟踪。" },
      { en: "Getting a body-composition estimate alongside BMI.", zh: "在 BMI 之外获取一个体成分估算参考。" },
      { en: "Comparing measurements taken with a consistent tape method.", zh: "比较用一致围度测量方式记录的估算值。" },
    ],
    features: [
      { en: "Uses sex-specific U.S. Navy circumference formulas in centimeters.", zh: "按性别使用美军围度公式，单位厘米。" },
      { en: "Reports estimated body fat and lean-mass percentage.", zh: "显示估算体脂率与瘦体重占比估算。" },
      { en: "Notes that tape-measure formulas are estimates and vary by body type.", zh: "提示围度公式为估算，会因体型差异产生偏差。" },
    ],
    faq: [
      { q: { en: "Why do I need to enter hip if I selected male?", zh: "选了男性为什么还要填臀围？" }, a: { en: "The form has one shared set of required fields, so a value must be present. The male formula does not use the hip measurement.", zh: "表单共用一套必填字段，因此必须填写数值；男性公式不会使用臀围。" } },
      { q: { en: "Are the measurements in centimeters or inches?", zh: "测量值用厘米还是英寸？" }, a: { en: "Centimeters. The inputs are labeled cm and the formulas expect centimeter values.", zh: "厘米。输入框标为 cm，公式也按厘米计算。" } },
      { q: { en: "Does it give a category such as athletic or essential fat?", zh: "会给出运动型或必需脂肪等分类吗？" }, a: { en: "No. It reports the estimated percentage and lean-mass estimate only, with a note that tape formulas vary by body type.", zh: "不会。工具只显示估算百分比与瘦体重估算，并提示围度公式受体型影响。" } },
    ],
  },
  "running-pace-calculator": {
    privacyMode: "local",
    relatedSlugs: ["calorie-calculator", "bmi-calculator", "tdee-calculator"],
    intro: {
      en: "The running pace calculator takes a distance in kilometers and a total time from hours, minutes, and seconds fields. It returns pace per kilometer, average speed in km/h, and the equivalent pace per mile.\n\nDistance is entered in kilometers only, and there are no race presets or km/mile input toggle. To use a known race distance, enter its kilometer value manually (for example 21.0975 for a half marathon). Total time must be greater than zero.",
      zh: "跑步配速计算器根据公里数和由小时、分钟、秒组成的总时间，返回每公里配速、平均速度（km/h）以及换算后的每英里配速。\n\n距离字段只按公里输入，没有比赛预设或公里/英里输入切换；若使用已知比赛距离，请手动填写公里数（例如半程马拉松为 21.0975）。总时间必须大于 0。",
    },
    formula: {
      expression: { en: "Pace = total time / distance; speed = distance / (total time in hours)", zh: "配速 = 总时间 / 距离；速度 = 距离 / 总小时数" },
      explanation: {
        en: "Total time is built from the hours, minutes, and seconds fields and divided by distance in kilometers. The result also converts the pace per kilometer to minutes per mile using 1 mile = 1.609344 km.",
        zh: "总时间由小时、分钟、秒字段相加得到，再除以公里数；结果还会按 1 英里 = 1.609344 公里换算出每英里配速。",
      },
    },
    howToSteps: [
      { en: "Enter the distance in kilometers.", zh: "输入距离（公里）。" },
      { en: "Enter total hours, minutes, and seconds.", zh: "输入总时长的小时、分钟和秒。" },
      { en: "Select Calculate to read pace per km, average speed, and pace per mile.", zh: "点击「计算」，查看每公里配速、平均速度和每英里配速。" },
    ],
    useCases: [
      { en: "Checking the pace for a run distance recorded in kilometers.", zh: "核对以公里记录距离的跑步配速。" },
      { en: "Converting a kilometer pace into per-mile pace for a training plan.", zh: "把每公里配速换算为每英里配速以对照训练计划。" },
      { en: "Seeing average speed in km/h alongside minute-per-kilometer pace.", zh: "同时查看平均速度 km/h 与每公里配速。" },
    ],
    features: [
      { en: "Accepts distance in km and time as hours, minutes, and seconds.", zh: "接受公里距离以及小时、分钟、秒总时长。" },
      { en: "Shows pace per km, speed in km/h, and pace per mile.", zh: "显示每公里配速、km/h 速度与每英里配速。" },
      { en: "Validates positive distance and nonzero total time.", zh: "校验正距离与非零总时间。" },
    ],
    faq: [
      { q: { en: "Can I enter distance in miles?", zh: "距离可以按英里输入吗？" }, a: { en: "No. Distance is in kilometers; the result includes a per-mile pace row computed with 1 mile = 1.609344 km.", zh: "不可以，距离单位为公里；结果会按 1 英里 = 1.609344 公里附上每英里配速。" } },
      { q: { en: "What pace do I need for a sub-2 half marathon?", zh: "半马进 2 小时需要什么配速？" }, a: { en: "Enter 21.0975 km and 2 hours 0 minutes 0 seconds. The pace per km row shows about 5:41 /km.", zh: "输入 21.0975 公里和 2 小时 0 分 0 秒，每公里配速约为 5:41 /km。" } },
      { q: { en: "Does it have race presets?", zh: "有比赛预设吗？" }, a: { en: "No. Distances must be typed in kilometers; no 5K, 10K, or marathon preset buttons are provided.", zh: "没有。距离需手动输入公里数，界面不提供 5K、10K 或马拉松预设按钮。" } },
    ],
  },
  "concrete-calculator": {
    privacyMode: "local",
    relatedSlugs: ["paint-calculator", "tile-calculator", "flooring-calculator"],
    intro: {
      en: "The concrete calculator estimates the volume of a rectangular pour from length, width, and depth in meters. Enter a waste percentage to add a buffer, and the result shows concrete needed in cubic meters, base volume, and cubic yards.\n\nIt does not convert to bags or support different bag sizes, column or stair shapes, or imperial input units. For a slab, measure dimensions in meters (for example 12 cm depth is 0.12 m).",
      zh: "混凝土计算器根据长、宽、厚（米）估算矩形浇筑体积，并可按损耗百分比加余量，结果会显示所需混凝土（m³）、基础体积和立方码。\n\n工具不换算袋数，不支持不同袋装规格、柱形或楼梯形状，也不接受英制输入。计算楼板时请用米计尺寸（例如 12 厘米厚输入 0.12）。",
    },
    formula: {
      expression: { en: "Volume = length × width × depth; with waste = volume × (1 + waste % / 100)", zh: "体积 = 长度 × 宽度 × 厚度；含损耗体积 = 体积 ×（1 + 损耗 % / 100）" },
      explanation: {
        en: "All dimensions are entered in meters. The result converts the waste-adjusted cubic meters to cubic yards using 1 m³ = 1.30795 yd³.",
        zh: "所有尺寸均以米输入。结果按 1 m³ = 1.30795 yd³ 把含损耗立方米换算为立方码。",
      },
    },
    howToSteps: [
      { en: "Enter length, width, and depth in meters.", zh: "输入长度、宽度和厚度（米）。" },
      { en: "Enter a waste percentage such as 10.", zh: "输入损耗百分比，例如 10。" },
      { en: "Select Calculate to read concrete needed, base volume, and cubic yards.", zh: "点击「计算」，查看所需混凝土、基础体积和立方码。" },
    ],
    useCases: [
      { en: "Estimating concrete for a rectangular slab or footing.", zh: "估算矩形楼板或基础的混凝土用量。" },
      { en: "Adding a waste allowance before ordering material.", zh: "订购材料前加入损耗余量。" },
      { en: "Converting cubic meters to cubic yards for a supplier quote.", zh: "把立方米换算为立方码用于供应商报价。" },
    ],
    features: [
      { en: "Calculates rectangular volume from metric length, width, and depth.", zh: "按公制长、宽、厚计算矩形体积。" },
      { en: "Adds a configurable waste percentage and reports cubic yards.", zh: "支持可配置损耗百分比，并显示立方码。" },
      { en: "Shows base volume alongside the waste-adjusted requirement.", zh: "同时显示基础体积与含损耗需求。" },
    ],
    faq: [
      { q: { en: "Does it tell me how many bags to buy?", zh: "会告诉我买多少袋吗？" }, a: { en: "No. It reports cubic meters and cubic yards only; there is no bag-size selector or bag count.", zh: "不会。工具只显示立方米与立方码，不提供袋装规格或袋数。" } },
      { q: { en: "What depth should I enter for a 10 cm slab?", zh: "10 厘米厚楼板应输入多少厚度？" }, a: { en: "0.10 meters, because all dimensions are entered in meters.", zh: "输入 0.10 米，因为所有尺寸均以米为单位。" } },
      { q: { en: "Why does the result include waste?", zh: "结果为什么包含损耗？" }, a: { en: "The waste percentage multiplies the calculated volume by (1 + waste/100) to cover spillage or over-pour; the base volume row shows the unadjusted figure.", zh: "损耗百分比会把计算体积乘以（1 + 损耗/100），用于预留溢出或超浇；「基础体积」行显示未加损耗的数值。" } },
    ],
  },
  "paint-calculator": {
    privacyMode: "local",
    relatedSlugs: ["concrete-calculator", "tile-calculator", "flooring-calculator"],
    intro: {
      en: "The paint calculator estimates liters of paint from the total wall area, number of coats, coverage in square meters per liter, and a waste percentage. The result shows paint needed, base amount, and US gallons.\n\nThere are no room-dimension or door/window fields. Subtract openings from your wall area before entering it. Check the coverage figure on the paint can and enter it directly.",
      zh: "油漆计算器根据总墙面面积、涂刷遍数、每升覆盖面积和损耗百分比估算所需升数，结果显示所需油漆、基础用量和美制加仑。\n\n工具没有房间尺寸或门窗字段；请先从墙面面积中扣除门窗后填写。覆盖率请查看油漆罐标签并直接输入。",
    },
    formula: {
      expression: { en: "Paint = wall area × coats ÷ coverage per liter × (1 + waste % / 100)", zh: "油漆 = 墙面面积 × 涂刷遍数 ÷ 每升覆盖率 ×（1 + 损耗 % / 100）" },
      explanation: {
        en: "Wall area is the total paintable area entered in square meters. The base amount divides area times coats by coverage; the final amount adds the waste percentage. US gallons are shown by dividing liters by 3.785411784.",
        zh: "墙面面积为输入的总可涂刷面积（平方米）。基础用量用面积乘遍数再除以覆盖率；最终用量再计入损耗百分比。美制加仑按升数除以 3.785411784 显示。",
      },
    },
    howToSteps: [
      { en: "Enter the total paintable wall area in square meters.", zh: "输入总可涂刷墙面面积（平方米）。" },
      { en: "Enter the number of coats and coverage in m² per liter.", zh: "输入涂刷遍数和每升覆盖率（m²/L）。" },
      { en: "Enter a waste percentage and select Calculate to read liters, base amount, and gallons.", zh: "输入损耗百分比并点击「计算」，查看升数、基础用量与加仑数。" },
    ],
    useCases: [
      { en: "Estimating paint for a wall area with a known can coverage.", zh: "按已知油漆罐覆盖率估算墙面用漆。" },
      { en: "Comparing one-coat and two-coat requirements.", zh: "比较一遍与两遍涂刷的用量差异。" },
      { en: "Converting liters to US gallons for a product listed in gallons.", zh: "把升数换算为美制加仑以对照按加仑销售的产品。" },
    ],
    features: [
      { en: "Accepts wall area, coats, coverage per liter, and waste percentage.", zh: "接受墙面面积、遍数、每升覆盖率和损耗百分比。" },
      { en: "Reports required liters, base amount, and US gallons.", zh: "显示所需升数、基础用量和美制加仑。" },
      { en: "Uses the coverage entered rather than assuming a fixed spreading rate.", zh: "使用你输入的覆盖率，而不是假设固定涂布率。" },
    ],
    faq: [
      { q: { en: "Can I enter room length, width, and height?", zh: "可以输入房间长宽高吗？" }, a: { en: "No. Enter the total wall area in square meters directly; calculate that area yourself from room dimensions if needed.", zh: "不可以。请直接输入总墙面面积（平方米）；如需可从房间尺寸自行计算。" } },
      { q: { en: "Does it subtract doors and windows?", zh: "会自动扣除门窗吗？" }, a: { en: "No. Subtract their area from the wall total before entering the area.", zh: "不会。请先从墙面总面积中扣除门窗面积再输入。" } },
      { q: { en: "What coverage should I use?", zh: "覆盖率应该填多少？" }, a: { en: "Use the coverage printed on the paint can, in square meters per liter. Coverage varies by product and surface.", zh: "使用油漆罐标注的覆盖率（每升平方米数）；不同产品和基面会不同。" } },
    ],
  },
  "tile-calculator": {
    privacyMode: "local",
    relatedSlugs: ["paint-calculator","flooring-calculator","concrete-calculator"],
    intro: {
      en: "Estimate how many individual tiles you need for a floor or wall. Use the area to be tiled in square meters, the width and height of one tile in centimeters, and your chosen waste percentage.",
      zh: "估算铺贴地面或墙面需要多少片瓷砖。输入实际铺贴面积（平方米）、单片瓷砖的宽度和高度（厘米），以及自行设定的损耗百分比。",
    },
    formula: {
      expression: { en: "Tiles needed = round up(area × (1 + waste %) ÷ tile area)", zh: "所需片数 = 向上取整(铺贴面积 × (1 + 损耗百分比) ÷ 单片面积)" },
      explanation: {
        en: "Divide each tile dimension by 100 to convert centimeters to meters, then multiply them to get the area of one tile. For 12 m² with 30 × 60 cm tiles and 10% waste, divide 13.2 m² by 0.18 m² per tile and round up to 74 tiles.",
        zh: "将瓷砖宽度和高度分别除以 100，把厘米换算为米，再相乘得到单片面积。铺贴面积为 12 m²，使用 30 × 60 cm 的瓷砖，损耗设为 10%，则用 13.2 m² 除以单片面积 0.18 m²，向上取整得 74 片。",
      },
    },
    howToSteps: [
      { en: "Enter the area you plan to tile in square meters.", zh: "输入实际要铺贴的面积，单位为平方米。" },
      { en: "Enter the width and height of one tile in centimeters.", zh: "输入单片瓷砖的宽度和高度，单位为厘米。" },
      { en: "Set your waste percentage for cuts and breakage. The starting value is 10%.", zh: "根据切割和破损情况设置损耗百分比，初始值为 10%。" },
      { en: "Select Calculate to see the tile count.", zh: "点击「计算」，查看所需片数。" },
    ],
    useCases: [
      { en: "Estimate the tile count for a kitchen backsplash after measuring the wall area to cover.", zh: "量出厨房防溅墙的铺贴面积后，估算需要多少片砖。" },
      { en: "Compare the tile counts for two tile sizes on the same bathroom floor.", zh: "比较同一卫生间地面使用两种规格的瓷砖时分别需要多少片。" },
    ],
    features: [
      { en: "Shows the area with waste and the area of one tile in square meters.", zh: "以平方米显示含损耗面积和单片面积。" },
      { en: "Copy the count and area breakdown together.", zh: "可一次复制所需片数和面积明细。" },
    ],
    faq: [
      { q: { en: "How do I measure the area to enter?", zh: "怎么量出要输入的面积？" }, a: { en: "For a rectangle, multiply the length by the width in meters. For an irregular shape, add the areas of smaller sections and subtract any openings or other areas that will stay untiled.", zh: "矩形区域用以米为单位的长乘以宽。不规则区域可拆成几块分别计算，再加总并扣除门窗等不铺贴的区域。" } },
      { q: { en: "How are grout joints and layout handled?", zh: "砖缝和铺贴方式会影响估算吗？" }, a: { en: "The calculation uses the tile face area based only on the dimensions you enter. Choose a waste percentage that accounts for cuts and breakage in your planned layout.", zh: "单片面积仅按输入的砖面尺寸计算。请根据铺贴方案预留切割和破损的余量，并填入损耗百分比。" } },
      { q: { en: "What if my project uses more than one tile size?", zh: "同一项目用了多种规格的瓷砖怎么办？" }, a: { en: "Run a separate estimate for each tile size using the area you plan to cover with that size.", zh: "按每种规格各自的铺贴面积分别估算。" } },
      { q: { en: "How do I turn a tile count into a box count?", zh: "怎么用片数换算箱数？" }, a: { en: "Divide the estimated tile count by the number of tiles listed on one box and round up to a whole box.", zh: "将估算出的片数除以包装上标注的每箱片数，再向上取整到整箱。" } },
    ],
  },
  "flooring-calculator": {
    privacyMode: "local",
    relatedSlugs: ["tile-calculator","paint-calculator","concrete-calculator"],
    intro: {
      en: "Estimate how many full boxes of flooring to buy for a measured floor area. It works with boxed products such as laminate or vinyl planks when the package lists its coverage in square meters.",
      zh: "根据实测地面面积估算需要购买多少整箱地板。适合按箱出售的材料，例如强化复合地板或乙烯基地板。计算时，每箱覆盖面积以平方米计。",
    },
    formula: {
      expression: { en: "Boxes needed = round up(floor area × (1 + waste %) ÷ coverage per box)", zh: "所需箱数 = 向上取整(地面面积 × (1 + 损耗百分比) ÷ 每箱覆盖面积)" },
      explanation: {
        en: "For a 25 m² floor, 8% waste brings the target to 27 m². At 2.4 m² per box, divide 27 by 2.4 and round up to 12 boxes. Those boxes cover 28.8 m².",
        zh: "25 m² 的地面加上 8% 损耗后，需要覆盖 27 m²。如果每箱覆盖 2.4 m²，用 27 除以 2.4，向上取整得 12 箱，预计覆盖 28.8 m²。",
      },
    },
    howToSteps: [
      { en: "Enter the floor area in square meters.", zh: "输入要铺装的地面面积，单位为平方米。" },
      { en: "Enter the coverage per box in square meters using the package label.", zh: "按包装标签输入每箱覆盖面积，单位为平方米。" },
      { en: "Set the waste percentage for your installation. The starting value is 8%.", zh: "根据铺装方案设置损耗百分比，初始值为 8%。" },
      { en: "Select Calculate to see the box count and estimated coverage.", zh: "点击「计算」，查看所需箱数和预计覆盖面积。" },
    ],
    useCases: [
      { en: "Estimate a laminate order before visiting the store.", zh: "到店前先估算要买多少箱强化复合地板。" },
      { en: "Check how much area a whole-box order of vinyl planks will cover in a kitchen.", zh: "为厨房采购乙烯基地板时，核对整箱采购量能覆盖多少面积。" },
    ],
    features: [
      { en: "Shows the target area with waste and the coverage from the recommended box count.", zh: "显示含损耗面积和所需整箱地板的预计覆盖面积。" },
      { en: "Copy the box count and both area figures together.", zh: "可一次复制所需箱数和两项面积。" },
    ],
    faq: [
      { q: { en: "Which coverage figure should I enter?", zh: "每箱覆盖面积应该填哪个值？" }, a: { en: "Use the coverage listed for one unopened box of the product you plan to order. Convert that figure and your floor area to square meters before entering them.", zh: "用所购产品包装上标注的一整箱覆盖面积。输入前，把它和地面面积都换算成平方米。" } },
      { q: { en: "What is the difference between area with waste and estimated coverage?", zh: "含损耗面积和预计覆盖面积有什么区别？" }, a: { en: "Area with waste is the floor area after applying the waste percentage. Estimated coverage is the area all the boxes cover after rounding the box count up.", zh: "含损耗面积是地面面积加上预留的损耗面积。预计覆盖面积是箱数向上取整后，所有整箱地板合计可覆盖的面积。" } },
      { q: { en: "How should I allow for offcuts?", zh: "切割产生的边角余料怎么计入？" }, a: { en: "Use the waste percentage to allow for offcuts around walls and obstacles. If your installer or flooring supplier specifies an allowance for your layout, enter that percentage.", zh: "用损耗百分比计入墙边和障碍物周围的切割余料。如果安装人员或地板供应商给出了适用的损耗率，可填入该数值。" } },
      { q: { en: "How do I estimate material cost from the result?", zh: "怎么用结果估算材料费？" }, a: { en: "Multiply the box count by the price per box to get the material subtotal before tax and delivery.", zh: "用所需箱数乘以每箱价格，即可估算税费和运费前的材料小计。" } },
    ],
  },
};

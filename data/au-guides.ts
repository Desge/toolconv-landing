// 澳洲指南与产品抵扣页的双语正文：按 slug 维护差异化规则与留存清单，英中结构一一对应。
export type AuGuideLocalizedText = { en: string; zh: string };

export interface AuGuideSection {
  heading: AuGuideLocalizedText;
  items: AuGuideLocalizedText[];
}

export interface AuGuideEntry {
  sections: AuGuideSection[];
}

export const AU_GUIDE_CONTENT: Readonly<Record<string, AuGuideEntry>> = {
  "eofy-work-purchase-guide": {
    sections: [
      {
        heading: { en: "Claimable items", zh: "可以抵扣的项目" },
        items: [
          { en: "Laptops, monitors, and office chairs in proportion to their work use", zh: "笔记本电脑、显示器、办公椅（按工作用途比例）" },
          { en: "Phones, including the work-use share of handset costs and usage charges", zh: "手机（工作用途比例的购买费用和使用费）" },
          { en: "Headphones, keyboards, and mice mainly used for work", zh: "耳机、键盘、鼠标（主要用于工作）" },
          { en: "Work-related software subscriptions", zh: "工作相关软件订阅" },
        ],
      },
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "Work-use assets costing $300 or less can generally be claimed immediately.", zh: "$300 及以下的工作用途资产通常可即时抵扣" },
          { en: "Assets over $300 are generally depreciated over their effective life.", zh: "超过 $300 的资产通常按有效寿命折旧" },
          { en: "A deduction reduces taxable income; the actual tax saving depends on your marginal rate, so a deduction is not a refund.", zh: "抵扣额减少应税收入，实际节税额取决于边际税率，抵扣额不等于退款" },
          { en: "Keep receipts and records of how you calculated the work-use proportion.", zh: "保留收据以及工作用途比例的计算记录" },
        ],
      },
    ],
  },
  "macbook-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "Claim only the work-use proportion; private use is not deductible.", zh: "只能抵扣工作用途比例，私人使用部分不可抵扣" },
          { en: "Keep an invoice showing the purchase price and date.", zh: "保留显示购买价格和日期的发票" },
          { en: "MacBooks costing $300 or less can generally be claimed immediately; higher-cost models are generally depreciated.", zh: "$300 及以下的 MacBook 通常可即时抵扣，价格更高的机型通常需要折旧" },
          { en: "Record how you split work and private use, for example by days or tasks.", zh: "记录工作与私人用途的划分依据，例如按天数或工作任务" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Purchase receipt or tax invoice", zh: "购买收据或税务发票" },
          { en: "Your work-use percentage and how you worked it out", zh: "工作用途比例及其计算方式说明" },
          { en: "The cost and effective life used if the MacBook is depreciated", zh: "折旧时使用的资产成本与有效寿命" },
        ],
      },
    ],
  },
  "laptop-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "A laptop used for work can be claimed in proportion to its work use.", zh: "工作用笔记本电脑可按工作用途比例抵扣" },
          { en: "If your employer provides or reimburses the device, you generally cannot claim it again.", zh: "若雇主已提供设备或报销费用，通常不能重复抵扣" },
          { en: "Laptops costing $300 or less can generally be claimed immediately; costlier laptops are depreciated over their effective life.", zh: "$300 及以下的笔记本通常可即时抵扣，更贵的笔记本按有效寿命折旧" },
          { en: "Keep a record of work-related use such as documents, client work, or work-from-home days.", zh: "保留工作用途记录，例如文档、客户工作或居家办公天数" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Receipt or tax invoice", zh: "收据或税务发票" },
          { en: "Work-use estimate and supporting notes", zh: "工作用途估算及支持说明" },
          { en: "Depreciation details if the cost is over $300", zh: "超过 $300 时的折旧明细" },
        ],
      },
    ],
  },
  "monitor-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "An external monitor can be claimed for the work-use share of its cost.", zh: "外接显示器可按工作用途比例抵扣其成本" },
          { en: "If the monitor is also used for personal streaming or gaming, apportion the cost.", zh: "若显示器也用于个人影音或游戏，需要分摊成本" },
          { en: "Monitors costing $300 or less can generally be claimed immediately; higher-cost monitors are depreciated.", zh: "$300 及以下的显示器通常可即时抵扣，更贵的显示器需要折旧" },
          { en: "The monitor should support work duties such as design, coding, or document review.", zh: "显示器应服务于工作职责，例如设计、编程或文档审阅" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Purchase receipt showing the price and date", zh: "显示价格和日期的购买收据" },
          { en: "Work-use percentage and the reason for it", zh: "工作用途比例及依据" },
          { en: "Home office setup notes or photos if you need to explain the setup", zh: "居家办公布置说明或照片（如需解释设备用途）" },
        ],
      },
    ],
  },
  "office-chair-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "A chair used for work at home or in the office can be claimed in proportion to its work use.", zh: "居家或办公室工作用椅可按工作用途比例抵扣" },
          { en: "If the chair is shared with other household members or used privately, claim only the work-related share.", zh: "若椅子由家庭成员共用或用于私人场景，只抵扣工作相关部分" },
          { en: "Chairs costing $300 or less can generally be claimed immediately; higher-cost chairs are depreciated over their effective life.", zh: "$300 及以下的座椅通常可即时抵扣，更贵的座椅按有效寿命折旧" },
          { en: "Keep the receipt and a note of where and how the chair is used for work.", zh: "保留收据以及椅子用于工作的时间与方式说明" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Receipt or tax invoice", zh: "收据或税务发票" },
          { en: "Work-use percentage and calculation notes", zh: "工作用途比例与计算说明" },
          { en: "Depreciation schedule for chairs over $300", zh: "超过 $300 的折旧安排" },
        ],
      },
    ],
  },
  "headphones-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "Headphones or headsets used mainly for work calls, meetings, or focused work can be claimed by work-use share.", zh: "主要用于工作通话、会议或专注工作的耳机或耳麦，可按工作用途比例抵扣" },
          { en: "Private listening such as music or commuting is not deductible.", zh: "私人听音乐、通勤等用途不可抵扣" },
          { en: "Headphones costing $300 or less can generally be claimed immediately; higher-cost models are depreciated.", zh: "$300 及以下的耳机通常可即时抵扣，更贵的机型需要折旧" },
          { en: "If the same headphones are shared between work and personal use, estimate a reasonable work-use percentage.", zh: "若同一副耳机同时用于工作和私人用途，应估算合理的工作用途比例" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Receipt showing price and date", zh: "显示价格和日期的收据" },
          { en: "Work-use percentage and supporting notes", zh: "工作用途比例及支持说明" },
          { en: "Asset cost details if you are depreciating the headphones", zh: "需要折旧时的资产成本明细" },
        ],
      },
    ],
  },
  "phone-tax-deduction-australia": {
    sections: [
      {
        heading: { en: "Key rules", zh: "关键规则" },
        items: [
          { en: "Only the work-use share of handset costs, call charges, and data plans can be claimed.", zh: "仅可抵扣手机购买成本、通话费和数据套餐中的工作用途比例" },
          { en: "Keep phone bills and a work-use record, for example a representative four-week usage period.", zh: "保留手机账单和工作用途记录，例如具有代表性的四周使用情况" },
          { en: "Handsets costing $300 or less can generally be claimed immediately; higher-cost phones are depreciated.", zh: "$300 及以下的手机通常可即时抵扣，更贵的手机需要折旧" },
          { en: "A phone provided or fully reimbursed by your employer should not be claimed again.", zh: "由雇主提供或全额报销的手机不应重复抵扣" },
        ],
      },
      {
        heading: { en: "What to keep on file", zh: "需要留存的材料" },
        items: [
          { en: "Phone bills or statements for the period claimed", zh: "申报期间的手机账单或对账单" },
          { en: "Work-use percentage and the method used to estimate it", zh: "工作用途比例及估算方法" },
          { en: "Handset receipt if you are claiming the purchase cost", zh: "如抵扣购机成本，保留购机收据" },
        ],
      },
    ],
  },
};

export function getAuGuideContent(slug: string): AuGuideEntry | undefined {
  return Object.prototype.hasOwnProperty.call(AU_GUIDE_CONTENT, slug) ? AU_GUIDE_CONTENT[slug] : undefined;
}

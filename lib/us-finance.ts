/**
 * US 金融计算纯函数库
 * 仅含数学公式稳定不变的纯金融计算（复利、摊销、PMT、债务雪崩等）
 * 不依赖任何逐年税法数字（税率级距、扣除额、IRA/HSA 限额）
 */

// 金额格式化为 USD（千分位 + 2 位小数）
export function formatUSD(value: number): string {
  if (!isFinite(value)) return "$0.00";
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

// 百分比格式化
export function formatPct(value: number, digits = 1): string {
  if (!isFinite(value)) return "0%";
  return `${(value * 100).toFixed(digits)}%`;
}

/**
 * 复利终值（含定期供款）
 * A = P(1+r)^t + PMT * [((1+r)^t - 1) / r]
 * 用于 Roth IRA / 401k / HSA 等账户增长投影
 * @param principal 初始本金
 * @param annualContribution 每年定期供款（期末）
 * @param years 投资年限
 * @param annualRate 预期年化收益率（小数，如 0.07 表示 7%）
 */
export function compoundGrowth(
  principal: number,
  annualContribution: number,
  years: number,
  annualRate: number,
): number {
  const r = annualRate;
  const t = years;
  const p = Math.max(0, principal);
  const pmt = Math.max(0, annualContribution);
  if (t <= 0) return p;
  const futurePrincipal = p * Math.pow(1 + r, t);
  // r=0 时年金终值 = pmt * t
  const futureContributions =
    r === 0 ? pmt * t : pmt * ((Math.pow(1 + r, t) - 1) / r);
  return futurePrincipal + futureContributions;
}

// 复利逐年末值数组（用于折线图/分年表）
export function compoundGrowthSchedule(
  principal: number,
  annualContribution: number,
  years: number,
  annualRate: number,
): { year: number; balance: number; contributions: number; growth: number }[] {
  const r = annualRate;
  const p = Math.max(0, principal);
  const pmt = Math.max(0, annualContribution);
  const schedule: { year: number; balance: number; contributions: number; growth: number }[] = [];
  let balance = p;
  let totalContributions = p;
  if (years <= 0) return schedule;
  for (let y = 1; y <= years; y++) {
    const startBalance = balance;
    balance = startBalance * (1 + r) + pmt;
    totalContributions += pmt;
    schedule.push({
      year: y,
      balance,
      contributions: totalContributions,
      growth: balance - totalContributions,
    });
  }
  return schedule;
}

/**
 * 摊销月供（PMT）
 * 标准摊销公式：PMT = P * r / (1 - (1+r)^-n)
 * @param principal 贷款本金
 * @param monthlyRate 月利率（年利率/12）
 * @param months 期数（月）
 */
export function monthlyPayment(
  principal: number,
  monthlyRate: number,
  months: number,
): number {
  const p = Math.max(0, principal);
  if (months <= 0) return 0;
  if (monthlyRate === 0) return p / months;
  return (p * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
}

// 摊销计划：返回每月明细 + 累计利息
export function amortizationSchedule(
  principal: number,
  annualRate: number,
  months: number,
  extraMonthlyPrincipal = 0,
): {
  schedule: {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
  }[];
  totalInterest: number;
  totalPaid: number;
  payoffMonths: number;
} {
  const p = Math.max(0, principal);
  const r = annualRate / 12;
  const basePMT = monthlyPayment(p, r, months);
  let balance = p;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule: {
    month: number;
    payment: number;
    principal: number;
    interest: number;
    balance: number;
  }[] = [];
  let m = 0;
  // 上限保护：避免额外还款过小导致循环溢出，封顶 months*2 + 12
  const maxMonths = months * 2 + 12;
  while (balance > 0.005 && m < maxMonths) {
    m++;
    const interest = balance * r;
    let principalPart = basePMT - interest + extraMonthlyPrincipal;
    if (principalPart >= balance) {
      principalPart = balance;
    }
    const payment = principalPart + interest;
    balance -= principalPart;
    totalInterest += interest;
    totalPaid += payment;
    schedule.push({
      month: m,
      payment,
      principal: principalPart,
      interest,
      balance: Math.max(0, balance),
    });
  }
  return { schedule, totalInterest, totalPaid, payoffMonths: m };
}

/**
 * 储蓄目标反推月供（PMT 反向）
 * 给定目标终值 FV，求每月需存多少 PMT
 * PMT = FV * r / ((1+r)^n - 1)
 * @param target 目标金额（终值）
 * @param monthlyRate 月收益率
 * @param months 月数
 */
export function savingsGoalMonthlyContribution(
  target: number,
  monthlyRate: number,
  months: number,
): number {
  const fv = Math.max(0, target);
  if (months <= 0) return fv;
  if (monthlyRate === 0) return fv / months;
  return (fv * monthlyRate) / (Math.pow(1 + monthlyRate, months) - 1);
}

/**
 * 债务雪崩法还款排序
 * 按利率从高到低排序，固定总月供，先还清最高利率债务再滚到下一笔
 * @param debts 多笔债务
 * @param monthlyBudget 每月可用于还债总额
 */
export interface DebtInput {
  id: string;
  name: string;
  balance: number;
  rate: number; // 年利率（小数）
  minPayment: number; // 最低月供
}

export function debtAvalanche(
  debts: DebtInput[],
  monthlyBudget: number,
): {
  order: DebtInput[];
  totalInterest: number;
  payoffMonths: number;
  timeline: { month: number; totalBalance: number; event?: string }[];
} {
  // 按利率从高到低排序（雪崩法）
  const sorted = [...debts].sort((a, b) => b.rate - a.rate);
  // 工作副本
  const balances = new Map<string, number>();
  sorted.forEach((d) => balances.set(d.id, Math.max(0, d.balance)));

  let totalInterest = 0;
  let month = 0;
  const timeline: { month: number; totalBalance: number; event?: string }[] = [];
  const maxMonths = 1200; // 100 年封顶

  while (month < maxMonths) {
    const remaining = Array.from(balances.values()).reduce((s, b) => s + b, 0);
    if (remaining <= 0.005) break;
    month++;
    // 本月最低还款总和
    let budget = monthlyBudget;
    // 先扣各债务利息
    const interestMap = new Map<string, number>();
    sorted.forEach((d) => {
      const bal = balances.get(d.id) || 0;
      const interest = bal * (d.rate / 12);
      interestMap.set(d.id, interest);
      totalInterest += interest;
    });
    // 第一步：每笔债务至少付最低月供（覆盖利息 + 最低本金）
    const paidMin = new Map<string, number>();
    sorted.forEach((d) => {
      const bal = balances.get(d.id) || 0;
      if (bal <= 0) {
        paidMin.set(d.id, 0);
        return;
      }
      const interest = interestMap.get(d.id) || 0;
      let pay = Math.min(d.minPayment, bal + interest);
      pay = Math.min(pay, budget);
      paidMin.set(d.id, pay);
      budget -= pay;
      const principalPart = Math.max(0, pay - interest);
      balances.set(d.id, Math.max(0, bal - principalPart));
    });
    // 第二步：剩余预算全部投到最高利率（且仍有余额）的债务
    for (const d of sorted) {
      if (budget <= 0) break;
      let bal = balances.get(d.id) || 0;
      if (bal <= 0) continue;
      const pay = Math.min(bal, budget);
      bal -= pay;
      budget -= pay;
      balances.set(d.id, bal);
      if (bal <= 0.005) {
        timeline.push({
          month,
          totalBalance: Array.from(balances.values()).reduce((s, b) => s + b, 0),
          event: `Paid off: ${d.name}`,
        });
      }
    }
    timeline.push({
      month,
      totalBalance: Array.from(balances.values()).reduce((s, b) => s + b, 0),
    });
  }

  return { order: sorted, totalInterest, payoffMonths: month, timeline };
}

/**
 * FIRE 数字（4% 规则）
 * 目标净资产 = 年支出 × 乘数（默认 25，对应 4% 安全提取率）
 */
export function fireNumber(annualExpenses: number, multiplier = 25): number {
  return Math.max(0, annualExpenses) * multiplier;
}

/**
 * 净资产 = 总资产 - 总负债
 */
export function netWorth(assets: number[], liabilities: number[]): number {
  const totalAssets = assets.reduce((s, a) => s + Math.max(0, a), 0);
  const totalLiabilities = liabilities.reduce((s, l) => s + Math.max(0, l), 0);
  return totalAssets - totalLiabilities;
}

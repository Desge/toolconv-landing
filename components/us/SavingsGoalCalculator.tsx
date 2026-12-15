"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { savingsGoalMonthlyContribution, formatUSD } from "@/lib/us-finance";

// 储蓄目标计算器：给定目标金额和期限，反推每月需存多少（保留英文原版文案与数学公式，中文本地化界面）
export default function SavingsGoalCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [goal, setGoal] = useState("20000");
  const [years, setYears] = useState("3");
  const [rate, setRate] = useState("4");

  const target = parseFloat(goal) || 0;
  const t = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100 / 12;
  const months = t * 12;

  const monthlyNeeded = savingsGoalMonthlyContribution(target, r, months);
  const totalContributions = monthlyNeeded * months;
  const growth = target - totalContributions;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="sg-goal" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "储蓄目标金额（美元 USD）" : "Savings Goal (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="sg-goal"
              type="number"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>
        <div>
          <label htmlFor="sg-years" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "目标期限（年）" : "Timeframe (years)"}
          </label>
          <input
            id="sg-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="sg-rate" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "预期年化收益率（%）" : "Annual Return (%)"}
          </label>
          <input
            id="sg-rate"
            type="number"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">{isZh ? "每月需储蓄金额" : "Monthly savings needed"}</p>
          <p className="mt-1 text-3xl font-black text-teal-700 sm:text-4xl">{formatUSD(monthlyNeeded)}</p>
          <p className="mt-2 text-xs text-slate-500">
            {isZh
              ? `连续储蓄 ${t} 年，达成 ${formatUSD(target)} 目标`
              : `for ${t} years to reach ${formatUSD(target)}`}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center sm:grid-cols-2">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "累计投入本金" : "Total you deposit"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(totalContributions)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "预计利息收益" : "Interest earned"}</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(growth)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

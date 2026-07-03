"use client";

import { useState } from "react";
import { savingsGoalMonthlyContribution, formatUSD } from "@/lib/us-finance";

// 储蓄目标计算器：给定目标金额和期限，反推每月需存多少
export default function SavingsGoalCalculator() {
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
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Savings Goal (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Timeframe (years)</label>
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Annual Return (%)</label>
          <input
            type="number"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">Monthly savings needed</p>
          <p className="mt-1 text-4xl font-black text-teal-700">{formatUSD(monthlyNeeded)}</p>
          <p className="mt-2 text-xs text-slate-500">for {t} years to reach {formatUSD(target)}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Total you deposit</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(totalContributions)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Interest earned</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(growth)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

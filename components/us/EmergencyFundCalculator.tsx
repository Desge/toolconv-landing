"use client";

import { useState } from "react";
import { formatUSD } from "@/lib/us-finance";

// 应急基金计算器：目标 = 月支出 × 月数（3-12）
export default function EmergencyFundCalculator() {
  const [monthlyExpenses, setMonthlyExpenses] = useState("3000");
  const [months, setMonths] = useState(6);

  const m = parseFloat(monthlyExpenses) || 0;
  const target = m * months;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Monthly Expenses (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={monthlyExpenses}
              onChange={(e) => setMonthlyExpenses(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Months of Coverage: <span className="text-teal-700 font-bold">{months}</span>
          </label>
          <input
            type="range"
            min={3}
            max={12}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-400">
            <span>3 months</span>
            <span>12 months</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">Emergency fund target</p>
          <p className="mt-1 text-4xl font-black text-teal-700">{formatUSD(target)}</p>
          <p className="mt-2 text-xs text-slate-500">
            {months} months × {formatUSD(m)}/mo
          </p>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">3 months</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 3)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">6 months</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 6)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">12 months</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 12)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

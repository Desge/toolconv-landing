"use client";

import { useState } from "react";
import { fireNumber, formatUSD } from "@/lib/us-finance";

// FIRE 数字计算器：目标净资产 = 年支出 × 乘数（4% 规则默认 25）
export default function FireCalculator() {
  const [annualExpenses, setAnnualExpenses] = useState("40000");
  const [multiplier, setMultiplier] = useState(25);

  const expenses = parseFloat(annualExpenses) || 0;
  const target = fireNumber(expenses, multiplier);
  const safeWithdrawal = (target * 0.04) || 0;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Annual Expenses in Retirement (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">
            Withdrawal Multiplier: <span className="text-teal-700 font-bold">{multiplier}x</span>
          </label>
          <input
            type="range"
            min={20}
            max={40}
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-400">
            <span>20x (5% rule)</span>
            <span>25x (4% rule)</span>
            <span>33x (3% rule)</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">Your FIRE number</p>
          <p className="mt-1 text-4xl font-black text-teal-700">{formatUSD(target)}</p>
          <p className="mt-2 text-xs text-slate-500">
            Safe annual withdrawal (~{((1 / multiplier) * 100).toFixed(1)}%): {formatUSD(safeWithdrawal)}
          </p>
        </div>
        <div className="mt-4 rounded-lg bg-white p-3 text-center">
          <p className="text-xs text-slate-500">Monthly expenses equivalent</p>
          <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(expenses / 12)}</p>
        </div>
      </div>
    </div>
  );
}

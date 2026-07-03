"use client";

import { useState } from "react";
import { amortizationSchedule, formatUSD } from "@/lib/us-finance";

// 提前还贷节省利息计算器：比较额外本金的影响
export default function MortgagePayoffCalculator() {
  const [balance, setBalance] = useState("250000");
  const [rate, setRate] = useState("6.5");
  const [years, setYears] = useState("30");
  const [extra, setExtra] = useState("200");

  const principal = parseFloat(balance) || 0;
  const annualRate = (parseFloat(rate) || 0) / 100;
  const months = (parseFloat(years) || 0) * 12;
  const extraMonthly = parseFloat(extra) || 0;

  const base = amortizationSchedule(principal, annualRate, months, 0);
  const withExtra = amortizationSchedule(principal, annualRate, months, extraMonthly);

  const interestSaved = base.totalInterest - withExtra.totalInterest;
  const monthsSaved = base.payoffMonths - withExtra.payoffMonths;
  const yearsSaved = monthsSaved / 12;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Loan Balance (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Interest Rate (%)</label>
          <input
            type="number"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Loan Term (years)</label>
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Extra Monthly Principal (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">Payoff Comparison</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-white p-4">
            <p className="text-xs font-bold text-slate-500">Standard schedule</p>
            <p className="mt-2 text-sm text-slate-600">Total interest: <span className="font-bold text-slate-950">{formatUSD(base.totalInterest)}</span></p>
            <p className="mt-1 text-sm text-slate-600">Payoff: <span className="font-bold text-slate-950">{Math.floor(base.payoffMonths / 12)}y {base.payoffMonths % 12}m</span></p>
          </div>
          <div className="rounded-lg bg-white p-4">
            <p className="text-xs font-bold text-teal-700">With +{formatUSD(extraMonthly)}/mo</p>
            <p className="mt-2 text-sm text-slate-600">Total interest: <span className="font-bold text-slate-950">{formatUSD(withExtra.totalInterest)}</span></p>
            <p className="mt-1 text-sm text-slate-600">Payoff: <span className="font-bold text-slate-950">{Math.floor(withExtra.payoffMonths / 12)}y {withExtra.payoffMonths % 12}m</span></p>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-teal-100 p-4 text-center">
          <p className="text-sm text-slate-600">You save</p>
          <p className="mt-1 text-3xl font-black text-teal-700">{formatUSD(interestSaved)}</p>
          <p className="mt-1 text-xs text-slate-500">in interest ({yearsSaved.toFixed(1)} years earlier)</p>
        </div>
      </div>
    </div>
  );
}

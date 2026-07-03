"use client";

import { useState } from "react";
import { compoundGrowth, formatUSD } from "@/lib/us-finance";

// 401k 退休估算器：含雇主匹配
export default function Four01kCalculator() {
  const [salary, setSalary] = useState("75000");
  const [contributionPct, setContributionPct] = useState("6");
  const [matchPct, setMatchPct] = useState("50");
  const [matchLimitPct, setMatchLimitPct] = useState("6");
  const [years, setYears] = useState("30");
  const [rate, setRate] = useState("7");

  const s = parseFloat(salary) || 0;
  const empPct = (parseFloat(contributionPct) || 0) / 100;
  const matchRate = (parseFloat(matchPct) || 0) / 100; // 雇主匹配比例（如 50% = 0.5）
  const matchLimit = (parseFloat(matchLimitPct) || 0) / 100; // 雇主匹配的薪资上限
  const t = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;

  // 员工年供款
  const employeeAnnual = s * empPct;
  // 雇主匹配：员工供款 × matchRate，但不超过 s × matchLimit
  const employerMatch = Math.min(employeeAnnual * matchRate, s * matchLimit);
  const totalAnnual = employeeAnnual + employerMatch;

  const futureValue = compoundGrowth(0, totalAnnual, t, r);
  const totalContributions = totalAnnual * t;
  const growth = futureValue - totalContributions;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Annual Salary (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Your Contribution (%)</label>
          <input
            type="number"
            step="0.5"
            value={contributionPct}
            onChange={(e) => setContributionPct(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Employer Match Rate (%)</label>
          <input
            type="number"
            step="1"
            value={matchPct}
            onChange={(e) => setMatchPct(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
          <p className="mt-1 text-xs text-slate-400">e.g. 50% means employer matches half of your contribution</p>
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Employer Match Limit (% of salary)</label>
          <input
            type="number"
            step="0.5"
            value={matchLimitPct}
            onChange={(e) => setMatchLimitPct(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Years to Retirement</label>
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Expected Annual Return (%)</label>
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
        <h3 className="text-lg font-black text-slate-950">Estimated 401(k) Balance at Retirement</h3>
        <div className="mt-3 rounded-lg bg-white p-4 text-center">
          <p className="mt-1 text-4xl font-black text-teal-700">{formatUSD(futureValue)}</p>
          <p className="mt-2 text-xs text-slate-500">after {t} years</p>
        </div>
        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">You contribute/yr</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(employeeAnnual)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Employer match/yr</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(employerMatch)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Investment growth</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(growth)}</p>
          </div>
        </div>
        {employerMatch < employeeAnnual * matchRate && (
          <p className="mt-3 rounded bg-amber-50 border border-amber-200 p-2 text-xs text-amber-800">
            ⚠️ You are not capturing the full employer match. Increase your contribution to at least {matchLimitPct}% to maximize free money.
          </p>
        )}
      </div>
    </div>
  );
}

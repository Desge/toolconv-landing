"use client";

import { useState } from "react";
import { compoundGrowth, compoundGrowthSchedule, formatUSD } from "@/lib/us-finance";

interface Preset {
  principalLabel: string;
  contributionLabel: string;
  hint: string;
  defaultPrincipal: number;
  defaultContribution: number;
  defaultYears: number;
  defaultRate: number;
}

// 通用复利增长计算器：Roth IRA / 401k / HSA 共用（公式相同）
export default function CompoundGrowthCalculator({ preset }: { preset: Preset }) {
  const [principal, setPrincipal] = useState(String(preset.defaultPrincipal));
  const [contribution, setContribution] = useState(String(preset.defaultContribution));
  const [years, setYears] = useState(String(preset.defaultYears));
  const [rate, setRate] = useState(String(preset.defaultRate));

  const p = parseFloat(principal) || 0;
  const pmt = parseFloat(contribution) || 0;
  const t = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;

  const futureValue = compoundGrowth(p, pmt, t, r);
  const totalContributions = p + pmt * t;
  const totalGrowth = futureValue - totalContributions;
  const schedule = compoundGrowthSchedule(p, pmt, Math.min(t, 40), r);

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">{preset.principalLabel} (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">{preset.contributionLabel} (USD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              type="number"
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-400">{preset.hint}</p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">Years</label>
            <input
              type="number"
              min={1}
              max={60}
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
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">Projected Balance</h3>
        <div className="mt-3 rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">Estimated future value in {t} years</p>
          <p className="mt-1 text-4xl font-black text-teal-700">{formatUSD(futureValue)}</p>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Total contributions</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(totalContributions)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Investment growth</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(totalGrowth)}</p>
          </div>
        </div>
      </div>

      {schedule.length > 0 && (
        <div className="mt-6">
          <h4 className="mb-2 text-sm font-bold text-slate-700">Year-by-year projection</h4>
          <div className="max-h-64 overflow-y-auto rounded border border-slate-200">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">Year</th>
                  <th className="px-3 py-2 text-right">Balance</th>
                  <th className="px-3 py-2 text-right">Growth</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row) => (
                  <tr key={row.year} className="border-t border-slate-100">
                    <td className="px-3 py-2 text-slate-600">{row.year}</td>
                    <td className="px-3 py-2 text-right font-semibold text-slate-950">{formatUSD(row.balance)}</td>
                    <td className="px-3 py-2 text-right text-green-600">{formatUSD(row.growth)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

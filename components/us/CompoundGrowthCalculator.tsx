"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { compoundGrowth, compoundGrowthSchedule, formatUSD } from "@/lib/us-finance";

export interface CompoundGrowthPreset {
  principalLabel: string;
  contributionLabel: string;
  hint: string;
  defaultPrincipal: number;
  defaultContribution: number;
  defaultYears: number;
  defaultRate: number;
}

// 通用复利增长计算器：Roth IRA / HSA 共用（保留英文原版文案与数学公式，中文本地化界面）
export default function CompoundGrowthCalculator({
  preset,
  locale = "en",
}: {
  preset: CompoundGrowthPreset;
  locale?: Locale;
}) {
  const isZh = locale === "zh";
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
          <label htmlFor="cg-principal" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? `${preset.principalLabel}（美元 USD）` : `${preset.principalLabel} (USD)`}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="cg-principal"
              type="number"
              value={principal}
              onChange={(e) => setPrincipal(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="cg-contribution" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? `${preset.contributionLabel}（美元 USD）` : `${preset.contributionLabel} (USD)`}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="cg-contribution"
              type="number"
              value={contribution}
              onChange={(e) => setContribution(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">{preset.hint}</p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cg-years" className="mb-1.5 block text-sm font-medium text-slate-700">
              {isZh ? "投资年限（年）" : "Years"}
            </label>
            <input
              id="cg-years"
              type="number"
              min={1}
              max={60}
              value={years}
              onChange={(e) => setYears(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
          <div>
            <label htmlFor="cg-rate" className="mb-1.5 block text-sm font-medium text-slate-700">
              {isZh ? "预期年化收益率（%）" : "Expected Annual Return (%)"}
            </label>
            <input
              id="cg-rate"
              type="number"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">{isZh ? "预计期末余额" : "Projected Balance"}</h3>
        <div className="mt-3 rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">
            {isZh ? `${t} 年后的预计账户总值` : `Estimated future value in ${t} years`}
          </p>
          <p className="mt-1 text-3xl font-black text-teal-700 sm:text-4xl">{formatUSD(futureValue)}</p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center sm:grid-cols-2">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "累计投入本金" : "Total contributions"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(totalContributions)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "复利投资收益" : "Investment growth"}</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(totalGrowth)}</p>
          </div>
        </div>
      </div>

      {schedule.length > 0 && (
        <div className="mt-6">
          <h4 className="mb-2 text-sm font-bold text-slate-700">
            {isZh ? "逐年增长明细" : "Year-by-year projection"}
          </h4>
          <div className="max-h-64 overflow-y-auto rounded border border-slate-200">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-slate-50 text-xs text-slate-500">
                <tr>
                  <th className="px-3 py-2 text-left">{isZh ? "年份" : "Year"}</th>
                  <th className="px-3 py-2 text-right">{isZh ? "期末余额" : "Balance"}</th>
                  <th className="px-3 py-2 text-right">{isZh ? "累计收益" : "Growth"}</th>
                </tr>
              </thead>
              <tbody>
                {schedule.map((row) => (
                  <tr key={row.year} className="border-t border-slate-100">
                    <td className="px-3 py-2 text-slate-600">{isZh ? `第 ${row.year} 年` : row.year}</td>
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

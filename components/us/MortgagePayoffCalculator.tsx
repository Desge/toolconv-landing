"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { amortizationSchedule, formatUSD } from "@/lib/us-finance";

// 提前还贷节省利息计算器：比较额外本金的影响（保留英文原版文案与数学公式，中文本地化界面）
export default function MortgagePayoffCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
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
          <label htmlFor="mp-balance" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "剩余贷款本金（美元 USD）" : "Loan Balance (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="mp-balance"
              type="number"
              value={balance}
              onChange={(e) => setBalance(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>
        <div>
          <label htmlFor="mp-rate" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "贷款年利率（%）" : "Interest Rate (%)"}
          </label>
          <input
            id="mp-rate"
            type="number"
            step="0.01"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="mp-years" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "贷款期限（年）" : "Loan Term (years)"}
          </label>
          <input
            id="mp-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="mp-extra" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "每月额外偿还本金（美元 USD）" : "Extra Monthly Principal (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="mp-extra"
              type="number"
              value={extra}
              onChange={(e) => setExtra(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">{isZh ? "还款方案对比" : "Payoff Comparison"}</h3>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-lg bg-white p-4">
            <p className="text-xs font-bold text-slate-500">{isZh ? "标准还款方案" : "Standard schedule"}</p>
            <p className="mt-2 text-sm text-slate-600">
              {isZh ? "总利息：" : "Total interest: "}
              <span className="font-bold text-slate-950">{formatUSD(base.totalInterest)}</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {isZh ? "还清时间：" : "Payoff: "}
              <span className="font-bold text-slate-950">
                {isZh
                  ? `${Math.floor(base.payoffMonths / 12)} 年 ${base.payoffMonths % 12} 个月`
                  : `${Math.floor(base.payoffMonths / 12)}y ${base.payoffMonths % 12}m`}
              </span>
            </p>
          </div>
          <div className="rounded-lg bg-white p-4">
            <p className="text-xs font-bold text-teal-700">
              {isZh ? `每月额外还 +${formatUSD(extraMonthly)}` : `With +${formatUSD(extraMonthly)}/mo`}
            </p>
            <p className="mt-2 text-sm text-slate-600">
              {isZh ? "总利息：" : "Total interest: "}
              <span className="font-bold text-slate-950">{formatUSD(withExtra.totalInterest)}</span>
            </p>
            <p className="mt-1 text-sm text-slate-600">
              {isZh ? "还清时间：" : "Payoff: "}
              <span className="font-bold text-slate-950">
                {isZh
                  ? `${Math.floor(withExtra.payoffMonths / 12)} 年 ${withExtra.payoffMonths % 12} 个月`
                  : `${Math.floor(withExtra.payoffMonths / 12)}y ${withExtra.payoffMonths % 12}m`}
              </span>
            </p>
          </div>
        </div>
        <div className="mt-4 rounded-lg bg-teal-100 p-4 text-center">
          <p className="text-sm text-slate-600">{isZh ? "预计节省利息" : "You save"}</p>
          <p className="mt-1 text-3xl font-black text-teal-700">{formatUSD(interestSaved)}</p>
          <p className="mt-1 text-xs text-slate-500">
            {isZh
              ? `提前 ${yearsSaved.toFixed(1)} 年还清贷款`
              : `in interest (${yearsSaved.toFixed(1)} years earlier)`}
          </p>
        </div>
      </div>
    </div>
  );
}

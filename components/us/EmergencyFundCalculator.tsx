"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { formatUSD } from "@/lib/us-finance";

// 应急基金计算器：目标 = 月支出 × 月数（3-12，保留英文原版文案与数学公式，中文本地化界面）
export default function EmergencyFundCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [monthlyExpenses, setMonthlyExpenses] = useState("3000");
  const [months, setMonths] = useState(6);

  const m = parseFloat(monthlyExpenses) || 0;
  const target = m * months;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="space-y-5">
        <div>
          <label htmlFor="ef-monthly-expenses" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "每月必要支出（美元 USD）" : "Monthly Expenses (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="ef-monthly-expenses"
              type="number"
              value={monthlyExpenses}
              onChange={(e) => setMonthlyExpenses(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="ef-months" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? (
              <>
                储备覆盖月数：<span className="font-bold text-teal-700">{months} 个月</span>
              </>
            ) : (
              <>
                Months of Coverage: <span className="font-bold text-teal-700">{months}</span>
              </>
            )}
          </label>
          <input
            id="ef-months"
            type="range"
            min={3}
            max={12}
            value={months}
            onChange={(e) => setMonths(Number(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-500">
            <span>{isZh ? "3 个月" : "3 months"}</span>
            <span>{isZh ? "12 个月" : "12 months"}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">{isZh ? "应急基金目标金额" : "Emergency fund target"}</p>
          <p className="mt-1 text-3xl font-black text-teal-700 sm:text-4xl">{formatUSD(target)}</p>
          <p className="mt-2 text-xs text-slate-500">
            {isZh ? `${months} 个月 × ${formatUSD(m)}/月` : `${months} months × ${formatUSD(m)}/mo`}
          </p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center sm:grid-cols-3">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "3 个月" : "3 months"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 3)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "6 个月" : "6 months"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 6)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "12 个月" : "12 months"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(m * 12)}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

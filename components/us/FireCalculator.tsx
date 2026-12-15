"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { fireNumber, formatUSD } from "@/lib/us-finance";

// FIRE 数字计算器：目标净资产 = 年支出 × 乘数（4% 规则默认 25，保留英文原版文案与数学公式，中文本地化界面）
export default function FireCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [annualExpenses, setAnnualExpenses] = useState("40000");
  const [multiplier, setMultiplier] = useState(25);

  const expenses = parseFloat(annualExpenses) || 0;
  const target = fireNumber(expenses, multiplier);
  const safeWithdrawal = (target * 0.04) || 0;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="space-y-5">
        <div>
          <label htmlFor="fire-expenses" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "退休后预计年支出（美元 USD）" : "Annual Expenses in Retirement (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="fire-expenses"
              type="number"
              value={annualExpenses}
              onChange={(e) => setAnnualExpenses(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>

        <div>
          <label htmlFor="fire-multiplier" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? (
              <>
                支出倍数：<span className="font-bold text-teal-700">{multiplier} 倍</span>
              </>
            ) : (
              <>
                Withdrawal Multiplier: <span className="font-bold text-teal-700">{multiplier}x</span>
              </>
            )}
          </label>
          <input
            id="fire-multiplier"
            type="range"
            min={20}
            max={40}
            value={multiplier}
            onChange={(e) => setMultiplier(Number(e.target.value))}
            className="w-full accent-teal-500"
          />
          <div className="mt-1 flex justify-between text-xs text-slate-500">
            <span>{isZh ? "20 倍（5% 规则）" : "20x (5% rule)"}</span>
            <span>{isZh ? "25 倍（4% 规则）" : "25x (4% rule)"}</span>
            <span>{isZh ? "33 倍（3% 规则）" : "33x (3% rule)"}</span>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <div className="rounded-lg bg-white p-4 text-center">
          <p className="text-sm text-slate-500">{isZh ? "你的 FIRE 目标数字" : "Your FIRE number"}</p>
          <p className="mt-1 text-3xl font-black text-teal-700 sm:text-4xl">{formatUSD(target)}</p>
          <p className="mt-2 text-xs text-slate-500">
            {isZh
              ? `参考年提取额（约 ${((1 / multiplier) * 100).toFixed(1)}%）：${formatUSD(safeWithdrawal)}`
              : `Safe annual withdrawal (~${((1 / multiplier) * 100).toFixed(1)}%): ${formatUSD(safeWithdrawal)}`}
          </p>
        </div>
        <div className="mt-4 rounded-lg bg-white p-3 text-center">
          <p className="text-xs text-slate-500">{isZh ? "折合每月支出" : "Monthly expenses equivalent"}</p>
          <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(expenses / 12)}</p>
        </div>
      </div>
    </div>
  );
}

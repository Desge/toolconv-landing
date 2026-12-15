"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { debtAvalanche, formatUSD, type DebtInput } from "@/lib/us-finance";

// 债务雪崩法计算器：按利率从高到低排序，计算还款总利息（保留英文原版文案与数学公式，中文本地化界面）
export default function DebtAvalancheCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [debts, setDebts] = useState<DebtInput[]>(() =>
    isZh
      ? [
          { id: "1", name: "信用卡", balance: 5000, rate: 0.22, minPayment: 150 },
          { id: "2", name: "车贷", balance: 12000, rate: 0.06, minPayment: 280 },
          { id: "3", name: "学生贷款", balance: 20000, rate: 0.05, minPayment: 220 },
        ]
      : [
          { id: "1", name: "Credit Card", balance: 5000, rate: 0.22, minPayment: 150 },
          { id: "2", name: "Car Loan", balance: 12000, rate: 0.06, minPayment: 280 },
          { id: "3", name: "Student Loan", balance: 20000, rate: 0.05, minPayment: 220 },
        ],
  );
  const [budget, setBudget] = useState("800");

  const monthlyBudget = parseFloat(budget) || 0;
  const result = debtAvalanche(debts, monthlyBudget);

  const updateDebt = (id: string, field: keyof DebtInput, value: string) => {
    const num = field === "name" ? value : parseFloat(value) || 0;
    setDebts((prev) => prev.map((d) => (d.id === id ? { ...d, [field]: num } : d)));
  };

  const addDebt = () => {
    setDebts((prev) => [
      ...prev,
      { id: String(Date.now()), name: isZh ? "新增债务" : "New Debt", balance: 0, rate: 0.1, minPayment: 50 },
    ]);
  };

  const removeDebt = (id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-black text-slate-950">{isZh ? "你的债务清单" : "Your Debts"}</h2>
      <p className="mt-1 text-sm text-slate-600">
        {isZh
          ? "添加所有债务。债务雪崩法优先偿还利率最高的债务，以尽量减少总利息支出。"
          : "Add all debts. The avalanche method pays highest-interest debts first to minimize total interest."}
      </p>

      <div className="mt-4 space-y-3">
        {debts.map((d) => (
          <div key={d.id} className="grid grid-cols-1 gap-2 rounded border border-slate-200 p-3 sm:grid-cols-5 sm:items-center">
            <input
              type="text"
              aria-label={isZh ? "债务名称" : "Debt name"}
              value={d.name}
              onChange={(e) => updateDebt(d.id, "name", e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              placeholder={isZh ? "债务名称" : "Debt name"}
            />
            <input
              type="number"
              aria-label={isZh ? "欠款余额（USD）" : "Balance"}
              value={d.balance || ""}
              onChange={(e) => updateDebt(d.id, "balance", e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              placeholder={isZh ? "欠款余额（USD）" : "Balance"}
            />
            <input
              type="number"
              step="0.1"
              aria-label={isZh ? "年利率 %" : "Rate %"}
              value={(d.rate * 100).toFixed(1)}
              onChange={(e) => updateDebt(d.id, "rate", String((parseFloat(e.target.value) || 0) / 100))}
              className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              placeholder={isZh ? "年利率 %" : "Rate %"}
            />
            <input
              type="number"
              aria-label={isZh ? "最低月供（USD）" : "Min payment"}
              value={d.minPayment || ""}
              onChange={(e) => updateDebt(d.id, "minPayment", e.target.value)}
              className="rounded border border-slate-300 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              placeholder={isZh ? "最低月供（USD）" : "Min payment"}
            />
            <button
              type="button"
              onClick={() => removeDebt(d.id)}
              className="rounded border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              {isZh ? "删除" : "Remove"}
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addDebt}
        className="mt-3 rounded border border-teal-300 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100"
      >
        {isZh ? "+ 添加债务" : "+ Add debt"}
      </button>

      <div className="mt-5">
        <label htmlFor="da-monthly-budget" className="mb-1.5 block text-sm font-medium text-slate-700">
          {isZh ? "每月还款总预算（美元 USD）" : "Total Monthly Budget (USD)"}
        </label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
          <input
            id="da-monthly-budget"
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">{isZh ? "雪崩法还款计划" : "Avalanche Payoff Plan"}</h3>
        <p className="mt-1 text-xs text-slate-500">
          {isZh ? "按年利率从高到低优先偿还：" : "Sorted by interest rate (highest first):"}
        </p>
        <ol className="mt-3 space-y-1.5">
          {result.order.map((d, i) => (
            <li key={d.id} className="flex flex-wrap items-center gap-2 text-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">
                {i + 1}
              </span>
              <span className="font-semibold text-slate-950">{d.name}</span>
              <span className="text-slate-500">
                {isZh
                  ? `${formatUSD(d.balance)} · 年利率 ${(d.rate * 100).toFixed(1)}%`
                  : `${formatUSD(d.balance)} @ ${(d.rate * 100).toFixed(1)}%`}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center sm:grid-cols-2">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "预计总利息支出" : "Total interest paid"}</p>
            <p className="mt-1 text-lg font-black text-red-600">{formatUSD(result.totalInterest)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "预计还清所需时间" : "Time to debt-free"}</p>
            <p className="mt-1 text-lg font-black text-teal-700">
              {isZh
                ? `${Math.floor(result.payoffMonths / 12)} 年 ${result.payoffMonths % 12} 个月`
                : `${Math.floor(result.payoffMonths / 12)}y ${result.payoffMonths % 12}m`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useState } from "react";
import { debtAvalanche, formatUSD, type DebtInput } from "@/lib/us-finance";

// 债务雪崩法计算器：按利率从高到低排序，计算还款总利息
export default function DebtAvalancheCalculator() {
  const [debts, setDebts] = useState<DebtInput[]>([
    { id: "1", name: "Credit Card", balance: 5000, rate: 0.22, minPayment: 150 },
    { id: "2", name: "Car Loan", balance: 12000, rate: 0.06, minPayment: 280 },
    { id: "3", name: "Student Loan", balance: 20000, rate: 0.05, minPayment: 220 },
  ]);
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
      { id: String(Date.now()), name: "New Debt", balance: 0, rate: 0.1, minPayment: 50 },
    ]);
  };

  const removeDebt = (id: string) => {
    setDebts((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-black text-slate-950">Your Debts</h2>
      <p className="mt-1 text-sm text-slate-600">
        Add all debts. The avalanche method pays highest-interest debts first to minimize total interest.
      </p>

      <div className="mt-4 space-y-3">
        {debts.map((d) => (
          <div key={d.id} className="grid grid-cols-1 gap-2 rounded border border-slate-200 p-3 sm:grid-cols-5 sm:items-center">
            <input
              type="text"
              value={d.name}
              onChange={(e) => updateDebt(d.id, "name", e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 text-sm focus:border-teal-500 focus:outline-none"
              placeholder="Debt name"
            />
            <input
              type="number"
              value={d.balance || ""}
              onChange={(e) => updateDebt(d.id, "balance", e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 text-sm focus:border-teal-500 focus:outline-none"
              placeholder="Balance"
            />
            <input
              type="number"
              step="0.1"
              value={(d.rate * 100).toFixed(1)}
              onChange={(e) => updateDebt(d.id, "rate", String((parseFloat(e.target.value) || 0) / 100))}
              className="px-3 py-2 rounded border border-slate-300 text-sm focus:border-teal-500 focus:outline-none"
              placeholder="Rate %"
            />
            <input
              type="number"
              value={d.minPayment || ""}
              onChange={(e) => updateDebt(d.id, "minPayment", e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 text-sm focus:border-teal-500 focus:outline-none"
              placeholder="Min payment"
            />
            <button
              onClick={() => removeDebt(d.id)}
              className="rounded border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-600 hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              Remove
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addDebt}
        className="mt-3 rounded border border-teal-300 bg-teal-50 px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-teal-100"
      >
        + Add debt
      </button>

      <div className="mt-5">
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Total Monthly Budget (USD)</label>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
          <input
            type="number"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">Avalanche Payoff Plan</h3>
        <p className="mt-1 text-xs text-slate-500">Sorted by interest rate (highest first):</p>
        <ol className="mt-3 space-y-1.5">
          {result.order.map((d, i) => (
            <li key={d.id} className="flex items-center gap-2 text-sm">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-teal-700 text-xs font-bold text-white">{i + 1}</span>
              <span className="font-semibold text-slate-950">{d.name}</span>
              <span className="text-slate-500">{formatUSD(d.balance)} @ {(d.rate * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ol>
        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Total interest paid</p>
            <p className="mt-1 text-lg font-black text-red-600">{formatUSD(result.totalInterest)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">Time to debt-free</p>
            <p className="mt-1 text-lg font-black text-teal-700">
              {Math.floor(result.payoffMonths / 12)}y {result.payoffMonths % 12}m
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

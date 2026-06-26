"use client";

import { useState } from "react";
import { BRACKETS, calculateEOFYSavings, formatAUD, getBracketByIndex } from "@/lib/tax-calculator";

export default function MiniCalculator({ defaultPrice = 1999 }: { defaultPrice?: number }) {
  const [price, setPrice] = useState(String(defaultPrice));
  const [workUse, setWorkUse] = useState(80);
  const [bracketIdx, setBracketIdx] = useState(2);
  const [showResult, setShowResult] = useState(false);

  const p = parseFloat(price) || 0;
  const bracket = getBracketByIndex(bracketIdx);
  const result = calculateEOFYSavings(p, workUse, bracket.rate);

  return (
    <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-5 shadow-sm my-6">
      <h3 className="font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <span>🧮</span> Quick Tax Saving Estimate
      </h3>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Price (AUD)</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
            <input type="number" value={price} onChange={e => setPrice(e.target.value)}
              className="w-full pl-8 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
            Work use: <span className="text-brand-600 font-bold">{workUse}%</span>
          </label>
          <input type="range" min="0" max="100" value={workUse} onChange={e => setWorkUse(Number(e.target.value))} className="w-full accent-brand-600" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Income bracket</label>
          <select value={bracketIdx} onChange={e => setBracketIdx(Number(e.target.value))}
            className="w-full px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none text-sm">
            {BRACKETS.map((b, i) => <option key={i} value={i}>
              {i === 0 ? "$0 – $18,200 (0%)" : i === 1 ? "$18,201 – $45,000 (16%)" : i === 2 ? "$45,001 – $135,000 (30%)" : i === 3 ? "$135,001 – $190,000 (37%)" : "$190,001+ (45%)"}
            </option>)}
          </select>
        </div>
        <button onClick={() => p > 0 && setShowResult(true)}
          className="w-full px-4 py-2.5 bg-brand-600 text-white rounded-lg font-medium hover:bg-brand-700 transition-colors text-sm">
          Estimate Tax Saving
        </button>
      </div>

      {showResult && p > 0 && (
        <div className="mt-4 result-card rounded-xl p-4 fade-in">
          <div className="flex justify-between py-1.5">
            <span className="text-sm text-gray-600 dark:text-gray-400">Deductible amount</span>
            <span className="font-bold text-gray-900 dark:text-white">{formatAUD(result.deductibleAmount)}</span>
          </div>
          <div className="flex justify-between py-1.5 border-t border-brand-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">Estimated tax saving</span>
            <span className="font-bold text-lg text-brand-600">{formatAUD(result.taxSaving)}</span>
          </div>
          <div className="flex justify-between py-1.5 border-t border-brand-200 dark:border-gray-700">
            <span className="text-sm text-gray-600 dark:text-gray-400">After-tax cost</span>
            <span className="font-bold text-gray-900 dark:text-white">{formatAUD(result.effectiveCost)}</span>
          </div>
          <a href="/au/eofy-tax-savings-calculator/" className="block mt-3 text-xs text-brand-600 hover:underline text-center">
            Use Full Calculator →
          </a>
        </div>
      )}
    </div>
  );
}

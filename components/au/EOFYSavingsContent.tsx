"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { BRACKETS, calculateEOFYSavings, formatAUD, getBracketByIndex, ATO_DEPRECIATION_URL } from "@/lib/tax-calculator";

export default function EOFYSavingsContent() {
  const { t } = useI18n();
  const [priceBefore, setPriceBefore] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [workUse, setWorkUse] = useState(80);
  const [bracketIdx, setBracketIdx] = useState(2);
  const [mainlyWork, setMainlyWork] = useState(true);
  const [showResult, setShowResult] = useState(false);

  const sale = parseFloat(salePrice) || 0;
  const before = parseFloat(priceBefore) || 0;
  const bracket = getBracketByIndex(bracketIdx);
  const result = calculateEOFYSavings(sale, workUse, bracket.rate);
  const discountSaved = before - sale;

  const handleCalculate = () => { if (sale > 0) setShowResult(true); };
  const handleReset = () => { setPriceBefore(""); setSalePrice(""); setWorkUse(80); setBracketIdx(2); setMainlyWork(true); setShowResult(false); };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-gray-700 bg-gray-900 p-6 sm:p-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">{t("calc.priceBefore")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input type="number" value={priceBefore} onChange={(e) => setPriceBefore(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-gray-600 bg-gray-800 text-gray-100 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none" placeholder="1999" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">{t("calc.salePrice")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input type="number" value={salePrice} onChange={(e) => setSalePrice(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-gray-600 bg-gray-800 text-gray-100 focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none" placeholder="1499" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">
              {t("calc.workUse")}: <span className="text-teal-400 font-bold">{workUse}%</span>
            </label>
            <input type="range" min="0" max="100" value={workUse} onChange={(e) => setWorkUse(Number(e.target.value))} className="w-full accent-teal-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">{t("calc.income")}</label>
            <select value={bracketIdx} onChange={(e) => setBracketIdx(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-600 bg-gray-800 text-gray-100 focus:ring-2 focus:ring-teal-500 outline-none">
              {BRACKETS.map((b, i) => <option key={i} value={i}>{t(`bracket.${i}`)}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1.5">{t("calc.mainlyWork")}</label>
            <div className="flex gap-3">
              <button onClick={() => setMainlyWork(true)} className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${mainlyWork ? "bg-teal-600 text-white" : "bg-gray-800 text-gray-400"}`}>{t("calc.yes")}</button>
              <button onClick={() => setMainlyWork(false)} className={`px-5 py-2 rounded-lg text-sm font-medium transition-colors ${!mainlyWork ? "bg-teal-600 text-white" : "bg-gray-800 text-gray-400"}`}>{t("calc.no")}</button>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleCalculate} className="flex-1 px-6 py-3 bg-teal-600 text-white rounded-xl font-semibold hover:bg-teal-500 transition-colors">{t("calc.calculate")}</button>
            <button onClick={handleReset} className="px-6 py-3 bg-gray-800 text-gray-400 rounded-xl font-medium hover:bg-gray-700 transition-colors">{t("calc.reset")}</button>
          </div>
        </div>
        {showResult && sale > 0 && (
          <div className="mt-6">
            <div className="rounded-xl border border-teal-800/50 bg-teal-950/20 p-6">
              <h3 className="text-lg font-bold text-gray-100 mb-4">{t("calc.results")}</h3>
              <div className="space-y-3">
                {discountSaved > 0 && (
                  <div className="flex justify-between items-center py-2 border-b border-gray-700">
                    <span className="text-gray-400">{t("calc.discountSaved")}</span>
                    <span className="font-bold text-green-400">{formatAUD(discountSaved)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">{t("calc.deductible")}</span>
                  <span className="font-bold text-gray-100">{formatAUD(result.deductibleAmount)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-gray-700">
                  <span className="text-gray-400">{t("calc.taxSaving")}</span>
                  <span className="font-bold text-xl text-teal-400">{formatAUD(result.taxSaving)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-400">{t("calc.afterTaxCost")}</span>
                  <span className="font-bold text-gray-100">{formatAUD(result.effectiveCost)}</span>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-700 text-xs text-gray-500 space-y-1">
                <p>{t("calc.breakdown")}:</p>
                <p>{t("calc.salePrice")}: {formatAUD(sale)} x {workUse}% = {formatAUD(result.deductibleAmount)}</p>
                <p>{formatAUD(result.deductibleAmount)} x {(bracket.rate * 100).toFixed(0)}% = {formatAUD(result.taxSaving)}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-gray-800/50 p-4">
              <h4 className="text-sm font-semibold text-gray-300 mb-2">{t("calc.notes")}:</h4>
              <ul className="text-xs text-gray-400 space-y-1.5 list-disc pl-4">
                <li>{t("calc.note1")}</li>
                <li>{t("calc.note2")}</li>
                <li>{t("calc.note3")}</li>
              </ul>
              <a href={ATO_DEPRECIATION_URL} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-teal-400 hover:underline">{t("calc.atoSource")} &rarr;</a>
            </div>
            {!mainlyWork && (
              <div className="mt-3 rounded-lg bg-red-950/30 border border-red-900 p-3 text-sm text-red-300">
                If the item is not mainly for work, you may not be able to claim a deduction. Consult a tax agent.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

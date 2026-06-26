"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { BRACKETS, calculateWFHDeduction, formatAUD, getBracketByIndex, WFH_FIXED_RATE, ATO_FIXED_RATE_URL } from "@/lib/tax-calculator";

export default function WFHDeductionCalculator() {
  const { t } = useI18n();
  const [hoursPerWeek, setHoursPerWeek] = useState("30");
  const [weeks, setWeeks] = useState("48");
  const [equipmentCost, setEquipmentCost] = useState("");
  const [equipWorkUse, setEquipWorkUse] = useState(80);
  const [bracketIdx, setBracketIdx] = useState(2);
  const [showResult, setShowResult] = useState(false);

  const hpw = parseFloat(hoursPerWeek) || 0;
  const wks = parseFloat(weeks) || 0;
  const eqCost = parseFloat(equipmentCost) || 0;
  const bracket = getBracketByIndex(bracketIdx);
  const result = calculateWFHDeduction(hpw, wks, eqCost, equipWorkUse, bracket.rate);

  const handleCalculate = () => { if (hpw > 0 && wks > 0) setShowResult(true); };
  const handleReset = () => { setHoursPerWeek("30"); setWeeks("48"); setEquipmentCost(""); setEquipWorkUse(80); setBracketIdx(2); setShowResult(false); };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-6 sm:p-8 shadow-sm">
        <div className="space-y-5">
          {/* Financial year */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("calc.wfh.financialYear")}</label>
            <select className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none" disabled>
              <option>2025–26 (1 July 2025 – 30 June 2026)</option>
            </select>
          </div>

          {/* Fixed rate display */}
          <div className="rounded-lg bg-brand-50 dark:bg-brand-900/20 p-3 text-center">
            <span className="text-sm text-gray-600 dark:text-gray-400">{t("calc.wfh.fixedRate")}: </span>
            <span className="font-bold text-brand-600">${WFH_FIXED_RATE.toFixed(2)}/{t("calc.wfh.financialYear").toLowerCase().includes("hour") ? "hour" : "hour"}</span>
          </div>

          {/* Hours per week */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("calc.wfh.hoursWeek")}</label>
            <input type="number" value={hoursPerWeek} onChange={e => setHoursPerWeek(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="30" />
          </div>

          {/* Weeks */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("calc.wfh.weeks")}</label>
            <input type="number" value={weeks} onChange={e => setWeeks(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="48" />
          </div>

          {/* Equipment cost */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("calc.wfh.equipmentCost")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input type="number" value={equipmentCost} onChange={e => setEquipmentCost(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none" placeholder="800" />
            </div>
          </div>

          {/* Equipment work use */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              {t("calc.wfh.equipmentWorkUse")}: <span className="text-brand-600 font-bold">{equipWorkUse}%</span>
            </label>
            <input type="range" min="0" max="100" value={equipWorkUse} onChange={e => setEquipWorkUse(Number(e.target.value))}
              className="w-full accent-brand-600" />
          </div>

          {/* Income bracket */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("calc.income")}</label>
            <select value={bracketIdx} onChange={e => setBracketIdx(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 focus:ring-2 focus:ring-brand-500 outline-none">
              {BRACKETS.map((b, i) => <option key={i} value={i}>{t(`bracket.${i}`)}</option>)}
            </select>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-2">
            <button onClick={handleCalculate} className="flex-1 px-6 py-3 bg-brand-600 text-white rounded-xl font-semibold hover:bg-brand-700 transition-colors">{t("calc.calculate")}</button>
            <button onClick={handleReset} className="px-6 py-3 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 rounded-xl font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">{t("calc.reset")}</button>
          </div>
        </div>

        {/* Results */}
        {showResult && hpw > 0 && wks > 0 && (
          <div className="mt-6 fade-in">
            <div className="result-card rounded-2xl p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("calc.results")}</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-brand-200 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400">{t("calc.wfh.totalHours")}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{result.totalHours.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-brand-200 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400">{t("calc.wfh.fixedDeduction")}</span>
                  <span className="font-bold text-gray-900 dark:text-white">{formatAUD(result.fixedDeduction)}</span>
                </div>
                {eqCost > 0 && (
                  <div className="flex justify-between py-2 border-b border-brand-200 dark:border-gray-700">
                    <span className="text-gray-600 dark:text-gray-400">{t("calc.wfh.equipmentDeduction")}</span>
                    <span className="font-bold text-gray-900 dark:text-white">{formatAUD(result.equipmentDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-brand-200 dark:border-gray-700">
                  <span className="text-gray-600 dark:text-gray-400">{t("calc.wfh.totalDeduction")}</span>
                  <span className="font-bold text-lg text-brand-600">{formatAUD(result.totalDeduction)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-gray-600 dark:text-gray-400">{t("calc.taxSaving")}</span>
                  <span className="font-bold text-xl text-green-600">{formatAUD(result.taxSaving)}</span>
                </div>
              </div>
            </div>

            {/* Notes */}
            <div className="mt-4 rounded-xl bg-gray-50 dark:bg-gray-800/50 p-4">
              <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">{t("calc.notes")}:</h4>
              <ul className="text-xs text-gray-500 dark:text-gray-400 space-y-1.5 list-disc pl-4">
                <li>{t("calc.wfh.note1")}</li>
                <li>{t("calc.wfh.note2")}</li>
                <li>{t("calc.wfh.note3")}</li>
                <li>{t("calc.wfh.note4")}</li>
              </ul>
              <a href={ATO_FIXED_RATE_URL} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-brand-600 hover:underline">{t("calc.atoSource")} →</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

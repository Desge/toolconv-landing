"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";
import { BRACKETS, calculateWFHDeduction, formatAUD, getBracketByIndex, WFH_FIXED_RATE, ATO_FIXED_RATE_URL } from "@/lib/tax-calculator";

export default function WFHDeductionContent() {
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
      <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
        <div className="space-y-5">
          <div>
            <label htmlFor="wfh-financial-year" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.wfh.financialYear")}</label>
            <select id="wfh-financial-year" className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 outline-none" disabled>
              <option>2025-26 (1 July 2025 - 30 June 2026)</option>
            </select>
          </div>
          <div className="rounded bg-teal-50 border border-teal-200 p-3 text-center">
            <span className="text-sm text-slate-600">{t("calc.wfh.fixedRate")}: </span>
            <span className="font-bold text-teal-700">${WFH_FIXED_RATE.toFixed(2)}/hour</span>
          </div>
          <div>
            <label htmlFor="wfh-hours" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.wfh.hoursWeek")}</label>
            <input id="wfh-hours" type="number" value={hoursPerWeek} onChange={(e) => setHoursPerWeek(e.target.value)}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none" placeholder="30" />
          </div>
          <div>
            <label htmlFor="wfh-weeks" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.wfh.weeks")}</label>
            <input id="wfh-weeks" type="number" value={weeks} onChange={(e) => setWeeks(e.target.value)}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none" placeholder="48" />
          </div>
          <div>
            <label htmlFor="wfh-equipment-cost" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.wfh.equipmentCost")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
              <input id="wfh-equipment-cost" type="number" value={equipmentCost} onChange={(e) => setEquipmentCost(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none" placeholder="800" />
            </div>
          </div>
          <div>
            <label htmlFor="wfh-equipment-use" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t("calc.wfh.equipmentWorkUse")}: <span className="text-teal-700 font-bold">{equipWorkUse}%</span>
            </label>
            <input id="wfh-equipment-use" type="range" min="0" max="100" value={equipWorkUse} onChange={(e) => setEquipWorkUse(Number(e.target.value))} className="w-full accent-teal-500" />
          </div>
          <div>
            <label htmlFor="wfh-income-bracket" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.income")}</label>
            <select id="wfh-income-bracket" value={bracketIdx} onChange={(e) => setBracketIdx(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none">
              {BRACKETS.map((_, i) => <option key={i} value={i}>{t(`bracket.${i}`)}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={handleCalculate} className="flex-1 px-6 py-3 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800 transition-colors">{t("calc.calculate")}</button>
            <button onClick={handleReset} className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors">{t("calc.reset")}</button>
          </div>
        </div>
        {showResult && hpw > 0 && wks > 0 && (
          <div className="mt-6">
            <div className="rounded-xl border border-teal-200 bg-teal-50 p-6">
              <h3 className="text-lg font-black text-slate-950 mb-4">{t("calc.results")}</h3>
              <div className="space-y-3">
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">{t("calc.wfh.totalHours")}</span>
                  <span className="font-bold text-slate-950">{result.totalHours.toLocaleString()}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">{t("calc.wfh.fixedDeduction")}</span>
                  <span className="font-bold text-slate-950">{formatAUD(result.fixedDeduction)}</span>
                </div>
                {eqCost > 0 && (
                  <div className="flex justify-between py-2 border-b border-slate-200">
                    <span className="text-slate-600">{t("calc.wfh.equipmentDeduction")}</span>
                    <span className="font-bold text-slate-950">{formatAUD(result.equipmentDeduction)}</span>
                  </div>
                )}
                <div className="flex justify-between py-2 border-b border-slate-200">
                  <span className="text-slate-600">{t("calc.wfh.totalDeduction")}</span>
                  <span className="font-bold text-lg text-teal-700">{formatAUD(result.totalDeduction)}</span>
                </div>
                <div className="flex justify-between py-2">
                  <span className="text-slate-600">{t("calc.taxSaving")}</span>
                  <span className="font-bold text-xl text-green-600">{formatAUD(result.taxSaving)}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">{t("calc.notes")}:</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                <li>{t("calc.wfh.note1")}</li>
                <li>{t("calc.wfh.note2")}</li>
                <li>{t("calc.wfh.note3")}</li>
                <li>{t("calc.wfh.note4")}</li>
              </ul>
              <a href={ATO_FIXED_RATE_URL} target="_blank" rel="noopener noreferrer" className="inline-block mt-3 text-xs text-teal-700 hover:underline font-semibold">{t("calc.atoSource")} &rarr;</a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

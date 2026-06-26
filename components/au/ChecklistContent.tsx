"use client";

import { useState } from "react";
import { useI18n } from "@/lib/i18n";

const CHECKLIST_ITEMS = [
  "checklist.incomeReady", "checklist.wfhLog", "checklist.internetBills",
  "checklist.receipts", "checklist.workUsePct", "checklist.depreciation",
  "checklist.bankInterest", "checklist.privateHealth", "checklist.waitPrefill",
];

export default function ChecklistContent() {
  const { t } = useI18n();
  const [checked, setChecked] = useState<Set<number>>(new Set());

  const toggle = (i: number) => {
    const next = new Set(checked);
    if (next.has(i)) next.delete(i); else next.add(i);
    setChecked(next);
  };

  const pct = Math.round((checked.size / CHECKLIST_ITEMS.length) * 100);

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded-2xl border border-gray-700 bg-gray-900 p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-400">{t("checklist.progress")}</span>
            <span className="text-teal-400 font-bold">{pct}%</span>
          </div>
          <div className="h-2 rounded-full bg-gray-800">
            <div className="h-2 rounded-full bg-teal-500 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        <div className="space-y-3">
          {CHECKLIST_ITEMS.map((key, i) => (
            <label key={i} className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={checked.has(i)}
                onChange={() => toggle(i)}
                className="mt-1 h-4 w-4 rounded border-gray-600 bg-gray-800 text-teal-500 focus:ring-teal-500 accent-teal-500"
              />
              <span className={`text-sm ${checked.has(i) ? "text-gray-500 line-through" : "text-gray-300 group-hover:text-gray-100"}`}>
                {t(key)}
              </span>
            </label>
          ))}
        </div>

        <div className="mt-8 rounded-lg bg-gray-800 p-4">
          <h4 className="text-sm font-semibold text-gray-300 mb-3">{t("checklist.keyDates")}</h4>
          <div className="space-y-2 text-sm text-gray-400">
            <p>1 July: {t("checklist.july1")}</p>
            <p>Late July: {t("checklist.lateJuly")}</p>
            <p>31 Oct: {t("checklist.oct31")}</p>
            <p>May 2027: {t("checklist.may2027")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

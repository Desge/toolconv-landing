"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { compoundGrowth, formatUSD } from "@/lib/us-finance";

// 401(k) 退休估算器：含雇主匹配（保留英文原版文案与数学公式，中文本地化界面）
export default function Four01kCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [salary, setSalary] = useState("75000");
  const [contributionPct, setContributionPct] = useState("6");
  const [matchPct, setMatchPct] = useState("50");
  const [matchLimitPct, setMatchLimitPct] = useState("6");
  const [years, setYears] = useState("30");
  const [rate, setRate] = useState("7");

  const s = parseFloat(salary) || 0;
  const empPct = (parseFloat(contributionPct) || 0) / 100;
  const matchRate = (parseFloat(matchPct) || 0) / 100; // 雇主匹配比例（如 50% = 0.5）
  const matchLimit = (parseFloat(matchLimitPct) || 0) / 100; // 雇主匹配的薪资上限
  const t = parseFloat(years) || 0;
  const r = (parseFloat(rate) || 0) / 100;

  // 员工年供款
  const employeeAnnual = s * empPct;
  // 雇主匹配：员工供款 × matchRate，但不超过 s × matchLimit
  const employerMatch = Math.min(employeeAnnual * matchRate, s * matchLimit);
  const totalAnnual = employeeAnnual + employerMatch;

  const futureValue = compoundGrowth(0, totalAnnual, t, r);
  const totalContributions = totalAnnual * t;
  const growth = futureValue - totalContributions;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="f401k-salary" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "年薪（美元 USD）" : "Annual Salary (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="f401k-salary"
              type="number"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            />
          </div>
        </div>
        <div>
          <label htmlFor="f401k-contrib" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "个人自缴比例（%）" : "Your Contribution (%)"}
          </label>
          <input
            id="f401k-contrib"
            type="number"
            step="0.5"
            value={contributionPct}
            onChange={(e) => setContributionPct(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="f401k-match-rate" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "雇主匹配比例（%）" : "Employer Match Rate (%)"}
          </label>
          <input
            id="f401k-match-rate"
            type="number"
            step="1"
            value={matchPct}
            onChange={(e) => setMatchPct(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
          <p className="mt-1 text-xs text-slate-500">
            {isZh
              ? "例如：50% 表示雇主按你个人自缴金额的一半进行匹配"
              : "e.g. 50% means employer matches half of your contribution"}
          </p>
        </div>
        <div>
          <label htmlFor="f401k-match-limit" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "雇主匹配上限（占年薪 %）" : "Employer Match Limit (% of salary)"}
          </label>
          <input
            id="f401k-match-limit"
            type="number"
            step="0.5"
            value={matchLimitPct}
            onChange={(e) => setMatchLimitPct(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="f401k-years" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "距离退休年限（年）" : "Years to Retirement"}
          </label>
          <input
            id="f401k-years"
            type="number"
            value={years}
            onChange={(e) => setYears(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
        <div>
          <label htmlFor="f401k-rate" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "预期年化收益率（%）" : "Expected Annual Return (%)"}
          </label>
          <input
            id="f401k-rate"
            type="number"
            step="0.1"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-4 py-2.5 text-slate-950 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          />
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-6">
        <h3 className="text-lg font-black text-slate-950">
          {isZh ? "预计退休时 401(k) 余额" : "Estimated 401(k) Balance at Retirement"}
        </h3>
        <div className="mt-3 rounded-lg bg-white p-4 text-center">
          <p className="mt-1 text-3xl font-black text-teal-700 sm:text-4xl">{formatUSD(futureValue)}</p>
          <p className="mt-2 text-xs text-slate-500">{isZh ? `${t} 年后预计余额` : `after ${t} years`}</p>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-2 text-center sm:grid-cols-3">
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "个人年缴额" : "You contribute/yr"}</p>
            <p className="mt-1 text-sm font-bold text-slate-950">{formatUSD(employeeAnnual)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "雇主年匹配" : "Employer match/yr"}</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(employerMatch)}</p>
          </div>
          <div className="rounded-lg bg-white p-3">
            <p className="text-xs text-slate-500">{isZh ? "投资复利收益" : "Investment growth"}</p>
            <p className="mt-1 text-sm font-bold text-green-600">{formatUSD(growth)}</p>
          </div>
        </div>
        {employerMatch < employeeAnnual * matchRate && (
          <p className="mt-3 rounded border border-amber-200 bg-amber-50 p-2 text-xs text-amber-800">
            {isZh
              ? `⚠️ 你尚未拿满雇主匹配额度。可将个人自缴比例提高至至少 ${matchLimitPct}%，以充分获得雇主匹配金额。`
              : `⚠️ You are not capturing the full employer match. Increase your contribution to at least ${matchLimitPct}% to maximize free money.`}
          </p>
        )}
      </div>
    </div>
  );
}

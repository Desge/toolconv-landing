"use client";

import { useState } from "react";
import type { Locale } from "@/lib/locale";
import { formatUSD } from "@/lib/us-finance";

// US 净资产追踪页内嵌计算器（保留英文原版文案与数学公式，中文本地化界面）
export default function NetWorthCalculator({ locale = "en" }: { locale?: Locale }) {
  const isZh = locale === "zh";
  const [assets, setAssets] = useState("");
  const [liabilities, setLiabilities] = useState("");
  const a = parseFloat(assets) || 0;
  const l = parseFloat(liabilities) || 0;
  const net = a - l;

  return (
    <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
      <h2 className="text-xl font-black text-slate-950">{isZh ? "净资产计算器" : "Net Worth Calculator"}</h2>
      <p className="mt-2 text-sm text-slate-600">
        {isZh
          ? "输入你的总资产与总负债，快速计算当前净资产。"
          : "Enter your total assets and liabilities to see your net worth."}
      </p>
      <div className="mt-5 space-y-4">
        <div>
          <label htmlFor="nw-assets" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "总资产（美元 USD）" : "Total Assets (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="nw-assets"
              type="number"
              value={assets}
              onChange={(e) => setAssets(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
              placeholder="250000"
            />
          </div>
        </div>
        <div>
          <label htmlFor="nw-liabilities" className="mb-1.5 block text-sm font-medium text-slate-700">
            {isZh ? "总负债（美元 USD）" : "Total Liabilities (USD)"}
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
            <input
              id="nw-liabilities"
              type="number"
              value={liabilities}
              onChange={(e) => setLiabilities(e.target.value)}
              className="w-full rounded border border-slate-300 bg-white py-2.5 pl-8 pr-4 text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
              placeholder="120000"
            />
          </div>
        </div>
        <div className="rounded-lg border border-teal-200 bg-teal-50 p-4 text-center">
          <p className="text-sm text-slate-500">{isZh ? "当前净资产" : "Net Worth"}</p>
          <p className={`mt-1 text-3xl font-black ${net >= 0 ? "text-teal-700" : "text-red-600"}`}>
            {formatUSD(net)}
          </p>
        </div>
      </div>
    </div>
  );
}

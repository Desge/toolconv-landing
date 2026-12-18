"use client";

import { useState } from "react";
import Link from "@/components/common/AppLink";
import { useI18n } from "@/lib/i18n";
import { localizedPath } from "@/lib/locale";
import {
  BRACKETS,
  calculateEOFYSavings,
  calculateDepreciationSchedule,
  formatAUD,
  getBracketByIndex,
  ASSET_EFFECTIVE_LIFE,
  ATO_DEPRECIATION_URL,
} from "@/lib/tax-calculator";

// 资产类型选项
const ASSET_KEYS = Object.keys(ASSET_EFFECTIVE_LIFE);

// 快捷价位（常见 EOFY 促销价位）
const QUICK_PRICES = [299, 999, 1499, 1999, 2999];

// 工作用途快捷比例
const QUICK_WORK_USE = [50, 80, 100];

// 关联产品抵扣指南（链接到对应 product 页）
const RELATED_GUIDES = [
  { slug: "macbook-tax-deduction-australia", emoji: "💻", zh: "MacBook 抵扣", en: "MacBook" },
  { slug: "laptop-tax-deduction-australia", emoji: "💻", zh: "笔记本抵扣", en: "Laptop" },
  { slug: "monitor-tax-deduction-australia", emoji: "🖥️", zh: "显示器抵扣", en: "Monitor" },
  { slug: "office-chair-tax-deduction-australia", emoji: "🪑", zh: "办公椅抵扣", en: "Office Chair" },
  { slug: "headphones-tax-deduction-australia", emoji: "🎧", zh: "耳机抵扣", en: "Headphones" },
  { slug: "phone-tax-deduction-australia", emoji: "📱", zh: "手机抵扣", en: "Phone" },
];

export default function EOFYSavingsContent() {
  const { t, locale } = useI18n();
  const isZh = locale === "zh";
  const [priceBefore, setPriceBefore] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [workUse, setWorkUse] = useState(80);
  const [bracketIdx, setBracketIdx] = useState(2);
  const [mainlyWork, setMainlyWork] = useState(true);
  const [assetKey, setAssetKey] = useState("laptop");
  const [effectiveLife, setEffectiveLife] = useState(ASSET_EFFECTIVE_LIFE["laptop"].years);
  const [showResult, setShowResult] = useState(false);
  const [copied, setCopied] = useState(false);

  const sale = parseFloat(salePrice) || 0;
  const before = parseFloat(priceBefore) || 0;
  const bracket = getBracketByIndex(bracketIdx);
  const result = calculateEOFYSavings(sale, workUse, bracket.rate);
  const discountSaved = before - sale;
  const under300 = sale > 0 && sale <= 300;

  // >$300 时计算折旧分年
  const depreciation =
    sale > 300 && effectiveLife > 0
      ? calculateDepreciationSchedule(sale, workUse, effectiveLife, bracket.rate)
      : null;

  const handleCalculate = () => {
    if (sale > 0) setShowResult(true);
  };

  const handleReset = () => {
    setPriceBefore("");
    setSalePrice("");
    setWorkUse(80);
    setBracketIdx(2);
    setMainlyWork(true);
    setAssetKey("laptop");
    setEffectiveLife(ASSET_EFFECTIVE_LIFE["laptop"].years);
    setShowResult(false);
    setCopied(false);
  };

  // 一键填示例
  const handleExample = () => {
    setPriceBefore("1999");
    setSalePrice("1499");
    setWorkUse(80);
    setBracketIdx(2);
    setMainlyWork(true);
    setAssetKey("laptop");
    setEffectiveLife(2);
    setShowResult(false);
  };

  // 切换资产类型 → 自动填有效寿命
  const handleAssetChange = (key: string) => {
    setAssetKey(key);
    setEffectiveLife(ASSET_EFFECTIVE_LIFE[key].years);
  };

  // 复制结果到剪贴板
  const handleCopy = async () => {
    if (!showResult) return;
    const lines = [
      isZh ? "EOFY 省税估算结果" : "EOFY Tax Savings Estimate",
      `${isZh ? "折扣价" : "Sale price"}: ${formatAUD(sale)}`,
      `${isZh ? "工作用途" : "Work use"}: ${workUse}%`,
      `${isZh ? "边际税率" : "Marginal rate"}: ${(bracket.rate * 100).toFixed(0)}%`,
      `${isZh ? "可抵扣金额" : "Deductible"}: ${formatAUD(result.deductibleAmount)}`,
      under300
        ? `${isZh ? "即时抵扣节税" : "Immediate tax saving"}: ${formatAUD(result.taxSaving)}`
        : `${isZh ? "每年节税" : "Yearly tax saving"}: ${formatAUD(depreciation?.yearlyTaxSaving || 0)} × ${depreciation?.totalYears} ${isZh ? "年" : "yrs"}`,
      `${isZh ? "税后实际成本" : "After-tax cost"}: ${formatAUD(result.effectiveCost)}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // 剪贴板不可用时静默
    }
  };

  // 可视化：节税额占售价比例
  const savingPct = sale > 0 ? Math.min(100, (result.taxSaving / sale) * 100) : 0;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="rounded border border-slate-200 bg-white p-6 sm:p-8">
        {/* 顶部：一键示例 */}
        <div className="mb-5 flex items-center justify-between gap-2">
          <p className="text-sm font-medium text-slate-700">
            {isZh ? "填写购买信息估算节税" : "Enter purchase details to estimate savings"}
          </p>
          <button
            onClick={handleExample}
            className="rounded border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
          >
            ✨ {isZh ? "填示例" : "Example"}
          </button>
        </div>

        <div className="space-y-5">
          {/* 资产类型 */}
          <div>
            <label htmlFor="eofy-asset-type" className="block text-sm font-medium text-slate-700 mb-1.5">
              {isZh ? "资产类型" : "Asset type"}
            </label>
            <select
              id="eofy-asset-type"
              value={assetKey}
              onChange={(e) => handleAssetChange(e.target.value)}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            >
              {ASSET_KEYS.map((k) => (
                <option key={k} value={k}>
                  {isZh ? ASSET_EFFECTIVE_LIFE[k].zhLabel : ASSET_EFFECTIVE_LIFE[k].label} ({ASSET_EFFECTIVE_LIFE[k].years} {isZh ? "年" : "yrs"})
                </option>
              ))}
            </select>
          </div>

          {/* 有效寿命（折旧年限） */}
          <div>
            <label htmlFor="eofy-effective-life" className="block text-sm font-medium text-slate-700 mb-1.5">
              {isZh ? "有效寿命（折旧年限）" : "Effective life (depreciation years)"}
              <span className="ml-1 text-xs font-normal text-slate-400">
                {isZh ? "用于超过 $300 的资产" : "for assets over $300"}
              </span>
            </label>
            <input
              id="eofy-effective-life"
              type="number"
              min={1}
              max={20}
              value={effectiveLife}
              onChange={(e) => setEffectiveLife(Number(e.target.value) || 1)}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            />
          </div>

          {/* 折扣前价格 */}
          <div>
            <label htmlFor="eofy-price-before" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.priceBefore")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
              <input
                id="eofy-price-before"
                type="number"
                value={priceBefore}
                onChange={(e) => setPriceBefore(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
                placeholder="1999"
              />
            </div>
          </div>

          {/* EOFY 折扣价 */}
          <div>
            <label htmlFor="eofy-sale-price" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.salePrice")}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">$</span>
              <input
                id="eofy-sale-price"
                type="number"
                value={salePrice}
                onChange={(e) => setSalePrice(e.target.value)}
                className="w-full pl-8 pr-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 placeholder-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
                placeholder="1499"
              />
            </div>
            {/* 快捷价位 */}
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_PRICES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setSalePrice(String(p))}
                  className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    salePrice === String(p)
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-slate-300 bg-slate-50 text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                  }`}
                >
                  ${p}
                </button>
              ))}
            </div>
          </div>

          {/* 工作用途比例 */}
          <div>
            <label htmlFor="eofy-work-use" className="block text-sm font-medium text-slate-700 mb-1.5">
              {t("calc.workUse")}: <span className="text-teal-700 font-bold">{workUse}%</span>
            </label>
            <input
              id="eofy-work-use"
              type="range"
              min={0}
              max={100}
              value={workUse}
              onChange={(e) => setWorkUse(Number(e.target.value))}
              className="w-full accent-teal-500"
            />
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_WORK_USE.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setWorkUse(p)}
                  className={`rounded border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    workUse === p
                      ? "border-teal-500 bg-teal-50 text-teal-700"
                      : "border-slate-300 bg-slate-50 text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
          </div>

          {/* 年收入区间 */}
          <div>
            <label htmlFor="eofy-income-bracket" className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.income")}</label>
            <select
              id="eofy-income-bracket"
              value={bracketIdx}
              onChange={(e) => setBracketIdx(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded border border-slate-300 bg-white text-slate-950 focus:border-teal-500 focus:ring-2 focus:ring-teal-100 focus:outline-none"
            >
              {BRACKETS.map((b, i) => (
                <option key={i} value={i}>
                  {t(`bracket.${i}`)}
                </option>
              ))}
            </select>
          </div>

          {/* 是否主要用于工作 */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{t("calc.mainlyWork")}</label>
            <div className="flex gap-3">
              <button
                onClick={() => setMainlyWork(true)}
                className={`px-5 py-2 rounded text-sm font-medium transition-colors ${mainlyWork ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {t("calc.yes")}
              </button>
              <button
                onClick={() => setMainlyWork(false)}
                className={`px-5 py-2 rounded text-sm font-medium transition-colors ${!mainlyWork ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}`}
              >
                {t("calc.no")}
              </button>
            </div>
          </div>

          {/* 计算按钮 */}
          <div className="flex gap-3 pt-2">
            <button
              onClick={handleCalculate}
              disabled={sale <= 0}
              className="flex-1 px-6 py-3 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800 transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t("calc.calculate")}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-slate-100 text-slate-600 rounded-xl font-medium hover:bg-slate-200 transition-colors"
            >
              {t("calc.reset")}
            </button>
          </div>
          {sale <= 0 && (
            <p className="text-xs text-slate-400">{isZh ? "请先输入折扣价" : "Please enter a sale price first"}</p>
          )}
        </div>

        {/* 结果区 */}
        {showResult && sale > 0 && (
          <div className="mt-6">
            <div className="rounded-xl border border-teal-200 bg-teal-50 p-6">
              {/* 即时抵扣 / 折旧 标识 */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <h3 className="text-lg font-black text-slate-950">{t("calc.results")}</h3>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    under300 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
                  }`}
                >
                  {under300
                    ? isZh ? "✓ 即时全额抵扣" : "✓ Immediate deduction"
                    : isZh ? `按 ${effectiveLife} 年折旧` : `Depreciate over ${effectiveLife} yrs`}
                </span>
              </div>

              {/* 大字号节税额 */}
              <div className="rounded-lg bg-white p-4 text-center">
                <p className="text-sm text-slate-500">
                  {under300
                    ? (isZh ? "预估节税额" : "Estimated tax saving")
                    : (isZh ? "每年预估节税额" : "Yearly tax saving")}
                </p>
                <p className="mt-1 text-3xl font-black text-teal-700">
                  {formatAUD(under300 ? result.taxSaving : depreciation?.yearlyTaxSaving || 0)}
                </p>
                {!under300 && depreciation && (
                  <p className="mt-1 text-xs text-slate-500">
                    {isZh
                      ? `${depreciation.totalYears} 年累计节税 ${formatAUD(depreciation.totalTaxSaving)}`
                      : `${depreciation.totalYears}-yr total ${formatAUD(depreciation.totalTaxSaving)}`}
                  </p>
                )}
              </div>

              {/* 可视化占比条：节税 vs 税后成本 */}
              <div className="mt-4">
                <div className="mb-1.5 flex justify-between text-xs text-slate-500">
                  <span>{isZh ? "节税额" : "Tax saving"}</span>
                  <span>{isZh ? "税后实际成本" : "After-tax cost"}</span>
                </div>
                <div className="flex h-3 overflow-hidden rounded-full bg-slate-200">
                  <div className="bg-teal-500" style={{ width: `${savingPct}%` }} />
                  <div className="bg-slate-400" style={{ width: `${100 - savingPct}%` }} />
                </div>
                <div className="mt-1.5 flex justify-between text-xs font-semibold">
                  <span className="text-teal-700">{formatAUD(result.taxSaving)}</span>
                  <span className="text-slate-600">{formatAUD(result.effectiveCost)}</span>
                </div>
              </div>

              {/* 三栏明细 */}
              <div className="mt-5 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">{isZh ? "折扣节省" : "Discount saved"}</p>
                  <p className="mt-1 text-sm font-bold text-green-600">{discountSaved > 0 ? formatAUD(discountSaved) : "—"}</p>
                </div>
                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">{isZh ? "可抵扣额" : "Deductible"}</p>
                  <p className="mt-1 text-sm font-bold text-slate-950">{formatAUD(result.deductibleAmount)}</p>
                </div>
                <div className="rounded-lg bg-white p-3">
                  <p className="text-xs text-slate-500">{isZh ? "税后成本" : "After-tax"}</p>
                  <p className="mt-1 text-sm font-bold text-slate-950">{formatAUD(result.effectiveCost)}</p>
                </div>
              </div>

              {/* 折旧分年表（>$300） */}
              {!under300 && depreciation && (
                <div className="mt-5">
                  <h4 className="mb-2 text-sm font-bold text-slate-700">
                    {isZh ? "折旧分年明细（直线法）" : "Depreciation schedule (prime cost)"}
                  </h4>
                  <div className="space-y-1.5">
                    {depreciation.schedule.map((row) => {
                      const maxSaving = depreciation.yearlyTaxSaving;
                      const barPct = maxSaving > 0 ? 100 : 0;
                      return (
                        <div key={row.year} className="flex items-center gap-3">
                          <span className="w-12 shrink-0 text-xs font-semibold text-slate-500">
                            {isZh ? `第${row.year}年` : `Year ${row.year}`}
                          </span>
                          <div className="flex-1">
                            <div className="h-6 overflow-hidden rounded bg-slate-100">
                              <div className="flex h-full items-center justify-end rounded bg-teal-400 px-2" style={{ width: `${barPct}%` }}>
                                <span className="text-[10px] font-bold text-white">{formatAUD(row.taxSaving)}</span>
                              </div>
                            </div>
                          </div>
                          <span className="w-20 shrink-0 text-right text-xs text-slate-500">
                            {isZh ? "抵扣" : "ded."} {formatAUD(row.deduction)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 复制结果 */}
              <button
                onClick={handleCopy}
                className="mt-5 w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-600 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
              >
                {copied ? (isZh ? "✓ 已复制" : "✓ Copied") : (isZh ? "📋 复制结果" : "📋 Copy results")}
              </button>

              {/* 计算明细 */}
              <div className="mt-4 pt-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
                <p>{t("calc.breakdown")}:</p>
                <p>{t("calc.salePrice")}: {formatAUD(sale)} × {workUse}% = {formatAUD(result.deductibleAmount)}</p>
                <p>
                  {formatAUD(result.deductibleAmount)} × {(bracket.rate * 100).toFixed(0)}% = {formatAUD(result.taxSaving)}
                  {!under300 && depreciation && ` (${isZh ? "每年" : "per year"}，${depreciation.totalYears} ${isZh ? "年" : "yrs"})`}
                </p>
              </div>
            </div>

            {/* 非工作用途警告 */}
            {!mainlyWork && (
              <div className="mt-3 rounded border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {isZh
                  ? "若非主要用于工作，可能无法抵扣。请咨询注册税务代理。"
                  : "If the item is not mainly for work, you may not be able to claim a deduction. Consult a tax agent."}
              </div>
            )}

            {/* 重要提示 */}
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-200 p-4">
              <h4 className="text-sm font-semibold text-slate-700 mb-2">{t("calc.notes")}:</h4>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc pl-4">
                <li>{t("calc.note1")}</li>
                <li>{t("calc.note2")}</li>
                <li>{t("calc.note3")}</li>
              </ul>
              <a
                href={ATO_DEPRECIATION_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 text-xs text-teal-700 hover:underline font-semibold"
              >
                {t("calc.atoSource")} &rarr;
              </a>
            </div>
          </div>
        )}
      </div>

      {/* 关联产品抵扣指南 */}
      <div className="mt-6 rounded border border-slate-200 bg-white p-5">
        <h3 className="font-black text-slate-950">{isZh ? "相关产品抵扣指南" : "Related product deduction guides"}</h3>
        <p className="mt-1 text-sm text-slate-600">
          {isZh ? "查看具体物品的抵扣规则与示例。" : "See claim rules and examples for specific items."}
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {RELATED_GUIDES.map((g) => (
            <Link
              key={g.slug}
              href={localizedPath(locale, `/au/${g.slug}/`)}
              className="flex items-center gap-2 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
            >
              <span>{g.emoji}</span>
              <span className="truncate">{isZh ? g.zh : g.en}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

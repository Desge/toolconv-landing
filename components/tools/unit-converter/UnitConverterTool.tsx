"use client";

import { useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  convertUnit,
  formatUnitValue,
  getUnitConverterConfig,
} from "@/lib/unit-conversions";

export default function UnitConverterTool({
  locale,
  toolSlug,
}: {
  locale: Locale;
  toolSlug: string;
}) {
  const config = getUnitConverterConfig(toolSlug);
  const [value, setValue] = useState("1");
  const [fromUnit, setFromUnit] = useState(config?.defaultFrom || "");
  const [toUnit, setToUnit] = useState(config?.defaultTo || "");

  const numericValue = Number.parseFloat(value);

  const result = useMemo(() => {
    if (!config || Number.isNaN(numericValue)) return Number.NaN;
    return convertUnit(config, numericValue, fromUnit, toUnit);
  }, [config, fromUnit, numericValue, toUnit]);

  if (!config) return null;

  const isZh = locale === "zh";
  const from = config.units.find((unit) => unit.key === fromUnit) || config.units[0];
  const to = config.units.find((unit) => unit.key === toUnit) || config.units[1] || config.units[0];

  const swapUnits = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
  };

  const optionLabel = (unit: typeof config.units[number]) => `${unit.name[locale]} (${unit.symbol})`;

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
            {isZh ? "浏览器本地运行" : "Runs in your browser"}
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
            {config.title[locale]}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{config.description[locale]}</p>
        </div>
        <div className="rounded bg-teal-50 px-3 py-2 text-xs font-bold text-teal-800">
          {isZh ? "本地实时计算" : "Local instant conversion"}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[1fr_auto_1fr] lg:items-end">
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "输入数值" : "Value"}</span>
          <input
            value={value}
            onChange={(event) => setValue(event.target.value)}
            inputMode="decimal"
            className="w-full rounded border border-slate-300 bg-white px-4 py-3 text-lg font-semibold text-slate-950 shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
            placeholder="1"
          />
        </label>

        <button
          type="button"
          onClick={swapUnits}
          className="h-11 rounded border border-slate-300 bg-slate-50 px-4 text-sm font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
        >
          {isZh ? "交换" : "Swap"}
        </button>

        <div className="rounded border border-teal-200 bg-teal-50 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">{isZh ? "结果" : "Result"}</p>
          <p className="mt-1 break-words text-2xl font-black text-slate-950">
            {Number.isNaN(result) ? "-" : formatUnitValue(result, locale)}
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-600">{to.name[locale]} ({to.symbol})</p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "从" : "From"}</span>
          <select
            value={fromUnit}
            onChange={(event) => setFromUnit(event.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            {config.units.map((unit) => (
              <option key={unit.key} value={unit.key}>{optionLabel(unit)}</option>
            ))}
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? "到" : "To"}</span>
          <select
            value={toUnit}
            onChange={(event) => setToUnit(event.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            {config.units.map((unit) => (
              <option key={unit.key} value={unit.key}>{optionLabel(unit)}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-5 rounded border border-slate-200 bg-slate-50 p-4">
        <p className="text-sm font-black text-slate-950">
          {isZh ? "快速示例" : "Quick examples"}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {config.sampleValues.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setValue(String(sample))}
              className="rounded border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 hover:border-teal-300 hover:text-teal-700"
            >
              {sample} {from.symbol}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 overflow-hidden rounded border border-slate-200">
        <div className="grid grid-cols-[1fr_1.2fr] bg-slate-100 px-4 py-2 text-xs font-black uppercase tracking-wide text-slate-500">
          <span>{isZh ? "单位" : "Unit"}</span>
          <span>{isZh ? "换算结果" : "Converted value"}</span>
        </div>
        <div className="divide-y divide-slate-200 bg-white">
          {config.units.map((unit) => {
            const converted = Number.isNaN(numericValue)
              ? Number.NaN
              : convertUnit(config, numericValue, from.key, unit.key);

            return (
              <div key={unit.key} className="grid grid-cols-[1fr_1.2fr] gap-3 px-4 py-3 text-sm">
                <span className="font-semibold text-slate-700">{unit.name[locale]} ({unit.symbol})</span>
                <span className="break-words font-bold text-slate-950">
                  {Number.isNaN(converted) ? "-" : formatUnitValue(converted, locale)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

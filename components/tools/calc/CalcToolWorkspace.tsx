"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  CALC_TOOL_DEFINITIONS,
  CalcProcessingError,
  calculateTool,
  defaultCalcValues,
  type CalcField,
  type CalcResult,
  type CalcToolSlug,
} from "@/lib/calc-processing";

function materialInputMessage(field: CalcField, locale: Locale) {
  const allowZero = field.key === "wastePercent";
  return locale === "zh"
    ? `${field.label.zh}必须是${allowZero ? "大于或等于 0" : "大于 0"} 的数值。`
    : `${field.label.en} must be a number ${allowZero ? "greater than or equal to 0" : "greater than 0"}.`;
}

export default function CalcToolWorkspace({ toolSlug, locale }: { toolSlug: CalcToolSlug; locale: Locale }) {
  const isZh = locale === "zh";
  const isMaterial = toolSlug === "tile-calculator" || toolSlug === "flooring-calculator";
  const definition = CALC_TOOL_DEFINITIONS[toolSlug];
  const [values, setValues] = useState<Record<string, string>>(() => defaultCalcValues(toolSlug));
  const [result, setResult] = useState<CalcResult | null>(() => calculateTool(toolSlug, defaultCalcValues(toolSlug), locale));
  const [error, setError] = useState("");
  const [copiedResult, setCopiedResult] = useState<CalcResult | null>(null);

  const title = isZh ? definition.title.zh : definition.title.en;
  const formula = isZh ? definition.formula.zh : definition.formula.en;
  const hasNotice = useMemo(() => Boolean(result?.note), [result]);
  const emptyResult = isMaterial
    ? (isZh ? "点击「计算」，查看当前输入的结果。" : "Select Calculate to see the result for your current inputs.")
    : (isZh ? "输入有效数值后即可查看结果。" : "Enter valid values to see the result.");

  const updateValue = useCallback((key: string, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
    if (isMaterial) setResult(null);
    setError("");
    setCopiedResult(null);
  }, [isMaterial]);

  const run = useCallback(() => {
    setError("");
    setCopiedResult(null);
    try {
      setResult(calculateTool(toolSlug, values, locale));
    } catch (failure) {
      setResult(null);
      const field = isMaterial && failure instanceof CalcProcessingError
        ? definition.fields.find(({ key }) => key === failure.field)
        : undefined;
      const fallback = isZh ? "计算失败，请检查输入。" : "Calculation failed. Check the inputs.";
      const message = !isMaterial && failure instanceof Error
        ? (isZh && failure instanceof CalcProcessingError && failure.message === "Enter a valid number." ? "请输入有效的数值。" : failure.message)
        : fallback;
      setError(field ? materialInputMessage(field, locale) : message);
    }
  }, [definition, isMaterial, isZh, locale, toolSlug, values]);

  const reset = useCallback(() => {
    const defaults = defaultCalcValues(toolSlug);
    setValues(defaults);
    setResult(calculateTool(toolSlug, defaults, locale));
    setError("");
    setCopiedResult(null);
  }, [locale, toolSlug]);

  const copyResult = useCallback(async () => {
    if (!result || !navigator.clipboard) return;
    const text = [
      `${isZh ? result.primary.label.zh : result.primary.label.en}: ${result.primary.value}`,
      ...result.rows.map((row) => `${isZh ? row.label.zh : row.label.en}: ${row.value}`),
    ].join("\n");
    await navigator.clipboard.writeText(text);
    setCopiedResult(result);
  }, [isZh, result]);

  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="flex flex-col gap-2 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{formula}</p>
        </div>
        <button
          type="button"
          onClick={reset}
          className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
        >
          {isZh ? "重置" : "Reset"}
        </button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        <form
          className="rounded border border-slate-200 bg-slate-50 p-4"
          onSubmit={(event) => {
            event.preventDefault();
            run();
          }}
        >
          <div className="grid gap-4 md:grid-cols-2">
            {definition.fields.map((field) => (
              <label key={field.key} className="block">
                <span className="mb-2 block text-sm font-bold text-slate-700">{isZh ? field.label.zh : field.label.en}</span>
                {field.type === "select" ? (
                  <select
                    value={values[field.key] ?? ""}
                    onChange={(event) => updateValue(field.key, event.target.value)}
                    className="w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100"
                  >
                    {(field.options ?? []).map((option) => (
                      <option key={option.value} value={option.value}>{isZh ? option.label.zh : option.label.en}</option>
                    ))}
                  </select>
                ) : (
                  <div className="flex rounded border border-slate-300 bg-white focus-within:border-teal-500 focus-within:ring-2 focus-within:ring-teal-100">
                    {field.prefix && <span className="flex items-center border-r border-slate-200 px-3 text-sm font-bold text-slate-500">{field.prefix}</span>}
                    <input
                      type={field.type}
                      min={field.min}
                      max={field.max}
                      step={field.step}
                      required={isMaterial && field.key !== "wastePercent"}
                      value={values[field.key] ?? ""}
                      onChange={(event) => updateValue(field.key, event.target.value)}
                      onInvalid={isMaterial ? (event) => {
                        event.preventDefault();
                        setResult(null);
                        setCopiedResult(null);
                        setError(materialInputMessage(field, locale));
                      } : undefined}
                      className="min-w-0 flex-1 rounded bg-transparent px-3 py-2 text-sm font-semibold text-slate-800 outline-none"
                    />
                    {field.suffix && <span className="flex items-center border-l border-slate-200 px-3 text-xs font-bold text-slate-500">{field.suffix}</span>}
                  </div>
                )}
              </label>
            ))}
          </div>

          {error && <p role="alert" className="mt-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}

          <button type="submit" className="mt-4 w-full rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800">
            {isZh ? "计算" : "Calculate"}
          </button>
        </form>

        <div className="rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{isZh ? "结果" : "Result"}</p>
          {result ? (
            <>
              <div className="mt-4 rounded bg-slate-950 p-4 text-white">
                <p className="text-xs font-bold uppercase text-teal-200">{isZh ? result.primary.label.zh : result.primary.label.en}</p>
                <p className="mt-2 text-3xl font-black">{result.primary.value}</p>
              </div>
              <div className="mt-4 divide-y divide-slate-200 rounded border border-slate-200">
                {result.rows.map((row) => (
                  <div key={`${row.label.en}-${row.value}`} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="text-slate-600">{isZh ? row.label.zh : row.label.en}</span>
                    <strong className="text-right text-slate-950">{row.value}</strong>
                  </div>
                ))}
              </div>
              {hasNotice && result.note && (
                <p className="mt-4 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
                  {isZh ? result.note.zh : result.note.en}
                </p>
              )}
              <button
                type="button"
                onClick={copyResult}
                className="mt-4 w-full rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
              >
                {result === copiedResult ? (isZh ? "已复制" : "Copied") : (isZh ? "复制结果" : "Copy result")}
              </button>
            </>
          ) : (
            <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
              {emptyResult}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

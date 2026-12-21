"use client";

import { useCallback, useMemo, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError } from "@/lib/tool-feedback";
import { GS1_STANDARDS, calculateGs1, type Gs1Standard } from "@/lib/qr-processing";
import { Field, ToolFrame, inputClass, primaryButtonClass, secondaryButtonClass, tr } from "./qr-shared";

function Gs1Tool({ locale }: { locale: Locale }) {
  const [standard, setStandard] = useState<Gs1Standard>("gtin13");
  const [value, setValue] = useState<string>(GS1_STANDARDS.gtin13.example);
  const [result, setResult] = useState<ReturnType<typeof calculateGs1> | null>(() => calculateGs1(GS1_STANDARDS.gtin13.example, "gtin13"));
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const run = useCallback(() => {
    try {
      setResult(calculateGs1(value, standard));
      setError("");
      setCopied(false);
    } catch (reason) {
      setResult(null);
      setError(localizeToolError(locale, reason, tr(locale, "Calculation failed.", "计算失败。")));
    }
  }, [locale, standard, value]);

  const definition = GS1_STANDARDS[standard];
  const rows = useMemo(() => {
    if (!result) return [];
    return [
      [tr(locale, "Base digits", "主体数字"), result.base],
      [tr(locale, "Check digit", "校验位"), result.checkDigit],
      [tr(locale, "Full value", "完整号码"), result.full],
      [tr(locale, "Mode", "模式"), result.mode === "calculated" ? tr(locale, "Calculated", "已计算") : tr(locale, "Validated", "已验证")],
      [tr(locale, "Status", "状态"), result.valid ? tr(locale, "Valid", "有效") : tr(locale, "Invalid", "无效")],
    ];
  }, [locale, result]);

  const copy = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.full);
    setCopied(true);
  }, [result]);

  return (
    <ToolFrame
      title={tr(locale, "GS1 Check Digit Calculator", "GS1 校验位计算器")}
      intro={tr(locale, "Calculate or validate GS1 Mod-10 check digits for GTIN and SSCC values.", "计算或验证 GTIN 与 SSCC 的 GS1 Mod-10 校验位。")}
      locale={locale}
    >
      <form
        className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]"
        onSubmit={(event) => {
          event.preventDefault();
          run();
        }}
      >
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "Standard", "标准")} htmlFor="gs1-standard">
            <select
              id="gs1-standard"
              className={inputClass}
              value={standard}
              onChange={(event) => {
                const next = event.target.value as Gs1Standard;
                setStandard(next);
                setValue(GS1_STANDARDS[next].example);
                setResult(null);
                setError("");
              }}
            >
              {Object.entries(GS1_STANDARDS).map(([key, item]) => (
                <option key={key} value={key}>{item.label}</option>
              ))}
            </select>
          </Field>
          <Field label={tr(locale, "Digits", "数字")} htmlFor="gs1-value">
            <input id="gs1-value" className={`${inputClass} font-mono`} value={value} onChange={(event) => setValue(event.target.value)} />
          </Field>
          <p className="text-xs leading-5 text-slate-500">
            {tr(locale, `${definition.label} accepts ${definition.baseLength} digits to calculate or ${definition.totalLength} digits to validate.`, `${definition.label} 输入 ${definition.baseLength} 位可计算，输入 ${definition.totalLength} 位可验证。`)}
          </p>
          {error && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
          <button type="submit" className={primaryButtonClass}>{tr(locale, "Calculate / validate", "计算 / 验证")}</button>
        </div>
        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Result", "结果")}</p>
          {result ? (
            <>
              <div className={`rounded p-4 text-white ${result.valid ? "bg-slate-950" : "bg-red-700"}`}>
                <p className="text-xs font-bold uppercase text-teal-200">{tr(locale, "Check digit", "校验位")}</p>
                <p className="mt-2 text-5xl font-black">{result.checkDigit}</p>
              </div>
              <div className="divide-y divide-slate-200 rounded border border-slate-200">
                {rows.map(([key, item]) => (
                  <div key={key} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="text-slate-600">{key}</span>
                    <strong className="text-right font-mono text-slate-950">{item}</strong>
                  </div>
                ))}
              </div>
              <button type="button" onClick={copy} className={secondaryButtonClass}>
                {copied ? tr(locale, "Copied", "已复制") : tr(locale, "Copy full value", "复制完整号码")}
              </button>
            </>
          ) : (
            <p className="rounded border border-slate-200 bg-slate-50 px-3 py-8 text-center text-sm text-slate-600">
              {tr(locale, "Enter digits to calculate or validate the check digit.", "输入数字后即可计算或验证校验位。")}
            </p>
          )}
        </div>
      </form>
    </ToolFrame>
  );
}


export { Gs1Tool };

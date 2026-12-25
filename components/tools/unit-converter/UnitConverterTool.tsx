"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  PRECISION_OPTIONS,
  buildUnitShareQuery,
  convertUnit,
  formatEditableValue,
  formatUnitValue,
  getConversionFormula,
  getPhysicalBoundaryWarning,
  getUnitConverterConfig,
  parseUnitInput,
  resolveInitialUnitState,
  type PrecisionOption,
  type UnitDef,
} from "@/lib/unit-conversions";

type ActiveSide = "from" | "to";

async function copyTextWithFallback(text: string): Promise<boolean> {
  if (!text) return false;
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // 浏览器权限或非安全上下文受限时回退至临时文本域复制
  }

  try {
    if (typeof document === "undefined") return false;
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function formatStandardBadge(unit: UnitDef, isZh: boolean): string | null {
  if (!unit.standard) return null;
  if (unit.standard === "SI") return "SI";
  if (unit.standard === "IEC") return "IEC";
  if (unit.standard === "US") return "US";
  if (unit.standard === "Imperial") return isZh ? "英制" : "Imperial";
  if (unit.standard === "Metric") return isZh ? "公制" : "Metric";
  if (unit.standard === "Absolute") return isZh ? "绝对温标" : "Absolute";
  if (unit.standard === "Binary") return isZh ? "基础" : "Base";
  return null;
}

export default function UnitConverterTool({
  locale,
  toolSlug,
}: {
  locale: Locale;
  toolSlug: string;
}) {
  const config = getUnitConverterConfig(toolSlug);
  const idPrefix = useId();
  const isZh = locale === "zh";

  const [fromUnit, setFromUnit] = useState(config?.defaultFrom || "");
  const [toUnit, setToUnit] = useState(config?.defaultTo || "");
  const [activeSide, setActiveSide] = useState<ActiveSide>("from");
  const [activeText, setActiveText] = useState("1");
  const [precision, setPrecision] = useState<PrecisionOption>("auto");
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const statusTimerRef = useRef<number | null>(null);

  // 客户端挂载后读取可分享 URL 参数（?from=&to=&v=），避免 SSR 静态预渲染依赖 useSearchParams
  useEffect(() => {
    if (!config || typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const hasQuery = params.has("from") || params.has("to") || params.has("v");
    const resolved = resolveInitialUnitState(config, {
      from: params.get("from"),
      to: params.get("to"),
      v: params.get("v"),
    });
    setFromUnit(resolved.from);
    setToUnit(resolved.to);
    setActiveSide("from");
    setActiveText(resolved.value);
    setHasUserInteracted(hasQuery);
  }, [config]);

  useEffect(() => {
    return () => {
      if (statusTimerRef.current !== null) {
        window.clearTimeout(statusTimerRef.current);
      }
    };
  }, []);

  const announce = useCallback((message: string, key: string | null = null) => {
    setStatusMessage(message);
    setCopiedKey(key);
    if (statusTimerRef.current !== null) {
      window.clearTimeout(statusTimerRef.current);
    }
    statusTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
    }, 2200);
  }, []);

  // 双向实时计算：单一权威输入侧（activeSide + activeText），杜绝反向更新死循环与光标抖动
  const computed = useMemo(() => {
    if (!config) {
      return {
        fromNumeric: Number.NaN,
        toNumeric: Number.NaN,
        fromInputValue: "",
        toInputValue: "",
      };
    }

    if (activeSide === "from") {
      const fromNumeric = parseUnitInput(activeText);
      const toNumeric = Number.isFinite(fromNumeric)
        ? convertUnit(config, fromNumeric, fromUnit, toUnit)
        : Number.NaN;
      return {
        fromNumeric,
        toNumeric,
        fromInputValue: activeText,
        toInputValue: Number.isFinite(toNumeric) ? formatEditableValue(toNumeric, precision) : "",
      };
    }

    const toNumeric = parseUnitInput(activeText);
    const fromNumeric = Number.isFinite(toNumeric)
      ? convertUnit(config, toNumeric, toUnit, fromUnit)
      : Number.NaN;
    return {
      fromNumeric,
      toNumeric,
      fromInputValue: Number.isFinite(fromNumeric) ? formatEditableValue(fromNumeric, precision) : "",
      toInputValue: activeText,
    };
  }, [activeSide, activeText, config, fromUnit, precision, toUnit]);

  // 用户交互后实时同步地址栏查询参数，便于直接复制分享；canonical 仍由页面头部固定为无参路径
  useEffect(() => {
    if (!config || !hasUserInteracted || typeof window === "undefined") return;
    if (!Number.isFinite(computed.fromNumeric)) return;
    const nextQuery = buildUnitShareQuery(config, {
      from: fromUnit,
      to: toUnit,
      value: computed.fromInputValue,
    });
    const targetUrl = `${window.location.pathname}${nextQuery}${window.location.hash}`;
    if (`${window.location.pathname}${window.location.search}${window.location.hash}` !== targetUrl) {
      window.history.replaceState(null, "", targetUrl);
    }
  }, [config, hasUserInteracted, fromUnit, toUnit, computed.fromInputValue, computed.fromNumeric]);

  if (!config) return null;

  const from = config.units.find((unit) => unit.key === fromUnit) || config.units[0];
  const to = config.units.find((unit) => unit.key === toUnit) || config.units[1] || config.units[0];

  const formula = getConversionFormula(config, from.key, to.key);
  const formattedToResult = Number.isFinite(computed.toNumeric)
    ? formatUnitValue(computed.toNumeric, locale, precision)
    : "-";
  const copyableToResult = Number.isFinite(computed.toNumeric)
    ? formatEditableValue(computed.toNumeric, precision)
    : "";

  const boundaryWarning =
    getPhysicalBoundaryWarning(config, computed.fromNumeric, from.key, locale) ||
    getPhysicalBoundaryWarning(config, computed.toNumeric, to.key, locale);

  const handleFromInputChange = (next: string) => {
    setActiveSide("from");
    setActiveText(next);
    setHasUserInteracted(true);
  };

  const handleToInputChange = (next: string) => {
    setActiveSide("to");
    setActiveText(next);
    setHasUserInteracted(true);
  };

  const handleFromUnitChange = (nextUnit: string) => {
    setFromUnit(nextUnit);
    setHasUserInteracted(true);
  };

  const handleToUnitChange = (nextUnit: string) => {
    setToUnit(nextUnit);
    setHasUserInteracted(true);
  };

  const handleSwap = () => {
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    if (activeSide === "to") {
      setActiveSide("from");
    }
    setHasUserInteracted(true);
  };

  const handleFillSample = (sample: number) => {
    setActiveSide("from");
    setActiveText(String(sample));
    setHasUserInteracted(true);
  };

  const handleSelectMatrixUnit = (unitKey: string) => {
    if (activeSide === "to" && Number.isFinite(computed.fromNumeric)) {
      setActiveSide("from");
      setActiveText(computed.fromInputValue);
    }
    setToUnit(unitKey);
    setHasUserInteracted(true);
  };

  const handleCopyValue = async (text: string, label: string, key: string) => {
    if (!text) return;
    const ok = await copyTextWithFallback(text);
    if (ok) {
      announce(isZh ? `已复制 ${label}：${text}` : `Copied ${label}: ${text}`, key);
    } else {
      announce(
        isZh
          ? `自动复制受限，请手动选择并复制：${text}`
          : `Clipboard unavailable. Please select and copy manually: ${text}`,
        null,
      );
    }
  };

  const handleCopyShareLink = async () => {
    if (typeof window === "undefined") return;
    const query = buildUnitShareQuery(config, {
      from: from.key,
      to: to.key,
      value: Number.isFinite(computed.fromNumeric) ? computed.fromInputValue : "1",
    });
    const shareUrl = `${window.location.origin}${window.location.pathname}${query}`;
    const ok = await copyTextWithFallback(shareUrl);
    if (ok) {
      announce(isZh ? "已复制可分享换算链接" : "Copied shareable conversion link", "share");
    } else {
      announce(
        isZh ? `自动复制受限，链接：${shareUrl}` : `Clipboard unavailable. Share link: ${shareUrl}`,
        null,
      );
    }
  };

  const optionLabel = (unit: UnitDef) => `${unit.name[locale]} (${unit.symbol})`;

  return (
    <section id="tool-workspace" className="mt-5 min-w-0 rounded border border-teal-200 bg-white p-4 shadow-sm sm:p-5 md:p-6">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-teal-700">
            {isZh ? "浏览器本地实时换算" : "Local in-browser conversion"}
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">
            {config.title[locale]}
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-600">{config.description[locale]}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {config.slug === "data-storage-converter" && (
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {isZh ? "SI = 1000 · IEC = 1024" : "SI = 1000 · IEC = 1024"}
            </span>
          )}
          {config.slug === "volume-converter" && (
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {isZh ? "美制习惯单位 (US customary)" : "US customary & metric"}
            </span>
          )}
          {config.slug === "speed-converter" && (
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {isZh ? "Mach ≈ 340.29 m/s（海平面标准）" : "Mach ≈ 340.29 m/s (sea level)"}
            </span>
          )}
          {config.slug === "time-converter" && (
            <span className="rounded bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
              {isZh ? "平均格里高利年 = 365.2425 天" : "Avg Gregorian year = 365.2425 d"}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopyShareLink}
            className="inline-flex min-h-9 items-center rounded border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800"
          >
            {copiedKey === "share"
              ? (isZh ? "已复制链接 ✓" : "Link copied ✓")
              : (isZh ? "复制分享链接" : "Copy share link")}
          </button>
        </div>
      </div>

      {/* 双向输入主工作区 */}
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:items-end">
        <div className="min-w-0 rounded border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
          <label htmlFor={`${idPrefix}-from-input`} className="block text-xs font-bold uppercase tracking-wide text-slate-600">
            {isZh ? "源数值（可直接编辑）" : "From value"}
          </label>
          <input
            id={`${idPrefix}-from-input`}
            data-testid="unit-from-input"
            value={computed.fromInputValue}
            onChange={(event) => handleFromInputChange(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            className="mt-2 w-full rounded border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-lg font-bold text-slate-950 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            placeholder="1"
          />
          <label htmlFor={`${idPrefix}-from-unit`} className="mt-3 block text-xs font-bold text-slate-600">
            {isZh ? "源单位" : "From unit"}
          </label>
          <select
            id={`${idPrefix}-from-unit`}
            data-testid="unit-from-select"
            value={from.key}
            onChange={(event) => handleFromUnitChange(event.target.value)}
            className="mt-1.5 w-full rounded border border-slate-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            {config.units.map((unit) => (
              <option key={unit.key} value={unit.key}>
                {optionLabel(unit)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center lg:pb-11">
          <button
            type="button"
            data-testid="unit-swap-btn"
            onClick={handleSwap}
            aria-label={isZh ? "交换源单位与目标单位" : "Swap source and target units"}
            className="inline-flex min-h-11 w-full items-center justify-center rounded border border-slate-300 bg-slate-50 px-4 py-2 text-sm font-bold text-slate-800 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800 lg:w-auto"
          >
            ⇄ {isZh ? "交换" : "Swap"}
          </button>
        </div>

        <div className="min-w-0 rounded border border-teal-200 bg-teal-50/70 p-3.5 sm:p-4">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor={`${idPrefix}-to-input`} className="block text-xs font-bold uppercase tracking-wide text-teal-800">
              {isZh ? "目标数值（支持反向输入）" : "To value (editable)"}
            </label>
            <button
              type="button"
              data-testid="unit-copy-result-btn"
              onClick={() => handleCopyValue(copyableToResult, to.symbol, "main")}
              disabled={!copyableToResult}
              className="rounded border border-teal-300 bg-white px-2.5 py-1 text-xs font-bold text-teal-800 hover:bg-teal-700 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              {copiedKey === "main" ? (isZh ? "已复制 ✓" : "Copied ✓") : (isZh ? "复制结果" : "Copy")}
            </button>
          </div>
          <input
            id={`${idPrefix}-to-input`}
            data-testid="unit-to-input"
            value={computed.toInputValue}
            onChange={(event) => handleToInputChange(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            spellCheck={false}
            className="mt-2 w-full rounded border border-teal-300 bg-white px-3.5 py-2.5 font-mono text-lg font-bold text-slate-950 shadow-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
            placeholder="0"
          />
          <label htmlFor={`${idPrefix}-to-unit`} className="mt-3 block text-xs font-bold text-teal-900">
            {isZh ? "目标单位" : "To unit"}
          </label>
          <select
            id={`${idPrefix}-to-unit`}
            data-testid="unit-to-select"
            value={to.key}
            onChange={(event) => handleToUnitChange(event.target.value)}
            className="mt-1.5 w-full rounded border border-teal-300 bg-white px-3 py-2.5 text-sm font-semibold text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-100"
          >
            {config.units.map((unit) => (
              <option key={unit.key} value={unit.key}>
                {optionLabel(unit)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 格式化结果摘要 + 精度控制 */}
      <div className="mt-4 flex flex-col gap-3 rounded border border-slate-200 bg-slate-50 p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-600">
            {isZh ? "当前换算" : "Converted result"}
          </p>
          <p data-testid="unit-result-summary" className="mt-1 break-words text-base font-black text-slate-950 sm:text-lg">
            {Number.isFinite(computed.fromNumeric)
              ? `${formatUnitValue(computed.fromNumeric, locale, precision)} ${from.symbol} = ${formattedToResult} ${to.symbol}`
              : (isZh ? "请输入有效数字" : "Enter a valid number")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={isZh ? "精度设置" : "Decimal precision"}>
          <span className="mr-1 text-xs font-bold text-slate-600">
            {isZh ? "精度" : "Decimals"}
          </span>
          {PRECISION_OPTIONS.map((opt) => {
            const active = precision === opt;
            const label = opt === "auto" ? (isZh ? "自动" : "Auto") : String(opt);
            return (
              <button
                key={String(opt)}
                type="button"
                data-testid={`unit-precision-${opt}`}
                aria-pressed={active}
                onClick={() => setPrecision(opt)}
                className={`min-h-8 rounded border px-2.5 py-1 text-xs font-bold transition ${
                  active
                    ? "border-teal-700 bg-teal-700 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-teal-400 hover:text-teal-800"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 动态换算公式栏 */}
      <div className="mt-3 rounded border border-slate-200 bg-white px-3.5 py-2.5">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-600">
          {isZh ? "实时公式：" : "Formula: "}
        </span>
        <code data-testid="unit-formula-display" className="break-words font-mono text-sm font-semibold text-slate-900">
          {formula}
        </code>
      </div>

      {/* 物理边界非阻塞提示（如低于绝对零度） */}
      {boundaryWarning && (
        <div
          role="status"
          data-testid="unit-boundary-warning"
          className="mt-3 rounded border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm font-medium leading-6 text-amber-950"
        >
          {boundaryWarning}
        </div>
      )}

      {/* 无障碍复制状态播报区域 */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {statusMessage}
      </div>
      {statusMessage && (
        <p data-testid="unit-copy-status" className="mt-2 text-xs font-semibold text-teal-800">
          {statusMessage}
        </p>
      )}

      {/* 可点击常用数值对照表 */}
      <div className="mt-5 rounded border border-slate-200 bg-slate-50/70 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-slate-950">
            {isZh
              ? `常用数值速查（${from.symbol} → ${to.symbol}，点击回填）`
              : `Common ${from.symbol} to ${to.symbol} reference (click to fill)`}
          </h3>
          <span className="text-xs font-semibold text-slate-600">
            {isZh ? "点击任意行即可填入计算器" : "Click any row to load into converter"}
          </span>
        </div>

        <div className="mt-3 overflow-x-auto rounded border border-slate-200 bg-white">
          <table className="w-full min-w-[300px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-xs font-black uppercase tracking-wide text-slate-600">
                <th className="px-3 py-2">{from.name[locale]} ({from.symbol})</th>
                <th className="px-3 py-2">{to.name[locale]} ({to.symbol})</th>
                <th className="px-3 py-2 text-right">{isZh ? "操作" : "Action"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {config.sampleValues.map((sample) => {
                const sampleResult = convertUnit(config, sample, from.key, to.key);
                return (
                  <tr key={sample} className="hover:bg-teal-50/50">
                    <td className="px-3 py-2 font-mono font-semibold text-slate-800">
                      {formatUnitValue(sample, locale, "auto")} {from.symbol}
                    </td>
                    <td className="px-3 py-2 font-mono font-bold text-slate-950">
                      {formatUnitValue(sampleResult, locale, precision)} {to.symbol}
                    </td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        data-testid={`unit-sample-${sample}`}
                        onClick={() => handleFillSample(sample)}
                        className="rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:bg-teal-50 hover:text-teal-800"
                      >
                        {isZh ? "填入" : "Use"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 同类全单位同步换算矩阵 */}
      <div className="mt-5">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-black text-slate-950">
            {isZh
              ? `全部 ${config.units.length} 个单位同步换算`
              : `All ${config.units.length} units converted simultaneously`}
          </h3>
          <span className="text-xs font-semibold text-slate-600">
            {isZh ? "点击“设为目标”可切换右侧目标单位" : "Select any unit as target or copy value"}
          </span>
        </div>

        <div className="overflow-x-auto rounded border border-slate-200 bg-white">
          <table className="w-full min-w-[320px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-100 text-xs font-black uppercase tracking-wide text-slate-600">
                <th className="px-3 py-2">{isZh ? "单位" : "Unit"}</th>
                <th className="px-3 py-2">{isZh ? "换算值" : "Value"}</th>
                <th className="px-3 py-2 text-right">{isZh ? "操作" : "Actions"}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {config.units.map((unit) => {
                const converted = Number.isFinite(computed.fromNumeric)
                  ? convertUnit(config, computed.fromNumeric, from.key, unit.key)
                  : Number.NaN;
                const formatted = Number.isFinite(converted)
                  ? formatUnitValue(converted, locale, precision)
                  : "-";
                const editable = Number.isFinite(converted)
                  ? formatEditableValue(converted, precision)
                  : "";
                const badge = formatStandardBadge(unit, isZh);
                const isTarget = unit.key === to.key;
                const isSource = unit.key === from.key;

                return (
                  <tr
                    key={unit.key}
                    className={isTarget ? "bg-teal-50/60" : isSource ? "bg-slate-50/80" : "hover:bg-slate-50"}
                  >
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-800">
                          {unit.name[locale]} ({unit.symbol})
                        </span>
                        {badge && (
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-bold text-slate-600">
                            {badge}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2.5 font-mono font-bold text-slate-950">
                      <span className="break-all">{formatted}</span>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSelectMatrixUnit(unit.key)}
                          disabled={isTarget}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-800 disabled:border-teal-200 disabled:bg-teal-100 disabled:text-teal-900"
                        >
                          {isTarget ? (isZh ? "当前目标" : "Target") : (isZh ? "设为目标" : "Select")}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyValue(editable, unit.symbol, `row-${unit.key}`)}
                          disabled={!editable}
                          className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-bold text-slate-700 hover:border-teal-400 hover:text-teal-800 disabled:opacity-50"
                        >
                          {copiedKey === `row-${unit.key}` ? "✓" : (isZh ? "复制" : "Copy")}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

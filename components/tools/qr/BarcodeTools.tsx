"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  BARCODE_DEFINITIONS,
  GS1_STANDARDS,
  barcodeDefinition,
  barcodeRenderOptions,
  calculateGs1,
  normalizeBarcode,
  parseBarcodeLabelRows,
  type BarcodeFormat,
  type BarcodeLabelRow,
  type Gs1Standard,
} from "@/lib/qr-processing";
import {
  Field,
  ToolFrame,
  downloadDataUrl,
  downloadText,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textAreaClass,
  tr,
} from "./shared";

const LABEL_FORMATS = ["code128", "ean13", "ean8", "upca"] as const satisfies readonly BarcodeFormat[];
const LABEL_SAMPLE = "Blue mug,TOOLCONV-MUG-001\nNotebook,TOOLCONV-NOTE-002\nDesk lamp,TOOLCONV-LAMP-003";

export function BarcodeTool({ locale }: { locale: Locale }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [format, setFormat] = useState<BarcodeFormat>("code128");
  const [value, setValue] = useState("TOOLCONV-2026-001");
  const [foreground, setForeground] = useState("#0f172a");
  const [background, setBackground] = useState("#ffffff");
  const [includeText, setIncludeText] = useState(true);
  const [normalized, setNormalized] = useState("");
  const [svg, setSvg] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const timer = window.setTimeout(async () => {
      try {
        const text = normalizeBarcode(format, value);
        const canvas = canvasRef.current;
        if (!canvas) return;
        const bwipjs = (await import("bwip-js/browser")).default;
        if (!active) return;
        const options = barcodeRenderOptions(format, text, { foreground, background, includeText });
        bwipjs.toCanvas(canvas, options);
        setSvg(bwipjs.toSVG(options));
        setNormalized(text);
        setError("");
      } catch (reason) {
        if (!active) return;
        setNormalized("");
        setSvg("");
        setError(reason instanceof Error ? reason.message : tr(locale, "Unable to render barcode.", "无法渲染条码。"));
        const canvas = canvasRef.current;
        const context = canvas?.getContext("2d");
        if (canvas && context) context.clearRect(0, 0, canvas.width, canvas.height);
      }
    }, 120);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [background, foreground, format, includeText, locale, value]);

  const definition = barcodeDefinition(format);
  const loadExample = useCallback((next: BarcodeFormat) => {
    const nextDefinition = barcodeDefinition(next);
    setFormat(next);
    setValue(nextDefinition.example);
  }, []);

  return (
    <ToolFrame
      title={tr(locale, "Barcode Generator", "条码生成器")}
      intro={tr(locale, "Generate Code 128, Code 39, EAN, UPC, and ITF barcodes locally.", "在本地生成 Code 128、Code 39、EAN、UPC 和 ITF 条码。")}
      locale={locale}
    >
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "Barcode format", "条码格式")} htmlFor="barcode-format">
            <select id="barcode-format" className={inputClass} value={format} onChange={(event) => loadExample(event.target.value as BarcodeFormat)}>
              {BARCODE_DEFINITIONS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}
            </select>
          </Field>
          <Field label={tr(locale, "Barcode data", "条码数据")} htmlFor="barcode-value" error={error}>
            <input id="barcode-value" className={`${inputClass} font-mono`} value={value} onChange={(event) => setValue(event.target.value)} autoComplete="off" />
          </Field>
          <p className="text-xs leading-5 text-slate-500">{locale === "zh" ? definition.description.zh : definition.description.en}</p>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label={tr(locale, "Bars", "条码颜色")} htmlFor="barcode-foreground">
              <input id="barcode-foreground" type="color" className="h-10 w-full rounded border border-slate-300 bg-white p-1" value={foreground} onChange={(event) => setForeground(event.target.value)} />
            </Field>
            <Field label={tr(locale, "Background", "背景色")} htmlFor="barcode-background">
              <input id="barcode-background" type="color" className="h-10 w-full rounded border border-slate-300 bg-white p-1" value={background} onChange={(event) => setBackground(event.target.value)} />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
            <input type="checkbox" checked={includeText} onChange={(event) => setIncludeText(event.target.checked)} className="h-4 w-4 accent-teal-600" />
            {tr(locale, "Show human-readable text", "显示可读文字")}
          </label>
          <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
            {tr(locale, "A valid check digit does not prove that a GS1 number is assigned to your organization.", "校验位正确不代表该 GS1 号码已分配给你的组织。")}
          </p>
        </div>
        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{definition.label}</p>
          <div className="grid min-h-[260px] place-items-center overflow-auto rounded border border-slate-200 bg-white p-4">
            {!normalized && <p className="text-center text-sm text-slate-500">{tr(locale, "Enter valid data to generate a barcode.", "输入有效数据后即可生成条码。")}</p>}
            <canvas ref={canvasRef} aria-label={tr(locale, "Generated barcode preview", "生成的条码预览")} />
          </div>
          {normalized && (
            <>
              <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                <span className="font-bold">{tr(locale, "Encoded value", "编码值")}: </span>
                <code>{normalized}</code>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                <button type="button" className={primaryButtonClass} onClick={() => canvasRef.current && downloadDataUrl(canvasRef.current.toDataURL("image/png"), `${format}-${normalized}.png`)}>
                  PNG
                </button>
                <button type="button" className={secondaryButtonClass} onClick={() => downloadText(svg, `${format}-${normalized}.svg`, "image/svg+xml")}>
                  SVG
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}

export function PrintableLabelsTool({ locale }: { locale: Locale }) {
  const [input, setInput] = useState(LABEL_SAMPLE);
  const [format, setFormat] = useState<BarcodeFormat>("code128");
  const [paper, setPaper] = useState<"a4" | "letter">("a4");
  const [columns, setColumns] = useState<2 | 3>(3);
  const [images, setImages] = useState<Record<number, string>>({});

  const parsed = useMemo(() => parseBarcodeLabelRows(input, format, 60), [format, input]);
  const validRows = useMemo(() => parsed.rows.filter((row) => row.encoded && images[row.line]), [images, parsed.rows]);
  const invalidRows = useMemo(() => parsed.rows.filter((row) => row.error), [parsed.rows]);

  useEffect(() => {
    let active = true;
    setImages({});
    (async () => {
      const bwipjs = (await import("bwip-js/browser")).default;
      const next: Record<number, string> = {};
      for (const row of parsed.rows) {
        if (!row.encoded) continue;
        try {
          const svg = bwipjs.toSVG(barcodeRenderOptions(format, row.encoded, {
            foreground: "#0f172a",
            background: "#ffffff",
            includeText: true,
            scale: 2,
            height: 10,
            padding: 4,
          }));
          next[row.line] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
        } catch {
          // 单行条码渲染失败时保留其它有效标签，错误已在解析阶段展示。
        }
      }
      if (active) setImages(next);
    })();
    return () => {
      active = false;
    };
  }, [format, parsed.rows]);

  const paperStyle = paper === "a4"
    ? { width: "210mm", minHeight: "297mm" }
    : { width: "215.9mm", minHeight: "279.4mm" };

  return (
    <ToolFrame
      title={tr(locale, "Printable Barcode Labels", "可打印条码标签")}
      intro={tr(locale, "Create printable barcode label sheets from name,value rows.", "根据 name,value 行生成可打印条码标签纸。")}
      locale={locale}
    >
      <div className="mt-5 grid gap-4 xl:grid-cols-[390px_minmax(0,1fr)]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <Field label={tr(locale, "Barcode format", "条码格式")} htmlFor="label-format">
              <select
                id="label-format"
                className={inputClass}
                value={format}
                onChange={(event) => {
                  const next = event.target.value as BarcodeFormat;
                  setFormat(next);
                  setInput(next === "code128" ? LABEL_SAMPLE : barcodeDefinition(next).example);
                }}
              >
                {LABEL_FORMATS.map((value) => <option key={value} value={value}>{barcodeDefinition(value).label}</option>)}
              </select>
            </Field>
            <Field label={tr(locale, "Paper size", "纸张尺寸")} htmlFor="label-paper">
              <select id="label-paper" className={inputClass} value={paper} onChange={(event) => setPaper(event.target.value as "a4" | "letter")}>
                <option value="a4">A4 · 210 x 297 mm</option>
                <option value="letter">Letter · 8.5 x 11 in</option>
              </select>
            </Field>
            <Field label={tr(locale, "Columns", "列数")} htmlFor="label-columns">
              <select id="label-columns" className={inputClass} value={columns} onChange={(event) => setColumns(Number(event.target.value) as 2 | 3)}>
                <option value={2}>2</option>
                <option value={3}>3</option>
              </select>
            </Field>
          </div>
          <Field label={tr(locale, "Labels (name,value)", "标签（name,value）")} htmlFor="label-input">
            <textarea id="label-input" rows={9} className={textAreaClass} value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
          </Field>
          <p className="text-xs leading-5 text-slate-500">
            {tr(locale, "Maximum 60 labels. Quoted CSV names are supported.", "最多 60 张，支持带引号的 CSV 名称。")}
          </p>
          <div className="rounded border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-700">
            {validRows.length} {tr(locale, "ready", "可打印")} · {invalidRows.length + parsed.overflowCount} {tr(locale, "invalid", "无效")}
          </div>
          {parsed.overflowCount > 0 && (
            <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">
              {tr(locale, `${parsed.overflowCount} rows exceed the 60-label limit and will not print.`, `有 ${parsed.overflowCount} 行超过 60 张上限，不会进入打印。`)}
            </p>
          )}
          {invalidRows.length > 0 && (
            <div className="space-y-1 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">
              {invalidRows.slice(0, 8).map((row) => (
                <p key={row.line}>{tr(locale, "Line", "第")} {row.line}{locale === "zh" ? " 行" : ""}: {row.error}</p>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} disabled={!validRows.length} onClick={() => window.print()}>
              {tr(locale, "Print / Save PDF", "打印 / 保存 PDF")}
            </button>
            <button type="button" className={secondaryButtonClass} onClick={() => setInput(LABEL_SAMPLE)}>
              {tr(locale, "Load sample", "加载示例")}
            </button>
          </div>
          <p className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">
            {tr(locale, "Set print scaling to 100% and disable Fit to page. Test one sheet before a full run.", "打印缩放设为 100%，关闭适合页面；批量打印前先试打一张。")}
          </p>
        </div>

        <div className="overflow-auto rounded border border-slate-200 bg-slate-100 p-4">
          <div
            className="mx-auto grid content-start gap-[3mm] bg-white p-[10mm] text-slate-950 shadow-sm"
            style={{ ...paperStyle, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            aria-label={tr(locale, "Printable barcode label preview", "可打印条码标签预览")}
          >
            {validRows.map((row: BarcodeLabelRow) => (
              <article key={`${row.line}-${row.encoded}`} className="grid h-[38mm] min-w-0 grid-rows-[auto_1fr_auto] place-items-center overflow-hidden border border-dashed border-slate-300 p-[4mm]">
                <strong className="max-w-full truncate text-[11pt]">{row.name}</strong>
                <img src={images[row.line]} alt={`${row.name} barcode`} className="block max-h-[23mm] max-w-full" />
                <small className="max-w-full truncate font-mono text-[8pt]">{row.encoded}</small>
              </article>
            ))}
          </div>
        </div>
      </div>
    </ToolFrame>
  );
}

export function Gs1Tool({ locale }: { locale: Locale }) {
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
      setError(reason instanceof Error ? reason.message : tr(locale, "Calculation failed.", "计算失败。"));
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
        className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]"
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
          {error && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error}</p>}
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

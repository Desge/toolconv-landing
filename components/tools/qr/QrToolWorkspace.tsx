"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Locale } from "@/lib/locale";
import { localizeToolError, localizeToolText } from "@/lib/tool-feedback";
import type { IScannerControls } from "@zxing/browser";
import {
  BARCODE_DEFINITIONS,
  DEFAULT_QR_DESIGN,
  GS1_STANDARDS,
  QR_TOOL_DEFINITIONS,
  barcodeDefinition,
  barcodeRenderOptions,
  calculateGs1,
  classifyQrPayload,
  defaultQrValues,
  isBarcodeToolSlug,
  isQrBrowserToolSlug,
  isQrGeneratorSlug,
  normalizeBarcode,
  parseBulkQrInput,
  parseBarcodeLabelRows,
  renderQrSvg,
  safeQrFilename,
  type BarcodeFormat,
  type BarcodeLabelRow,
  type ErrorCorrectionLevel,
  type Gs1Standard,
  type QrDesignOptions,
  type QrGeneratorSlug,
  type QrRenderResult,
  type QrToolSlug,
  type QrValues,
} from "@/lib/qr-processing";

const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
const textAreaClass = `${inputClass} font-mono leading-6`;
const primaryButtonClass = "rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";
const LABEL_FORMATS = ["code128", "ean13", "ean8", "upca"] as const satisfies readonly BarcodeFormat[];
const LABEL_SAMPLE = "Blue mug,TOOLCONV-MUG-001\nNotebook,TOOLCONV-NOTE-002\nDesk lamp,TOOLCONV-LAMP-003";
const BULK_QR_SAMPLE = "name,url\nHomepage,https://toolconv.com\nQR tools,https://toolconv.com/tools/url-qr-code-generator/\nDocs,https://example.com/docs";
const BULK_QR_DESIGN = { ...DEFAULT_QR_DESIGN, size: 512 };

const FIELD_LABELS: Record<string, { en: string; zh: string }> = {
  url: { en: "Website URL", zh: "网站 URL" },
  ssid: { en: "Network name", zh: "网络名称" },
  security: { en: "Security", zh: "安全类型" },
  password: { en: "Password", zh: "密码" },
  hidden: { en: "Hidden network", zh: "隐藏网络" },
  name: { en: "Full name", zh: "姓名" },
  phone: { en: "Phone", zh: "电话" },
  email: { en: "Email", zh: "邮箱" },
  organization: { en: "Organization", zh: "组织" },
  jobTitle: { en: "Job title", zh: "职位" },
  website: { en: "Website", zh: "网站" },
  address: { en: "Address", zh: "地址" },
  subject: { en: "Subject", zh: "主题" },
  body: { en: "Body", zh: "正文" },
  message: { en: "Message", zh: "短信内容" },
  eventTitle: { en: "Event title", zh: "事件标题" },
  start: { en: "Start", zh: "开始时间" },
  end: { en: "End", zh: "结束时间" },
  location: { en: "Location", zh: "地点" },
  description: { en: "Description", zh: "描述" },
  timezone: { en: "Timezone", zh: "时区" },
  allDay: { en: "All-day event", zh: "全天事件" },
  logo: { en: "Logo image", zh: "Logo 图片" },
};

function tr(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

function fieldLabel(locale: Locale, key: string): string {
  return locale === "zh" ? FIELD_LABELS[key]?.zh ?? key : FIELD_LABELS[key]?.en ?? key;
}

function ToolFrame({ title, intro, locale, children }: { title: string; intro: string; locale: Locale; children: React.ReactNode }) {
  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{intro}</p>
      </div>
      {children}
      <p className="mt-4 rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
        {tr(locale, "Privacy: QR and GS1 data is processed locally in this browser.", "隐私：二维码和 GS1 数据只在当前浏览器本地处理。")}
      </p>
    </section>
  );
}

function Field({ label, htmlFor, children, error }: { label: string; htmlFor?: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      {children}
      {error && <span role="alert" className="mt-2 block text-xs font-semibold text-red-700">{error}</span>}
    </label>
  );
}

function downloadText(content: string, filename: string, mimeType: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function QrContentFields({
  toolSlug,
  locale,
  values,
  update,
  fieldError,
  logoDataUrl,
  onLogo,
}: {
  toolSlug: QrGeneratorSlug;
  locale: Locale;
  values: QrValues;
  update: (key: string, value: string | boolean) => void;
  fieldError: (key: string) => string | undefined;
  logoDataUrl: string;
  onLogo: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const kind = QR_TOOL_DEFINITIONS[toolSlug].kind;
  const input = (key: string, type = "text", placeholder = "") => (
    <Field label={fieldLabel(locale, key)} htmlFor={`qr-${key}`} error={fieldError(key)}>
      <input id={`qr-${key}`} className={inputClass} type={type} value={String(values[key] ?? "")} placeholder={placeholder} onChange={(event) => update(key, event.target.value)} />
    </Field>
  );

  if (kind === "url" || kind === "logo") {
    return (
      <>
        {input("url", "url", "https://example.com")}
        {kind === "logo" && (
          <Field label={fieldLabel(locale, "logo")} htmlFor="qr-logo" error={fieldError("logo")}>
            <div className="flex flex-col gap-3 rounded border border-dashed border-slate-300 bg-white p-3">
              {logoDataUrl && <img src={logoDataUrl} alt={tr(locale, "Uploaded logo preview", "已上传 Logo 预览")} className="h-16 w-16 rounded object-contain" />}
              <input id="qr-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onLogo} className="text-sm text-slate-700" />
              <span className="text-xs text-slate-500">{tr(locale, "PNG, JPEG, WebP, or SVG under 2 MB.", "支持 2 MB 以内 PNG、JPEG、WebP 或 SVG。")}</span>
            </div>
          </Field>
        )}
      </>
    );
  }

  if (kind === "wifi") {
    return (
      <>
        {input("ssid")}
        <Field label={fieldLabel(locale, "security")} htmlFor="qr-security" error={fieldError("security")}>
          <select id="qr-security" className={inputClass} value={String(values.security ?? "WPA")} onChange={(event) => update("security", event.target.value)}>
            <option value="WPA">WPA/WPA2/WPA3</option>
            <option value="WEP">WEP</option>
            <option value="nopass">{tr(locale, "Open network", "开放网络")}</option>
          </select>
        </Field>
        {values.security !== "nopass" && input("password", "password")}
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={Boolean(values.hidden)} onChange={(event) => update("hidden", event.target.checked)} className="h-4 w-4 accent-teal-600" />
          {fieldLabel(locale, "hidden")}
        </label>
      </>
    );
  }

  if (kind === "vcard") {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {input("name")}
        {input("phone", "tel")}
        {input("email", "email")}
        {input("organization")}
        {input("jobTitle")}
        {input("website", "url")}
        <div className="md:col-span-2">{input("address")}</div>
      </div>
    );
  }

  if (kind === "email") {
    return (
      <>
        {input("email", "email")}
        {input("subject")}
        <Field label={fieldLabel(locale, "body")} htmlFor="qr-body">
          <textarea id="qr-body" rows={5} className={textAreaClass} value={String(values.body ?? "")} onChange={(event) => update("body", event.target.value)} />
        </Field>
      </>
    );
  }

  if (kind === "sms") {
    return (
      <>
        {input("phone", "tel")}
        <Field label={fieldLabel(locale, "message")} htmlFor="qr-message">
          <textarea id="qr-message" rows={5} className={textAreaClass} value={String(values.message ?? "")} onChange={(event) => update("message", event.target.value)} />
        </Field>
      </>
    );
  }

  if (kind === "phone") return <>{input("phone", "tel")}</>;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="md:col-span-2">{input("eventTitle")}</div>
      {input("start", values.allDay ? "date" : "datetime-local")}
      {input("end", values.allDay ? "date" : "datetime-local")}
      <div className="md:col-span-2">{input("location")}</div>
      <div className="md:col-span-2">
        <Field label={fieldLabel(locale, "description")} htmlFor="qr-description">
          <textarea id="qr-description" rows={4} className={textAreaClass} value={String(values.description ?? "")} onChange={(event) => update("description", event.target.value)} />
        </Field>
      </div>
      <div className="md:col-span-2">{input("timezone")}</div>
      <label className="flex items-center gap-2 text-sm font-semibold text-slate-700 md:col-span-2">
        <input type="checkbox" checked={Boolean(values.allDay)} onChange={(event) => update("allDay", event.target.checked)} className="h-4 w-4 accent-teal-600" />
        {fieldLabel(locale, "allDay")}
      </label>
    </div>
  );
}

function DesignControls({ locale, design, setDesign }: { locale: Locale; design: QrDesignOptions; setDesign: (value: QrDesignOptions) => void }) {
  const update = <K extends keyof QrDesignOptions>(key: K, value: QrDesignOptions[K]) => setDesign({ ...design, [key]: value });
  const styleLabels: Record<QrDesignOptions["dotStyle"], string> = {
    square: tr(locale, "Square", "方形"),
    rounded: tr(locale, "Rounded", "圆角"),
    dots: tr(locale, "Dots", "圆点"),
  };

  return (
    <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
      <p className="text-sm font-black text-slate-950">{tr(locale, "Design", "样式")}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label={tr(locale, "Foreground", "前景色")} htmlFor="qr-foreground">
          <input id="qr-foreground" type="color" className="h-10 w-full rounded border border-slate-300 bg-white p-1" value={design.foreground} onChange={(event) => update("foreground", event.target.value)} />
        </Field>
        <Field label={tr(locale, "Background", "背景色")} htmlFor="qr-background">
          <input id="qr-background" type="color" className="h-10 w-full rounded border border-slate-300 bg-white p-1" value={design.background} onChange={(event) => update("background", event.target.value)} />
        </Field>
      </div>
      <Field label={tr(locale, "Dot style", "码点样式")}>
        <div className="grid grid-cols-3 gap-2">
          {(["square", "rounded", "dots"] as const).map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => update("dotStyle", style)}
              className={`rounded border px-3 py-2 text-xs font-bold ${design.dotStyle === style ? "border-teal-500 bg-teal-50 text-teal-700" : "border-slate-300 bg-white text-slate-700"}`}
            >
              {styleLabels[style]}
            </button>
          ))}
        </div>
      </Field>
      <Field label={`${tr(locale, "Quiet zone", "静区")}: ${design.margin}`}>
        <input type="range" min={2} max={12} value={design.margin} onChange={(event) => update("margin", Number(event.target.value))} className="w-full accent-teal-600" />
      </Field>
      <Field label={tr(locale, "Error correction", "纠错级别")} htmlFor="qr-error-correction">
        <select id="qr-error-correction" className={inputClass} value={design.errorCorrectionLevel} onChange={(event) => update("errorCorrectionLevel", event.target.value as ErrorCorrectionLevel)}>
          <option value="L">L · 7%</option>
          <option value="M">M · 15%</option>
          <option value="Q">Q · 25%</option>
          <option value="H">H · 30%</option>
        </select>
      </Field>
    </div>
  );
}

function QrGeneratorTool({ toolSlug, locale }: { toolSlug: QrGeneratorSlug; locale: Locale }) {
  const definition = QR_TOOL_DEFINITIONS[toolSlug];
  const [values, setValues] = useState<QrValues>(() => defaultQrValues(toolSlug));
  const [design, setDesign] = useState<QrDesignOptions>(DEFAULT_QR_DESIGN);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [result, setResult] = useState<QrRenderResult | null>(null);
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setResult(renderQrSvg(toolSlug, values, design, toolSlug === "qr-code-with-logo" ? logoDataUrl : ""));
        setError(null);
      } catch (reason) {
        const fallback = tr(locale, "Unable to create this QR code.", "无法生成这个二维码。");
        setResult(null);
        const field = reason && typeof reason === "object" && "field" in reason ? (reason as { field?: unknown }).field : undefined;
        setError({ field: typeof field === "string" ? field : "payload", message: localizeToolError(locale, reason, fallback) });
      }
    }, 120);

    return () => window.clearTimeout(timer);
  }, [design, locale, logoDataUrl, toolSlug, values]);

  const update = useCallback((key: string, value: string | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setCopied(false);
  }, []);

  const fieldError = useCallback((key: string) => error?.field === key ? error.message : undefined, [error]);

  const reset = useCallback(() => {
    setValues(defaultQrValues(toolSlug));
    setDesign(DEFAULT_QR_DESIGN);
    setLogoDataUrl("");
    setCopied(false);
  }, [toolSlug]);

  const handleLogo = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 2 * 1024 * 1024) {
      setError({ field: "logo", message: tr(locale, "Choose an image under 2 MB.", "请选择 2 MB 以内的图片。") });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setLogoDataUrl(String(reader.result));
      setError(null);
    };
    reader.onerror = () => setError({ field: "logo", message: tr(locale, "The logo could not be read.", "无法读取 Logo。") });
    reader.readAsDataURL(file);
  }, [locale]);

  const copyPayload = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.payload);
    setCopied(true);
  }, [result]);

  return (
    <ToolFrame
      title={locale === "zh" ? definition.title.zh : definition.title.en}
      intro={tr(locale, "Generate a static QR code locally with SVG preview and download.", "在本地生成静态二维码，支持 SVG 预览和下载。")}
      locale={locale}
    >
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4">
          <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-black text-slate-950">{tr(locale, "Content", "内容")}</p>
              <button type="button" onClick={reset} className={secondaryButtonClass}>{tr(locale, "Load sample", "填入示例")}</button>
            </div>
            <QrContentFields toolSlug={toolSlug} locale={locale} values={values} update={update} fieldError={fieldError} logoDataUrl={logoDataUrl} onLogo={handleLogo} />
            {error?.field === "payload" && <p role="alert" className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error.message}</p>}
          </div>
          <DesignControls locale={locale} design={design} setDesign={setDesign} />
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Preview", "预览")}</p>
          <div className="grid grid-cols-1 aspect-square place-items-center rounded border border-slate-200 bg-slate-50 p-4">
            {result ? (
              <img src={result.dataUrl} alt={tr(locale, "Generated QR code", "生成的二维码")} className="h-full w-full object-contain" />
            ) : (
              <p role={error ? "alert" : undefined} className="text-center text-sm text-slate-500">{error?.message ?? tr(locale, "Add valid content to create a QR code.", "填写有效内容后即可生成二维码。")}</p>
            )}
          </div>
          {result && (
            <>
              <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                {result.moduleCount} x {result.moduleCount} {tr(locale, "modules", "模块")}
              </div>
              {result.warnings.map((warning) => (
                <p key={warning} className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">{localizeToolText(locale, warning)}</p>
              ))}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button type="button" className={primaryButtonClass} onClick={() => downloadText(result.svg, `${toolSlug}.svg`, "image/svg+xml")}>
                  {tr(locale, "Download SVG", "下载 SVG")}
                </button>
                <button type="button" className={secondaryButtonClass} onClick={copyPayload}>
                  {copied ? tr(locale, "Copied", "已复制") : tr(locale, "Copy payload", "复制内容")}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}

function BulkQrTool({ locale }: { locale: Locale }) {
  const [input, setInput] = useState(BULK_QR_SAMPLE);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [previews, setPreviews] = useState<Array<{ name: string; src: string }>>([]);
  const cancelRef = useRef(false);

  const rows = useMemo(() => parseBulkQrInput(input), [input]);
  const validRows = useMemo(() => rows.filter((row) => row.valid), [rows]);
  const invalidRows = useMemo(() => rows.filter((row) => !row.valid), [rows]);

  const generate = useCallback(async () => {
    if (!validRows.length || busy) return;
    setBusy(true);
    setProgress(0);
    setMessage("");
    setPreviews([]);
    cancelRef.current = false;

    try {
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      const nextPreviews: Array<{ name: string; src: string }> = [];

      for (let index = 0; index < validRows.length; index += 1) {
        if (cancelRef.current) {
          setMessage(tr(locale, "Batch cancelled. No partial ZIP was downloaded.", "批量任务已取消，未下载不完整 ZIP。"));
          return;
        }

        const row = validRows[index];
        const result = renderQrSvg("url-qr-code-generator", { url: row.url }, BULK_QR_DESIGN);
        zip.file(safeQrFilename(row.name, index, "svg"), result.svg);
        if (index < 8) nextPreviews.push({ name: row.name, src: result.dataUrl });
        setProgress(Math.round(((index + 1) / validRows.length) * 85));
        if (index % 4 === 3) await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
      }

      const manifest = ["name,url", ...validRows.map((row) => `"${row.name.replace(/"/g, "\"\"")}","${row.url.replace(/"/g, "\"\"")}"`)].join("\n");
      zip.file("manifest.csv", manifest);
      const blob = await zip.generateAsync(
        { type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 } },
        (metadata) => setProgress(85 + Math.round(metadata.percent * 0.15))
      );
      if (cancelRef.current) return;

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "toolconv-qr-batch.zip";
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
      setPreviews(nextPreviews);
      setMessage(`${validRows.length} ${tr(locale, "QR codes downloaded as ZIP.", "个二维码已打包下载。")}`);
      setProgress(100);
    } catch {
      setMessage(tr(locale, "Batch generation failed.", "批量生成失败。"));
    } finally {
      setBusy(false);
    }
  }, [busy, locale, validRows]);

  return (
    <ToolFrame
      title={tr(locale, "Bulk QR Code Generator", "批量二维码生成器")}
      intro={tr(locale, "Create up to 100 static URL QR codes in a local ZIP package.", "在本地一次生成最多 100 个 URL 静态二维码 ZIP 包。")}
      locale={locale}
    >
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "URLs or CSV", "URL 或 CSV")} htmlFor="bulk-qr-input">
            <textarea id="bulk-qr-input" rows={13} className={textAreaClass} value={input} onChange={(event) => setInput(event.target.value)} spellCheck={false} />
          </Field>
          <p className="text-xs leading-5 text-slate-500">
            {tr(locale, "Use plain URLs or name,url CSV rows. Header is optional. ZIP files are generated locally.", "支持纯 URL 或 name,url CSV；表头可选；ZIP 完全在浏览器本地生成。")}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm font-bold text-emerald-800">
              {validRows.length} {tr(locale, "valid", "有效")}
            </div>
            <div className={`rounded border px-3 py-2 text-sm font-bold ${invalidRows.length ? "border-red-200 bg-red-50 text-red-700" : "border-slate-200 bg-white text-slate-600"}`}>
              {invalidRows.length} {tr(locale, "invalid", "无效")}
            </div>
          </div>
          {invalidRows.length > 0 && (
            <div className="space-y-1 rounded border border-red-200 bg-red-50 px-3 py-2 text-xs leading-5 text-red-700">
              {invalidRows.slice(0, 8).map((row) => (
                <p key={`${row.line}-${row.url}`}>{tr(locale, "Line", "第")} {row.line}{locale === "zh" ? " 行" : ""}: {localizeToolText(locale, row.error ?? "")}</p>
              ))}
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} disabled={!validRows.length || busy} onClick={() => void generate()}>
              {busy ? tr(locale, "Generating...", "正在生成...") : tr(locale, "Generate ZIP", "生成 ZIP")}
            </button>
            {busy && <button type="button" className={secondaryButtonClass} onClick={() => { cancelRef.current = true; }}>{tr(locale, "Cancel", "取消")}</button>}
            <button type="button" className={secondaryButtonClass} disabled={busy} onClick={() => setInput(BULK_QR_SAMPLE)}>{tr(locale, "Load sample", "加载示例")}</button>
          </div>
          {busy && (
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-xs font-bold text-slate-600">
              <progress max={100} value={progress} className="h-3 w-full accent-teal-600" />
              <span>{progress}%</span>
            </div>
          )}
          {message && <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{message}</p>}
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Batch preview", "批量预览")}</p>
          {previews.length ? (
            <div className="grid grid-cols-2 gap-3">
              {previews.map((item) => (
                <figure key={`${item.name}-${item.src}`} className="m-0 rounded border border-slate-200 bg-white p-3">
                  <img src={item.src} alt={`${item.name} QR`} className="block w-full" />
                  <figcaption className="mt-2 truncate text-xs font-semibold text-slate-600">{item.name}</figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 min-h-[300px] place-items-center rounded border border-dashed border-slate-300 bg-slate-50 px-4 text-center text-sm text-slate-500">
              <p><strong className="block text-slate-700">{validRows.length} {tr(locale, "codes ready", "个二维码待生成")}</strong>{tr(locale, "Generate the ZIP to see the first eight previews.", "生成 ZIP 后可查看前 8 个预览。")}</p>
            </div>
          )}
        </div>
      </div>
    </ToolFrame>
  );
}

function ScannerTool({ locale }: { locale: Locale }) {
  const [result, setResult] = useState("");
  const [status, setStatus] = useState<"idle" | "reading" | "camera" | "error">("idle");
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsRef = useRef<IScannerControls | null>(null);

  const stopCamera = useCallback((nextMessage?: string) => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setStatus("idle");
    if (nextMessage) setMessage(nextMessage);
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden && controlsRef.current) stopCamera(tr(locale, "Camera stopped when the page was hidden.", "页面进入后台，摄像头已停止。"));
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      controlsRef.current?.stop();
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    };
  }, [locale, preview, stopCamera]);

  const decodeFile = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024) {
      setStatus("error");
      setMessage(tr(locale, "Choose an image under 20 MB.", "请选择小于 20 MB 的图片。"));
      return;
    }

    controlsRef.current?.stop();
    setStatus("reading");
    setMessage("");
    setResult("");
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    const url = URL.createObjectURL(file);
    setPreview(url);

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const decoded = await new BrowserQRCodeReader().decodeFromImageUrl(url);
      setResult(decoded.getText());
      setStatus("idle");
    } catch {
      setStatus("error");
      setMessage(tr(locale, "No readable QR code was found in this image.", "图片中没有识别到可读取的二维码。"));
    }
  }, [locale, preview]);

  const startCamera = useCallback(async () => {
    if (!videoRef.current) return;
    controlsRef.current?.stop();
    setStatus("camera");
    setMessage(tr(locale, "Point the camera at a QR code.", "将摄像头对准二维码。"));
    setPreview("");
    setResult("");

    try {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      const reader = new BrowserQRCodeReader();
      controlsRef.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (decoded) => {
        if (!decoded) return;
        setResult(decoded.getText());
        setMessage(tr(locale, "QR code decoded. Camera stopped.", "二维码已识别，摄像头已停止。"));
        setStatus("idle");
        controlsRef.current?.stop();
        controlsRef.current = null;
      });
    } catch (reason) {
      setStatus("error");
      setMessage(reason instanceof Error && reason.name === "NotAllowedError"
        ? tr(locale, "Camera permission was denied. You can still upload an image.", "摄像头权限被拒绝，你仍可上传图片。")
        : tr(locale, "The camera could not be started on this device.", "当前设备无法启动摄像头。"));
    }
  }, [locale]);

  const clear = useCallback(() => {
    stopCamera();
    if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    setPreview("");
    setResult("");
    setMessage("");
  }, [preview, stopCamera]);

  const kind = result ? classifyQrPayload(result) : null;
  let safeUrl = "";
  if (kind?.kind === "url") {
    try {
      const parsed = new URL(result);
      if (["http:", "https:"].includes(parsed.protocol)) safeUrl = parsed.toString();
    } catch {
      safeUrl = "";
    }
  }

  return (
    <ToolFrame
      title={tr(locale, "QR Code Scanner", "二维码扫描器")}
      intro={tr(locale, "Decode QR codes from images, pasted screenshots, drag-and-drop files, or camera.", "从图片、粘贴截图、拖放文件或摄像头本地解码二维码。")}
      locale={locale}
    >
      <section
        className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]"
        onPaste={(event) => {
          const file = Array.from(event.clipboardData.files).find((item) => item.type.startsWith("image/"));
          if (file) {
            event.preventDefault();
            void decodeFile(file);
          }
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          const file = Array.from(event.dataTransfer.files).find((item) => item.type.startsWith("image/"));
          if (file) void decodeFile(file);
        }}
      >
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <Field label={tr(locale, "QR image", "二维码图片")} htmlFor="scanner-file">
            <div className="rounded border border-dashed border-slate-300 bg-white p-4 text-center">
              <input id="scanner-file" type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (file) void decodeFile(file); }} className="w-full text-sm text-slate-700" />
              <p className="mt-2 text-xs leading-5 text-slate-500">{tr(locale, "PNG, JPEG, WebP, or pasted screenshot up to 20 MB.", "支持 20 MB 以内 PNG、JPEG、WebP 或粘贴截图。")}</p>
            </div>
          </Field>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={primaryButtonClass} onClick={() => void startCamera()} disabled={status === "camera"}>
              {tr(locale, "Start camera", "启动摄像头")}
            </button>
            {status === "camera" && <button type="button" className={secondaryButtonClass} onClick={() => stopCamera(tr(locale, "Camera stopped.", "摄像头已停止。"))}>{tr(locale, "Stop", "停止")}</button>}
            <button type="button" className={secondaryButtonClass} onClick={clear}>{tr(locale, "Clear", "清空")}</button>
          </div>
          {message && (
            <p role={status === "error" ? "alert" : "status"} className={`rounded border px-3 py-2 text-sm font-semibold ${status === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-teal-200 bg-teal-50 text-teal-800"}`}>
              {message}
            </p>
          )}
        </div>

        <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Scan result", "扫描结果")}</p>
          <div className="grid grid-cols-1 min-h-[260px] place-items-center overflow-hidden rounded border border-slate-200 bg-slate-50 p-4">
            {status === "camera" ? (
              <video ref={videoRef} muted playsInline className="max-h-[360px] w-full rounded bg-slate-950" />
            ) : preview ? (
              <img src={preview} alt={tr(locale, "Selected image preview", "所选图片预览")} className="max-h-[360px] max-w-full object-contain" />
            ) : (
              <p className="text-center text-sm text-slate-500">{tr(locale, "Your decoded result will appear here.", "解码结果会显示在这里。")}</p>
            )}
          </div>
          {status === "reading" && <p className="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-sm font-semibold text-teal-800">{tr(locale, "Reading image...", "正在读取图片...")}</p>}
          {result && (
            <div className="rounded border border-slate-200 bg-slate-50 p-4">
              <div className="mb-2 flex items-center justify-between gap-3">
                <span className="text-xs font-bold uppercase text-teal-700">{kind?.label}</span>
                <span className="text-xs font-bold text-emerald-700">{tr(locale, "Decoded", "已解码")}</span>
              </div>
              <pre className="max-h-[260px] overflow-auto whitespace-pre-wrap break-words rounded bg-white p-3 text-xs leading-5 text-slate-800">{result}</pre>
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={secondaryButtonClass} onClick={() => void navigator.clipboard?.writeText(result)}>{tr(locale, "Copy", "复制")}</button>
                {safeUrl && <a className={primaryButtonClass} href={safeUrl} target="_blank" rel="noopener noreferrer">{tr(locale, "Open link", "打开链接")}</a>}
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                {tr(locale, "Links are never opened automatically. Review the destination before continuing.", "链接不会自动打开，请先检查目标地址再继续。")}
              </p>
            </div>
          )}
        </div>
      </section>
    </ToolFrame>
  );
}

function downloadDataUrl(dataUrl: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

function BarcodeTool({ locale }: { locale: Locale }) {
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
        setError(localizeToolError(locale, reason, tr(locale, "Unable to render barcode.", "无法渲染条码。")));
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
      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_420px]">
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
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
          <div className="grid grid-cols-1 min-h-[260px] place-items-center overflow-auto rounded border border-slate-200 bg-white p-4">
            {!normalized && <p className="text-center text-sm text-slate-500">{tr(locale, "Enter valid data to generate a barcode.", "输入有效数据后即可生成条码。")}</p>}
            <canvas ref={canvasRef} aria-label={tr(locale, "Generated barcode preview", "生成的条码预览")} />
          </div>
          {normalized && (
            <>
              <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                <span className="font-bold">{tr(locale, "Encoded value", "编码值")}: </span>
                <code>{normalized}</code>
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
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

function PrintableLabelsTool({ locale }: { locale: Locale }) {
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
      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-[390px_minmax(0,1fr)]">
        <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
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
                <p key={row.line}>{tr(locale, "Line", "第")} {row.line}{locale === "zh" ? " 行" : ""}: {localizeToolText(locale, row.error ?? "")}</p>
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
            className="mx-auto grid grid-cols-1 content-start gap-[3mm] bg-white p-[10mm] text-slate-950 shadow-sm"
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

export default function QrToolWorkspace({ toolSlug, locale }: { toolSlug: QrToolSlug; locale: Locale }) {
  if (isQrGeneratorSlug(toolSlug)) return <QrGeneratorTool toolSlug={toolSlug} locale={locale} />;
  if (isQrBrowserToolSlug(toolSlug)) {
    if (toolSlug === "bulk-qr-code-generator") return <BulkQrTool locale={locale} />;
    return <ScannerTool locale={locale} />;
  }
  if (isBarcodeToolSlug(toolSlug)) {
    if (toolSlug === "barcode-generator") return <BarcodeTool locale={locale} />;
    return <PrintableLabelsTool locale={locale} />;
  }
  return <Gs1Tool locale={locale} />;
}

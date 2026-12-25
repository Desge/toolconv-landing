"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/locale";
import {
  DEFAULT_QR_DESIGN,
  QR_PNG_SIZES,
  QR_TOOL_DEFINITIONS,
  defaultQrValues,
  qrSvgToPngBlob,
  renderQrSvg,
  type ErrorCorrectionLevel,
  type QrDesignOptions,
  type QrGeneratorSlug,
  type QrPngSize,
  type QrRenderResult,
  type QrValues,
} from "@/lib/qr-processing";
import {
  Field,
  ToolFrame,
  downloadText,
  fieldLabel,
  inputClass,
  primaryButtonClass,
  secondaryButtonClass,
  textAreaClass,
  tr,
} from "./shared";

function QrContentFields({
  toolSlug,
  locale,
  values,
  update,
  fieldError,
  logoDataUrl,
  onLogo,
  showPassword,
  onTogglePassword,
}: {
  toolSlug: QrGeneratorSlug;
  locale: Locale;
  values: QrValues;
  update: (key: string, value: string | boolean) => void;
  fieldError: (key: string) => string | undefined;
  logoDataUrl: string;
  onLogo: (event: React.ChangeEvent<HTMLInputElement>) => void;
  showPassword: boolean;
  onTogglePassword: () => void;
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
              <input id="qr-logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={onLogo} className="w-full min-w-0 text-sm text-slate-700" />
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
        {values.security !== "nopass" && (
          <Field label={fieldLabel(locale, "password")} htmlFor="qr-password" error={fieldError("password")}>
            <div className="flex gap-2">
              <input
                id="qr-password"
                className={inputClass}
                type={showPassword ? "text" : "password"}
                value={String(values.password ?? "")}
                onChange={(event) => update("password", event.target.value)}
              />
              <button
                type="button"
                aria-pressed={showPassword}
                onClick={onTogglePassword}
                className="shrink-0 rounded border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700"
              >
                {showPassword ? tr(locale, "Hide", "隐藏") : tr(locale, "Show", "显示")}
              </button>
            </div>
          </Field>
        )}
        <label className="flex items-center gap-2 text-sm font-semibold text-slate-700">
          <input type="checkbox" checked={Boolean(values.hidden)} onChange={(event) => update("hidden", event.target.checked)} className="h-4 w-4 accent-teal-600" />
          {fieldLabel(locale, "hidden")}
        </label>
      </>
    );
  }

  if (kind === "vcard") {
    return (
      <div className="grid gap-4 md:grid-cols-2">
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
    <div className="grid gap-4 md:grid-cols-2">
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

function DesignControls({
  locale,
  design,
  setDesign,
  hasLogo,
}: {
  locale: Locale;
  design: QrDesignOptions;
  setDesign: (value: QrDesignOptions) => void;
  hasLogo: boolean;
}) {
  const update = <K extends keyof QrDesignOptions>(key: K, value: QrDesignOptions[K]) => setDesign({ ...design, [key]: value });
  const styleLabels: Record<QrDesignOptions["dotStyle"], string> = {
    square: tr(locale, "Square", "方形"),
    rounded: tr(locale, "Rounded", "圆角"),
    dots: tr(locale, "Dots", "圆点"),
  };

  return (
    <div className="space-y-4 rounded border border-slate-200 bg-white p-4">
      <p className="text-sm font-black text-slate-950">{tr(locale, "Design", "样式")}</p>
      <div className="grid gap-3 sm:grid-cols-2">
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
        {hasLogo && design.errorCorrectionLevel !== "H" ? (
          <p role="alert" className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-semibold leading-5 text-amber-900">
            {tr(
              locale,
              "Logo overlay with error correction below H (30%) increases scan failure risk. Switching back to H is recommended.",
              "带 Logo 时纠错级别低于 H（30%）会增加扫码失败风险，建议改回 H 级。",
            )}
          </p>
        ) : null}
      </Field>
    </div>
  );
}

export default function QrGeneratorTool({ toolSlug, locale }: { toolSlug: QrGeneratorSlug; locale: Locale }) {
  const definition = QR_TOOL_DEFINITIONS[toolSlug];
  const [values, setValues] = useState<QrValues>(() => defaultQrValues(toolSlug));
  const [design, setDesign] = useState<QrDesignOptions>(DEFAULT_QR_DESIGN);
  const [logoDataUrl, setLogoDataUrl] = useState("");
  const [result, setResult] = useState<QrRenderResult | null>(null);
  const [error, setError] = useState<{ field: string; message: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [pngSize, setPngSize] = useState<QrPngSize>(1024);
  const [isExportingPng, setIsExportingPng] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setResult(renderQrSvg(toolSlug, values, design, toolSlug === "qr-code-with-logo" ? logoDataUrl : ""));
        setError(null);
      } catch (reason) {
        const next = reason instanceof Error ? reason : new Error(tr(locale, "Unable to create this QR code.", "无法生成这个二维码。"));
        setResult(null);
        const field = (next as { field?: unknown }).field;
        setError({ field: typeof field === "string" ? field : "payload", message: next.message });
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
      // 上传 Logo 后自动升级纠错级别到 H（30%），降低中心遮挡导致的扫码失败率。
      setDesign((current) => ({ ...current, errorCorrectionLevel: "H" }));
      setError(null);
    };
    reader.onerror = () => setError({ field: "logo", message: tr(locale, "The logo could not be read.", "无法读取 Logo。") });
    reader.readAsDataURL(file);
  }, [locale]);

  const downloadPng = useCallback(async () => {
    if (!result || isExportingPng) return;
    setIsExportingPng(true);
    try {
      const blob = await qrSvgToPngBlob(result.svg, pngSize);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${toolSlug}-${pngSize}px.png`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      window.setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch {
      setError({ field: "payload", message: tr(locale, "PNG export failed. Try downloading SVG instead.", "PNG 导出失败，可尝试改用 SVG 下载。") });
    } finally {
      setIsExportingPng(false);
    }
  }, [isExportingPng, locale, pngSize, result, toolSlug]);

  const copyPayload = useCallback(async () => {
    if (!result) return;
    await navigator.clipboard?.writeText(result.payload);
    setCopied(true);
  }, [result]);

  return (
    <ToolFrame
      title={locale === "zh" ? definition.title.zh : definition.title.en}
      intro={tr(locale, "Generate a static QR code locally with SVG and PNG preview and download.", "在本地生成静态二维码，支持 SVG / PNG 预览与下载。")}
      locale={locale}
    >
      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-4">
          <div className="space-y-4 rounded border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-black text-slate-950">{tr(locale, "Content", "内容")}</p>
              <button type="button" onClick={reset} className={secondaryButtonClass}>{tr(locale, "Load sample", "填入示例")}</button>
            </div>
            <QrContentFields
              toolSlug={toolSlug}
              locale={locale}
              values={values}
              update={update}
              fieldError={fieldError}
              logoDataUrl={logoDataUrl}
              onLogo={handleLogo}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword((current) => !current)}
            />
            {error?.field === "payload" && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm font-semibold text-red-700">{error.message}</p>}
          </div>
          <DesignControls locale={locale} design={design} setDesign={setDesign} hasLogo={toolSlug === "qr-code-with-logo" && Boolean(logoDataUrl)} />
        </div>

        <div className="min-w-0 space-y-4 rounded border border-slate-200 bg-white p-4">
          <p className="text-sm font-black text-slate-950">{tr(locale, "Preview", "预览")}</p>
          <div className="grid aspect-square place-items-center rounded border border-slate-200 bg-slate-50 p-4">
            {result ? (
              <img src={result.dataUrl} alt={tr(locale, "Generated QR code", "生成的二维码")} className="h-full w-full object-contain" />
            ) : (
              <p className="text-center text-sm text-slate-500">{error?.message ?? tr(locale, "Add valid content to create a QR code.", "填写有效内容后即可生成二维码。")}</p>
            )}
          </div>
          {result && (
            <>
              <div className="rounded border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-600">
                {result.moduleCount} x {result.moduleCount} {tr(locale, "modules", "模块")}
              </div>
              {result.warnings.map((warning) => (
                <p key={warning} className="rounded border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-5 text-amber-800">{warning}</p>
              ))}
              <div className="space-y-3">
                <div>
                  <p className="mb-2 text-xs font-bold text-slate-600">{tr(locale, "PNG resolution", "PNG 导出尺寸")}</p>
                  <div className="grid grid-cols-3 gap-2">
                    {QR_PNG_SIZES.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setPngSize(size)}
                        className={`rounded border px-2 py-1.5 text-xs font-bold ${pngSize === size ? "border-teal-600 bg-teal-50 text-teal-700" : "border-slate-300 bg-white text-slate-700 hover:border-teal-300"}`}
                      >
                        {size}px
                      </button>
                    ))}
                  </div>
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <button type="button" className={primaryButtonClass} disabled={isExportingPng} onClick={() => void downloadPng()}>
                    {isExportingPng ? tr(locale, "Rendering PNG...", "正在生成 PNG...") : tr(locale, `Download PNG (${pngSize}px)`, `下载 PNG (${pngSize}px)`)}
                  </button>
                  <button type="button" className={secondaryButtonClass} onClick={() => downloadText(result.svg, `${toolSlug}.svg`, "image/svg+xml")}>
                    {tr(locale, "Download SVG", "下载 SVG")}
                  </button>
                </div>
                <button type="button" className={`${secondaryButtonClass} w-full`} onClick={copyPayload}>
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

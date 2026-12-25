"use client";

import type { Locale } from "@/lib/locale";

export const inputClass = "w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800 focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-100";
export const textAreaClass = `${inputClass} font-mono leading-6`;
export const primaryButtonClass = "rounded bg-teal-700 px-4 py-3 text-sm font-black text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60";
export const secondaryButtonClass = "rounded border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:border-teal-300 hover:text-teal-700";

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

export function tr(locale: Locale, en: string, zh: string): string {
  return locale === "zh" ? zh : en;
}

export function fieldLabel(locale: Locale, key: string): string {
  return locale === "zh" ? FIELD_LABELS[key]?.zh ?? key : FIELD_LABELS[key]?.en ?? key;
}

export function ToolFrame({ title, intro, locale, children }: { title: string; intro: string; locale: Locale; children: React.ReactNode }) {
  return (
    <section id="tool-workspace" className="mt-5 rounded border border-teal-200 bg-white p-5 shadow-sm md:p-6">
      <div className="border-b border-slate-200 pb-4">
        <p className="text-sm font-bold uppercase tracking-wide text-teal-700">
          {tr(locale, "Runs in your browser", "浏览器本地运行")}
        </p>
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

export function Field({ label, htmlFor, children, error }: { label: string; htmlFor?: string; children: React.ReactNode; error?: string }) {
  return (
    <label className="block" htmlFor={htmlFor}>
      <span className="mb-2 block text-sm font-bold text-slate-700">{label}</span>
      {children}
      {error && <span className="mt-2 block text-xs font-semibold text-red-700">{error}</span>}
    </label>
  );
}

export function downloadText(content: string, filename: string, mimeType: string) {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

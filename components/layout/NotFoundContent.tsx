"use client";

import Link from "@/components/common/AppLink";
import { useEffect, useState } from "react";
import {
  DEFAULT_LOCALE,
  getLocaleFromPath,
  localizedPath,
  type Locale,
} from "@/lib/locale";

/**
 * 404 页面内容（客户端组件）。
 * 从当前 URL 路径提取 locale 前缀，回退到 cookie，再回退到默认语言，
 * 确保 /zh 下不存在路径显示中文，/ 下显示英文。
 */
export function NotFoundContent() {
  const [locale, setLocale] = useState<Locale>(DEFAULT_LOCALE);

  useEffect(() => {
    const fromPath = getLocaleFromPath(window.location.pathname);
    if (fromPath) {
      setLocale(fromPath);
      return;
    }
    const ck = document.cookie.match(/locale=(en|zh)/)?.[1] as Locale | undefined;
    if (ck) setLocale(ck);
  }, []);

  const isZh = locale === "zh";
  const copy = isZh
    ? {
        h1: "页面未找到",
        p: "您访问的页面不存在或可能已被移动。",
        home: "返回首页",
      }
    : {
        h1: "Page Not Found",
        p: "The page you are looking for does not exist or may have been moved.",
        home: "Go Home",
      };

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <p className="mb-4 text-sm font-black uppercase tracking-wide text-teal-700">404</p>
      <h1 className="mb-2 text-2xl font-black text-slate-950">{copy.h1}</h1>
      <p className="mb-6 text-slate-600">{copy.p}</p>
      <Link
        href={localizedPath(locale)}
        className="rounded bg-teal-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-teal-800"
      >
        {copy.home}
      </Link>
    </div>
  );
}

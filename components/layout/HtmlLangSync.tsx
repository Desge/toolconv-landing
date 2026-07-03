"use client";

import { useEffect } from "react";
import type { Locale } from "@/lib/locale";

// 根 <html lang> 在静态根布局中固定为 en，无法读取 [locale] 参数而不破坏 SSG。
// 中文子树在客户端同步 documentElement.lang，保证屏幕阅读器和语言检测正确。
export default function HtmlLangSync({ locale }: { locale: Locale }) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  return null;
}

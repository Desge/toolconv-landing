"use client";

import { useEffect, useRef, useState } from "react";
import Link from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { LOCALES, LOCALE_NAMES, localizedPath, switchLocalePath } from "@/lib/locale";
import { CATEGORIES } from "@/data/categories";

export default function Navbar({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "/";
  const [toolsOpen, setToolsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const toolsRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const toolsButtonRef = useRef<HTMLButtonElement>(null);
  const langButtonRef = useRef<HTMLButtonElement>(null);

  // 路由切换后收起菜单；中文路由组共用布局时 Navbar 会跨路由常驻。
  useEffect(() => {
    setToolsOpen(false);
    setLangOpen(false);
  }, [pathname]);

  // 点击菜单外部收起当前展开的菜单。
  useEffect(() => {
    if (!toolsOpen && !langOpen) return;
    function handlePointerDown(event: PointerEvent) {
      const target = event.target as Node;
      if (toolsOpen && toolsRef.current && !toolsRef.current.contains(target)) setToolsOpen(false);
      if (langOpen && langRef.current && !langRef.current.contains(target)) setLangOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [toolsOpen, langOpen]);

  // 按 Escape 收起菜单并把焦点归还到触发按钮。
  useEffect(() => {
    if (!toolsOpen && !langOpen) return;
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (toolsOpen) {
        setToolsOpen(false);
        toolsButtonRef.current?.focus();
      }
      if (langOpen) {
        setLangOpen(false);
        langButtonRef.current?.focus();
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [toolsOpen, langOpen]);

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href={localizedPath(locale)} className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-950">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-teal-700 text-xs font-black text-white">
            TC
          </span>
          toolconv
        </Link>

        <div className="flex items-center gap-1">
          <div className="relative" ref={toolsRef}>
            <button
              ref={toolsButtonRef}
              id="nav-tools-button"
              type="button"
              aria-haspopup="true"
              aria-expanded={toolsOpen}
              aria-controls="nav-tools-menu"
              onClick={() => {
                setToolsOpen(!toolsOpen);
                setLangOpen(false);
              }}
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              {locale === "zh" ? "工具" : "Tools"}
            </button>
            {toolsOpen && (
              <div
                id="nav-tools-menu"
                className="fixed left-4 right-4 top-[57px] z-50 max-h-[calc(100vh-4.5rem)] overflow-y-auto rounded border border-slate-200 bg-white p-3 shadow-xl sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-1 sm:max-h-none sm:w-72 sm:overflow-visible"
              >
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {locale === "zh" ? "按分类浏览" : "Browse by Category"}
                </p>
                <div className="grid grid-cols-1 gap-1">
                  {CATEGORIES.map((cat) => (
                    <Link
                      key={cat.key}
                      href={localizedPath(locale, `/categories/${cat.key}/`)}
                      onClick={() => setToolsOpen(false)}
                      className="flex items-center gap-2 rounded px-2 py-1.5 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700"
                    >
                      <span className="flex h-6 w-8 shrink-0 items-center justify-center rounded bg-slate-100 text-[10px] font-black uppercase text-slate-600">
                        {cat.key.slice(0, 2)}
                      </span>
                      <span>{cat.name[locale]}</span>
                    </Link>
                  ))}
                </div>
                <div className="mt-2 border-t border-slate-200 pt-2">
                  <Link
                    href={localizedPath(locale, "/tools/")}
                    onClick={() => setToolsOpen(false)}
                    className="block rounded px-2 py-1.5 text-sm font-semibold text-teal-700 hover:bg-teal-50"
                  >
                    {locale === "zh" ? "浏览全部工具" : "All Tools"}
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            href={localizedPath(locale, "/au/")}
            onClick={() => setToolsOpen(false)}
            className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            {locale === "zh" ? "澳洲税务" : "AU Tax"}
          </Link>

          <div className="relative" ref={langRef}>
            <button
              ref={langButtonRef}
              id="nav-language-button"
              type="button"
              aria-haspopup="true"
              aria-expanded={langOpen}
              aria-controls="nav-language-menu"
              aria-label={locale === "zh" ? `${locale.toUpperCase()}，切换语言` : `${locale.toUpperCase()}, switch language`}
              onClick={() => {
                setLangOpen(!langOpen);
                setToolsOpen(false);
              }}
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              {locale.toUpperCase()}
            </button>
            {langOpen && (
              <div
                id="nav-language-menu"
                className="fixed right-4 top-[57px] z-50 w-40 rounded border border-slate-200 bg-white p-1 shadow-xl sm:absolute sm:right-0 sm:top-full sm:mt-1 sm:w-32"
              >
                {LOCALES.map((targetLocale) => (
                  <Link
                    key={targetLocale}
                    href={switchLocalePath(pathname, targetLocale)}
                    onClick={() => setLangOpen(false)}
                    className={`block rounded px-3 py-1.5 text-sm ${
                      targetLocale === locale
                        ? "bg-teal-50 text-teal-700"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {LOCALE_NAMES[targetLocale]}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

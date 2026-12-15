"use client";

import { useState } from "react";
import Link from "@/components/common/AppLink";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/locale";
import { LOCALES, LOCALE_NAMES, localizedPath, switchLocalePath } from "@/lib/locale";
import { CATEGORIES } from "@/data/categories";

export default function Navbar({ locale }: { locale: Locale }) {
  const pathname = usePathname() || "/";
  const [toolsOpen, setToolsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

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
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setToolsOpen(!toolsOpen);
                setLangOpen(false);
              }}
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              {locale === "zh" ? "工具" : "Tools"}
            </button>
            {toolsOpen && (
              <div className="absolute right-0 top-full mt-1 w-72 rounded border border-slate-200 bg-white p-3 shadow-xl">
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
            className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            {locale === "zh" ? "澳洲税务" : "AU Tax"}
          </Link>

          <div className="relative">
            <button
              type="button"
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
              <div className="absolute right-0 top-full mt-1 w-32 rounded border border-slate-200 bg-white p-1 shadow-xl">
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

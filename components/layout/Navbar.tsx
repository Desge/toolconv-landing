"use client";

import { useState } from "react";
import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { LOCALES, LOCALE_NAMES } from "@/lib/locale";
import { CATEGORIES } from "@/data/categories";

export default function Navbar({ locale }: { locale: Locale }) {
  const [toolsOpen, setToolsOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-800 bg-gray-950/90 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        {/* Logo */}
        <Link href={`/${locale}/`} className="flex items-center gap-2 text-lg font-bold text-teal-400">
          🛠️ toolconv
        </Link>

        {/* Nav links */}
        <div className="flex items-center gap-1">
          {/* Tools dropdown */}
          <div className="relative">
            <button
              onClick={() => { setToolsOpen(!toolsOpen); setLangOpen(false); }}
              className="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              {locale === "zh" ? "工具" : "Tools"} ▾
            </button>
            {toolsOpen && (
              <div className="absolute right-0 top-full mt-1 w-64 rounded-lg border border-gray-700 bg-gray-900 p-3 shadow-xl">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-gray-500">
                  {locale === "zh" ? "按分类浏览" : "Browse by Category"}
                </p>
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.key}
                    href={`/${locale}/categories/${cat.key}/`}
                    onClick={() => setToolsOpen(false)}
                    className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-gray-300 hover:bg-gray-800 hover:text-white"
                  >
                    <span>{cat.icon}</span>
                    <span>{cat.name[locale]}</span>
                  </Link>
                ))}
                <div className="mt-2 border-t border-gray-700 pt-2">
                  <Link
                    href={`/${locale}/tools/`}
                    onClick={() => setToolsOpen(false)}
                    className="block rounded-md px-2 py-1.5 text-sm font-medium text-teal-400 hover:bg-gray-800"
                  >
                    {locale === "zh" ? "浏览全部工具 →" : "All Tools →"}
                  </Link>
                </div>
              </div>
            )}
          </div>

          {/* AU Tax */}
          <Link
            href={`/${locale}/au/`}
            className="rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-800 hover:text-white"
          >
            🇦🇺 {locale === "zh" ? "澳洲税务" : "AU Tax"}
          </Link>

          {/* Language switcher */}
          <div className="relative">
            <button
              onClick={() => { setLangOpen(!langOpen); setToolsOpen(false); }}
              className="rounded-md px-2 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white"
            >
              🌐
            </button>
            {langOpen && (
              <div className="absolute right-0 top-full mt-1 w-32 rounded-lg border border-gray-700 bg-gray-900 p-1 shadow-xl">
                {LOCALES.map((l) => (
                  <Link
                    key={l}
                    href={typeof window !== "undefined" ? window.location.pathname.replace(`/${locale}`, `/${l}`) : `/${l}/`}
                    onClick={() => setLangOpen(false)}
                    className={`block rounded-md px-3 py-1.5 text-sm ${l === locale ? "bg-gray-800 text-teal-400" : "text-gray-300 hover:bg-gray-800"}`}
                  >
                    {LOCALE_NAMES[l]}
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

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export interface NavLinkItem {
  href: string;
  label: string;
}

export interface NavToolGroup {
  label: string;
  items: NavLinkItem[];
}

interface NavbarProps {
  toolGroups: NavToolGroup[];
  guides: NavLinkItem[];
  compares: NavLinkItem[];
}

type MenuKey = "tools" | "guides" | "compare";

const linkClass =
  "flex min-h-11 items-center rounded px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700";

const menuButtonClass =
  "flex min-h-11 items-center rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950";

const topLinkClass =
  "flex min-h-11 items-center rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950";

export default function Navbar({ toolGroups, guides, compares }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const toggle = (menu: MenuKey) => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  useEffect(() => {
    if (!mobileOpen && !openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, openMenu]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
  };

  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link
          href="/"
          prefetch={false}
          onClick={closeAll}
          className="flex min-h-11 items-center gap-2 text-lg font-extrabold tracking-tight text-slate-950"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded bg-teal-700 text-xs font-black text-white">
            TC
          </span>
          toolconv
        </Link>

        {/* 桌面端导航：md 及以上显示 */}
        <div className="hidden items-center gap-1 md:flex">
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "tools"}
              aria-haspopup="menu"
              onClick={() => toggle("tools")}
              className={menuButtonClass}
            >
              Tools
            </button>
            {openMenu === "tools" && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 max-h-[75vh] w-[min(760px,calc(100vw-2rem))] overflow-y-auto rounded border border-slate-200 bg-white p-4 shadow-xl"
              >
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {toolGroups.map((group) => (
                    <div key={group.label}>
                      <p className="mb-1 px-2 text-xs font-bold uppercase tracking-wide text-slate-500">{group.label}</p>
                      <div className="grid gap-0.5">
                        {group.items.map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            prefetch={false}
                            role="menuitem"
                            onClick={closeAll}
                            className={linkClass}
                          >
                            {item.label}
                          </Link>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "guides"}
              aria-haspopup="menu"
              onClick={() => toggle("guides")}
              className={menuButtonClass}
            >
              Guides
            </button>
            {openMenu === "guides" && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 max-h-[75vh] w-72 overflow-y-auto rounded border border-slate-200 bg-white p-2 shadow-xl"
              >
                {guides.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    role="menuitem"
                    onClick={closeAll}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "compare"}
              aria-haspopup="menu"
              onClick={() => toggle("compare")}
              className={menuButtonClass}
            >
              Compare
            </button>
            {openMenu === "compare" && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 w-64 rounded border border-slate-200 bg-white p-2 shadow-xl"
              >
                {compares.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    prefetch={false}
                    role="menuitem"
                    onClick={closeAll}
                    className={linkClass}
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link href="/about/" prefetch={false} className={topLinkClass}>
            About
          </Link>
          <Link href="/contact/" prefetch={false} className={topLinkClass}>
            Contact
          </Link>
        </div>

        {/* 移动端：单按钮展开完整导航，避免小屏横向溢出和过窄点击区域 */}
        <button
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => {
            setOpenMenu(null);
            setMobileOpen((open) => !open);
          }}
          className="flex h-11 w-11 items-center justify-center rounded border border-slate-300 text-slate-700 md:hidden"
        >
          <span aria-hidden="true" className="text-xl leading-none">{mobileOpen ? "✕" : "☰"}</span>
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-nav-menu"
          className="absolute inset-x-0 top-full max-h-[calc(100vh-3.5rem)] overflow-y-auto border-b border-slate-200 bg-white px-4 pb-6 pt-3 shadow-xl md:hidden"
        >
          <p className="px-3 pb-1 pt-2 text-xs font-bold uppercase tracking-wide text-slate-500">Tools</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {toolGroups.map((group) => (
              <div key={group.label}>
                <p className="px-3 pb-1 text-xs font-bold uppercase tracking-wide text-slate-500">{group.label}</p>
                <div className="grid gap-1">
                  {group.items.map((item) => (
                    <Link key={item.href} href={item.href} prefetch={false} onClick={closeAll} className={linkClass}>
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="px-3 pb-1 pt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Guides</p>
          <div className="grid gap-1">
            {guides.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} onClick={closeAll} className={linkClass}>
                {item.label}
              </Link>
            ))}
          </div>

          <p className="px-3 pb-1 pt-4 text-xs font-bold uppercase tracking-wide text-slate-500">Compare</p>
          <div className="grid gap-1">
            {compares.map((item) => (
              <Link key={item.href} href={item.href} prefetch={false} onClick={closeAll} className={linkClass}>
                {item.label}
              </Link>
            ))}
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4">
            <Link href="/about/" prefetch={false} onClick={closeAll} className={`${topLinkClass} justify-center border border-slate-300`}>
              About
            </Link>
            <Link href="/contact/" prefetch={false} onClick={closeAll} className={`${topLinkClass} justify-center border border-slate-300`}>
              Contact
            </Link>
          </div>
        </div>
      )}
    </nav>
  );
}

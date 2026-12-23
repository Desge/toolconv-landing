"use client";

import { useState } from "react";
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

const linkClass = "block rounded px-3 py-2 text-sm text-slate-700 hover:bg-teal-50 hover:text-teal-700";

export default function Navbar({ toolGroups, guides, compares }: NavbarProps) {
  const [openMenu, setOpenMenu] = useState<"tools" | "guides" | "compare" | null>(null);

  const toggle = (menu: "tools" | "guides" | "compare") => {
    setOpenMenu((current) => (current === menu ? null : menu));
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-950">
          <span className="flex h-8 w-8 items-center justify-center rounded bg-teal-700 text-xs font-black text-white">
            TC
          </span>
          toolconv
        </Link>

        <div className="flex items-center gap-1">
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === "tools"}
              aria-haspopup="menu"
              onClick={() => toggle("tools")}
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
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
                          <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpenMenu(null)} className={linkClass}>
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
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              Guides
            </button>
            {openMenu === "guides" && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 w-72 rounded border border-slate-200 bg-white p-2 shadow-xl"
              >
                {guides.map((item) => (
                  <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpenMenu(null)} className={linkClass}>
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
              className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
            >
              Compare
            </button>
            {openMenu === "compare" && (
              <div
                role="menu"
                className="absolute right-0 top-full mt-1 w-64 rounded border border-slate-200 bg-white p-2 shadow-xl"
              >
                {compares.map((item) => (
                  <Link key={item.href} href={item.href} role="menuitem" onClick={() => setOpenMenu(null)} className={linkClass}>
                    {item.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            href="/about/"
            className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            About
          </Link>
          <Link
            href="/contact/"
            className="rounded px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 hover:text-slate-950"
          >
            Contact
          </Link>
        </div>
      </div>
    </nav>
  );
}

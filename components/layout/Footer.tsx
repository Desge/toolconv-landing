import Link from "@/components/common/AppLink";
import type { Locale } from "@/lib/locale";
import { localizedPath } from "@/lib/locale";
import { CATEGORIES } from "@/data/categories";

export default function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-950">toolconv</p>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              {locale === "zh" ? "免费在线工具，数据尽量在浏览器端处理。" : "Free online tools designed for fast browser-based tasks."}
            </p>
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              {locale === "zh" ? "工具分类" : "Categories"}
            </p>
            {CATEGORIES.slice(0, 5).map((cat) => (
              <Link key={cat.key} href={localizedPath(locale, `/categories/${cat.key}/`)} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
                {cat.name[locale]}
              </Link>
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              {locale === "zh" ? "更多工具" : "More Tools"}
            </p>
            {CATEGORIES.slice(5).map((cat) => (
              <Link key={cat.key} href={localizedPath(locale, `/categories/${cat.key}/`)} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
                {cat.name[locale]}
              </Link>
            ))}
          </div>

          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
              {locale === "zh" ? "关于" : "About"}
            </p>
            <Link href={localizedPath(locale, "/about/")} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
              {locale === "zh" ? "关于我们" : "About"}
            </Link>
            <Link href={localizedPath(locale, "/privacy/")} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
              {locale === "zh" ? "隐私政策" : "Privacy"}
            </Link>
            <Link href={localizedPath(locale, "/terms/")} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
              {locale === "zh" ? "服务条款" : "Terms"}
            </Link>
            <Link href={localizedPath(locale, "/contact/")} className="block py-1 text-sm text-slate-600 hover:text-teal-700">
              {locale === "zh" ? "联系我们" : "Contact"}
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} toolconv. {locale === "zh" ? "保留所有权利。" : "All rights reserved."}
        </div>
      </div>
    </footer>
  );
}

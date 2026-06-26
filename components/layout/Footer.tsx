import Link from "next/link";
import type { Locale } from "@/lib/locale";
import { CATEGORIES } from "@/data/categories";

export default function Footer({ locale }: { locale: Locale }) {
  return (
    <footer className="border-t border-gray-800 bg-gray-950 py-12">
      <div className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {/* Brand */}
          <div>
            <p className="text-lg font-bold text-teal-400">🛠️ toolconv</p>
            <p className="mt-2 text-sm text-gray-400">
              {locale === "zh" ? "免费在线工具，数据不离开浏览器。" : "Free online tools. Your data never leaves your browser."}
            </p>
          </div>

          {/* Categories */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === "zh" ? "工具分类" : "Categories"}
            </p>
            {CATEGORIES.slice(0, 5).map((cat) => (
              <Link key={cat.key} href={`/${locale}/categories/${cat.key}/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
                {cat.icon} {cat.name[locale]}
              </Link>
            ))}
          </div>

          {/* More categories */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === "zh" ? "更多工具" : "More Tools"}
            </p>
            {CATEGORIES.slice(5).map((cat) => (
              <Link key={cat.key} href={`/${locale}/categories/${cat.key}/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
                {cat.icon} {cat.name[locale]}
              </Link>
            ))}
          </div>

          {/* Links */}
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
              {locale === "zh" ? "关于" : "About"}
            </p>
            <Link href={`/${locale}/about/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
              {locale === "zh" ? "关于我们" : "About"}
            </Link>
            <Link href={`/${locale}/privacy/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
              {locale === "zh" ? "隐私政策" : "Privacy"}
            </Link>
            <Link href={`/${locale}/terms/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
              {locale === "zh" ? "服务条款" : "Terms"}
            </Link>
            <Link href={`/${locale}/contact/`} className="block py-1 text-sm text-gray-400 hover:text-teal-400">
              {locale === "zh" ? "联系我们" : "Contact"}
            </Link>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-800 pt-6 text-center text-sm text-gray-500">
          © {new Date().getFullYear()} toolconv. {locale === "zh" ? "保留所有权利。" : "All rights reserved."}
        </div>
      </div>
    </footer>
  );
}

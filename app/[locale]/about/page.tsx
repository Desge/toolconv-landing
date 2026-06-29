import Link from "next/link";
import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/locale";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return {
    title: isZh ? "关于 toolconv | toolconv" : "About toolconv | toolconv",
    alternates: {
      canonical: `https://toolconv.com/${locale}/about/`,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, `https://toolconv.com/${l}/about/`]), ["x-default", "https://toolconv.com/en/about/"]]),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-gray-500">
        <Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link>
        <span className="mx-2">›</span>
        <span className="text-gray-300">{isZh ? "关于" : "About"}</span>
      </nav>
      <h1 className="mb-4 text-3xl font-extrabold text-gray-100">{isZh ? "关于 toolconv" : "About toolconv"}</h1>
      <p className="text-gray-400">{isZh ? "toolconv 提供完全在浏览器端运行的免费在线工具，你的数据不会离开你的设备。" : "toolconv provides free online tools that run entirely in your browser. Your data never leaves your device."}</p>
    </div>
  );
}

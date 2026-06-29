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
  return {
    title: locale === "zh" ? "隐私政策 | toolconv" : "Privacy Policy | toolconv",
    alternates: {
      canonical: `https://toolconv.com/${locale}/privacy/`,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, `https://toolconv.com/${l}/privacy/`]), ["x-default", "https://toolconv.com/en/privacy/"]]),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-gray-500"><Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link><span className="mx-2">›</span><span className="text-gray-300">{isZh ? "隐私政策" : "Privacy Policy"}</span></nav>
      <h1 className="mb-4 text-3xl font-extrabold text-gray-100">{isZh ? "隐私政策" : "Privacy Policy"}</h1>
      <p className="text-gray-400">{isZh ? "我们尊重你的隐私，所有工具处理都在浏览器本地完成。" : "We respect your privacy. All tool processing happens locally in your browser."}</p>
    </div>
  );
}

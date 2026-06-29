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
    title: locale === "zh" ? "服务条款 | toolconv" : "Terms of Service | toolconv",
    alternates: {
      canonical: `https://toolconv.com/${locale}/terms/`,
      languages: Object.fromEntries([...LOCALES.map((l) => [l, `https://toolconv.com/${l}/terms/`]), ["x-default", "https://toolconv.com/en/terms/"]]),
    },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const isZh = locale === "zh";
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-6 text-sm text-gray-500"><Link href={`/${locale}/`} className="hover:text-teal-400">{isZh ? "首页" : "Home"}</Link><span className="mx-2">›</span><span className="text-gray-300">{isZh ? "服务条款" : "Terms"}</span></nav>
      <h1 className="mb-4 text-3xl font-extrabold text-gray-100">{isZh ? "服务条款" : "Terms of Service"}</h1>
      <p className="text-gray-400">{isZh ? "使用 toolconv 即表示你同意这些条款。" : "By using toolconv, you agree to these terms."}</p>
    </div>
  );
}

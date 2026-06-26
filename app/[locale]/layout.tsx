import type { Metadata } from "next";
import type { Locale } from "@/lib/locale";
import { LOCALES, DEFAULT_LOCALE, LOCALE_NAMES } from "@/lib/locale";
import { I18nProvider } from "@/lib/i18n";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import enTranslations from "@/messages/en.json";

const tCache: Record<string, Record<string, string>> = { en: enTranslations as Record<string, string> };

async function getTranslations(locale: Locale): Promise<Record<string, string>> {
  if (tCache[locale]) return tCache[locale];
  try {
    const mod = await import(`@/messages/${locale}.json`);
    tCache[locale] = mod.default as Record<string, string>;
    return tCache[locale];
  } catch {
    return tCache[DEFAULT_LOCALE];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const isZh = locale === "zh";
  return {
    title: isZh ? "toolconv — 免费在线工具和计算器" : "toolconv — Free Online Tools & Calculators",
    description: isZh
      ? "免费在线工具：单位换算、图片工具、PDF 工具、音频工具、计算器、数据工具、二维码、视频工具、网页工具和澳洲税务计算器。"
      : "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
    alternates: {
      canonical: `https://toolconv.com/${locale}/`,
      languages: Object.fromEntries([
        ...LOCALES.map((l) => [l, `https://toolconv.com/${l}/`]),
        ["x-default", "https://toolconv.com/en/"],
      ]),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = LOCALES.includes(rawLocale as Locale) ? (rawLocale as Locale) : DEFAULT_LOCALE;
  const translations = await getTranslations(locale);

  return (
    <html lang={locale} className="dark">
      <body className="min-h-screen bg-gray-950 text-gray-100 antialiased">
        <I18nProvider initialLocale={locale} initialTranslations={translations}>
          <Navbar locale={locale} />
          <main className="flex-1">{children}</main>
          <Footer locale={locale} />
        </I18nProvider>
      </body>
    </html>
  );
}

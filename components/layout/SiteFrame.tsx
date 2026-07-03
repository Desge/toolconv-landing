import { I18nProvider } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import Navbar from "./Navbar";
import Footer from "./Footer";

async function loadMessages(locale: Locale) {
  try {
    return (await import(`@/messages/${locale}.json`)).default;
  } catch {
    return {};
  }
}

export default async function SiteFrame({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  const messages = await loadMessages(locale);

  return (
    <I18nProvider initialLocale={locale} initialTranslations={messages}>
      <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded focus:bg-teal-700 focus:px-4 focus:py-3 focus:text-sm focus:font-black focus:text-white"
        >
          {locale === "zh" ? "跳到主要内容" : "Skip to main content"}
        </a>
        <Navbar locale={locale} />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
        <Footer locale={locale} />
      </div>
    </I18nProvider>
  );
}

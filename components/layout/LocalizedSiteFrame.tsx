import { I18nProvider } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import SiteFrame from "./SiteFrame";

async function loadMessages(locale: Locale) {
  try {
    return (await import(`@/messages/${locale}.json`)).default;
  } catch {
    return {};
  }
}

// 仅用于依赖 useI18n 的页面（AU 税务计算器与本地化路由），避免主站页面注入翻译字典。
export default async function LocalizedSiteFrame({
  children,
  locale,
}: {
  children: React.ReactNode;
  locale: Locale;
}) {
  const messages = await loadMessages(locale);
  return (
    <I18nProvider initialLocale={locale} initialTranslations={messages}>
      <SiteFrame locale={locale}>{children}</SiteFrame>
    </I18nProvider>
  );
}

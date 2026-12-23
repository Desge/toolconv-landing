import { I18nProvider } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import Navbar, { type NavLinkItem, type NavToolGroup } from "./Navbar";
import Footer from "./Footer";
import { CATEGORIES } from "@/data/categories";
import { COMPARE_PAIRS } from "@/data/compare-pairs";
import { GUIDES } from "@/data/guides";
import { isWhitelistedPath } from "@/data/routing-whitelist";
import { toolRoutePath } from "@/data/tools-registry";
import { WHITELISTED_TOOLS } from "@/data/whitelist-tools";

async function loadMessages(locale: Locale) {
  try {
    return (await import(`@/messages/${locale}.json`)).default;
  } catch {
    return {};
  }
}

// 导航只注入白名单链接，避免客户端组件打包整份工具注册表。
const NAV_TOOL_GROUPS: NavToolGroup[] = CATEGORIES.map((category) => ({
  label: category.name.en,
  items: WHITELISTED_TOOLS.filter((tool) => tool.category === category.key).map((tool) => ({
    href: toolRoutePath(tool.slug),
    label: tool.title.en,
  })),
})).filter((group) => group.items.length > 0);

const NAV_GUIDES: NavLinkItem[] = [
  { href: "/guides/", label: `All guides (${GUIDES.length})` },
  ...GUIDES.map((guide) => ({
    href: `/guides/${guide.slug}/`,
    label: guide.navLabel,
  })),
];

const NAV_COMPARES: NavLinkItem[] = COMPARE_PAIRS.filter((pair) => isWhitelistedPath(`/compare/${pair.slug}/`)).map((pair) => ({
  href: `/compare/${pair.slug}/`,
  label: `${pair.a.name.en} vs ${pair.b.name.en}`,
}));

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
          Skip to main content
        </a>
        <Navbar toolGroups={NAV_TOOL_GROUPS} guides={NAV_GUIDES} compares={NAV_COMPARES} />
        <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
        <Footer />
      </div>
    </I18nProvider>
  );
}

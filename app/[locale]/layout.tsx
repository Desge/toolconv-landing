import { notFound } from "next/navigation";
import HtmlLangSync from "@/components/layout/HtmlLangSync";
import SiteFrame from "@/components/layout/SiteFrame";
import { PREFIXED_LOCALES } from "@/lib/locale";

export const dynamicParams = false;

export async function generateStaticParams() {
  return PREFIXED_LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = PREFIXED_LOCALES.find((item) => item === rawLocale);
  if (!locale) notFound();

  return (
    <SiteFrame locale={locale}>
      <HtmlLangSync locale={locale} />
      {children}
    </SiteFrame>
  );
}

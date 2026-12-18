import type { Metadata } from "next";
import { SITE_ICONS } from "@/lib/site-icons";
import RootDocument from "@/components/layout/RootDocument";
import { DEFAULT_LOCALE, SITE_URL } from "@/lib/locale";
import { siteOpenGraph, siteTwitter } from "@/lib/site-metadata";
import "../globals.css";

export const metadata: Metadata = {
  title: "toolconv — Free Online Tools & Calculators",
  description: "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
  metadataBase: new URL(SITE_URL),
  icons: SITE_ICONS,
  openGraph: siteOpenGraph(DEFAULT_LOCALE),
  twitter: siteTwitter(),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument lang={DEFAULT_LOCALE}>{children}</RootDocument>;
}

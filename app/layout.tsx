import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "toolconv — Free Online Tools & Calculators",
  description: "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
  metadataBase: new URL("https://toolconv.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

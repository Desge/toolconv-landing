import type { Metadata } from "next";
import ClientTelemetry from "@/components/monitoring/ClientTelemetry";
import "./globals.css";

export const metadata: Metadata = {
  title: "toolconv — Free Online Tools & Calculators",
  description: "Free online tools: unit converter, image, PDF, audio, calculators, data, QR codes, video, web tools, and Australian tax calculators.",
  metadataBase: new URL("https://toolconv.com"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <ClientTelemetry />
        {children}
      </body>
    </html>
  );
}

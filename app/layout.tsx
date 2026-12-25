import type { Metadata } from "next";
import ClientTelemetry from "@/components/monitoring/ClientTelemetry";
import "./globals.css";

export const metadata: Metadata = {
  title: "toolconv — Free Online Tools & Calculators",
  description: "Free browser-based tools for PDF, image, data, QR, and developer tasks. Files are processed locally wherever possible, with no upload or sign-up.",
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

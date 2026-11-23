import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import GameProvider from "@/components/GameProvider";
import Shell from "@/components/Shell";
import { site, author } from "@/data/config";
import Signature from "@/components/Signature";


const body = localFont({ src: "./fonts/Vazirmatn.woff2", variable: "--font-body", display: "swap", weight: "100 900" });
const display = localFont({ src: "./fonts/Lalezar.woff2", variable: "--font-display", display: "swap", weight: "400" });

export const metadata: Metadata = {
  title: { default: `${site.name} | راهنمای ورودی‌های جدید`, template: `%s | ${site.name}` },
  authors: [{ name: author.name, url: author.url }],
  description: site.tagline,
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0A2A3A", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${body.variable} ${display.variable}`}>
      <body>
        <Signature />
        <GameProvider>
          <Shell>{children}</Shell>
        </GameProvider>
      </body>
    </html>
  );
}

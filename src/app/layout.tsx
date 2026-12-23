import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { TemaBetigi } from "@/components/tema-betigi";
import { TEMA_RENGI } from "@/lib/tema";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "mesailerim",
  description: "Mesai saatini gir; gün, hafta ve ay toplamını gör.",
  appleWebApp: {
    capable: true,
    title: "mesailerim",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  themeColor: TEMA_RENGI.acik,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <TemaBetigi />
        {children}
      </body>
    </html>
  );
}

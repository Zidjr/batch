import type { Metadata } from "next";
import localFont from "next/font/local";
import "@fontsource/anton";
import "./globals.css";
import { LocaleProvider } from "@/lib/i18n/LocaleContext";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";

const obviously = localFont({
  src: "../../assets/fonts/obviously-demo/ObviouslyDemo-Black.otf",
  weight: "900",
  style: "normal",
  variable: "--font-obviously",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Batch",
  description: "Batch — bespoke senior merch in Cairo",
  manifest: "/site.webmanifest",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    other: [
      {
        rel: "icon",
        url: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        rel: "icon",
        url: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={obviously.variable}>
      <body className="font-sans antialiased bg-cream-white text-press-black min-h-screen flex flex-col">
        <LocaleProvider>
          <SiteHeader />
          <div className="flex-1 flex flex-col">{children}</div>
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}

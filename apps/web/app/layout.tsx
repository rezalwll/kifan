import Script from "next/script";
import { SmoothScroll } from "../components/smooth-scroll";
import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import { siteName, siteUrl } from "@/lib/site";
import { AuthProvider } from "../components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: siteName,
  applicationName: siteName,
  robots: { index: false, follow: true },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: { url: "/brand/pooliva-192.png", sizes: "192x192", type: "image/png" },
    apple: "/brand/pooliva-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b5d4b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fa" dir="rtl" data-scroll-behavior="smooth" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <AuthProvider>{children}</AuthProvider>
        <Script src="/dropdown.js" strategy="afterInteractive" />
        <SmoothScroll />
      </body>
    </html>
  );
}

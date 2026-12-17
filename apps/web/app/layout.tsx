import type { Metadata, Viewport } from "next";
import "@fontsource-variable/vazirmatn";
import { AuthProvider } from "../components/auth-provider";
import "./globals.css";

export const metadata: Metadata = {
  title: "کیفان | مدیریت مالی شخصی",
  description: "مدیریت مالی شخصی، ساده‌تر و هوشمندتر با کیفان.",
  applicationName: "کیفان",
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/brand/kifan-192.png",
    apple: "/brand/kifan-192.png",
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
      </body>
    </html>
  );
}

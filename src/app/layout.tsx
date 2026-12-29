import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const onest = Onest({
  variable: "--font-onest",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Zonepass — Event Accreditation Software",
    template: "%s | Zonepass",
  },
  description:
    "Review vendor applications, issue passes, and check them at the gate.",
  authors: [{ name: "Zonepass" }],
  manifest: "/manifest.webmanifest",
  applicationName: "Zonepass",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Zonepass",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#111116",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

import { Toaster } from "@/components/ui/toaster";
import { PWARegister } from "@/components/PWARegister";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${onest.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        <PWARegister />
      </body>
    </html>
  );
}

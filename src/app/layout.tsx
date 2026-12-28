import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Passmark — Event Accreditation Software",
    template: "%s | Passmark",
  },
  description:
    "Review vendor applications, issue passes, and check them at the gate.",
  authors: [{ name: "Passmark" }],
  manifest: "/manifest.webmanifest",
  applicationName: "Passmark",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Passmark",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#2D6A2E",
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
    <html lang="en" className={`${jakarta.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster />
        <PWARegister />
      </body>
    </html>
  );
}

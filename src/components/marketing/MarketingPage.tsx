import * as React from "react"
import { Anek_Latin } from "next/font/google"
import { Header } from "@/components/marketing/Header"
import { Footer } from "@/components/marketing/Footer"
import { cn } from "@/lib/utils"

const anek = Anek_Latin({
  variable: "--font-anek",
  subsets: ["latin"],
  weight: "variable",
  axes: ["wdth"],
  // Next.js would size its own fallback for the normal width, not the condensed one.
  adjustFontFallback: false,
  fallback: ["Anek Fallback"],
})

/** Frame for every public page: header, footer and the headline font. */
export function MarketingPage({ children }: { children: React.ReactNode }) {
  return (
    <div className={cn(anek.variable, "min-h-screen bg-white text-ink selection:bg-ink selection:text-marigold")}>
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}

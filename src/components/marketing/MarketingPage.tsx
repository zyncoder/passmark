import * as React from "react"
import { Header } from "@/components/marketing/Header"
import { Footer } from "@/components/marketing/Footer"

/** Frame for every public page. */
export function MarketingPage({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-white text-ink">
      <Header />
      <main>{children}</main>
      <Footer />
    </div>
  )
}

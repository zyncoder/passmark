"use client"

import * as React from "react"
import Link from "next/link"
import { Logo } from "@/components/ui/logo"
import { buttonClass } from "@/components/ui/button"
import { Menu, X } from "lucide-react"

export function Header() {
  const [mobileOpen, setMobileOpen] = React.useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-white border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" aria-label="Zonepass home">
          <Logo size={28} />
        </Link>
        <nav aria-label="Main" className="hidden md:flex items-center gap-8 text-[14px] font-medium text-neutral-600">
          <Link href="/#features" className="hover:text-neutral-900 transition-colors">Features</Link>
          <Link href="/#how-it-works" className="hover:text-neutral-900 transition-colors">How it works</Link>
          <Link href="/#pricing" className="hover:text-neutral-900 transition-colors">Pricing</Link>
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-[14px] font-medium text-neutral-600 hover:text-neutral-900 px-4 py-2 rounded-xl hover:bg-neutral-100 transition-all">
            Sign in
          </Link>
          <Link href="/login" className={buttonClass()}>Get started</Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          type="button"
          className="md:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-xl hover:bg-neutral-100 transition-colors"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <X className="w-5 h-5 text-neutral-700" /> : <Menu className="w-5 h-5 text-neutral-700" />}
        </button>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-neutral-200 px-6 py-4 space-y-3">
          <Link href="/#features" onClick={() => setMobileOpen(false)} className="block py-2 text-[15px] font-medium text-neutral-700 hover:text-brand transition-colors">Features</Link>
          <Link href="/#how-it-works" onClick={() => setMobileOpen(false)} className="block py-2 text-[15px] font-medium text-neutral-700 hover:text-brand transition-colors">How it works</Link>
          <Link href="/#pricing" onClick={() => setMobileOpen(false)} className="block py-2 text-[15px] font-medium text-neutral-700 hover:text-brand transition-colors">Pricing</Link>
          <hr className="border-neutral-200" />
          <Link href="/login" onClick={() => setMobileOpen(false)} className="block py-2 text-[15px] font-medium text-neutral-700">Sign in</Link>
          <Link href="/login" onClick={() => setMobileOpen(false)} className={buttonClass("default", "w-full mt-2")}>Get started</Link>
        </div>
      )}
    </header>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { Logo } from "@/components/ui/logo"
import { Menu, X } from "lucide-react"

const links = [
  { href: "/#how-it-works", label: "How it works" },
  { href: "/#zones", label: "Zones" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#questions", label: "Questions" },
]

export function Header() {
  const [open, setOpen] = React.useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-marigold text-ink border-b border-ink/15">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link href="/" aria-label="Zonepass home">
          <Logo size={28} />
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center gap-8 text-[15px] font-medium">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="py-2 underline-offset-[6px] decoration-2 hover:underline">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <Link href="/login" className="hidden lg:block text-[15px] font-medium px-3 py-2 underline-offset-[6px] decoration-2 hover:underline">
            Sign in
          </Link>
          <Link href="/#quote" className="inline-flex items-center h-11 px-4 sm:px-5 rounded-lg bg-ink text-white text-[15px] font-semibold whitespace-nowrap hover:bg-brand-dark transition-colors focus-visible:outline-ink">
            Get a quote
          </Link>
          <button
            type="button"
            className="lg:hidden w-11 h-11 -mr-2 flex items-center justify-center rounded-lg hover:bg-ink/10 transition-colors"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Menu" className="lg:hidden border-t border-ink/15 px-5 sm:px-6 py-3">
          {[...links, { href: "/login", label: "Sign in" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-[17px] font-medium">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}

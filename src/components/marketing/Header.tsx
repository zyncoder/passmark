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
    <header className="fixed top-3 sm:top-5 inset-x-3 z-50 mx-auto max-w-[860px] rounded-[30px] bg-white text-ink shadow-[0_12px_32px_-14px_rgba(40,30,90,0.32)]">
      <div className="h-[60px] pl-4 pr-2 flex items-center justify-between gap-3">
        <Link href="/" aria-label="Zonepass home">
          <Logo size={30} />
        </Link>
        <nav aria-label="Main" className="hidden lg:flex items-center text-[15px] font-medium text-neutral-700">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="px-3.5 py-2 rounded-full hover:bg-neutral-100 hover:text-ink transition-colors">{l.label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <Link href="/login" className="hidden lg:block text-[15px] font-medium text-neutral-700 px-3.5 py-2 rounded-full hover:bg-neutral-100 hover:text-ink transition-colors">
            Sign in
          </Link>
          <Link href="/#quote" className="inline-flex items-center h-11 px-5 rounded-full bg-ink text-white text-[15px] font-medium whitespace-nowrap hover:bg-neutral-700 transition-colors">
            Get a quote
          </Link>
          <button
            type="button"
            className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors"
            onClick={() => setOpen(!open)}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Menu" className="lg:hidden px-5 pb-4">
          {[...links, { href: "/login", label: "Sign in" }].map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="block py-3 text-[17px] font-medium">{l.label}</Link>
          ))}
        </nav>
      )}
    </header>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LogOut, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/ui/logo"

export interface NavItem {
  name: string
  /** Shorter label for the phone tab bar. */
  short?: string
  href: string
  icon: LucideIcon
  /** Extra path prefixes that belong to this section. */
  also?: string[]
}

interface AppShellProps {
  items: NavItem[]
  account: { name: string; detail: string }
  onLogout: () => void
  /** Control for what the whole app is showing, such as the current event. */
  switcher?: React.ReactNode
  children: React.ReactNode
}

/**
 * Frame for the vendor, admin and printer apps: sidebar and account bar from
 * md up, top bar and tab bar below. Everything is in normal flow around one scrolling <main>, so a
 * page's sticky footer always sits above the tab bar.
 */
export function AppShell({ items, account, onLogout, switcher, children }: AppShellProps) {
  const pathname = usePathname()
  const isActive = (item: NavItem) =>
    [item.href, ...(item.also ?? [])].some((p) => pathname === p || pathname.startsWith(`${p}/`))

  const initials = account.name.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join("")

  return (
    <div className="mesh-vivid h-dvh lg:p-3 print:block print:h-auto print:p-0 print:bg-none print:bg-white">
    <div className="flex flex-col md:flex-row h-full overflow-hidden lg:rounded-[28px] bg-neutral-50 print:block print:overflow-visible print:bg-white">
      <aside className="hidden md:flex print:hidden flex-col w-60 shrink-0 bg-gradient-to-b from-[#FBF3FC] via-[#F6F3FE] to-[#EDF2FF] border-r border-white">
        <div className="px-6 pt-6 pb-7">
          <Logo size={32} />
        </div>
        <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 pb-4 space-y-1">
          {items.map((item) => {
            const active = isActive(item)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 px-3.5 h-11 rounded-2xl text-[15px] font-medium transition-colors",
                  active
                    ? "bg-white text-brand shadow-[0_6px_16px_-8px_rgba(60,45,140,0.35)]"
                    : "text-neutral-600 hover:bg-white/60 hover:text-neutral-900"
                )}
              >
                <item.icon className="w-5 h-5" strokeWidth={1.75} aria-hidden />
                {item.name}
              </Link>
            )
          })}
        </nav>
      </aside>

      <header className="md:hidden print:hidden flex items-center justify-between gap-4 h-14 shrink-0 pl-4 pr-2 bg-white border-b border-neutral-200">
        <Logo size={26} />
        <button
          type="button"
          onClick={onLogout}
          className="flex items-center gap-2 px-3 h-11 rounded-xl text-[14px] font-medium text-neutral-600 hover:text-neutral-900"
        >
          <LogOut className="w-4 h-4" aria-hidden />
          Log out
        </button>
      </header>
      {switcher && (
        <div className="md:hidden print:hidden shrink-0 px-4 py-2 bg-white border-b border-neutral-200">{switcher}</div>
      )}

      <div className="flex-1 min-w-0 min-h-0 flex flex-col print:block">
        <div className="hidden md:flex print:hidden shrink-0 items-center justify-between gap-6 h-[72px] px-6 lg:px-8 border-b border-neutral-200/70">
          <div className="w-full max-w-72">{switcher}</div>
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-10 h-10 shrink-0 rounded-full bg-mint text-ink text-[14px] font-semibold flex items-center justify-center" aria-hidden>{initials}</span>
            <div className="min-w-0 leading-tight">
              <p className="text-[14px] font-semibold text-neutral-900 truncate" title={account.name}>{account.name}</p>
              <p className="text-[13px] text-neutral-600 truncate">{account.detail}</p>
            </div>
            <button
              type="button"
              onClick={onLogout}
              className="ml-2 shrink-0 inline-flex items-center gap-2 h-10 px-4 rounded-full bg-white text-[14px] font-medium text-neutral-700 shadow-[0_1px_2px_rgba(30,24,70,0.08)] hover:bg-neutral-100 hover:text-neutral-900 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden />
              Log out
            </button>
          </div>
        </div>
        <main className="flex-1 min-h-0 overflow-auto print:overflow-visible">{children}</main>
      </div>

      <nav
        aria-label="Main"
        className="md:hidden print:hidden shrink-0 flex overflow-x-auto bg-white border-t border-neutral-200 pb-[env(safe-area-inset-bottom)]"
      >
        {items.map((item) => {
          const active = isActive(item)
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex-1 min-w-12 flex flex-col items-center gap-1 py-2.5 text-[12px] font-medium",
                active ? "text-brand" : "text-neutral-600"
              )}
            >
              <item.icon className="w-5 h-5" aria-hidden />
              {item.short ?? item.name}
            </Link>
          )
        })}
      </nav>
    </div>
    </div>
  )
}

"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Camera, History, LogOut, MapPin } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { cn } from "@/lib/utils"
import { clearAll } from "@/lib/guard-db"
import { clearPhotos } from "@/lib/guard-photos"

export default function GuardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const isLogin = pathname === "/guard/login"

  if (isLogin) return children

  const handleLogout = async () => {
    await Promise.all([clearAll(), clearPhotos()])
    await supabase.auth.signOut()
    router.push("/guard/login")
  }

  const tabs = [
    { name: "Scan", href: "/guard/scan", icon: Camera },
    { name: "Zone", href: "/guard/zone", icon: MapPin },
    { name: "Log", href: "/guard/log", icon: History },
  ]

  return (
    <div className="mesh-guard min-h-dvh flex flex-col">
      <main className="flex-1 flex flex-col">{children}</main>
      <nav
        aria-label="Main"
        className="sticky bottom-0 z-40 w-full max-w-xl mx-auto flex items-center gap-2 px-4 pt-2 pb-[calc(12px+env(safe-area-inset-bottom))]"
      >
        <div className="flex-1 grid grid-cols-3 gap-1 rounded-full bg-white p-1.5 shadow-[0_10px_28px_-12px_rgba(40,32,110,0.45)]">
          {tabs.map((t) => {
            const active = pathname.startsWith(t.href)
            return (
              <Link
                key={t.name}
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center justify-center gap-2 h-12 rounded-full text-[15px] font-medium transition-colors",
                  active ? "bg-ink text-white" : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
                )}
              >
                <t.icon className="w-[18px] h-[18px]" aria-hidden />
                {t.name}
              </Link>
            )
          })}
        </div>
        <button
          type="button"
          onClick={handleLogout}
          aria-label="Sign out"
          className="shrink-0 w-[60px] h-[60px] rounded-full bg-white text-neutral-700 flex items-center justify-center shadow-[0_10px_28px_-12px_rgba(40,32,110,0.45)] hover:bg-neutral-100"
        >
          <LogOut className="w-5 h-5" aria-hidden />
        </button>
      </nav>
    </div>
  )
}

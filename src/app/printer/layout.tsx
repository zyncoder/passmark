"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { History, ListChecks } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { AppShell, type NavItem } from "@/components/AppShell"

const items: NavItem[] = [
  { name: "Queue", href: "/printer/queue", icon: ListChecks, also: ["/printer/job"] },
  { name: "History", href: "/printer/history", icon: History },
]

export default function PrinterLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [me, setMe] = React.useState<{ username: string } | null>(null)

  React.useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from("passmark_printers").select("*").eq("id", user.id).maybeSingle()
      setMe(data)
    }
    load()
  }, [supabase])

  // No chrome on the login page or the print preview.
  if (pathname === "/printer/login" || pathname.startsWith("/printer/print/")) return children

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/printer/login")
  }

  return (
    <AppShell
      items={items}
      account={{ name: me?.username || "Your account", detail: "Print station" }}
      onLogout={handleLogout}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">{children}</div>
    </AppShell>
  )
}

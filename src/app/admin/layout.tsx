"use client"

import * as React from "react"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, Users, FileCheck, IdCard, BarChart3 } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { AppShell, type NavItem } from "@/components/AppShell"

const items: NavItem[] = [
  { name: "Dashboard", short: "Home", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Applications", short: "Review", href: "/admin/applications", icon: FileCheck },
  { name: "Credentials", short: "Passes", href: "/admin/credentials", icon: IdCard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const [admin, setAdmin] = React.useState<{ username: string } | null>(null)

  const isLoginPage = pathname === '/admin/login'

  React.useEffect(() => {
    async function loadAdmin() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        // Admin validation
        const { data } = await supabase.from('passmark_admins').select('*').eq('id', user.id).single()
        if (data) {
          setAdmin(data)
        } else if (!isLoginPage) {
          router.push('/login') // fallback to vendor login if not admin
        }
      }
    }
    loadAdmin()
  }, [supabase, isLoginPage, router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  if (isLoginPage) return children

  return (
    <AppShell
      items={items}
      account={{ name: admin?.username || "Your account", detail: "Admin" }}
      onLogout={handleLogout}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">{children}</div>
    </AppShell>
  )
}

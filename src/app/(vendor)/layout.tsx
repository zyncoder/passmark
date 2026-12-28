"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LayoutDashboard, FileText, User } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { AppShell, type NavItem } from "@/components/AppShell"
import { VendorSyncWatcher } from "@/components/VendorSyncWatcher"
import { InstallPrompt } from "@/components/InstallPrompt"

const items: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "New Application", short: "Apply", href: "/form/new", icon: FileText },
  { name: "My Profile", short: "Profile", href: "/profile", icon: User },
]

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = React.useState<{ org_name: string; designation: string | null } | null>(null)

  React.useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('passmark_vendor_profiles').select('*').eq('id', user.id).single()
        setProfile(data)
      }
    }
    loadUser()
  }, [supabase])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <>
      <AppShell
        items={items}
        account={{ name: profile?.org_name || "Your account", detail: profile?.designation || "Vendor" }}
        onLogout={handleLogout}
      >
        {children}
      </AppShell>
      <VendorSyncWatcher />
      <InstallPrompt context="vendor" />
    </>
  )
}

"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { LayoutDashboard, FileText, User } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { AppShell, type NavItem } from "@/components/AppShell"
import { PageSkeleton } from "@/components/ui/page"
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
  const [profile, setProfile] = React.useState<{ org_name: string; designation: string | null; is_registered: boolean } | null>(null)

  React.useEffect(() => {
    async function loadUser() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        const { data } = await supabase.from('passmark_vendor_profiles').select('*').eq('id', user.id).single()
        setProfile(data)
        // Every vendor page needs the profile first, including links straight to the form.
        if (data && !data.is_registered) router.replace('/register')
      }
    }
    loadUser()
  }, [supabase, router])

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
        {profile && !profile.is_registered ? <PageSkeleton label="Opening registration" /> : children}
      </AppShell>
      <VendorSyncWatcher />
      <InstallPrompt context="vendor" />
    </>
  )
}

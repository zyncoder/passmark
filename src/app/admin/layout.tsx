"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { LayoutDashboard, Users, FileCheck, IdCard, BarChart3, CalendarDays, Building2, Inbox } from "lucide-react"
import { createClient } from "@/utils/supabase/client"
import { AppShell, type NavItem } from "@/components/AppShell"
import { AdminEventProvider, useAdminEvents } from "@/components/AdminEvent"
import { Button, buttonClass } from "@/components/ui/button"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { Select } from "@/components/ui/select"

const items: NavItem[] = [
  { name: "Dashboard", short: "Home", href: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Applications", short: "Review", href: "/admin/applications", icon: FileCheck },
  { name: "Credentials", short: "Passes", href: "/admin/credentials", icon: IdCard },
  { name: "Users", href: "/admin/users", icon: Users },
  { name: "Reports", href: "/admin/reports", icon: BarChart3 },
  { name: "Events", href: "/admin/events", icon: CalendarDays },
]
const ownerItems: NavItem[] = [
  { name: "Clients", href: "/admin/clients", icon: Building2 },
  { name: "Enquiries", short: "Inbox", href: "/admin/enquiries", icon: Inbox },
]

/** Pages that aren't about one event. */
const isGeneral = (pathname: string) => ["/admin/events", "/admin/clients", "/admin/enquiries"].includes(pathname)

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  if (pathname === "/admin/login") return children
  return (
    <AdminEventProvider>
      <AdminFrame>{children}</AdminFrame>
    </AdminEventProvider>
  )
}

function AdminFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()
  const { event } = useAdminEvents()
  const [admin, setAdmin] = React.useState<{ username: string; is_owner: boolean } | null>(null)

  React.useEffect(() => {
    async function loadAdmin() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from("passmark_admins").select("username, is_owner").eq("id", user.id).single()
      if (data) setAdmin(data)
      else router.push("/login") // fallback to vendor login if not admin
    }
    loadAdmin()
  }, [supabase, router])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push("/admin/login")
  }

  return (
    <AppShell
      items={admin?.is_owner ? [...items, ...ownerItems] : items}
      account={{ name: admin?.username || "Your account", detail: "Admin" }}
      onLogout={handleLogout}
      switcher={isGeneral(pathname) || !event ? undefined : <EventSwitcher />}
    >
      <div className="p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto">
        {isGeneral(pathname) ? children : <NeedsEvent>{children}</NeedsEvent>}
      </div>
    </AppShell>
  )
}

function EventSwitcher() {
  const pathname = usePathname()
  const router = useRouter()
  const { events, event, selectEvent } = useAdminEvents()
  return (
    <Select
      aria-label="Event"
      value={event?.id}
      onChange={(e) => {
        selectEvent(e.target.value)
        // A single application or pass belongs to the event just left.
        const [, , section, detail] = pathname.split("/")
        if (detail) router.push(`/admin/${section}`)
      }}
      options={events.map((e) => ({ value: e.id, label: e.is_active ? e.name : `${e.name} (closed)` }))}
    />
  )
}

function NeedsEvent({ children }: { children: React.ReactNode }) {
  const { event, status, reload } = useAdminEvents()
  if (status === "loading") return <PageSkeleton label="Loading your events" />
  if (status === "failed") {
    return (
      <PageHeader
        title="Your events couldn't be loaded"
        description="Check your connection and try again."
        actions={<Button onClick={reload}>Try again</Button>}
      />
    )
  }
  if (!event) {
    return (
      <PageHeader
        title="Set up your first event"
        description="Vendors, passes and guards all belong to an event, so create one first."
        actions={<Link href="/admin/events" className={buttonClass()}>Create an event</Link>}
      />
    )
  }
  // The key gives each event a fresh page, so nothing from the last one lingers.
  return <React.Fragment key={event.id}>{children}</React.Fragment>
}

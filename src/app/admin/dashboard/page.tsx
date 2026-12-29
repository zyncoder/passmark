"use client"

import * as React from "react"
import { formatDate } from "@/lib/utils"
import { PageHeader, PageSkeleton, StatStrip } from "@/components/ui/page"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAdminEvent } from "@/components/AdminEvent"

const ACTIVITY_LABEL: Record<string, string> = {
  FORM_SUBMITTED: "Form submitted",
  FORM_APPROVED: "Form approved",
  FORM_REJECTED: "Form rejected",
  FORM_REOPENED: "Reopened for info",
  CREDENTIAL_MINTED: "Credential minted",
  CREDENTIAL_INVALIDATED: "Credential revoked",
  PRINT_STARTED: "Printing started",
  PRINT_COMPLETED: "Printed",
  QR_MAPPED: "QR mapped",
  SCAN_ALLOW: "Scan: allowed",
  SCAN_DENY: "Scan: denied",
  SCAN_ANOMALY: "Scan anomaly",
}

export default function AdminDashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const { id: eventId, name: eventName } = useAdminEvent()
  const [stats, setStats] = React.useState({
    vendors: 0,
    total: 0,
    pending: 0,
    approved: 0,
    printed: 0,
    guards: 0,
  })
  const [recentApps, setRecentApps] = React.useState<any[]>([])
  const [activity, setActivity] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function load() {
      const [
        { count: vendors },
        { count: total },
        { count: pending },
        { count: approved },
        { count: printed },
        { count: guards },
      ] = await Promise.all([
        supabase.from("passmark_vendor_profiles").select("*", { count: "exact", head: true }).eq("event_id", eventId),
        supabase.from("passmark_applications").select("*", { count: "exact", head: true }).eq("event_id", eventId),
        supabase
          .from("passmark_applications")
          .select("*", { count: "exact", head: true }).eq("event_id", eventId)
          .in("status", ["SUBMITTED", "UNDER_REVIEW"]),
        supabase.from("passmark_applications").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("status", "APPROVED"),
        supabase.from("passmark_credentials").select("*", { count: "exact", head: true }).eq("event_id", eventId).in("print_status", ["PRINTED", "MAPPED"]),
        supabase.from("passmark_guards").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("is_active", true),
      ])
      setStats({
        vendors: vendors || 0,
        total: total || 0,
        pending: pending || 0,
        approved: approved || 0,
        printed: printed || 0,
        guards: guards || 0,
      })

      const { data: apps } = await supabase
        .from("passmark_applications")
        .select(`*, vendor_profiles:passmark_vendor_profiles ( org_name )`)
        .eq("event_id", eventId)
        .neq("status", "DRAFT")
        .order("updated_at", { ascending: false })
        .limit(10)
      setRecentApps(apps || [])

      const { data: feed } = await supabase
        .from("passmark_activity_events")
        .select("*")
        .eq("event_id", eventId)
        .order("created_at", { ascending: false })
        .limit(20)
      setActivity(feed || [])

      setLoading(false)
    }
    load()
  }, [supabase, eventId])

  if (loading) return <PageSkeleton label="Loading dashboard" />

  const cards = [
    { label: "Vendors", value: stats.vendors },
    { label: "Applications", value: stats.total },
    { label: "Pending review", value: stats.pending },
    { label: "Approved", value: stats.approved },
    { label: "Printed", value: stats.printed },
    { label: "Active guards", value: stats.guards },
  ]

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" description={`Applications, passes and gate activity for ${eventName}.`} />

      <StatStrip stats={cards} />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <Card className="xl:col-span-2">
          <div className="p-4 sm:p-6 border-b border-neutral-200 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Recent applications</h2>
            <Button variant="secondary" onClick={() => router.push("/admin/applications")}>
              View all
            </Button>
          </div>
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
              <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Applicant</th>
                  <th className="px-4 py-3.5 font-medium">Organisation</th>
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {recentApps.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-neutral-600">
                      No recent applications.
                    </td>
                  </tr>
                ) : (
                  recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-neutral-50">
                      <td data-primary className="px-4 py-3.5 font-medium text-neutral-900 max-w-[150px] truncate">
                        {app.first_name} {app.last_name}
                      </td>
                      <td data-label="Organisation" className="px-4 py-3.5 text-neutral-600 max-w-[150px] truncate">
                        {app.vendor_profiles?.org_name}
                      </td>
                      <td data-label="Date" className="px-4 py-3.5 text-neutral-600">
                        {formatDate(app.updated_at)}
                      </td>
                      <td data-label="Status" className="px-4 py-3.5"><Badge status={app.status as any} /></td>
                      <td className="px-4 py-3.5 text-right">
                        <Link href={`/admin/applications/${app.id}`} className="text-brand hover:text-brand-dark font-medium">
                          {["SUBMITTED", "UNDER_REVIEW"].includes(app.status) ? "Review" : "View"}
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <Card className="overflow-hidden">
          <div className="p-4 sm:p-6 border-b border-neutral-200">
            <h2 className="text-lg font-semibold">Activity</h2>
            <p className="text-[13px] text-neutral-600 mt-1">The latest 20 events.</p>
          </div>
          <div className="max-h-[520px] overflow-y-auto divide-y divide-neutral-200">
            {activity.length === 0 && (
              <p className="p-6 text-[14px] text-neutral-500">No activity yet.</p>
            )}
            {activity.map((e) => (
              <div key={e.id} className="px-5 py-3 text-[13px]">
                <div className="flex justify-between items-baseline gap-3">
                  <span className="font-medium text-neutral-900">
                    {ACTIVITY_LABEL[e.action] ?? e.action}
                  </span>
                  <span className="text-[12px] text-neutral-600 shrink-0">
                    {new Date(e.created_at).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </div>
                {e.metadata?.applicant && (
                  <p className="text-neutral-600 mt-0.5">{e.metadata.applicant}</p>
                )}
                {e.metadata?.remarks && (
                  <p className="text-neutral-600 mt-0.5">{e.metadata.remarks}</p>
                )}
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  )
}

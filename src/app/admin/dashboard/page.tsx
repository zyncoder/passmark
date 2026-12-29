"use client"

import * as React from "react"
import { cn, formatDate } from "@/lib/utils"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { FileCheck, IdCard, Printer, ShieldCheck, type LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { buttonClass } from "@/components/ui/button"
import { Person } from "@/components/ui/person"
import { useAdminEvent, type AdminEvent } from "@/components/AdminEvent"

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
  const supabase = createClient()
  const event = useAdminEvent()
  const eventId = event.id
  const [stats, setStats] = React.useState({
    vendors: 0,
    drafts: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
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
        { count: drafts },
        { count: pending },
        { count: approved },
        { count: rejected },
        { count: printed },
        { count: guards },
      ] = await Promise.all([
        supabase.from("passmark_vendor_profiles").select("*", { count: "exact", head: true }).eq("event_id", eventId),
        supabase.from("passmark_applications").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("status", "DRAFT"),
        supabase
          .from("passmark_applications")
          .select("*", { count: "exact", head: true }).eq("event_id", eventId)
          .in("status", ["SUBMITTED", "UNDER_REVIEW"]),
        supabase.from("passmark_applications").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("status", "APPROVED"),
        supabase.from("passmark_applications").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("status", "REJECTED"),
        supabase.from("passmark_credentials").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("is_active", true).in("print_status", ["PRINTED", "MAPPED"]),
        supabase.from("passmark_guards").select("*", { count: "exact", head: true }).eq("event_id", eventId).eq("is_active", true),
      ])
      setStats({
        vendors: vendors || 0,
        drafts: drafts || 0,
        pending: pending || 0,
        approved: approved || 0,
        rejected: rejected || 0,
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

  const submitted = stats.pending + stats.approved + stats.rejected

  return (
    <div className="space-y-6">
      <PageHeader
        title={event.name}
        description={
          event.start_date.slice(0, 10) === event.end_date.slice(0, 10)
            ? formatDate(event.start_date)
            : `${formatDate(event.start_date)} to ${formatDate(event.end_date)}`
        }
        badge={<span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-peach-strong">{eventTiming(event)}</span>}
        actions={<Link href="/admin/applications" className={buttonClass()}>Review applications</Link>}
      />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <StatCard tone="lilac" icon={FileCheck} label="Waiting for review" value={stats.pending} note="Reviewed" done={submitted - stats.pending} of={submitted} />
        <StatCard tone="sky" icon={IdCard} label="Approved" value={stats.approved} note="Of submitted" done={stats.approved} of={submitted} />
        <StatCard tone="peach" icon={Printer} label="Passes printed" value={stats.printed} note="Of approved" done={stats.printed} of={stats.approved} />
        <StatCard tone="aqua" icon={ShieldCheck} label="Active guards" value={stats.guards} note={`${stats.vendors} ${stats.vendors === 1 ? "vendor" : "vendors"} invited`} />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
        <Card className="xl:col-span-2">
          <div className="px-5 sm:px-6 pt-5 flex justify-between items-center">
            <h2 className="text-lg font-semibold">Recent applications</h2>
            <Link href="/admin/applications" className="py-2 text-[14px] font-medium text-brand hover:text-brand-dark">View all</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
              <thead className="text-neutral-600">
                <tr>
                  <th className="px-4 py-3.5 font-medium">Applicant</th>
                  <th className="px-4 py-3.5 font-medium">Organisation</th>
                  <th className="px-4 py-3.5 font-medium">Date</th>
                  <th className="px-4 py-3.5 font-medium">Status</th>
                  <th className="px-4 py-3.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="max-sm:divide-y max-sm:divide-neutral-200">
                {recentApps.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-neutral-600">
                      No recent applications.
                    </td>
                  </tr>
                ) : (
                  recentApps.map((app) => (
                    <tr key={app.id} className="hover:bg-neutral-50">
                      <td data-primary className="px-4 py-3.5 font-medium text-neutral-900">
                        <Person name={`${app.first_name} ${app.last_name}`} />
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

        <div className="space-y-6">
        <StatusGauge approved={stats.approved} pending={stats.pending} rejected={stats.rejected} drafts={stats.drafts} />

        <Card className="overflow-hidden">
          <div className="px-5 sm:px-6 pt-5 pb-3">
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
    </div>
  )
}

const DAY = 86_400_000

function eventTiming(event: AdminEvent) {
  if (!event.is_active) return "Closed"
  const today = new Date().setHours(0, 0, 0, 0)
  // Dates only: midnight local time, so the count doesn't shift with the clock.
  const day = (iso: string) => new Date(`${iso.slice(0, 10)}T00:00:00`).getTime()
  const days = Math.round((day(event.start_date) - today) / DAY)
  if (days > 0) return days === 1 ? "Starts tomorrow" : `${days} days to go`
  return today <= day(event.end_date) ? "On now" : "Ended"
}

const tones = {
  lilac: ["bg-lilac", "bg-lilac-strong"],
  sky: ["bg-sky", "bg-sky-strong"],
  peach: ["bg-peach", "bg-peach-strong"],
  aqua: ["bg-aqua", "bg-aqua-strong"],
}

function StatCard({ tone, icon: Icon, label, value, note, done, of }: {
  tone: keyof typeof tones
  icon: LucideIcon
  label: string
  value: number
  note: string
  /** With `of`, draws how far along this step is. */
  done?: number
  of?: number
}) {
  const [bg, strong] = tones[tone]
  const percent = of ? Math.min(100, Math.round(((done ?? 0) / of) * 100)) : 0
  return (
    <div className={cn("rounded-3xl p-4 sm:p-5 flex flex-col", bg)}>
      <span className={cn("w-10 h-10 rounded-xl text-white flex items-center justify-center", strong)}><Icon className="w-5 h-5" aria-hidden /></span>
      <p className="mt-5 text-[34px] leading-none font-semibold tracking-[-0.03em]">{value}</p>
      <p className="mt-1.5 text-[15px] font-medium">{label}</p>
      <div className="mt-auto pt-4 text-[13px] text-neutral-700">
        <p className="flex justify-between gap-2"><span>{note}</span>{of !== undefined && <span>{percent}%</span>}</p>
        {of !== undefined && (
          <div className="mt-2 h-1.5 rounded-full bg-white" aria-hidden><div className={cn("h-full rounded-full", strong)} style={{ width: `${percent}%` }} /></div>
        )}
      </div>
    </div>
  )
}

/** Where every application stands, as a half ring. The list beside it carries the numbers. */
function StatusGauge({ approved, pending, rejected, drafts }: { approved: number; pending: number; rejected: number; drafts: number }) {
  const parts = [
    { label: "Approved", value: approved, color: "#16A34A" },
    { label: "Waiting for review", value: pending, color: "#E8920C" },
    { label: "Rejected", value: rejected, color: "#D42B2B" },
    { label: "Drafts", value: drafts, color: "#A19EB2" },
  ]
  const total = parts.reduce((n, p) => n + p.value, 0)
  const shown = parts.filter((p) => p.value > 0)
  const LENGTH = 100
  const GAP = shown.length > 1 ? 1.2 : 0
  let start = 0
  return (
    <Card className="px-5 sm:px-6 py-5">
      <h2 className="text-lg font-semibold">All applications</h2>
      <div className="relative mx-auto mt-4 w-full max-w-[240px]">
        <svg viewBox="0 0 200 108" className="block w-full" aria-hidden>
          <path d="M14 100a86 86 0 0 1 172 0" pathLength={LENGTH} fill="none" stroke="#F1F0F8" strokeWidth="22" />
          {shown.map((p) => {
            const size = (p.value / total) * LENGTH
            const from = start
            start += size
            return (
              <path
                key={p.label}
                d="M14 100a86 86 0 0 1 172 0"
                pathLength={LENGTH}
                fill="none"
                stroke={p.color}
                strokeWidth="22"
                strokeDasharray={`${Math.max(0.6, size - GAP)} ${LENGTH * 2}`}
                strokeDashoffset={-from}
              >
                <title>{`${p.label}: ${p.value}`}</title>
              </path>
            )
          })}
        </svg>
        <p className="absolute inset-x-0 bottom-0 text-center leading-none">
          <span className="block text-[32px] font-semibold tracking-[-0.03em]">{total}</span>
          <span className="mt-1.5 block text-[13px] text-neutral-600">in total</span>
        </p>
      </div>
      <dl className="mt-5 space-y-2.5 text-[14px]">
        {parts.map((p) => (
          <div key={p.label} className="flex items-center gap-2.5">
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: p.color }} aria-hidden />
            <dt className="flex-1 text-neutral-700">{p.label}</dt>
            <dd className="font-semibold">{p.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}

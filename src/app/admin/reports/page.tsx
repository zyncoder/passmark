"use client"

import * as React from "react"
import { PageHeader, StatStrip } from "@/components/ui/page"
import Papa from "papaparse"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { useAdminEvent } from "@/components/AdminEvent"
import { byNewest, fetchAll } from "@/lib/fetch-all"

function download(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

interface Gate { name: string; allowed: number; repeat: number; refused: number }
const gateTotal = (g: Gate) => g.allowed + g.repeat + g.refused

const OUTCOMES = [
  { key: "allowed", label: "Allowed", color: "#16A34A" },
  { key: "repeat", label: "Repeat", color: "#E8920C" },
  { key: "refused", label: "Refused", color: "#D42B2B" },
] as const

export default function AdminReportsPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const { id: eventId, name: eventName } = useAdminEvent()
  const [busy, setBusy] = React.useState<string | null>(null)
  const [summary, setSummary] = React.useState({
    submissionByVendor: [] as { org: string; submitted: number; approved: number }[],
    approvalRate: 0,
    printingBacklog: 0,
    gates: [] as Gate[],
  })

  React.useEffect(() => {
    async function loadSummary() {
      const apps = await fetchAll<any>(() =>
        supabase
          .from("passmark_applications")
          .select("id, status, vendor_profiles:passmark_vendor_profiles ( org_name )")
          .eq("event_id", eventId)
          .neq("status", "DRAFT")
      )
      const grouped = new Map<string, { submitted: number; approved: number }>()
      for (const a of apps) {
        const org = a.vendor_profiles?.org_name || "—"
        if (!grouped.has(org)) grouped.set(org, { submitted: 0, approved: 0 })
        grouped.get(org)!.submitted++
        if (a.status === "APPROVED") grouped.get(org)!.approved++
      }
      const submissionByVendor = Array.from(grouped.entries())
        .map(([org, x]) => ({ org, ...x }))
        .sort((a, b) => b.submitted - a.submitted)
        .slice(0, 10)

      const approved = apps.filter((a: { status: string }) => a.status === "APPROVED").length
      const total = apps.length || 1
      const approvalRate = Math.round((approved / total) * 1000) / 10

      const scans = await fetchAll<{ id: string; zone_label: string | null; outcome: string }>(() =>
        supabase.from("passmark_scan_logs").select("id, zone_label, outcome").eq("event_id", eventId)
      )
      const gates = new Map<string, Gate>()
      for (const scan of scans) {
        const name = scan.zone_label || "Unknown gate"
        const gate = gates.get(name) ?? { name, allowed: 0, repeat: 0, refused: 0 }
        if (scan.outcome === "ALLOW") gate.allowed++
        else if (scan.outcome === "ALREADY_SCANNED") gate.repeat++
        else gate.refused++
        gates.set(name, gate)
      }

      const { count: backlog } = await supabase
        .from("passmark_credentials")
        .select("*", { count: "exact", head: true })
        .eq("event_id", eventId)
        .eq("is_active", true)
        .eq("print_status", "PENDING")

      setSummary({
        submissionByVendor,
        approvalRate,
        printingBacklog: backlog || 0,
        gates: [...gates.values()].sort((a, b) => gateTotal(b) - gateTotal(a)),
      })
    }
    loadSummary().catch(() => addToast("The summary couldn't be loaded. Refresh the page.", "error"))
  }, [supabase, eventId, addToast])

  const runExport = async (name: string, run: () => Promise<void>) => {
    setBusy(name)
    try {
      await run()
    } catch {
      addToast("The export failed, so no file was saved. Try again.", "error")
    } finally {
      setBusy(null)
    }
  }

  const exportApplications = () => runExport("apps", async () => {
    const data = await fetchAll<any>(() => supabase
      .from("passmark_applications")
      .select(`*, vendor_profiles:passmark_vendor_profiles ( org_name )`)
      .eq("event_id", eventId))
    const rows = data.map((a: any) => ({
      ApplicationID: a.id,
      First: a.first_name,
      Last: a.last_name,
      Org: a.vendor_profiles?.org_name,
      Designation: a.designation,
      Email: a.email,
      Mobile: a.mobile,
      IDType: a.id_type,
      IDNumber: a.id_number,
      Status: a.status,
      Submitted: a.submitted_at,
      Updated: a.updated_at,
      Remarks: a.admin_remarks,
    }))
    download(`applications_${new Date().toISOString().slice(0, 10)}.csv`, Papa.unparse(rows))
  })

  const exportCredentials = () => runExport("creds", async () => {
    const data = await fetchAll<any>(() => supabase
      .from("passmark_credentials")
      .select(`
        id, serial_number, print_status, is_active, created_at,
        applications:passmark_applications ( first_name, last_name, designation, email, vendor_profiles:passmark_vendor_profiles ( org_name ) ),
        credential_zones:passmark_credential_zones ( zones:passmark_zones ( name ) )
      `)
      .eq("event_id", eventId))
    data.sort(byNewest("created_at"))
    const rows = data.map((c: any) => ({
      CredentialID: c.id,
      Serial: c.serial_number,
      PrintStatus: c.print_status,
      Active: c.is_active,
      Applicant: `${c.applications?.first_name ?? ""} ${c.applications?.last_name ?? ""}`.trim(),
      Designation: c.applications?.designation,
      Email: c.applications?.email,
      Org: c.applications?.vendor_profiles?.org_name,
      Zones: (c.credential_zones ?? []).map((z: any) => z.zones?.name).filter(Boolean).join("; "),
      CreatedAt: c.created_at,
    }))
    download(`credentials_${new Date().toISOString().slice(0, 10)}.csv`, Papa.unparse(rows))
  })

  const exportScans = () => runExport("scans", async () => {
    const data = await fetchAll<any>(() => supabase
      .from("passmark_scan_logs")
      .select(`
        id, scanned_at, outcome, zone_label, reason, device_id,
        credentials:passmark_credentials ( serial_number, applications:passmark_applications ( first_name, last_name ) ),
        guards:passmark_guards ( username )
      `)
      .eq("event_id", eventId))
    data.sort(byNewest("scanned_at"))
    const rows = data.map((s: any) => ({
      Time: s.scanned_at,
      Guard: s.guards?.username,
      Zone: s.zone_label,
      Outcome: s.outcome,
      Reason: s.reason,
      Applicant: `${s.credentials?.applications?.first_name ?? ""} ${s.credentials?.applications?.last_name ?? ""}`.trim(),
      Serial: s.credentials?.serial_number,
      Device: s.device_id,
    }))
    download(`scans_${new Date().toISOString().slice(0, 10)}.csv`, Papa.unparse(rows))
  })

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description={`Exports and summary for ${eventName}.`} />

      <StatStrip
        stats={[
          { label: "Approval rate", value: `${summary.approvalRate}%` },
          { label: "Cards waiting to print", value: summary.printingBacklog },
          { label: "Scans at the gates", value: summary.gates.reduce((n, g) => n + gateTotal(g), 0).toLocaleString("en-IN") },
        ]}
      />

      <GateScans gates={summary.gates} />

      <section>
        <h2 className="text-lg font-semibold">Exports</h2>
        <p className="text-[14px] text-neutral-600 mt-1 mb-4">Each download is a CSV of the full event.</p>
        <div className="flex flex-col sm:flex-row flex-wrap gap-3">
          <Button variant="secondary" onClick={exportApplications} disabled={busy !== null}>
            {busy === "apps" ? "Exporting..." : "Applications"}
          </Button>
          <Button variant="secondary" onClick={exportCredentials} disabled={busy !== null}>
            {busy === "creds" ? "Exporting..." : "Credentials"}
          </Button>
          <Button variant="secondary" onClick={exportScans} disabled={busy !== null}>
            {busy === "scans" ? "Exporting..." : "Scan log"}
          </Button>
        </div>
      </section>

      <Card className="overflow-hidden">
        <div className="px-5 sm:px-6 pt-5 pb-2">
          <h2 className="text-lg font-semibold">Top 10 vendors by submissions</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px]">
            <thead className="text-neutral-600">
              <tr>
                <th className="px-6 py-3 font-medium">Organisation</th>
                <th className="px-6 py-3 font-medium">Submitted</th>
                <th className="px-6 py-3 font-medium">Approved</th>
                <th className="px-6 py-3 font-medium">Rate</th>
              </tr>
            </thead>
            <tbody className="max-sm:divide-y max-sm:divide-neutral-200">
              {summary.submissionByVendor.map((r) => (
                <tr key={r.org}>
                  <td data-primary className="px-6 py-3 text-neutral-900">{r.org}</td>
                  <td data-label="Submitted" className="px-6 py-3 text-neutral-600">{r.submitted}</td>
                  <td data-label="Approved" className="px-6 py-3 text-neutral-600">{r.approved}</td>
                  <td data-label="Rate" className="px-6 py-3 text-neutral-600">
                    {Math.round((r.approved / Math.max(1, r.submitted)) * 100)}%
                  </td>
                </tr>
              ))}
              {summary.submissionByVendor.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-6 text-center text-neutral-500">
                    No data yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

/** Scans per gate. Bar lengths share one scale, and every count is written out. */
function GateScans({ gates }: { gates: Gate[] }) {
  const max = Math.max(1, ...gates.map(gateTotal))
  return (
    <Card className="px-5 sm:px-6 py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 className="text-lg font-semibold">Scans by gate</h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-neutral-600">
          {OUTCOMES.map((o) => (
            <li key={o.key} className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full" style={{ background: o.color }} aria-hidden />
              {o.label}
            </li>
          ))}
        </ul>
      </div>
      {gates.length === 0 && <p className="py-6 text-[14px] text-neutral-600">No scans yet. They appear here once guards start scanning.</p>}
      <ul className="mt-5 space-y-5">
        {gates.map((g) => (
          <li key={g.name}>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-[14px]">
              <span className="font-medium">{g.name}</span>
              <span className="text-neutral-600 tabular-nums">
                {OUTCOMES.map((o) => `${g[o.key].toLocaleString("en-IN")} ${o.label.toLowerCase()}`).join(" · ")}
              </span>
            </div>
            <div className="mt-2 flex gap-0.5 h-3" style={{ width: `${(gateTotal(g) / max) * 100}%` }} aria-hidden>
              {OUTCOMES.filter((o) => g[o.key] > 0).map((o) => (
                <span key={o.key} title={`${o.label}: ${g[o.key]}`} className="min-w-1 first:rounded-l-full last:rounded-r-full" style={{ flexGrow: g[o.key], background: o.color }} />
              ))}
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}

"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { formatDateTime } from "@/lib/utils"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"

export default function PrinterHistoryPage() {
  const supabase = createClient()
  const [rows, setRows] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase
        .from("passmark_credentials")
        .select(`
          id, print_status, printed_at, serial_number,
          applications:passmark_applications ( first_name, last_name, vendor_profiles:passmark_vendor_profiles ( org_name ) )
        `)
        .eq("printed_by", user.id)
        .order("printed_at", { ascending: false })
        .limit(200)
      setRows(data || [])
      setLoading(false)
    }
    load()
  }, [supabase])

  if (loading) return <PageSkeleton label="Loading history" />

  return (
    <div className="space-y-6">
      <PageHeader title="Print History" description="Cards printed from this account." />
      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
            <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
              <tr>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Applicant</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Organisation</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Serial</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Printed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td data-primary className="px-6 py-3 text-neutral-900">{r.applications?.first_name} {r.applications?.last_name}</td>
                  <td data-label="Organisation" className="px-6 py-3 text-neutral-600">{r.applications?.vendor_profiles?.org_name}</td>
                  <td data-label="Serial" className="px-6 py-3 text-neutral-600">{r.serial_number || "—"}</td>
                  <td data-label="Status" className="px-6 py-3 text-neutral-600"><Badge status={r.print_status} /></td>
                  <td data-label="Printed" className="px-6 py-3 text-neutral-600">
                    {r.printed_at ? formatDateTime(r.printed_at) : "—"}
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-neutral-500">No prints yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

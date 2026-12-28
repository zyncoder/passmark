"use client"

import * as React from "react"
import { Tabs } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { formatDateTime } from "@/lib/utils"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"

export default function PrinterQueuePage() {
  const supabase = createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [rows, setRows] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [tab, setTab] = React.useState<"pending" | "printing" | "all">("pending")

  const load = React.useCallback(async () => {
    const q = supabase
      .from("passmark_credentials")
      .select(`
        id, print_status, created_at, serial_number,
        applications:passmark_applications ( first_name, last_name, designation, photo_url, vendor_profiles:passmark_vendor_profiles ( org_name ) ),
        credential_zones:passmark_credential_zones ( zones:passmark_zones ( name ) )
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: true })

    if (tab === "pending") q.eq("print_status", "PENDING")
    if (tab === "printing") q.eq("print_status", "PRINTING")

    const { data } = await q
    setRows(data || [])
    setLoading(false)
  }, [supabase, tab])

  React.useEffect(() => {
    load()
  }, [load])

  if (loading) return <PageSkeleton label="Loading queue" />

  return (
    <div className="space-y-6">
      <PageHeader title="Print Queue" description="Approved passes, oldest first." />

      <Tabs
        label="Print status"
        value={tab}
        onChange={setTab}
        options={[
          { value: "pending", label: "To print" },
          { value: "printing", label: "Printing" },
          { value: "all", label: "All" },
        ]}
      />

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
            <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
              <tr>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Applicant</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Organisation</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Access</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Queued</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Open</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {rows.map((r) => (
                <tr key={r.id} className="hover:bg-neutral-50">
                  <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">
                    {r.applications?.first_name} {r.applications?.last_name}
                    <p className="text-xs text-neutral-500 font-normal">{r.applications?.designation}</p>
                  </td>
                  <td data-label="Organisation" className="px-4 lg:px-6 py-3.5 text-neutral-600">{r.applications?.vendor_profiles?.org_name}</td>
                  <td data-label="Access" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                    <div className="flex flex-wrap gap-1 max-w-[280px] max-sm:justify-end">
                      {(r.credential_zones || []).map((cz: any, i: number) => (
                        <span key={i} className="px-2 py-0.5 rounded text-[12px] bg-neutral-100 font-medium">
                          {cz.zones?.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td data-label="Status" className="px-4 lg:px-6 py-3.5">
                    <Badge status={r.print_status} />
                  </td>
                  <td data-label="Queued" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                    {formatDateTime(r.created_at)}
                  </td>
                  <td className="px-4 lg:px-6 py-3.5 text-right">
                    <Link href={`/printer/job/${r.id}`} className="text-brand hover:text-brand-dark font-medium">
                      Open
                    </Link>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">Nothing to print right now.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

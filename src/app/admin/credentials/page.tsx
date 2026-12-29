"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useAdminEvent } from "@/components/AdminEvent"
import { byNewest, fetchAll } from "@/lib/fetch-all"

export default function AdminCredentialsPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const { id: eventId } = useAdminEvent()
  const [creds, setCreds] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [q, setQ] = React.useState("")
  const [status, setStatus] = React.useState("ALL")

  React.useEffect(() => {
    async function load() {
      try {
        const rows = await fetchAll<any>(() =>
          supabase
            .from("passmark_credentials")
            .select(`
              id, serial_number, print_status, is_active, created_at,
              applications:passmark_applications ( first_name, last_name, designation, vendor_profiles:passmark_vendor_profiles ( org_name ) )
            `)
            .eq("event_id", eventId)
        )
        setCreds(rows.sort(byNewest("created_at")))
      } catch {
        addToast("The passes couldn't be loaded. Refresh the page.", "error")
      }
      setLoading(false)
    }
    load()
  }, [supabase, eventId, addToast])

  const filtered = creds.filter((c) => {
    if (status === "ACTIVE" && !c.is_active) return false
    if (status === "REVOKED" && c.is_active) return false
    if (status === "PENDING" && c.print_status !== "PENDING") return false
    if (status === "MAPPED" && c.print_status !== "MAPPED") return false
    if (q.trim()) {
      const needle = q.toLowerCase()
      const hay = `${c.applications?.first_name ?? ""} ${c.applications?.last_name ?? ""} ${c.applications?.vendor_profiles?.org_name ?? ""} ${c.serial_number ?? ""}`.toLowerCase()
      if (!hay.includes(needle)) return false
    }
    return true
  })

  if (loading) return <PageSkeleton label="Loading credentials" />

  return (
    <div className="space-y-6">
      <PageHeader title="Credentials" description="Map printed cards to serials and revoke lost ones." />

      <Card className="overflow-hidden">
        <div className="p-4 border-b border-neutral-200 grid sm:grid-cols-[minmax(0,1fr)_200px] gap-3">
          <Input
            label="Search"
            type="search"
            placeholder="Name, organisation or serial"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <Select
            label="Show"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={[
              { value: "ALL", label: "All credentials" },
              { value: "ACTIVE", label: "Active" },
              { value: "REVOKED", label: "Revoked" },
              { value: "PENDING", label: "Waiting to print" },
              { value: "MAPPED", label: "Mapped" },
            ]}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
            <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
              <tr>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Applicant</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Organisation</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Serial</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Print Status</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">State</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-neutral-50">
                  <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">
                    {c.applications?.first_name} {c.applications?.last_name}
                  </td>
                  <td data-label="Organisation" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                    {c.applications?.vendor_profiles?.org_name}
                  </td>
                  <td data-label="Serial" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                    {c.serial_number ?? <span className="text-neutral-500">Not mapped</span>}
                  </td>
                  <td data-label="Print Status" className="px-4 lg:px-6 py-3.5 text-neutral-600"><Badge status={c.print_status} /></td>
                  <td data-label="State" className="px-4 lg:px-6 py-3.5">
                    <Badge status={c.is_active ? "ACTIVE" : "REVOKED"} />
                  </td>
                  <td className="px-4 lg:px-6 py-3.5 text-right">
                    <Link
                      href={`/admin/credentials/${c.id}`}
                      className="text-brand hover:text-brand-dark font-medium"
                    >
                      Manage
                    </Link>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                    {creds.length === 0 ? "No credentials yet. They are created when you approve an application." : "No credentials match your search."}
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

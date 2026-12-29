"use client"

import * as React from "react"
import { formatDate } from "@/lib/utils"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Link from "next/link"
import Papa from "papaparse"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Person } from "@/components/ui/person"
import { Pager, usePaged } from "@/components/ui/pager"
import { Tabs } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { useAdminEvent } from "@/components/AdminEvent"
import { byNewest, fetchAll } from "@/lib/fetch-all"

export default function AdminApplicationsPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const { id: eventId } = useAdminEvent()
  const [applications, setApplications] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)
  const [selected, setSelected] = React.useState<Set<string>>(new Set())
  const [isBulkRunning, setIsBulkRunning] = React.useState(false)

  const [searchQuery, setSearchQuery] = React.useState("")
  const [statusFilter, setStatusFilter] = React.useState("ALL")
  const [dateFrom, setDateFrom] = React.useState("")
  const [dateTo, setDateTo] = React.useState("")

  const load = React.useCallback(async () => {
    try {
      const rows = await fetchAll<any>(() =>
        supabase
          .from("passmark_applications")
          .select(`*, vendor_profiles:passmark_vendor_profiles ( org_name ), application_zones:passmark_application_zones ( zones:passmark_zones ( name ) )`)
          .eq("event_id", eventId)
          .neq("status", "DRAFT")
      )
      setApplications(rows.sort(byNewest("updated_at")))
    } catch {
      addToast("The applications couldn't be loaded. Refresh the page.", "error")
    }
    setLoading(false)
  }, [supabase, eventId, addToast])

  React.useEffect(() => {
    load()
  }, [load])

  // Everything but the status, so each status tab can show its count.
  const matching = applications.filter((app) => {
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase()
      const orgName = (app.vendor_profiles?.org_name || "").toLowerCase()
      const applicantName = `${app.first_name || ""} ${app.last_name || ""}`.toLowerCase()
      if (!orgName.includes(q) && !applicantName.includes(q)) return false
    }
    if (dateFrom) {
      if (new Date(app.updated_at) < new Date(dateFrom)) return false
    }
    if (dateTo) {
      const end = new Date(dateTo)
      end.setHours(23, 59, 59, 999)
      if (new Date(app.updated_at) > end) return false
    }
    return true
  })
  const filteredApps = statusFilter === "ALL" ? matching : matching.filter((a) => a.status === statusFilter)
  const { shown, pager } = usePaged(filteredApps, [statusFilter, searchQuery, dateFrom, dateTo, eventId].join("|"))
  const statusTabs = [
    { value: "ALL", label: "All" },
    { value: "SUBMITTED", label: "Submitted" },
    { value: "UNDER_REVIEW", label: "Under review" },
    { value: "APPROVED", label: "Approved" },
    { value: "REJECTED", label: "Rejected" },
  ].map((t) => ({ ...t, count: t.value === "ALL" ? matching.length : matching.filter((a) => a.status === t.value).length }))

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    const allIds = filteredApps
      .filter((a) => a.status === "SUBMITTED" || a.status === "UNDER_REVIEW")
      .map((a) => a.id)
    if (selected.size === allIds.length && allIds.length > 0) {
      setSelected(new Set())
    } else {
      setSelected(new Set(allIds))
    }
  }

  const handleBulkApprove = async () => {
    if (selected.size === 0) return
    setIsBulkRunning(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch("/api/admin/applications/bulk-approve", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          applications: applications
            .filter((a) => selected.has(a.id))
            .map((a) => ({ id: a.id, submittedAt: a.submitted_at })),
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Bulk approve failed")
      const failures = selected.size - result.results.filter((r: any) => r.credentialId).length
      addToast(
        `Approved ${selected.size - failures} of ${selected.size}` +
          (failures ? `. ${failures} could not be approved: open them to review again.` : "") +
          (result.emailsUnsent ? `. ${result.emailsUnsent} vendor emails were not sent.` : ""),
        failures || result.emailsUnsent ? "error" : "success"
      )
      setSelected(new Set())
      await load()
    } catch (e: any) {
      addToast(e.message || "Bulk approve failed", "error")
    } finally {
      setIsBulkRunning(false)
    }
  }

  const handleExportCSV = () => {
    if (filteredApps.length === 0) return
    const rows = filteredApps.map((app) => ({
      "Application ID": app.id,
      "Applicant First Name": app.first_name,
      "Applicant Last Name": app.last_name,
      Organisation: app.vendor_profiles?.org_name,
      Designation: app.designation,
      Email: app.email,
      Mobile: app.mobile,
      "ID Type": app.id_type,
      "ID Number": app.id_number,
      Status: app.status,
      "Submission Date": new Date(app.submitted_at || app.updated_at).toISOString(),
      "Admin Remarks": app.admin_remarks || "",
    }))
    const csv = Papa.unparse(rows)
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `applications_${new Date().toISOString().split("T")[0]}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  if (loading) return <PageSkeleton label="Loading applications" />

  const pendingSelectableCount = filteredApps.filter((a) =>
    ["SUBMITTED", "UNDER_REVIEW"].includes(a.status)
  ).length

  return (
    <div className="space-y-6">
      <PageHeader
        title="Applications"
        description="Review and manage submitted applications."
        actions={
          <>
            {selected.size > 0 && (
              <Button onClick={handleBulkApprove} disabled={isBulkRunning}>
                {isBulkRunning ? "Approving..." : `Approve ${selected.size} selected`}
              </Button>
            )}
            <Button variant="secondary" onClick={handleExportCSV} disabled={filteredApps.length === 0}>
              Export CSV
            </Button>
          </>
        }
      />

      <Tabs label="Status" value={statusFilter} onChange={setStatusFilter} options={statusTabs} />

      <Card className="overflow-hidden">
        <div className="p-4 sm:px-5 sm:pt-5 sm:pb-1 max-sm:border-b border-neutral-200 grid grid-cols-2 lg:grid-cols-[minmax(0,1fr)_170px_170px] gap-3 items-end">
          <div className="col-span-2 lg:col-span-1">
            <Input
              label="Search"
              type="search"
              placeholder="Applicant or organisation"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Input label="From" type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
          <Input label="To" type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>

        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
            <thead className="text-neutral-600">
              <tr>
                <th className="px-3 xl:px-4 py-4 font-medium w-10">
                  <input
                    type="checkbox"
                    aria-label="Select all applications awaiting a decision"
                    className="w-4 h-4 align-middle"
                    checked={pendingSelectableCount > 0 && selected.size === pendingSelectableCount}
                    onChange={toggleAll}
                    disabled={pendingSelectableCount === 0}
                  />
                </th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium">Applicant</th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium">Organisation</th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium">Zones</th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium">Date</th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium">Status</th>
                <th className="px-2.5 xl:px-6 py-3.5 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="max-sm:divide-y max-sm:divide-neutral-200">
              {shown.map((app) => {
                const isSelectable = ["SUBMITTED", "UNDER_REVIEW"].includes(app.status)
                return (
                  <tr key={app.id} className="hover:bg-neutral-50">
                    <td data-select className="px-3 xl:px-4 py-4">
                      <input
                        type="checkbox"
                        aria-label={`Select ${app.first_name} ${app.last_name}`}
                        className="w-4 h-4 align-middle"
                        checked={selected.has(app.id)}
                        onChange={() => toggleSelect(app.id)}
                        disabled={!isSelectable}
                      />
                    </td>
                    <td data-primary className="px-2.5 xl:px-6 py-3.5 font-medium text-neutral-900">
                      <Person name={`${app.first_name} ${app.last_name}`} />
                    </td>
                    <td data-label="Organisation" className="px-2.5 xl:px-6 py-3.5 text-neutral-600">
                      {app.vendor_profiles?.org_name}
                    </td>
                    <td data-label="Zones" className="px-2.5 xl:px-6 py-3.5 text-neutral-600 lg:whitespace-normal lg:max-w-[220px]">
                      {app.application_zones.map((z: any) => z.zones?.name).filter(Boolean).sort().join(", ") || "None"}
                    </td>
                    <td data-label="Date" className="px-2.5 xl:px-6 py-3.5 text-neutral-600">
                      {formatDate(app.updated_at)}
                    </td>
                    <td data-label="Status" className="px-2.5 xl:px-6 py-3.5">
                      <Badge status={app.status as any} />
                    </td>
                    <td className="px-2.5 xl:px-6 py-3.5 text-right">
                      <Link
                        href={`/admin/applications/${app.id}`}
                        className="text-brand hover:text-brand-dark font-medium"
                      >
                        {isSelectable ? "Review" : "View"}
                      </Link>
                    </td>
                  </tr>
                )
              })}
              {filteredApps.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-neutral-500">
                    <p>{applications.length === 0 ? "No applications submitted yet." : "No applications match your filters."}</p>
                    {applications.length > 0 && (
                      <Button
                        variant="secondary"
                        className="mt-4"
                        onClick={() => {
                          setSearchQuery("")
                          setStatusFilter("ALL")
                          setDateFrom("")
                          setDateTo("")
                        }}
                      >
                        Clear filters
                      </Button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pager {...pager} noun="applications" />
      </Card>
    </div>
  )
}

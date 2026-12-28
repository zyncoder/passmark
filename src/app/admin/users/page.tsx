"use client"

import * as React from "react"
import { Badge } from "@/components/ui/badge"
import { formatDate } from "@/lib/utils"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Papa from "papaparse"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs } from "@/components/ui/tabs"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

type Tab = "vendors" | "printers" | "guards"

export default function AdminUsersPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const [tab, setTab] = React.useState<Tab>("vendors")

  const [vendors, setVendors] = React.useState<any[]>([])
  const [printers, setPrinters] = React.useState<any[]>([])
  const [guards, setGuards] = React.useState<any[]>([])
  const [zones, setZones] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  // Dialogs
  const [isQuotaOpen, setIsQuotaOpen] = React.useState(false)
  const [selectedUser, setSelectedUser] = React.useState<any>(null)
  const [newQuota, setNewQuota] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  // Accounts whose login email failed: the admin has to pass these on.
  const [unsentLogins, setUnsentLogins] = React.useState<{ email: string; password: string }[]>([])

  const [isAddVendorOpen, setIsAddVendorOpen] = React.useState(false)
  const [newVendor, setNewVendor] = React.useState({ email: "", orgName: "", quota: "5" })

  const [isAddPrinterOpen, setIsAddPrinterOpen] = React.useState(false)
  const [newPrinter, setNewPrinter] = React.useState({ email: "" })

  const [isAddGuardOpen, setIsAddGuardOpen] = React.useState(false)
  const [newGuard, setNewGuard] = React.useState<{ email: string; zoneIds: Set<string> }>({
    email: "",
    zoneIds: new Set(),
  })

  const [isImportOpen, setIsImportOpen] = React.useState(false)
  const [importPreview, setImportPreview] = React.useState<any[]>([])

  const load = React.useCallback(async () => {
    setLoading(true)
    const [v, p, g, z] = await Promise.all([
      supabase
        .from("passmark_vendor_profiles")
        .select(`*, applications:passmark_applications (id, status)`)
        .order("created_at", { ascending: false }),
      supabase.from("passmark_printers").select("*").order("created_at", { ascending: false }),
      supabase
        .from("passmark_guards")
        .select("*, guard_zones:passmark_guard_zones ( zone_id, zones:passmark_zones ( id, name ) )")
        .order("created_at", { ascending: false }),
      supabase.from("passmark_zones").select("*").order("name"),
    ])
    setVendors(v.data || [])
    setPrinters(p.data || [])
    setGuards(g.data || [])
    setZones(z.data || [])
    setLoading(false)
  }, [supabase])

  React.useEffect(() => {
    load()
  }, [load])

  const authHeaders = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    }
  }

  const handleAddVendor = async () => {
    setIsSubmitting(true)
    try {
      const headers = await authHeaders()
      const res = await fetch("/api/admin/invite-vendor", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: newVendor.email,
          orgName: newVendor.orgName,
          quota: newVendor.quota,
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to invite vendor")
      if (result.emailSent) addToast(`Login details sent to ${newVendor.email}`, "success")
      else setUnsentLogins([{ email: newVendor.email, password: result.tempPassword }])
      setIsAddVendorOpen(false)
      setNewVendor({ email: "", orgName: "", quota: "5" })
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddPrinter = async () => {
    setIsSubmitting(true)
    try {
      const headers = await authHeaders()
      const res = await fetch("/api/admin/printers", {
        method: "POST",
        headers,
        body: JSON.stringify({ email: newPrinter.email }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to create printer")
      if (result.emailSent) addToast(`Login details sent to ${newPrinter.email}`, "success")
      else setUnsentLogins([{ email: newPrinter.email, password: result.tempPassword }])
      setIsAddPrinterOpen(false)
      setNewPrinter({ email: "" })
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleAddGuard = async () => {
    setIsSubmitting(true)
    try {
      const headers = await authHeaders()
      const res = await fetch("/api/admin/guards", {
        method: "POST",
        headers,
        body: JSON.stringify({
          email: newGuard.email,
          zoneIds: Array.from(newGuard.zoneIds),
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to create guard")
      if (result.emailSent) addToast(`Login details sent to ${newGuard.email}`, "success")
      else setUnsentLogins([{ email: newGuard.email, password: result.tempPassword }])
      setIsAddGuardOpen(false)
      setNewGuard({ email: "", zoneIds: new Set() })
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditQuota = (user: any) => {
    setSelectedUser(user)
    setNewQuota(user.quota.toString())
    setIsQuotaOpen(true)
  }

  const saveQuota = async () => {
    setIsSubmitting(true)
    const n = parseInt(newQuota, 10)
    if (isNaN(n) || n < 0) {
      addToast("Invalid quota", "error")
      setIsSubmitting(false)
      return
    }
    const { error } = await supabase
      .from("passmark_vendor_profiles")
      .update({ quota: n })
      .eq("id", selectedUser.id)
    if (error) addToast(error.message, "error")
    else {
      addToast("Quota updated", "success")
      setVendors((u) => u.map((x) => (x.id === selectedUser.id ? { ...x, quota: n } : x)))
      setIsQuotaOpen(false)
    }
    setIsSubmitting(false)
  }

  const handleToggleVendor = async (user: any) => {
    const next = !user.is_active
    const { error } = await supabase
      .from("passmark_vendor_profiles")
      .update({ is_active: next })
      .eq("id", user.id)
    if (error) return addToast(error.message, "error")
    addToast(next ? "Activated" : "Deactivated", "success")
    setVendors((u) => u.map((x) => (x.id === user.id ? { ...x, is_active: next } : x)))
  }

  const togglePrinter = async (printer: any) => {
    const headers = await authHeaders()
    const res = await fetch(`/api/admin/printers/${printer.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ is_active: !printer.is_active }),
    })
    if (!res.ok) return addToast("Failed to update", "error")
    setPrinters((u) =>
      u.map((x) => (x.id === printer.id ? { ...x, is_active: !printer.is_active } : x))
    )
  }

  const toggleGuard = async (guard: any) => {
    const headers = await authHeaders()
    const res = await fetch(`/api/admin/guards/${guard.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ is_active: !guard.is_active }),
    })
    if (!res.ok) return addToast("Failed to update", "error")
    setGuards((u) =>
      u.map((x) => (x.id === guard.id ? { ...x, is_active: !guard.is_active } : x))
    )
  }

  const copyLogins = async () => {
    try {
      await navigator.clipboard.writeText(unsentLogins.map((l) => `${l.email}\t${l.password}`).join("\n"))
      addToast("Copied", "success")
    } catch {
      addToast("Copy failed. Select the text instead.", "error")
    }
  }

  const handleCSVPick = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        const normalised = (result.data as any[]).map((r) => ({
          org_name: r.org_name || r["Organisation"] || r.organisation,
          coordinator_name: r.coordinator_name || r.coordinator,
          email: r.email,
          designation: r.designation,
          quota: r.quota ? Number(r.quota) : 5,
        }))
        setImportPreview(normalised.filter((x) => x.email && x.org_name))
      },
    })
  }

  const handleRunImport = async () => {
    if (importPreview.length === 0) return
    setIsSubmitting(true)
    try {
      const headers = await authHeaders()
      const res = await fetch("/api/admin/vendors/bulk-import", {
        method: "POST",
        headers,
        body: JSON.stringify({ rows: importPreview }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Import failed")
      addToast(
        `Imported ${result.counts.created} · ${result.counts.exists} existed · ${result.counts.error} errors`,
        result.counts.error ? "error" : "success"
      )
      setUnsentLogins(
        result.results
          .filter((r: any) => r.tempPassword)
          .map((r: any) => ({ email: r.email, password: r.tempPassword }))
      )
      setIsImportOpen(false)
      setImportPreview([])
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (loading) return <PageSkeleton label="Loading users" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Manage vendor, printer and guard accounts."
        actions={
          tab === "vendors" ? (
            <>
              <Button variant="secondary" onClick={() => setIsImportOpen(true)}>Import CSV</Button>
              <Button onClick={() => setIsAddVendorOpen(true)}>Add vendor</Button>
            </>
          ) : tab === "printers" ? (
            <Button onClick={() => setIsAddPrinterOpen(true)}>Add printer</Button>
          ) : (
            <Button onClick={() => setIsAddGuardOpen(true)}>Add guard</Button>
          )
        }
      />

      <Tabs
        label="Account type"
        value={tab}
        onChange={setTab}
        options={[
          { value: "vendors", label: "Vendors" },
          { value: "printers", label: "Printers" },
          { value: "guards", label: "Guards" },
        ]}
      />

      {tab === "vendors" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
              <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Organisation</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Coordinator</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Quota Used</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {vendors.map((u) => {
                  const used = u.applications?.filter((a: any) => a.status !== "DRAFT").length || 0
                  return (
                    <tr key={u.id} className="hover:bg-neutral-50">
                      <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">
                        {u.org_name}
                        <p className="text-xs text-neutral-500 font-normal mt-0.5">{u.username}</p>
                      </td>
                      <td data-label="Coordinator" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                        {u.first_name
                          ? `${u.first_name} ${u.last_name}`
                          : <span className="text-neutral-500">Not registered</span>}
                      </td>
                      <td data-label="Status" className="px-4 lg:px-6 py-3.5">
                        <Badge status={u.is_active ? "ACTIVE" : "INACTIVE"} />
                      </td>
                      <td data-label="Quota Used" className="px-4 lg:px-6 py-3.5 text-neutral-600">{used} / {u.quota}</td>
                      <td className="px-4 lg:px-6 py-3.5 text-right space-x-3">
                        <button onClick={() => handleEditQuota(u)} className="text-brand hover:text-brand-dark font-medium">Edit quota</button>
                        <button onClick={() => handleToggleVendor(u)} className={`${u.is_active ? "text-danger hover:text-red-800" : "text-brand hover:text-brand-dark"} font-medium`}>
                          {u.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  )
                })}
                {vendors.length === 0 && (
                  <tr><td colSpan={5} className="px-6 py-8 text-center text-neutral-500">No vendors yet. Add one, or import a CSV.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "printers" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
              <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Email</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Created</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {printers.map((p) => (
                  <tr key={p.id} className="hover:bg-neutral-50">
                    <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">{p.username}</td>
                    <td data-label="Status" className="px-4 lg:px-6 py-3.5">
                      <Badge status={p.is_active ? "ACTIVE" : "INACTIVE"} />
                    </td>
                    <td data-label="Created" className="px-4 lg:px-6 py-3.5 text-neutral-600">{formatDate(p.created_at)}</td>
                    <td className="px-4 lg:px-6 py-3.5 text-right">
                      <button onClick={() => togglePrinter(p)} className={`${p.is_active ? "text-danger hover:text-red-800" : "text-brand hover:text-brand-dark"} font-medium`}>
                        {p.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
                {printers.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-neutral-500">No print stations yet. Add one to start printing cards.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {tab === "guards" && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
              <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Email</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Zones</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                  <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {guards.map((g) => (
                  <tr key={g.id} className="hover:bg-neutral-50">
                    <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">{g.username}</td>
                    <td data-label="Zones" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                      <div className="flex flex-wrap gap-1">
                        {(g.guard_zones || []).map((gz: any) => (
                          <span key={gz.zone_id} className="px-2 py-0.5 rounded text-[12px] bg-neutral-100">
                            {gz.zones?.name}
                          </span>
                        ))}
                        {(!g.guard_zones || g.guard_zones.length === 0) && (
                          <span className="text-neutral-500 text-[12px]">No zones</span>
                        )}
                      </div>
                    </td>
                    <td data-label="Status" className="px-4 lg:px-6 py-3.5">
                      <Badge status={g.is_active ? "ACTIVE" : "INACTIVE"} />
                    </td>
                    <td className="px-4 lg:px-6 py-3.5 text-right">
                      <button onClick={() => toggleGuard(g)} className={`${g.is_active ? "text-danger hover:text-red-800" : "text-brand hover:text-brand-dark"} font-medium`}>
                        {g.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
                {guards.length === 0 && (
                  <tr><td colSpan={4} className="px-6 py-8 text-center text-neutral-500">No guards yet. Add one and assign their zones.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* ── Dialogs ── */}
      <Dialog
        isOpen={isQuotaOpen}
        onClose={() => setIsQuotaOpen(false)}
        title="Edit application quota"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsQuotaOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={saveQuota} disabled={isSubmitting}>{isSubmitting ? "Saving..." : "Save"}</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-neutral-600">
            Set the max submissions for <span className="font-semibold text-neutral-900">{selectedUser?.org_name}</span>.
          </p>
          <Input label="Application quota" type="number" min="0" value={newQuota} onChange={(e) => setNewQuota(e.target.value)} disabled={isSubmitting} />
        </div>
      </Dialog>

      <Dialog
        isOpen={isAddVendorOpen}
        onClose={() => setIsAddVendorOpen(false)}
        title="Invite a vendor"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddVendorOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={handleAddVendor} disabled={isSubmitting || !newVendor.email || !newVendor.orgName}>
              {isSubmitting ? "Inviting..." : "Send invitation"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input label="Organisation name" value={newVendor.orgName} onChange={(e) => setNewVendor({ ...newVendor, orgName: e.target.value })} />
          <Input label="Email" type="email" value={newVendor.email} onChange={(e) => setNewVendor({ ...newVendor, email: e.target.value })} />
          <Input label="Initial quota" type="number" min="1" value={newVendor.quota} onChange={(e) => setNewVendor({ ...newVendor, quota: e.target.value })} />
        </div>
      </Dialog>

      <Dialog
        isOpen={isAddPrinterOpen}
        onClose={() => setIsAddPrinterOpen(false)}
        title="Add a print station"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddPrinterOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={handleAddPrinter} disabled={isSubmitting || !newPrinter.email}>
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </>
        }
      >
        <Input label="Email" type="email" value={newPrinter.email} onChange={(e) => setNewPrinter({ email: e.target.value })} />
      </Dialog>

      <Dialog
        isOpen={isAddGuardOpen}
        onClose={() => setIsAddGuardOpen(false)}
        title="Add a guard"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddGuardOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={handleAddGuard} disabled={isSubmitting || !newGuard.email}>
              {isSubmitting ? "Creating..." : "Create"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            value={newGuard.email}
            onChange={(e) => setNewGuard({ ...newGuard, email: e.target.value })}
          />
          <div>
            <p className="text-[13px] font-medium text-neutral-900 mb-2">Allowed zones</p>
            <div className="space-y-2 max-h-40 overflow-y-auto border border-neutral-200 rounded-lg p-3">
              {zones.length === 0 && <p className="text-[13px] text-neutral-500">No zones defined yet.</p>}
              {zones.map((z) => (
                <label key={z.id} className="flex items-center gap-3 py-1 text-[14px]">
                  <input
                    type="checkbox"
                    className="w-4 h-4"
                    checked={newGuard.zoneIds.has(z.id)}
                    onChange={(e) => {
                      setNewGuard((g) => {
                        const next = new Set(g.zoneIds)
                        if (e.target.checked) next.add(z.id)
                        else next.delete(z.id)
                        return { ...g, zoneIds: next }
                      })
                    }}
                  />
                  {z.name}
                </label>
              ))}
            </div>
          </div>
        </div>
      </Dialog>

      <Dialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        title="Import vendors"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsImportOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button
              onClick={handleRunImport}
              disabled={isSubmitting || importPreview.length === 0}
            >
              {isSubmitting ? "Importing..." : `Import ${importPreview.length}`}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <p className="text-[13px] text-neutral-600">
            CSV columns: <code>org_name, coordinator_name, email, designation, quota</code>
          </p>
          <input
            type="file"
            accept=".csv,text/csv"
            aria-label="CSV file"
            onChange={(e) => {
              const f = e.target.files?.[0]
              if (f) handleCSVPick(f)
            }}
            className="text-[13px]"
          />
          {importPreview.length > 0 && (
            <div className="max-h-40 overflow-y-auto border border-neutral-200 rounded-lg text-[12px]">
              <table className="w-full">
                <thead className="bg-neutral-50 text-neutral-600">
                  <tr><th className="px-2 py-1 text-left">Org</th><th className="px-2 py-1 text-left">Email</th><th className="px-2 py-1 text-left">Quota</th></tr>
                </thead>
                <tbody>
                  {importPreview.slice(0, 25).map((r, i) => (
                    <tr key={i} className="border-t border-neutral-200">
                      <td className="px-2 py-1">{r.org_name}</td>
                      <td className="px-2 py-1">{r.email}</td>
                      <td className="px-2 py-1">{r.quota}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Dialog>

      <Dialog
        isOpen={unsentLogins.length > 0}
        onClose={() => setUnsentLogins([])}
        title="Login email not sent"
        footer={
          <>
            <Button variant="ghost" onClick={() => setUnsentLogins([])}>Done</Button>
            <Button onClick={copyLogins}>Copy</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-[14px] text-neutral-600">
            {unsentLogins.length === 1 ? "The account was created" : `${unsentLogins.length} accounts were created`}, but we
            couldn&apos;t email the login details. Share them yourself. You won&apos;t see them here again.
          </p>
          <ul className="max-h-60 overflow-y-auto divide-y divide-neutral-200 border border-neutral-200 rounded-lg text-[14px]">
            {unsentLogins.map((l) => (
              <li key={l.email} className="px-3 py-2">
                <span className="block break-all text-neutral-600">{l.email}</span>
                <code className="break-all">{l.password}</code>
              </li>
            ))}
          </ul>
        </div>
      </Dialog>
    </div>
  )
}

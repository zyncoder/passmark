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
import { useAdminEvent } from "@/components/AdminEvent"
import { UnsentLogins, type UnsentLogin } from "@/components/UnsentLogins"
import { byNewest, fetchAll } from "@/lib/fetch-all"

type Tab = "vendors" | "printers" | "guards"

export default function AdminUsersPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const { id: eventId, name: eventName } = useAdminEvent()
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
  const [unsentLogins, setUnsentLogins] = React.useState<UnsentLogin[]>([])

  const [isAddVendorOpen, setIsAddVendorOpen] = React.useState(false)
  const [newVendor, setNewVendor] = React.useState({ email: "", orgName: "", quota: "5" })

  const [isAddPrinterOpen, setIsAddPrinterOpen] = React.useState(false)
  const [newPrinter, setNewPrinter] = React.useState({ email: "" })

  const [isAddGuardOpen, setIsAddGuardOpen] = React.useState(false)
  const [newGuard, setNewGuard] = React.useState<{ id?: string; email: string; zoneIds: Set<string> }>({
    email: "",
    zoneIds: new Set(),
  })

  const [isImportOpen, setIsImportOpen] = React.useState(false)
  const [importPreview, setImportPreview] = React.useState<any[]>([])

  const load = React.useCallback(async () => {
    setLoading(true)
    try {
      const [v, p, g, z] = await Promise.all([
        fetchAll<any>(() =>
          supabase
            .from("passmark_vendor_profiles")
            .select(`*, applications:passmark_applications (status, event_id)`)
            .eq("event_id", eventId)
        ),
        supabase.from("passmark_printers").select("*").eq("event_id", eventId).order("created_at", { ascending: false }),
        supabase
          .from("passmark_guards")
          .select("*, guard_zones:passmark_guard_zones ( zone_id, zones:passmark_zones ( id, name ) )")
          .eq("event_id", eventId)
          .order("created_at", { ascending: false }),
        supabase.from("passmark_zones").select("*").eq("event_id", eventId).order("name"),
      ])
      setVendors(v.sort(byNewest("created_at")))
      setPrinters(p.data || [])
      setGuards(g.data || [])
      setZones(z.data || [])
    } catch {
      addToast("The accounts couldn't be loaded. Refresh the page.", "error")
    }
    setLoading(false)
  }, [supabase, eventId, addToast])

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

  const announce = (email: string, result: { moved?: boolean; emailSent?: boolean; tempPassword?: string }) => {
    if (result.moved) addToast(`${email} moved to ${eventName}. They keep their current password.`, "success")
    else if (result.emailSent) addToast(`Login details sent to ${email}`, "success")
    else setUnsentLogins([{ email, password: result.tempPassword! }])
  }

  const handleAddVendor = async () => {
    setIsSubmitting(true)
    try {
      const headers = await authHeaders()
      const res = await fetch("/api/admin/invite-vendor", {
        method: "POST",
        headers,
        body: JSON.stringify({
          eventId,
          email: newVendor.email,
          orgName: newVendor.orgName,
          quota: newVendor.quota,
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to invite vendor")
      announce(newVendor.email, result)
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
        body: JSON.stringify({ eventId, email: newPrinter.email }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to create printer")
      announce(newPrinter.email, result)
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
      if (newGuard.id) {
        const res = await fetch(`/api/admin/guards/${newGuard.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ zoneIds: Array.from(newGuard.zoneIds) }),
        })
        if (!res.ok) throw new Error((await res.json()).error || "Failed to save zones")
        addToast("Zones saved. The guard needs to sync to see them.", "success")
        setIsAddGuardOpen(false)
        load()
        return
      }
      const res = await fetch("/api/admin/guards", {
        method: "POST",
        headers,
        body: JSON.stringify({
          eventId,
          email: newGuard.email,
          zoneIds: Array.from(newGuard.zoneIds),
        }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Failed to create guard")
      announce(newGuard.email, result)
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
        body: JSON.stringify({ eventId, rows: importPreview }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error || "Import failed")
      addToast(
        `Imported ${result.counts.created} · ${result.counts.moved} moved from past events · ${result.counts.exists} already here · ${result.counts.error} errors`,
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
        description={`Vendors, printers and guards for ${eventName}.`}
        actions={
          tab === "vendors" ? (
            <>
              <Button variant="secondary" onClick={() => setIsImportOpen(true)}>Import CSV</Button>
              <Button onClick={() => setIsAddVendorOpen(true)}>Add vendor</Button>
            </>
          ) : tab === "printers" ? (
            <Button onClick={() => setIsAddPrinterOpen(true)}>Add printer</Button>
          ) : (
            <Button onClick={() => { setNewGuard({ email: "", zoneIds: new Set() }); setIsAddGuardOpen(true) }}>Add guard</Button>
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
                  const used = u.applications?.filter((a: any) => a.status !== "DRAFT" && a.event_id === eventId).length || 0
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
                    <td className="px-4 lg:px-6 py-3.5 text-right space-x-3">
                      <button
                        onClick={() => {
                          setNewGuard({ id: g.id, email: g.username, zoneIds: new Set((g.guard_zones || []).map((gz: any) => gz.zone_id)) })
                          setIsAddGuardOpen(true)
                        }}
                        className="text-brand hover:text-brand-dark font-medium"
                      >
                        Edit zones
                      </button>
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
        title={newGuard.id ? "Edit guard zones" : "Add a guard"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsAddGuardOpen(false)} disabled={isSubmitting}>Cancel</Button>
            <Button onClick={handleAddGuard} disabled={isSubmitting || !newGuard.email}>
              {isSubmitting ? "Saving..." : newGuard.id ? "Save" : "Create"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Email"
            type="email"
            disabled={!!newGuard.id}
            value={newGuard.email}
            onChange={(e) => setNewGuard({ ...newGuard, email: e.target.value })}
          />
          <div>
            <p className="text-[13px] font-medium text-neutral-900 mb-2">Allowed zones</p>
            <div className="space-y-2 max-h-40 overflow-y-auto border border-neutral-200 rounded-lg p-3">
              {zones.length === 0 && <p className="text-[13px] text-neutral-500">No zones yet. Add them on the Events page.</p>}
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

      <UnsentLogins logins={unsentLogins} onClose={() => setUnsentLogins([])} />
    </div>
  )
}

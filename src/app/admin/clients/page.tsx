"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { UnsentLogins, type UnsentLogin } from "@/components/UnsentLogins"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"

interface Organizer {
  id: string
  name: string
  created_at: string
  eventCount: number
  admins: string[]
  isYou: boolean
}

const EMPTY = { name: "", email: "" }

export default function AdminClientsPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const [organizers, setOrganizers] = React.useState<Organizer[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [form, setForm] = React.useState<typeof EMPTY | null>(null)
  const [error, setError] = React.useState<string | undefined>()
  const [busy, setBusy] = React.useState(false)
  const [unsent, setUnsent] = React.useState<UnsentLogin[]>([])

  const call = React.useCallback(async (body?: object) => {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch("/api/admin/organizers", {
      method: body ? "POST" : "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
      body: body && JSON.stringify(body),
    })
    const result = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(result.error ?? "Something went wrong. Try again.")
    return result
  }, [supabase])

  const load = React.useCallback(async () => {
    try {
      setOrganizers((await call()).organizers)
    } catch (e) {
      setLoadError((e as Error).message)
    }
  }, [call])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
    load()
  }, [load])

  const add = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form) return
    setBusy(true)
    try {
      const result = await call(form)
      if (result.emailSent) addToast(`Login details sent to ${form.email}`, "success")
      else setUnsent([{ email: form.email, password: result.tempPassword }])
      setForm(null)
      load()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (loadError) {
    return <PageHeader title="Clients" description={loadError === "Forbidden" ? "Only the Zonepass owner can manage clients." : loadError} />
  }
  if (!organizers) return <PageSkeleton label="Loading clients" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Clients"
        description="Each client runs their own events. They can't see yours or each other's, and you can't see theirs."
        actions={<Button onClick={() => { setError(undefined); setForm(EMPTY) }}>Add client</Button>}
      />
      <Card className="overflow-hidden">
        <table className="stack-table w-full text-left text-[14px]">
          <thead className="bg-neutral-50 text-neutral-600 border-b border-neutral-200">
            <tr>
              <th className="px-4 lg:px-6 py-3.5 font-medium">Client</th>
              <th className="px-4 lg:px-6 py-3.5 font-medium">Admin login</th>
              <th className="px-4 lg:px-6 py-3.5 font-medium">Events</th>
              <th className="px-4 lg:px-6 py-3.5 font-medium">Added</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-200">
            {organizers.map((o) => (
              <tr key={o.id}>
                <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900 [overflow-wrap:anywhere]">
                  {o.name}{o.isYou && <span className="font-normal text-neutral-600"> (you)</span>}
                </td>
                <td data-label="Admin login" className="px-4 lg:px-6 py-3.5 text-neutral-600 [overflow-wrap:anywhere]">{o.admins.join(", ")}</td>
                <td data-label="Events" className="px-4 lg:px-6 py-3.5 text-neutral-600">{o.eventCount}</td>
                <td data-label="Added" className="px-4 lg:px-6 py-3.5 text-neutral-600">{formatDate(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <Dialog
        isOpen={form !== null}
        onClose={() => setForm(null)}
        title="Add a client"
        footer={
          <>
            <Button variant="ghost" onClick={() => setForm(null)} disabled={busy}>Cancel</Button>
            <Button type="submit" form="client-form" disabled={busy || !form?.name || !form.email}>{busy ? "Adding..." : "Add client"}</Button>
          </>
        }
      >
        {form && (
          <form id="client-form" onSubmit={add} className="space-y-4">
            <Input label="Client name" value={form.name} maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            <Input label="Admin email" type="email" value={form.email} error={error} helperText="This person gets a login to create events and approve passes." onChange={(e) => { setForm({ ...form, email: e.target.value }); setError(undefined) }} />
          </form>
        )}
      </Dialog>
      <UnsentLogins logins={unsent} onClose={() => setUnsent([])} />
    </div>
  )
}

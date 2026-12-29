"use client"

import * as React from "react"
import { Plus } from "lucide-react"
import { useAdminEvents, type AdminEvent } from "@/components/AdminEvent"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"

interface Zone { id: string; event_id: string; name: string }
interface EventForm { id?: string; name: string; start: string; end: string }
interface ZoneForm { id?: string; eventId: string; name: string }

const linkClass = "text-[14px] font-medium text-brand hover:text-brand-dark"

export default function AdminEventsPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const { events, status, reload, selectEvent } = useAdminEvents()
  const [zones, setZones] = React.useState<Zone[]>([])
  const [eventForm, setEventForm] = React.useState<EventForm | null>(null)
  const [zoneForm, setZoneForm] = React.useState<ZoneForm | null>(null)
  const [closing, setClosing] = React.useState<AdminEvent | null>(null)
  const [error, setError] = React.useState<string | undefined>()
  const [busy, setBusy] = React.useState(false)

  const loadZones = React.useCallback(async () => {
    const { data, error } = await supabase.from("passmark_zones").select("id, event_id, name").order("name")
    if (error) addToast("The zones couldn't be loaded. Refresh the page.", "error")
    else setZones(data)
  }, [supabase, addToast])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
    loadZones()
  }, [loadZones])

  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!eventForm) return
    const name = eventForm.name.trim()
    if (!name || !eventForm.start || !eventForm.end) return setError("Enter a name and both dates.")
    if (eventForm.end < eventForm.start) return setError("The end date can't be before the start date.")
    setBusy(true)
    const values = { name, start_date: eventForm.start, end_date: eventForm.end }
    if (eventForm.id) {
      const { error } = await supabase.from("passmark_events").update(values).eq("id", eventForm.id)
      setBusy(false)
      if (error) return setError(error.message)
    } else {
      const { data: { user } } = await supabase.auth.getUser()
      const { data: me } = await supabase.from("passmark_admins").select("organizer_id").eq("id", user?.id).single()
      const { data, error } = await supabase
        .from("passmark_events")
        .insert({ ...values, organizer_id: me?.organizer_id, is_active: true })
        .select("id")
        .single()
      setBusy(false)
      if (error) return setError(error.message)
      selectEvent(data.id)
    }
    addToast(eventForm.id ? "Event saved" : "Event created. Add its access zones next.", "success")
    setEventForm(null)
    reload()
  }

  const setOpen = async (event: AdminEvent, open: boolean) => {
    setBusy(true)
    const { error } = await supabase.from("passmark_events").update({ is_active: open }).eq("id", event.id)
    setBusy(false)
    setClosing(null)
    if (error) return addToast(error.message, "error")
    addToast(open ? "Event reopened" : "Event closed", "success")
    reload()
  }

  const saveZone = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!zoneForm) return
    const name = zoneForm.name.trim()
    if (!name) return setError("Enter a zone name.")
    setBusy(true)
    const { error } = zoneForm.id
      ? await supabase.from("passmark_zones").update({ name }).eq("id", zoneForm.id)
      : await supabase.from("passmark_zones").insert({ event_id: zoneForm.eventId, name })
    setBusy(false)
    if (error) return setError(error.code === "23505" ? "This event already has a zone with that name." : error.message)
    addToast(zoneForm.id ? "Zone renamed" : `${name} added`, "success")
    loadZones()
    // Stay open after adding: events usually need several zones.
    setZoneForm(zoneForm.id ? null : { eventId: zoneForm.eventId, name: "" })
  }

  const deleteZone = async () => {
    if (!zoneForm?.id) return
    setBusy(true)
    const { data, error } = await supabase.from("passmark_zones").delete().eq("id", zoneForm.id).select("id")
    setBusy(false)
    if (error) return setError(error.message)
    if (data.length === 0) {
      return setError("This zone is used by an application, pass or guard, so it can't be deleted. You can rename it.")
    }
    addToast("Zone deleted", "success")
    setZoneForm(null)
    loadZones()
  }

  const openEventForm = (form: EventForm) => { setError(undefined); setEventForm(form) }
  const openZoneForm = (form: ZoneForm) => { setError(undefined); setZoneForm(form) }

  if (status === "loading") return <PageSkeleton label="Loading events" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Events"
        description="Each event has its own vendors, passes, zones and guards."
        actions={<Button onClick={() => openEventForm({ name: "", start: "", end: "" })}>New event</Button>}
      />

      {status === "failed" ? (
        <Card className="p-6 text-[14px] text-neutral-600">
          Your events couldn&apos;t be loaded. <button type="button" className={linkClass} onClick={reload}>Try again</button>
        </Card>
      ) : events.length === 0 ? (
        <Card className="p-8 text-center text-[14px] text-neutral-600">
          No events yet. Create one, add its zones, then invite your vendors.
        </Card>
      ) : (
        <div className="space-y-4">
          {events.map((event) => {
            const own = zones.filter((z) => z.event_id === event.id)
            return (
              <Card key={event.id}><section aria-label={event.name} className="p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                      <h2 className="text-lg font-semibold [overflow-wrap:anywhere]">{event.name}</h2>
                      <Badge status={event.is_active ? "OPEN" : "CLOSED"} />
                    </div>
                    <p className="text-[14px] text-neutral-600 mt-1">
                      {event.start_date.slice(0, 10) === event.end_date.slice(0, 10)
                        ? formatDate(event.start_date)
                        : `${formatDate(event.start_date)} to ${formatDate(event.end_date)}`}
                    </p>
                  </div>
                  <div className="flex gap-5">
                    <button
                      type="button"
                      className={linkClass}
                      onClick={() => openEventForm({
                        id: event.id,
                        name: event.name,
                        start: event.start_date.slice(0, 10),
                        end: event.end_date.slice(0, 10),
                      })}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={linkClass}
                      disabled={busy}
                      onClick={() => (event.is_active ? setClosing(event) : setOpen(event, true))}
                    >
                      {event.is_active ? "Close event" : "Reopen event"}
                    </button>
                  </div>
                </div>
                <div>
                  <h3 className="text-[13px] font-medium text-neutral-600 mb-2">Access zones</h3>
                  <div className="flex flex-wrap gap-2">
                    {own.map((z) => (
                      <button
                        key={z.id}
                        type="button"
                        aria-label={`Edit zone ${z.name}`}
                        onClick={() => openZoneForm({ id: z.id, eventId: event.id, name: z.name })}
                        className="min-h-10 px-4 py-1.5 rounded-full bg-brand-light text-brand-dark hover:bg-[#DEDCF8] text-[14px] font-medium text-left [overflow-wrap:anywhere] transition-colors"
                      >
                        {z.name}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => openZoneForm({ eventId: event.id, name: "" })}
                      className="inline-flex items-center gap-1.5 h-10 px-4 rounded-full border border-neutral-300 hover:border-neutral-400 text-[14px] font-medium text-neutral-800 transition-colors"
                    >
                      <Plus className="w-4 h-4" aria-hidden />
                      Add zone
                    </button>
                  </div>
                </div>
              </section></Card>
            )
          })}
        </div>
      )}

      <Dialog
        isOpen={eventForm !== null}
        onClose={() => setEventForm(null)}
        title={eventForm?.id ? "Edit event" : "New event"}
        footer={
          <>
            <Button variant="ghost" onClick={() => setEventForm(null)} disabled={busy}>Cancel</Button>
            <Button type="submit" form="event-form" disabled={busy}>{busy ? "Saving..." : eventForm?.id ? "Save" : "Create event"}</Button>
          </>
        }
      >
        {eventForm && (
          <form id="event-form" noValidate onSubmit={saveEvent} className="space-y-4">
            <Input label="Event name" value={eventForm.name} maxLength={120} onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="First day" type="date" value={eventForm.start} onChange={(e) => setEventForm({ ...eventForm, start: e.target.value })} />
              <Input label="Last day" type="date" min={eventForm.start || undefined} value={eventForm.end} onChange={(e) => setEventForm({ ...eventForm, end: e.target.value })} />
            </div>
            {error && <p role="alert" className="text-[13px] font-medium text-danger">{error}</p>}
          </form>
        )}
      </Dialog>

      <Dialog
        isOpen={zoneForm !== null}
        onClose={() => setZoneForm(null)}
        title={zoneForm?.id ? "Edit zone" : "Add zones"}
        footer={
          <>
            {zoneForm?.id && (
              <Button variant="ghost" className="mr-auto text-danger hover:text-red-800" onClick={deleteZone} disabled={busy}>Delete zone</Button>
            )}
            <Button variant="ghost" onClick={() => setZoneForm(null)} disabled={busy}>{zoneForm?.id ? "Cancel" : "Done"}</Button>
            <Button type="submit" form="zone-form" disabled={busy}>{zoneForm?.id ? "Save" : "Add zone"}</Button>
          </>
        }
      >
        {zoneForm && (
          <form id="zone-form" onSubmit={saveZone}>
            <Input
              label="Zone name"
              placeholder="e.g. Backstage"
              maxLength={60}
              value={zoneForm.name}
              error={error}
              helperText={zoneForm.id ? "Printed passes keep the old name." : "Add one at a time. Vendors choose from these when they apply."}
              onChange={(e) => { setZoneForm({ ...zoneForm, name: e.target.value }); setError(undefined) }}
            />
          </form>
        )}
      </Dialog>

      <Dialog
        isOpen={closing !== null}
        onClose={() => setClosing(null)}
        title="Close this event?"
        footer={
          <>
            <Button variant="ghost" onClick={() => setClosing(null)} disabled={busy}>Cancel</Button>
            <Button onClick={() => closing && setOpen(closing, false)} disabled={busy}>Close event</Button>
          </>
        }
      >
        <p className="text-[14px] text-neutral-600">
          Vendors won&apos;t be able to submit or change applications for {closing?.name}. Passes already issued keep
          working at the gate, and you can move its vendors and staff to another event. You can reopen it at any time.
        </p>
      </Dialog>
    </div>
  )
}

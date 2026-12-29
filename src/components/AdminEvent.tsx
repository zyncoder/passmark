"use client"

import * as React from "react"
import { createClient } from "@/utils/supabase/client"

export interface AdminEvent {
  id: string
  name: string
  start_date: string
  end_date: string
  is_active: boolean
}

interface AdminEventContext {
  events: AdminEvent[]
  /** The event the admin is working on. Null when they have none yet. */
  event: AdminEvent | null
  selectEvent: (id: string) => void
  reload: () => Promise<void>
  status: "loading" | "ready" | "failed"
}

const Context = React.createContext<AdminEventContext | null>(null)
const STORAGE_KEY = "zonepass-admin-event"

export function AdminEventProvider({ children }: { children: React.ReactNode }) {
  const supabase = createClient()
  const [events, setEvents] = React.useState<AdminEvent[]>([])
  const [selectedId, setSelectedId] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState<AdminEventContext["status"]>("loading")

  const reload = React.useCallback(async () => {
    const { data, error } = await supabase
      .from("passmark_events")
      .select("id, name, start_date, end_date, is_active, organizers:passmark_organizers!inner ( id )")
      .order("start_date", { ascending: false })
    if (error) return setStatus("failed")
    setEvents(data)
    setSelectedId((id) => id ?? localStorage.getItem(STORAGE_KEY))
    setStatus("ready")
  }, [supabase])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
    reload()
  }, [reload])

  const selectEvent = React.useCallback((id: string) => {
    localStorage.setItem(STORAGE_KEY, id)
    setSelectedId(id)
  }, [])

  const event = events.find((e) => e.id === selectedId) ?? events.find((e) => e.is_active) ?? events[0] ?? null
  const value = React.useMemo(
    () => ({ events, event, selectEvent, reload, status }),
    [events, event, selectEvent, reload, status]
  )
  return <Context.Provider value={value}>{children}</Context.Provider>
}

export function useAdminEvents(): AdminEventContext {
  const value = React.useContext(Context)
  if (!value) throw new Error("useAdminEvents needs an AdminEventProvider")
  return value
}

/** For pages the admin layout only renders once an event is selected. */
export function useAdminEvent(): AdminEvent {
  const { event } = useAdminEvents()
  if (!event) throw new Error("No event selected")
  return event
}

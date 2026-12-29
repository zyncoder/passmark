"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { useToast } from "@/hooks/use-toast"
import { formatDate } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"

interface EnquiryRow {
  id: string
  name: string
  contact: string
  event: string
  passes: number | null
  created_at: string
  replied_at: string | null
}

export default function AdminEnquiriesPage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const [rows, setRows] = React.useState<EnquiryRow[] | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  const call = React.useCallback(async (body?: object) => {
    const { data: { session } } = await supabase.auth.getSession()
    const res = await fetch("/api/admin/enquiries", {
      method: body ? "PATCH" : "GET",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
      body: body && JSON.stringify(body),
    })
    const result = await res.json().catch(() => ({}))
    if (!res.ok) throw new Error(result.error ?? "Something went wrong. Try again.")
    return result
  }, [supabase])

  React.useEffect(() => {
    call().then((r) => setRows(r.enquiries), (e) => setLoadError(e.message))
  }, [call])

  const setReplied = async (row: EnquiryRow, replied: boolean) => {
    try {
      await call({ id: row.id, replied })
      setRows((all) => all!.map((r) => (r.id === row.id ? { ...r, replied_at: replied ? new Date().toISOString() : null } : r)))
    } catch (e) {
      addToast((e as Error).message, "error")
    }
  }

  if (loadError) {
    return <PageHeader title="Enquiries" description={loadError === "Forbidden" ? "Only the Zonepass owner can read enquiries." : loadError} />
  }
  if (!rows) return <PageSkeleton label="Loading enquiries" />

  return (
    <div className="space-y-6">
      <PageHeader title="Enquiries" description="Quote requests from your website. New ones aren't emailed to you, so check here." />
      {rows.length === 0 ? (
        <Card className="p-8 text-[15px] text-neutral-600">No enquiries yet. Requests from the quote form on your homepage appear here.</Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id}>
              <Card className="p-5 flex flex-col sm:flex-row sm:items-start gap-4">
                <div className="flex-1 min-w-0 text-[15px] [overflow-wrap:anywhere]">
                  <p className="font-semibold">{r.name}</p>
                  <a className="inline-block py-1 font-medium text-brand underline underline-offset-4" href={r.contact.includes("@") ? `mailto:${encodeURIComponent(r.contact)}` : `tel:${r.contact.replace(/[^\d+]/g, "")}`}>
                    {r.contact}
                  </a>
                  <p className="text-neutral-600">
                    {formatDate(r.created_at)}{r.passes ? `, ${r.passes.toLocaleString("en-IN")} passes` : ""}{r.replied_at ? `, replied ${formatDate(r.replied_at)}` : ""}
                  </p>
                  {r.event && <p className="mt-2 whitespace-pre-line">{r.event}</p>}
                </div>
                <Button variant={r.replied_at ? "ghost" : "secondary"} onClick={() => setReplied(r, !r.replied_at)}>
                  {r.replied_at ? "Mark as not replied" : "Mark as replied"}
                </Button>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

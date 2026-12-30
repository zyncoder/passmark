"use client"

import * as React from "react"
import { createClient } from "@/utils/supabase/client"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { drainOutbox, getCredential } from "@/lib/guard-db"
import { flushScanOutbox } from "@/lib/guard-sync"

const ALLOWED = "bg-green-100 text-green-800"
const DENIED = "bg-red-50 text-red-800"

const OUTCOME: Record<string, { label: string; className: string }> = {
  ALLOW: { label: "Allowed", className: ALLOWED },
  DENY_ZONE: { label: "Wrong zone", className: DENIED },
  DENY_REVOKED: { label: "Revoked", className: DENIED },
  DENY_INVALID: { label: "Invalid", className: DENIED },
  ALREADY_SCANNED: { label: "Repeat scan", className: "bg-amber-100 text-amber-900" },
}

export default function GuardLogPage() {
  const supabase = createClient()
  const [serverScans, setServerScans] = React.useState<any[]>([])
  const [pending, setPending] = React.useState<any[]>([])
  const [busy, setBusy] = React.useState(false)

  const load = React.useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return
    // Scans still on this phone come first: they must show with no signal too.
    const outbox = await drainOutbox()
    setPending(
      (
        await Promise.all(
          outbox.map(async (s) => ({
            id: `waiting-${s.id}`,
            name: s.credentialId ? (await getCredential(s.credentialId))?.applicantName : undefined,
            zone_label: s.zoneLabel,
            scanned_at: s.scannedAt,
            reason: s.reason,
            outcome: s.outcome,
          }))
        )
      ).reverse()
    )
    const res = await fetch("/api/guard/scans?limit=100", {
      headers: { Authorization: `Bearer ${session.access_token}` },
      cache: "no-store",
    }).then((r) => (r.ok ? r.json() : null), () => null)
    if (res) setServerScans(res.scans ?? [])
  }, [supabase])

  React.useEffect(() => {
    load()
  }, [load])

  const flush = async () => {
    setBusy(true)
    await flushScanOutbox()
    await load()
    setBusy(false)
  }

  return (
    <div className="flex-1 flex flex-col p-5 gap-5 w-full max-w-xl mx-auto">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.03em] leading-tight">Scan log</h1>
        <p className="text-[13px] text-neutral-600 mt-1">
          {pending.length > 0
            ? `${pending.length} ${pending.length === 1 ? "scan is" : "scans are"} saved on this phone.`
            : "All scans synced."}
        </p>
      </div>

      {pending.length > 0 && (
        <Card className="bg-peach">
          <div className="p-4 flex items-center justify-between">
            <p className="text-[14px]">{pending.length} pending sync</p>
            <Button onClick={flush} disabled={busy}>
              {busy ? "Syncing..." : "Sync now"}
            </Button>
          </div>
        </Card>
      )}

      <Card className="overflow-hidden">
        <div className="divide-y divide-neutral-200">
          {serverScans.length + pending.length === 0 && (
            <p className="p-4 text-[14px] text-neutral-600">No scans yet.</p>
          )}
          {[...pending, ...serverScans].map((s) => (
            <div key={s.id} className="px-5 py-3.5 flex items-center gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-medium truncate">
                  {s.name ?? (s.credentials?.applications
                    ? `${s.credentials.applications.first_name} ${s.credentials.applications.last_name}`
                    : "Unknown pass")}
                </p>
                <p className="text-[13px] text-neutral-600">
                  {s.zone_label} · {new Date(s.scanned_at).toLocaleTimeString("en-GB")}
                </p>
                {s.reason && <p className="text-[13px] text-neutral-600">{s.reason}</p>}
              </div>
              <span className={`px-2.5 py-1 rounded-full text-[12px] font-semibold whitespace-nowrap ${OUTCOME[s.outcome]?.className ?? "bg-neutral-100"}`}>
                {OUTCOME[s.outcome]?.label ?? s.outcome}
              </span>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

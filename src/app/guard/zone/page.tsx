"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { useToast } from "@/hooks/use-toast"
import { pullCredentialSync, lastSyncTime } from "@/lib/guard-sync"
import { getMeta, setMeta } from "@/lib/guard-db"

interface AssignedZone { id: string; name: string }

export default function GuardZonePage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [zones, setZones] = React.useState<AssignedZone[]>([])
  const [activeZoneId, setActiveZoneId] = React.useState<string | null>(null)
  const [busy, setBusy] = React.useState(false)
  const [photos, setPhotos] = React.useState<{ saved: number; total: number } | null>(null)
  const [synced, setSynced] = React.useState<number | null>(null)

  const load = React.useCallback(async () => {
    const cachedZones = (await getMeta<AssignedZone[]>("assigned_zones")) ?? []
    setZones(cachedZones)
    const active = (await getMeta<string>("active_zone_id")) ?? null
    setActiveZoneId(active)
    setSynced(await lastSyncTime())
  }, [])

  React.useEffect(() => {
    load()
  }, [load])

  const sync = async () => {
    setBusy(true)
    const result = await pullCredentialSync((saved, total) => setPhotos({ saved, total }))
    if (!result.ok) {
      addToast(result.reason ?? "Sync failed", "error")
    } else {
      addToast(`Synced ${result.credentials} credentials`, "success")
      await load()
    }
    setBusy(false)
  }

  const pickZone = async (zone: AssignedZone) => {
    await setMeta("active_zone_id", zone.id)
    await setMeta("active_zone_name", zone.name)
    setActiveZoneId(zone.id)
    addToast(`Checking ${zone.name}`, "success")
    router.push("/guard/scan")
  }

  return (
    <div className="flex-1 flex flex-col p-5 gap-6 w-full max-w-xl mx-auto">
      <div>
        <h1 className="text-[28px] font-semibold tracking-[-0.03em] leading-tight">Choose your checkpoint</h1>
        <p className="text-[13px] text-neutral-600 mt-1">
          Only passes with access to this zone will be allowed through.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] text-neutral-600">Last credential sync</p>
              <p className="text-[14px] font-semibold">
                {synced ? new Date(synced).toLocaleTimeString("en-GB") : "Never"}
              </p>
              {photos && photos.total > 0 && (
                <p className="text-[13px] text-neutral-600 tabular-nums">
                  {photos.saved} of {photos.total} photos saved on this phone
                </p>
              )}
            </div>
            <Button onClick={sync} disabled={busy}>
              {busy ? "Syncing..." : "Sync now"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3">
        {zones.length === 0 && (
          <p className="text-[13px] text-neutral-600">
            No zones assigned. Tap <strong>Sync now</strong>, or ask Admin to assign zones.
          </p>
        )}
        {zones.map((z) => (
          <button
            type="button"
            key={z.id}
            onClick={() => pickZone(z)}
            className={`text-left bg-white rounded-3xl p-5 min-h-16 shadow-[0_1px_2px_rgba(30,24,70,0.05),0_12px_32px_-20px_rgba(60,45,140,0.3)] hover:bg-neutral-50 flex justify-between items-center transition-colors ${
              z.id === activeZoneId ? "ring-2 ring-ink" : ""
            }`}
          >
            <div>
              <p className="text-[16px] font-semibold">{z.name}</p>
              <p className="text-[13px] text-neutral-600">Tap to start scanning this zone</p>
            </div>
            {z.id === activeZoneId && (
              <span className="rounded-full bg-mint px-3 py-1 text-[13px] font-semibold text-ink">Current</span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

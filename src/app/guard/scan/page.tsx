"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { CheckCircle2, XCircle, AlertCircle, RefreshCw } from "lucide-react"
import { ApplicantPhoto } from "@/components/ApplicantPhoto"
import { QrScanner } from "@/components/QrScanner"
import {
  enqueueScan,
  getCredential,
  getLocalScan,
  getMeta,
  markScanned,
  type ScanOutcome,
} from "@/lib/guard-db"
import { getSavedPhoto } from "@/lib/guard-photos"
import { flushScanOutbox, pullCredentialSync, requestBackgroundSync } from "@/lib/guard-sync"

interface ScanResult {
  outcome: ScanOutcome
  applicantName?: string
  org?: string
  designation?: string
  photoPath?: string | null
  /** The copy saved on this phone. */
  photoUrl?: string
  reason?: string
  firstScannedAt?: string
}

const RESULT_DISPLAY_MS = 2500

function getDeviceId(): string {
  if (typeof window === "undefined") return "ssr"
  let v = localStorage.getItem("zonepass-device-id")
  if (!v) {
    v = `${navigator.platform || "web"}-${Math.random().toString(36).slice(2, 10)}`
    localStorage.setItem("zonepass-device-id", v)
  }
  return v
}

function playTone(kind: "allow" | "deny" | "warn") {
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain)
    gain.connect(ctx.destination)
    if (kind === "allow") {
      osc.frequency.value = 880
      osc.type = "sine"
      gain.gain.value = 0.12
      osc.start()
      setTimeout(() => { osc.frequency.value = 1320 }, 70)
      setTimeout(() => { osc.stop(); ctx.close() }, 220)
    } else if (kind === "deny") {
      osc.frequency.value = 220
      osc.type = "square"
      gain.gain.value = 0.16
      osc.start()
      setTimeout(() => { osc.stop(); ctx.close() }, 380)
    } else {
      osc.frequency.value = 520
      osc.type = "triangle"
      gain.gain.value = 0.14
      osc.start()
      setTimeout(() => { osc.frequency.value = 360 }, 90)
      setTimeout(() => { osc.stop(); ctx.close() }, 320)
    }
  } catch {
    /* audio disabled */
  }
}

export default function GuardScanPage() {
  const router = useRouter()
  const [activeZone, setActiveZone] = React.useState<{ id: string; name: string } | null>(null)
  const [result, setResult] = React.useState<ScanResult | null>(null)
  const [online, setOnline] = React.useState(true)
  const [busy, setBusy] = React.useState(false)
  const cooldownRef = React.useRef(false)
  const hideTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  const photoUrl = result?.photoUrl
  React.useEffect(() => {
    if (photoUrl) return () => URL.revokeObjectURL(photoUrl)
  }, [photoUrl])

  React.useEffect(() => {
    const update = () => setOnline(navigator.onLine)
    update()
    window.addEventListener("online", update)
    window.addEventListener("offline", update)
    return () => {
      window.removeEventListener("online", update)
      window.removeEventListener("offline", update)
    }
  }, [])

  React.useEffect(() => {
    (async () => {
      const zoneId = await getMeta<string>("active_zone_id")
      const zoneName = await getMeta<string>("active_zone_name")
      if (!zoneId || !zoneName) {
        router.replace("/guard/zone")
        return
      }
      setActiveZone({ id: zoneId, name: zoneName })
    })()
  }, [router])

  // Auto-flush outbox whenever we come back online.
  React.useEffect(() => {
    if (!online) return
    flushScanOutbox().catch(() => {})
  }, [online])

  // Listen for service-worker prompts to flush.
  React.useEffect(() => {
    if (!("serviceWorker" in navigator)) return
    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === "SYNC") {
        flushScanOutbox().catch(() => {})
      }
    }
    navigator.serviceWorker.addEventListener("message", onMessage)
    return () => navigator.serviceWorker.removeEventListener("message", onMessage)
  }, [])

  const handleScan = React.useCallback(
    async (rawText: string) => {
      if (!activeZone) return
      if (cooldownRef.current) return
      cooldownRef.current = true
      setTimeout(() => { cooldownRef.current = false }, 1200)

      const idx = rawText.lastIndexOf(".")
      const payload = idx > 0 ? rawText.slice(0, idx) : rawText
      const parts = payload.split("|")
      const credentialId = parts[0]

      let res: ScanResult
      let outcome: ScanOutcome = "DENY_INVALID"
      let credId: string | null = null

      if (!credentialId) {
        res = { outcome: "DENY_INVALID", reason: "Unrecognised QR" }
      } else {
        const cached = await getCredential(credentialId)
        if (!cached) {
          res = { outcome: "DENY_INVALID", reason: "Unknown credential. Try Sync." }
        } else if (!cached.isActive) {
          credId = cached.credentialId
          res = {
            outcome: "DENY_REVOKED",
            applicantName: cached.applicantName,
            org: cached.orgName ?? undefined,
            designation: cached.designation ?? undefined,
            photoPath: cached.photoPath,
            reason: "This pass was cancelled",
          }
        } else if (!cached.zones.includes(activeZone.id)) {
          credId = cached.credentialId
          res = {
            outcome: "DENY_ZONE",
            applicantName: cached.applicantName,
            org: cached.orgName ?? undefined,
            designation: cached.designation ?? undefined,
            photoPath: cached.photoPath,
            reason: `${activeZone.name} not in credential`,
          }
        } else {
          const prior = await getLocalScan(cached.credentialId)
          if (prior && prior.zoneId === activeZone.id) {
            credId = cached.credentialId
            res = {
              outcome: "ALREADY_SCANNED",
              applicantName: cached.applicantName,
              org: cached.orgName ?? undefined,
              designation: cached.designation ?? undefined,
              photoPath: cached.photoPath,
              reason: "Already scanned",
              firstScannedAt: prior.scannedAt,
            }
          } else {
            credId = cached.credentialId
            res = {
              outcome: "ALLOW",
              applicantName: cached.applicantName,
              org: cached.orgName ?? undefined,
              designation: cached.designation ?? undefined,
              photoPath: cached.photoPath,
            }
            await markScanned(cached.credentialId, activeZone.id)
          }
        }
      }

      const photo = await getSavedPhoto(res.photoPath ?? null)
      if (photo) res.photoUrl = URL.createObjectURL(photo)

      outcome = res.outcome
      setResult(res)
      // Restarted for each scan, so an earlier one can't hide this result early.
      clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => setResult(null), RESULT_DISPLAY_MS)

      if (outcome === "ALLOW") playTone("allow")
      else if (outcome === "ALREADY_SCANNED") playTone("warn")
      else playTone("deny")

      // Persist + try to sync
      // No auth lookup here: it needs the network, and offline scans were lost
      // when it failed. The server takes the guard from the token on upload.
      await enqueueScan({
        credentialId: credId,
        eventId: (await getMeta<string>("event_id")) ?? "",
        zoneId: activeZone.id,
        zoneLabel: activeZone.name,
        outcome,
        reason: res.reason ?? null,
        scannedAt: new Date().toISOString(),
        deviceId: getDeviceId(),
        rawPayload: rawText,
      })
      if (navigator.onLine) {
        flushScanOutbox().catch(() => {})
      } else {
        requestBackgroundSync("zonepass-scan-sync").catch(() => {})
      }
    },
    [activeZone]
  )

  const handleResync = async () => {
    setBusy(true)
    await pullCredentialSync()
    setBusy(false)
  }

  if (!activeZone) {
    return <div className="p-6 text-neutral-600">Opening your checkpoint...</div>
  }

  const flash =
    result?.outcome === "ALLOW"
      ? "bg-green-700 text-white"
      : result?.outcome === "ALREADY_SCANNED"
      ? "bg-amber-300 text-amber-950"
      : result
      ? "bg-red-700 text-white"
      : ""

  return (
    <div className="flex-1 flex flex-col w-full max-w-xl mx-auto">
      <div className="px-5 pt-5 pb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-[13px] text-neutral-600">Checkpoint</p>
          <h1 className="text-[24px] font-semibold tracking-[-0.03em] leading-tight">{activeZone.name}</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[13px] font-medium px-2.5 py-1 rounded-full ${online ? "bg-green-100 text-green-800" : "bg-amber-300 text-amber-950"}`}>
            {online ? "Online" : "Offline"}
          </span>
          <button
            onClick={handleResync}
            type="button"
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white shadow-[0_4px_14px_-6px_rgba(40,32,110,0.4)] hover:bg-neutral-100"
            aria-label="Sync credentials"
            disabled={busy}
          >
            <RefreshCw className={`w-4 h-4 ${busy ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="flex-1 flex px-4 pb-2">
        <QrScanner
          active={!result}
          onDecode={handleScan}
          hint="Hold the QR steady inside the frame. Results play a sound; check the screen if sound is off."
          className="aspect-auto min-h-[380px] rounded-[32px] ring-4 ring-white"
        />
      </div>

      {result && (
        <div role="alert" className={`pointer-events-none fixed inset-0 z-50 ${flash} flex items-center justify-center`}>
          <div className="text-center px-6 max-w-sm">
            <div className="flex items-center justify-center gap-5 mb-5">
              {result.photoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element -- a copy stored on this phone
                <img src={result.photoUrl} alt="Pass holder" className="w-32 h-40 rounded-2xl object-cover bg-black/20" />
              ) : online && (
                <ApplicantPhoto
                  path={result.photoPath}
                  alt="Pass holder"
                  className="w-32 h-40 rounded-2xl object-cover bg-black/20"
                />
              )}
              {result.outcome === "ALLOW" ? (
                <CheckCircle2 className="w-20 h-20" aria-hidden />
              ) : result.outcome === "ALREADY_SCANNED" ? (
                <AlertCircle className="w-20 h-20" aria-hidden />
              ) : (
                <XCircle className="w-20 h-20" aria-hidden />
              )}
            </div>
            <p className="text-4xl font-semibold tracking-[-0.03em] mb-2">
              {result.outcome === "ALLOW"
                ? "Access granted"
                : result.outcome === "ALREADY_SCANNED"
                ? "Already scanned"
                : "Access denied"}
            </p>
            {result.applicantName && (
              <p className="text-xl font-semibold">{result.applicantName}</p>
            )}
            {result.org && (
              <p className="text-[16px]">
                {result.org}
                {result.designation ? ` · ${result.designation}` : ""}
              </p>
            )}
            {result.reason && (
              <p className="text-[16px] font-medium mt-3">{result.reason}</p>
            )}
            {result.firstScannedAt && (
              <p className="text-[15px] mt-1">
                First scanned at {new Date(result.firstScannedAt).toLocaleTimeString("en-GB")}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

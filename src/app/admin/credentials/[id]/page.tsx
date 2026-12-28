"use client"

import * as React from "react"
import Link from "next/link"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { Badge } from "@/components/ui/badge"
import { formatDateTime } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useToast } from "@/hooks/use-toast"

export default function AdminCredentialDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = createClient()
  const { addToast } = useToast()
  const [id, setId] = React.useState<string | null>(null)
  const [cred, setCred] = React.useState<any>(null)
  const [zones, setZones] = React.useState<string[]>([])
  const [serial, setSerial] = React.useState("")
  const [reason, setReason] = React.useState("")
  const [scannedToken, setScannedToken] = React.useState("")
  const [busy, setBusy] = React.useState(false)

  React.useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  const load = React.useCallback(async () => {
    if (!id) return
    const { data } = await supabase
      .from("passmark_credentials")
      .select(`
        *,
        applications:passmark_applications ( first_name, last_name, designation, email, mobile, photo_url, vendor_profiles:passmark_vendor_profiles ( org_name ) )
      `)
      .eq("id", id)
      .single()
    setCred(data)
    setSerial(data?.serial_number || "")

    const { data: cz } = await supabase
      .from("passmark_credential_zones")
      .select("zones:passmark_zones ( name )")
      .eq("credential_id", id)
    setZones((cz || []).map((z: any) => z.zones?.name).filter(Boolean))
  }, [id, supabase])

  React.useEffect(() => {
    load()
  }, [load])

  const headers = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    return {
      "Content-Type": "application/json",
      Authorization: `Bearer ${session?.access_token}`,
    }
  }

  const handleMap = async () => {
    if (!serial.trim()) return addToast("Enter the serial printed on the card.", "error")
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/credentials/${id}/map`, {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ serial: serial.trim(), scannedToken: scannedToken.trim() || undefined }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      addToast("Serial mapped", "success")
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setBusy(false)
    }
  }

  const handleInvalidate = async () => {
    if (!confirm("Revoke this credential? Guards will deny it on the next scan. This cannot be undone here.")) return
    setBusy(true)
    try {
      const res = await fetch(`/api/admin/credentials/${id}/invalidate`, {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ reason }),
      })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error)
      addToast("Credential revoked", "success")
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setBusy(false)
    }
  }

  if (!cred) return <PageSkeleton label="Loading credential" />

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/credentials" className="inline-block py-1 mb-2 text-[14px] font-medium text-neutral-600 hover:text-neutral-900 underline-offset-4 hover:underline">
          All credentials
        </Link>
        <PageHeader
          title={`${cred.applications?.first_name ?? ""} ${cred.applications?.last_name ?? ""}`}
          description={[cred.applications?.vendor_profiles?.org_name, cred.applications?.designation].filter(Boolean).join(" · ")}
          badge={<Badge status={cred.is_active ? "ACTIVE" : "REVOKED"} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-[15px] font-semibold text-neutral-900">QR code</h2>
            {cred.qr_data_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={cred.qr_data_url} alt="QR" className="w-48 h-48 border border-neutral-200 rounded-lg" />
            )}
            <div className="text-[13px] text-neutral-600 break-all">
              <strong className="text-neutral-700">Payload:</strong> <code>{cred.qr_payload}</code>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-[15px] font-semibold text-neutral-900">Allowed zones</h2>
            <div className="flex flex-wrap gap-2">
              {zones.map((z, i) => (
                <span key={i} className="px-3 py-1 bg-neutral-100 rounded-full text-[13px] font-medium">{z}</span>
              ))}
              {zones.length === 0 && <span className="text-[13px] text-neutral-500">No zones</span>}
            </div>
            <hr className="border-neutral-200" />
            <h2 className="text-[15px] font-semibold text-neutral-900">Print</h2>
            <Badge status={cred.print_status} />
            {cred.printed_at && (
              <p className="text-[13px] text-neutral-600">Printed {formatDateTime(cred.printed_at)}</p>
            )}
            {cred.mapped_at && (
              <p className="text-[13px] text-neutral-600">Mapped {formatDateTime(cred.mapped_at)}</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-4">
            <h2 className="text-[15px] font-semibold text-neutral-900">Map serial</h2>
            <Input
              label="Physical serial number"
              placeholder="e.g. SN-00042"
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              disabled={busy || !cred.is_active}
            />
            <Input
              label="Scanned QR token (optional)"
              helperText="Paste it to check the card matches this credential."
              value={scannedToken}
              onChange={(e) => setScannedToken(e.target.value)}
              disabled={busy || !cred.is_active}
            />
            <Button onClick={handleMap} disabled={busy || !cred.is_active} className="w-full">
              {busy ? "Mapping..." : "Map credential"}
            </Button>

            <hr className="border-neutral-200" />

            <h2 className="text-[15px] font-semibold text-neutral-900">Revoke</h2>
            <Input
              label="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              disabled={busy || !cred.is_active}
            />
            <Button variant="danger" className="w-full" onClick={handleInvalidate} disabled={busy || !cred.is_active}>
              {busy ? "Revoking..." : "Revoke credential"}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

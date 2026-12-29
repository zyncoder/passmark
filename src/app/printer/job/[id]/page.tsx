"use client"

import * as React from "react"
import Link from "next/link"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { Badge } from "@/components/ui/badge"
import { useRouter } from "next/navigation"
import { createClient } from "@/utils/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { ApplicantPhoto } from "@/components/ApplicantPhoto"
import { getPrintJob, type PrintJob } from "@/lib/print-job"
import { QrScanner } from "@/components/QrScanner"

export default function PrinterJobPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = createClient()
  const router = useRouter()
  const { addToast } = useToast()
  const [id, setId] = React.useState<string | null>(null)
  const [job, setJob] = React.useState<PrintJob | null | undefined>()
  const [busy, setBusy] = React.useState(false)
  const [scanOpen, setScanOpen] = React.useState(false)

  React.useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  const load = React.useCallback(async () => {
    if (!id) return
    setJob(await getPrintJob(supabase, id))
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

  const markPrinting = async () => {
    setBusy(true)
    try {
      const res = await fetch(`/api/printer/credentials/${id}/start`, {
        method: "POST",
        headers: await headers(),
      })
      const r = await res.json()
      if (!res.ok) throw new Error(r.error)
      addToast("Marked as printing", "success")
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setBusy(false)
    }
  }

  const handleScan = async (text: string) => {
    setScanOpen(false)
    setBusy(true)
    try {
      const res = await fetch(`/api/printer/credentials/${id}/confirm`, {
        method: "POST",
        headers: await headers(),
        body: JSON.stringify({ scannedToken: text }),
      })
      const r = await res.json()
      if (!res.ok) throw new Error(r.error)
      addToast("Print confirmed", "success")
      load()
    } catch (e: any) {
      addToast(e.message, "error")
    } finally {
      setBusy(false)
    }
  }

  if (job === undefined) return <PageSkeleton label="Loading job" />
  if (!job) return <p className="text-neutral-600">This print job wasn&apos;t found.</p>
  const zones = job.zone_names

  return (
    <div className="space-y-6">
      <div>
        <Link href="/printer/queue" className="inline-block py-1 mb-2 text-[14px] font-medium text-neutral-600 hover:text-neutral-900 underline-offset-4 hover:underline">
          Print queue
        </Link>
        <PageHeader
          title={`${job.first_name ?? ""} ${job.last_name ?? ""}`}
          description={[job.org_name, job.designation].filter(Boolean).join(" · ")}
          badge={<Badge status={job.print_status} />}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <Card className="lg:order-last lg:sticky lg:top-6">
          <CardContent className="p-6 space-y-4">
            <h2 className="text-[15px] font-semibold text-neutral-900">Print this card</h2>
            <Button
              className="w-full"
              variant={job.print_status === "PENDING" ? "default" : "secondary"}
              onClick={markPrinting}
              disabled={busy || job.print_status !== "PENDING"}
            >
              1. Mark as printing
            </Button>
            <Button
              className="w-full"
              variant="secondary"
              onClick={() => router.push(`/printer/print/${id}`)}
              disabled={job.print_status === "PENDING"}
            >
              2. Print card
            </Button>
            <Button
              className="w-full"
              variant={job.print_status === "PRINTING" ? "default" : "secondary"}
              onClick={() => setScanOpen(true)}
              disabled={
                busy ||
                job.print_status === "PENDING" ||
                job.print_status === "PRINTED" ||
                job.print_status === "MAPPED"
              }
            >
              3. Scan to confirm
            </Button>
            {(job.print_status === "PRINTED" || job.print_status === "MAPPED") && (
              <p className="text-[13px] text-green-700 text-center">
                Printed{job.print_status === "MAPPED" ? " · Mapped" : ""}.
              </p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <h2 className="text-[15px] font-semibold text-neutral-900 mb-3">Photo</h2>
            <div className="w-full max-w-60 aspect-[4/5] bg-neutral-100 rounded-xl overflow-hidden">
              <ApplicantPhoto
                path={job.photo_path}
                alt=""
                className="w-full h-full object-cover"
                fallback={(message) => (
                  <div className="flex items-center justify-center w-full h-full text-neutral-600 text-sm">{message}</div>
                )}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-3">
            <h2 className="text-[15px] font-semibold text-neutral-900">Access zones</h2>
            <div className="flex flex-wrap gap-2">
              {zones.map((z, i) => (
                <span key={i} className="px-3 py-1 bg-neutral-100 rounded-full text-[13px] font-medium">{z}</span>
              ))}
              {zones.length === 0 && <span className="text-[13px] text-neutral-500">None</span>}
            </div>
            <hr className="border-neutral-200" />
            <h2 className="text-[15px] font-semibold text-neutral-900">QR</h2>
            {job.qr_data_url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={job.qr_data_url} alt="QR" className="w-40 h-40 border border-neutral-200 rounded-lg" />
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog
        isOpen={scanOpen}
        onClose={() => setScanOpen(false)}
        title="Scan printed QR to confirm"
        footer={
          <Button variant="ghost" onClick={() => setScanOpen(false)}>Cancel</Button>
        }
      >
        <p className="text-[13px] text-neutral-600 mb-3">
          Point the camera at the QR on the printed card. We&apos;ll verify the signature.
        </p>
        <QrScanner active={scanOpen} onDecode={handleScan} />
      </Dialog>
    </div>
  )
}

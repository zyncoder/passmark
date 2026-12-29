"use client"

import * as React from "react"
import Link from "next/link"
import { Button, buttonClass } from "@/components/ui/button"
import { ApplicantPhoto } from "@/components/ApplicantPhoto"
import { getPrintJob, type PrintJob } from "@/lib/print-job"
import { createClient } from "@/utils/supabase/client"

export default function PrintCardPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = createClient()
  const [id, setId] = React.useState<string | null>(null)
  const [cred, setCred] = React.useState<PrintJob | null | undefined>()
  const [photo, setPhoto] = React.useState<"loading" | "shown" | "missing">("loading")
  const printedOnce = React.useRef(false)

  React.useEffect(() => {
    params.then((p) => setId(p.id))
  }, [params])

  React.useEffect(() => {
    if (!id) return
    getPrintJob(supabase, id).then(setCred)
  }, [id, supabase])

  // Opens the print dialog once the photo is on the card. Without one, the
  // operator decides whether to print.
  React.useEffect(() => {
    if (photo !== "shown" || printedOnce.current) return
    printedOnce.current = true
    const t = setTimeout(() => window.print(), 350)
    return () => clearTimeout(t)
  }, [photo])

  if (cred === undefined) return <p role="status" className="p-8">Preparing card...</p>
  if (!cred) return <p className="p-8">This print job wasn&apos;t found.</p>

  const zones = cred.zone_names

  return (
    <div className="min-h-screen bg-neutral-100 p-8 print:p-0 print:bg-white">
      <div className="print:hidden max-w-md mx-auto mb-6 text-center">
        <h1 className="text-lg font-semibold">Print preview</h1>
        <p className="text-[13px] text-neutral-600">
          Card sized 85×54&nbsp;mm (CR80). Use your printer&apos;s actual-size setting.
        </p>
        <div className="mt-4 flex justify-center gap-3">
          <Link href={`/printer/job/${id}`} className={buttonClass("secondary")}>Back to job</Link>
          <Button onClick={() => window.print()} disabled={photo === "loading"}>{photo === "shown" ? "Print again" : "Print"}</Button>
        </div>
        {photo === "missing" && (
          <p role="alert" className="mt-4 text-[14px] font-medium text-danger">
            {cred.photo_path ? "The photo couldn't load. Reload this page before printing." : "This pass has no photo."}
          </p>
        )}
      </div>

      <div className="card-sheet">
        {/* Front */}
        <div className="card-face card-front">
          <div className="card-header">
            <span className="card-org">{cred.org_name ?? "ZONEPASS"}</span>
            <span className="card-tag">ACCREDITED</span>
          </div>
          <div className="card-body">
            <div className="card-photo">
              <ApplicantPhoto
                path={cred.photo_path}
                alt=""
                fallback={(message) => <div className="card-no-photo">{message}</div>}
                onSettled={(shown) => setPhoto(shown ? "shown" : "missing")}
              />
            </div>
            <div className="card-info">
              <p className="card-name">
                {cred.first_name} {cred.last_name}
              </p>
              <p className="card-designation">{cred.designation || ""}</p>
              <div className="card-chips">
                {zones.map((z, i) => (
                  <span key={i} className="card-chip">{z}</span>
                ))}
              </div>
            </div>
          </div>
          <div className="card-footer">
            {cred.qr_data_url && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={cred.qr_data_url} alt="QR" className="card-qr" />
            )}
            <div className="card-meta">
              <p>Credential</p>
              <p className="card-serial">
                {cred.serial_number ?? cred.id.split("-")[0].toUpperCase()}
              </p>
            </div>
          </div>
        </div>
      </div>

      <style jsx global>{`
        .card-sheet {
          display: flex;
          justify-content: center;
        }
        .card-face {
          width: 85mm;
          height: 54mm;
          background: #ffffff;
          border: 0.3mm solid #d4d4cf;
          border-radius: 3mm;
          padding: 3mm;
          color: #1a1a18;
          font-family: var(--font-onest), system-ui, sans-serif;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          box-shadow: 0 4px 16px rgba(26, 26, 24, 0.1);
        }
        .card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 2.2mm;
          font-weight: 700;
          letter-spacing: 0.5px;
          text-transform: uppercase;
          color: #111116;
        }
        .card-tag {
          background: #4aeb8a;
          color: #111116;
          print-color-adjust: exact;
          padding: 0.4mm 1.2mm;
          border-radius: 1mm;
          font-size: 1.8mm;
          letter-spacing: 0.8px;
        }
        .card-body {
          display: flex;
          gap: 2.5mm;
        }
        .card-photo {
          width: 18mm;
          height: 22mm;
          background: #f0f0ed;
          border-radius: 1.5mm;
          overflow: hidden;
        }
        .card-photo img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .card-no-photo {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2mm;
          color: #686863;
        }
        .card-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 0.8mm;
        }
        .card-name {
          font-size: 4mm;
          font-weight: 700;
          line-height: 1.05;
        }
        .card-designation {
          font-size: 2.6mm;
          color: #52524e;
        }
        .card-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 0.8mm;
          margin-top: 0.8mm;
        }
        .card-chip {
          font-size: 1.8mm;
          padding: 0.4mm 1.2mm;
          background: #f0f0ed;
          color: #1a1a18;
          border-radius: 0.8mm;
          font-weight: 600;
        }
        .card-footer {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
        }
        .card-qr {
          width: 14mm;
          height: 14mm;
        }
        .card-meta {
          text-align: right;
          font-size: 2mm;
          color: #52524e;
        }
        .card-serial {
          font-size: 2.4mm;
          font-weight: 700;
          color: #1a1a18;
          font-family: ui-monospace, "SFMono-Regular", monospace;
        }
        @media print {
          @page {
            size: 85mm 54mm;
            margin: 0;
          }
          html, body {
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
          }
          body * { visibility: hidden !important; }
          .card-sheet, .card-sheet * { visibility: visible !important; }
          .card-sheet {
            position: fixed;
            top: 0;
            left: 0;
            width: 85mm;
            height: 54mm;
            margin: 0;
          }
          .card-face {
            box-shadow: none !important;
            border-radius: 0 !important;
            border: none !important;
            width: 85mm !important;
            height: 54mm !important;
          }
        }
      `}</style>
    </div>
  )
}

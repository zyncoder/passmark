"use client"

import * as React from "react"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, fieldClass, fieldErrorClass } from "@/components/ui/input"
import { cn, idTypeLabel } from "@/lib/utils"
import { ApplicantPhoto } from "@/components/ApplicantPhoto"
import { useToast } from "@/hooks/use-toast"

type Decision = "approve" | "reject" | "request-info"

const STATUS_LABEL: Record<Decision, string> = {
  approve: "Approved",
  reject: "Rejected",
  "request-info": "Information requested",
}

export default function AdminApplicationReviewPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const supabase = createClient()
  const { addToast } = useToast()

  const [appId, setAppId] = React.useState<string | null>(null)
  const [app, setApp] = React.useState<any>(null)
  const [credential, setCredential] = React.useState<any>(null)
  const [zones, setZones] = React.useState<string[]>([])
  const [loading, setLoading] = React.useState(true)
  const [remarks, setRemarks] = React.useState("")
  const [remarksError, setRemarksError] = React.useState<string | undefined>()
  const [isUpdating, setIsUpdating] = React.useState(false)

  React.useEffect(() => {
    params.then((p) => setAppId(p.id))
  }, [params])

  const load = React.useCallback(async () => {
    if (!appId) return
    const { data } = await supabase
      .from("passmark_applications")
      .select(`*, vendor_profiles:passmark_vendor_profiles ( org_name, designation )`)
      .eq("id", appId)
      .single()

    if (data) {
      setApp(data)
      setRemarks(data.admin_remarks || "")

      const { data: zonesData } = await supabase
        .from("passmark_application_zones")
        .select("zones:passmark_zones (name)")
        .eq("application_id", appId)
      if (zonesData) {
        setZones(zonesData.map((z: any) => z.zones?.name).filter(Boolean))
      }

      const { data: credData } = await supabase
        .from("passmark_credentials")
        .select("id, qr_data_url, print_status, serial_number, is_active")
        .eq("application_id", appId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle()
      setCredential(credData)
    }
    setLoading(false)
  }, [appId, supabase])

  React.useEffect(() => {
    load()
  }, [load])

  const decide = async (decision: Decision) => {
    if ((decision === "reject" || decision === "request-info") && !remarks.trim()) {
      setRemarksError(`Add remarks to ${decision === "reject" ? "reject" : "request more information"}.`)
      document.getElementById("remarks")?.focus()
      return
    }
    setIsUpdating(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session?.access_token}`,
      }

      const url =
        decision === "approve"
          ? `/api/admin/applications/${appId}/approve`
          : decision === "reject"
          ? `/api/admin/applications/${appId}/reject`
          : `/api/admin/applications/${appId}/request-info`

      const body = JSON.stringify(decision === "approve" ? { submittedAt: app.submitted_at } : { remarks })

      const res = await fetch(url, { method: "POST", headers, body })
      const result = await res.json()
      if (!res.ok) throw new Error(result.error ?? "Action failed")

      addToast(
        `Status updated: ${STATUS_LABEL[decision]}` +
          (result.emailSent ? "" : ". The vendor could not be emailed."),
        result.emailSent ? "success" : "error"
      )
      await load()
    } catch (e: any) {
      addToast(e.message ?? "Action failed", "error")
    } finally {
      setIsUpdating(false)
    }
  }

  if (loading) return <PageSkeleton label="Loading application" />
  if (!app) return <p className="text-neutral-600">Application not found.</p>

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/applications" className="inline-block py-1 mb-2 text-[14px] font-medium text-neutral-600 hover:text-neutral-900 underline-offset-4 hover:underline">
          All applications
        </Link>
        <PageHeader
          title={`${app.first_name ?? ""} ${app.last_name ?? ""}`.trim() || "Unnamed applicant"}
          description={app.vendor_profiles?.org_name}
          badge={
            <>
              <Badge status={app.status} />
              {credential && !credential.is_active && <Badge status="REVOKED" />}
            </>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="w-36 aspect-[4/5] shrink-0 bg-neutral-100 rounded-2xl overflow-hidden">
                  <ApplicantPhoto
                    path={app.photo_path}
                    alt="Applicant"
                    className="w-full h-full object-cover"
                    fallback={(message) => (
                      <p className="flex items-center justify-center text-center p-2 w-full h-full text-neutral-600 text-[13px]">{message}</p>
                    )}
                  />
                </div>
                <dl className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8 text-[14px] content-start">
                  {[
                    ["Designation", app.designation],
                    ["Mobile", app.mobile],
                    ["Email", app.email],
                    ["Organisation", app.vendor_profiles?.org_name],
                    ["ID type", idTypeLabel(app.id_type)],
                    ["ID number", app.id_number],
                  ].map(([label, value]) => (
                    <div key={label}>
                      <dt className="text-neutral-600">{label}</dt>
                      <dd className="font-medium text-neutral-900 [overflow-wrap:anywhere]">{value || "—"}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="border-t border-neutral-200 pt-5">
              <h2 className="text-[15px] font-semibold mb-3">Requested access zones</h2>
              <div className="flex flex-wrap gap-2">
                {zones.map((z, i) => (
                  <span
                    key={i}
                    className="px-3.5 py-1.5 bg-brand-light text-brand-dark rounded-full text-[13px] font-medium"
                  >
                    {z}
                  </span>
                ))}
                {zones.length === 0 && (
                  <span className="text-[13px] text-neutral-600">None requested</span>
                )}
              </div>
              </div>
            </CardContent>
          </Card>

          {credential && (
            <Card>
              <CardContent className="p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-[15px] font-semibold">Credential</h2>
                  <span className="text-[13px] text-neutral-600">
                    <Badge status={credential.print_status} />
                    {credential.serial_number && (
                      <> Serial <strong>{credential.serial_number}</strong></>
                    )}
                  </span>
                </div>
                {credential.qr_data_url && (
                  <div className="flex items-center gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={credential.qr_data_url} alt="QR" className="w-32 h-32 border border-neutral-200 rounded-lg" />
                    <div className="text-[13px] text-neutral-600 space-y-1">
                      <p>Credential ID: <code className="text-neutral-900">{credential.id.split("-")[0]}…</code></p>
                      <Link
                        href={`/admin/credentials/${credential.id}`}
                        className="text-brand hover:text-brand-dark font-medium"
                      >
                        Manage credential
                      </Link>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:sticky lg:top-6">
          <Card>
            <CardContent className="p-6 space-y-4">
              <h2 className="text-[15px] font-semibold text-neutral-900">Decision</h2>
              <Field
                id="remarks"
                label="Remarks"
                error={remarksError}
                helperText="Sent to the applicant. Required to reject or request information."
              >
                <textarea
                  id="remarks"
                  aria-describedby="remarks-note"
                  aria-invalid={remarksError ? true : undefined}
                  className={cn(fieldClass, "h-28 py-3 text-[14px] resize-y", remarksError && fieldErrorClass)}
                  value={remarks}
                  onChange={(e) => {
                    setRemarks(e.target.value)
                    setRemarksError(undefined)
                  }}
                  disabled={isUpdating}
                />
              </Field>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  className="w-full"
                  onClick={() => decide("approve")}
                  disabled={isUpdating || ["APPROVED", "DRAFT"].includes(app.status)}
                >
                  Approve
                </Button>
                <Button
                  variant="danger"
                  className="w-full"
                  onClick={() => decide("reject")}
                  disabled={isUpdating || ["REJECTED", "DRAFT"].includes(app.status)}
                >
                  Reject
                </Button>
              </div>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => decide("request-info")}
                disabled={isUpdating || app.status === "DRAFT"}
              >
                Request more information
              </Button>
              {app.status === "DRAFT" && (
                <p className="text-[13px] text-neutral-600">The vendor is editing this application. You can decide once it is submitted again.</p>
              )}
              {app.status === "APPROVED" && credential?.is_active && (
                <p className="text-[13px] text-neutral-600">Rejecting or requesting information cancels this person&apos;s pass. Approving again issues a new one to print.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

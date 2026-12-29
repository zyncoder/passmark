import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { mintCredentialQr } from "@/lib/qr"
import { logActivity } from "@/lib/activity"
import { lockApprovedPhoto } from "@/lib/approved-photo"
import { emailVendorDecision } from "@/lib/decision-email"
import { sendPushToUser, sendPushToStaff } from "@/lib/push"

export const runtime = "nodejs"

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id: applicationId } = await ctx.params
  const supabase = createAdminClient()
  const decidedAt = new Date().toISOString()

  const { data: app, error: appErr } = await supabase
    .from("passmark_applications")
    .select("id, event_id, user_id, status, first_name, last_name, email, photo_path, events:passmark_events!inner ()")
    .eq("id", applicationId)
    .eq("events.organizer_id", caller.organizerId)
    .single()

  if (appErr || !app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 })
  }

  if (app.status === "APPROVED") {
    return NextResponse.json({ error: "Application already approved" }, { status: 409 })
  }
  if (!app.event_id) {
    return NextResponse.json(
      { error: "Application is not associated with an event" },
      { status: 400 }
    )
  }

  let photo
  try {
    photo = await lockApprovedPhoto(supabase, app)
  } catch (e) {
    return NextResponse.json(
      { error: e instanceof Error ? e.message : "Could not save the approved photo" },
      { status: 500 }
    )
  }

  // 1) Flip application status
  const { error: updErr } = await supabase
    .from("passmark_applications")
    .update({
      ...photo,
      status: "APPROVED",
      admin_remarks: null,
      decided_at: decidedAt,
      decided_by: caller.userId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)

  if (updErr) return NextResponse.json({ error: updErr.message }, { status: 500 })

  // 2) Mint credential with HMAC-signed QR
  const credentialId = randomUUID()
  const ts = Date.now()
  let qr
  try {
    qr = await mintCredentialQr({
      credentialId,
      eventId: app.event_id,
      applicationId: app.id,
      ts,
    })
  } catch (e: any) {
    return NextResponse.json(
      { error: `QR mint failed: ${e.message ?? e}` },
      { status: 500 }
    )
  }

  const { error: credErr } = await supabase.from("passmark_credentials").insert({
    id: credentialId,
    event_id: app.event_id,
    application_id: app.id,
    qr_payload: qr.payload,
    qr_signature: qr.signature,
    qr_data_url: qr.dataUrl,
    print_status: "PENDING",
    is_active: true,
  })

  if (credErr) {
    return NextResponse.json(
      { error: `Credential mint failed: ${credErr.message}` },
      { status: 500 }
    )
  }

  // 3) Snapshot the application's requested zones onto the credential
  const { data: appZones } = await supabase
    .from("passmark_application_zones")
    .select("zone_id")
    .eq("application_id", app.id)

  if (appZones && appZones.length > 0) {
    const rows = appZones.map((z) => ({
      credential_id: credentialId,
      zone_id: z.zone_id,
    }))
    await supabase.from("passmark_credential_zones").insert(rows)
  }

  // 4) Activity events
  await logActivity(supabase, {
    eventId: app.event_id,
    actorId: caller.userId,
    actorRole: "admin",
    action: "FORM_APPROVED",
    subjectType: "application",
    subjectId: app.id,
    metadata: { applicant: `${app.first_name ?? ""} ${app.last_name ?? ""}`.trim() },
  })
  await logActivity(supabase, {
    eventId: app.event_id,
    actorId: caller.userId,
    actorRole: "admin",
    action: "CREDENTIAL_MINTED",
    subjectType: "credential",
    subjectId: credentialId,
    metadata: { applicationId: app.id },
  })

  // 5) Push notifications: vendor (form approved) and printers (new job)
  if (app.user_id) {
    await sendPushToUser(app.user_id, {
      title: "Application approved",
      body: `${app.first_name ?? "Your applicant"} has been approved for printing.`,
      url: "/dashboard",
    })
  }
  await sendPushToStaff("printer", app.event_id, {
    title: "New print job",
    body: `${app.first_name ?? ""} ${app.last_name ?? ""} is in the queue.`.trim(),
    url: "/printer/queue",
  })

  const emailSent = await emailVendorDecision(supabase, { ...app, decision: "approved", decidedAt })

  return NextResponse.json({
    success: true,
    emailSent,
    credentialId,
    qrDataUrl: qr.dataUrl,
  })
}

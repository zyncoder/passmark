import { NextRequest, NextResponse } from "next/server"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { logActivity } from "@/lib/activity"
import { emailVendorDecision } from "@/lib/decision-email"
import { sendPushToStaff } from "@/lib/push"

export const runtime = "nodejs"

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const remarks = (body?.remarks ?? "").trim()
  if (!remarks) {
    return NextResponse.json({ error: "Remarks are required" }, { status: 400 })
  }

  const { id: applicationId } = await ctx.params
  const supabase = createAdminClient()
  const decidedAt = new Date().toISOString()

  const { data: app } = await supabase
    .from("passmark_applications")
    .select("id, event_id, user_id, status, first_name, last_name, events:passmark_events!inner ()")
    .eq("id", applicationId)
    .eq("events.organizer_id", caller.organizerId)
    .single()

  if (!app) return NextResponse.json({ error: "Application not found" }, { status: 404 })
  if (app.status === "DRAFT") {
    return NextResponse.json({ error: "The vendor is editing this application. Wait until it is submitted again." }, { status: 409 })
  }

  // If it was approved, the database revokes the pass in the same step.
  const { error } = await supabase
    .from("passmark_applications")
    .update({
      status: "DRAFT",
      admin_remarks: remarks,
      decided_at: decidedAt,
      decided_by: caller.userId,
      updated_at: new Date().toISOString(),
    })
    .eq("id", applicationId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await logActivity(supabase, {
    eventId: app.event_id,
    actorId: caller.userId,
    actorRole: "admin",
    action: "FORM_REOPENED",
    subjectType: "application",
    subjectId: app.id,
    metadata: { remarks },
  })

  if (app.status === "APPROVED") {
    await sendPushToStaff("guard", app.event_id, {
      title: "Credential revoked",
      body: "Sync now — at least one credential was revoked.",
      url: "/guard/zone",
    })
  }

  const emailSent = await emailVendorDecision(supabase, { ...app, decision: "needs-info", remarks, decidedAt })

  return NextResponse.json({ success: true, emailSent })
}

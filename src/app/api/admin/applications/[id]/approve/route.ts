import { NextRequest, NextResponse } from "next/server"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { approveApplication } from "@/lib/approve-application"
import { emailVendorDecision } from "@/lib/decision-email"
import { sendPushToUser, sendPushToStaff } from "@/lib/push"

export const runtime = "nodejs"

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  if (typeof body?.submittedAt !== "string") {
    return NextResponse.json({ error: "Reload the page and review the application again." }, { status: 400 })
  }

  const { id: applicationId } = await ctx.params
  const supabase = createAdminClient()
  const decidedAt = new Date().toISOString()

  const { data: app, error: appErr } = await supabase
    .from("passmark_applications")
    .select("id, event_id, user_id, first_name, last_name, email, photo_path, events:passmark_events!inner ()")
    .eq("id", applicationId)
    .eq("events.organizer_id", caller.organizerId)
    .single()

  if (appErr || !app) {
    return NextResponse.json({ error: "Application not found" }, { status: 404 })
  }

  if (!app.event_id) {
    return NextResponse.json(
      { error: "Application is not associated with an event" },
      { status: 400 }
    )
  }

  let pass
  try {
    pass = await approveApplication(supabase, app, { submittedAt: body.submittedAt, adminId: caller.userId })
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Could not approve" }, { status: 409 })
  }

  // Push notifications: vendor (form approved) and printers (new job)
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
    ...pass,
  })
}

import { NextRequest, NextResponse } from "next/server"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { logActivity } from "@/lib/activity"
import { sendPushToStaff } from "@/lib/push"

export const runtime = "nodejs"

export async function POST(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const reason = (body?.reason ?? "").trim() || null

  const { id: credentialId } = await ctx.params
  const supabase = createAdminClient()

  const { data: cred } = await supabase
    .from("passmark_credentials")
    .select("id, event_id, is_active, events:passmark_events!inner ()")
    .eq("id", credentialId)
    .eq("events.organizer_id", caller.organizerId)
    .single()

  if (!cred) return NextResponse.json({ error: "Credential not found" }, { status: 404 })
  if (!cred.is_active) {
    return NextResponse.json({ error: "Credential already invalidated" }, { status: 409 })
  }

  const { error } = await supabase
    .from("passmark_credentials")
    .update({
      is_active: false,
      invalidated_at: new Date().toISOString(),
      invalidation_reason: reason,
    })
    .eq("id", credentialId)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  await logActivity(supabase, {
    eventId: cred.event_id,
    actorId: caller.userId,
    actorRole: "admin",
    action: "CREDENTIAL_INVALIDATED",
    subjectType: "credential",
    subjectId: credentialId,
    metadata: { reason },
  })

  // Tell this event's active guards to refresh their cache so the revocation propagates fast.
  await sendPushToStaff("guard", cred.event_id, {
    title: "Credential revoked",
    body: "Sync now — at least one credential was revoked.",
    url: "/guard/zone",
  })

  return NextResponse.json({ success: true })
}

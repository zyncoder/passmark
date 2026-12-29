import { NextRequest, NextResponse } from "next/server"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { approveApplication } from "@/lib/approve-application"
import { emailVendorsApproved } from "@/lib/decision-email"

export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  // Application id → the submission time the admin saw.
  const reviewed = new Map<string, string>(
    (Array.isArray(body?.applications) ? body.applications : [])
      .filter((a: any) => typeof a?.id === "string" && typeof a?.submittedAt === "string")
      .map((a: any) => [a.id, a.submittedAt])
  )
  const ids = [...reviewed.keys()]
  if (ids.length === 0) {
    return NextResponse.json({ error: "applications[] required" }, { status: 400 })
  }
  if (ids.length > 200) {
    return NextResponse.json({ error: "Max 200 applications per bulk-approve" }, { status: 400 })
  }

  const supabase = createAdminClient()

  const { data: apps, error: fetchErr } = await supabase
    .from("passmark_applications")
    .select("id, event_id, status, user_id, first_name, last_name, photo_path, events:passmark_events!inner ()")
    .in("id", ids)
    .eq("events.organizer_id", caller.organizerId)

  if (fetchErr) return NextResponse.json({ error: fetchErr.message }, { status: 500 })
  const candidates = (apps ?? []).filter((a) => ["SUBMITTED", "UNDER_REVIEW"].includes(a.status) && a.event_id)

  const results: Array<{ applicationId: string; credentialId?: string; error?: string }> = []

  for (const app of candidates) {
    try {
      const { credentialId } = await approveApplication(supabase, app, {
        submittedAt: reviewed.get(app.id)!,
        adminId: caller.userId,
      })
      results.push({ applicationId: app.id, credentialId })
    } catch (e) {
      results.push({ applicationId: app.id, error: e instanceof Error ? e.message : String(e) })
    }
  }

  const approvedIds = new Set(results.filter((r) => r.credentialId).map((r) => r.applicationId))
  const emailsUnsent = await emailVendorsApproved(
    supabase,
    candidates.filter((a) => approvedIds.has(a.id))
  )

  return NextResponse.json({
    success: true,
    emailsUnsent,
    processed: results.length,
    skipped: ids.length - candidates.length,
    results,
  })
}

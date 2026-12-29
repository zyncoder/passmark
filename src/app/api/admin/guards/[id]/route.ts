import { NextRequest, NextResponse } from "next/server"
import { setGuardZones } from "@/lib/accounts"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"

export const runtime = "nodejs"

export async function PATCH(
  request: NextRequest,
  ctx: { params: Promise<{ id: string }> }
) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const { id } = await ctx.params
  const body = await request.json().catch(() => ({}))
  const admin = createAdminClient()

  const { data: guard } = await admin
    .from("passmark_guards")
    .select("id, event_id, events:passmark_events!inner ()")
    .eq("id", id)
    .eq("events.organizer_id", caller.organizerId)
    .maybeSingle()
  if (!guard) return NextResponse.json({ error: "Guard not found" }, { status: 404 })

  if (typeof body?.is_active === "boolean") {
    const { error } = await admin.from("passmark_guards").update({ is_active: body.is_active }).eq("id", id)
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  }
  if (Array.isArray(body?.zoneIds)) {
    const error = await setGuardZones(admin, id, guard.event_id, body.zoneIds)
    if (error) return NextResponse.json({ error }, { status: 500 })
  }
  return NextResponse.json({ success: true })
}

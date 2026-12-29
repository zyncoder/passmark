import { NextRequest, NextResponse } from "next/server"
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
  if (typeof body?.is_active !== "boolean") {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 })
  }

  const admin = createAdminClient()
  const { data: printer } = await admin
    .from("passmark_printers")
    .select("id, events:passmark_events!inner ()")
    .eq("id", id)
    .eq("events.organizer_id", caller.organizerId)
    .maybeSingle()
  if (!printer) return NextResponse.json({ error: "Printer not found" }, { status: 404 })

  const { error } = await admin.from("passmark_printers").update({ is_active: body.is_active }).eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

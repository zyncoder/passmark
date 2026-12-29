import { NextRequest, NextResponse } from "next/server"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"

export const runtime = "nodejs"

/** The newest 500 quote requests. Only the Zonepass owner can read them. */
export async function GET(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller?.isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { data, error } = await createAdminClient()
    .from("passmark_enquiries")
    .select("id, name, contact, event, passes, created_at, replied_at")
    .order("created_at", { ascending: false })
    .limit(500)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ enquiries: data })
}

export async function PATCH(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller?.isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await request.json().catch(() => ({}))
  const { data, error } = await createAdminClient()
    .from("passmark_enquiries")
    .update({ replied_at: body?.replied ? new Date().toISOString() : null })
    .eq("id", String(body?.id ?? ""))
    .select("id")
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (data.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 })
  return NextResponse.json({ success: true })
}

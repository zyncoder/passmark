import { NextRequest, NextResponse } from "next/server"
import { parseEnquiry } from "@/lib/enquiry"
import { createAdminClient } from "@/lib/supabase-admin"

export const runtime = "nodejs"

const MAX_PER_HOUR = 5
const FAILED = { error: "Your request couldn't be saved. Try again in a few minutes." }

/** Quote requests from the landing page. Open to anyone, so check everything. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null)
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid request" }, { status: 400 })
  // Only bots fill in this field. Answer as if it worked.
  if (body.website) return NextResponse.json({ success: true })

  const { enquiry, errors } = parseEnquiry(body)
  const [problem] = Object.values(errors)
  if (problem) return NextResponse.json({ error: problem }, { status: 400 })

  const admin = createAdminClient()
  const ip = request.headers.get("cf-connecting-ip")
  if (ip) {
    const { count, error } = await admin
      .from("passmark_enquiries")
      .select("id", { count: "exact", head: true })
      .eq("ip", ip)
      .gte("created_at", new Date(Date.now() - 60 * 60 * 1000).toISOString())
    if (error) return NextResponse.json(FAILED, { status: 500 })
    if ((count ?? 0) >= MAX_PER_HOUR) {
      return NextResponse.json({ error: "You've sent several requests already. Try again in an hour." }, { status: 429 })
    }
  }

  const { error } = await admin.from("passmark_enquiries").insert({ ...enquiry, ip })
  if (error) {
    console.error("Saving an enquiry failed:", error.message)
    return NextResponse.json(FAILED, { status: 500 })
  }
  return NextResponse.json({ success: true })
}

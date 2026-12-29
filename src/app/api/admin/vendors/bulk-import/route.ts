import { NextRequest, NextResponse } from "next/server"
import { randomUUID } from "node:crypto"
import { addAccount, type AddedAccount } from "@/lib/accounts"
import { assertAdmin, createAdminClient, ownsEvent } from "@/lib/supabase-admin"
import { isValidEmail, sendEmails, welcomeEmail } from "@/lib/email"

export const runtime = "nodejs"

interface VendorRow {
  org_name: string
  coordinator_name?: string
  email: string
  designation?: string
  quota?: number
}

export async function POST(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const rows: VendorRow[] = Array.isArray(body?.rows) ? body.rows : []

  if (rows.length === 0) {
    return NextResponse.json({ error: "rows[] required" }, { status: 400 })
  }
  if (rows.length > 500) {
    return NextResponse.json({ error: "Max 500 rows per import" }, { status: 400 })
  }

  const admin = createAdminClient()
  if (!(await ownsEvent(admin, caller.organizerId, body?.eventId))) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 })
  }

  const results: Array<{ email: string; status: AddedAccount["status"]; reason?: string; tempPassword?: string }> = []

  for (const row of rows) {
    const email = (row.email ?? "").trim().toLowerCase()
    const org = (row.org_name ?? "").trim()
    if (!isValidEmail(email) || !org) {
      results.push({ email, status: "error", reason: "valid email and org_name required" })
      continue
    }

    const account = await addAccount(admin, {
      role: "vendor",
      email,
      eventId: body.eventId,
      organizerId: caller.organizerId,
      values: { org_name: org, quota: row.quota ?? 5, ...(row.designation ? { designation: row.designation } : {}) },
    })
    results.push({
      email,
      status: account.status,
      ...("reason" in account ? { reason: account.reason } : {}),
      ...("tempPassword" in account ? { tempPassword: account.tempPassword } : {}),
    })
  }

  const invited = results.filter((r) => r.status === "created")
  const sent = await sendEmails(
    invited.map((r) => welcomeEmail("vendor", r.email, r.tempPassword!)),
    `welcome-import/${randomUUID()}`
  )
  // Passwords only go back to the admin when they have to pass them on.
  invited.forEach((r, i) => {
    if (sent[i]) delete r.tempPassword
  })

  return NextResponse.json({
    success: true,
    counts: {
      created: results.filter((r) => r.status === "created").length,
      moved: results.filter((r) => r.status === "moved").length,
      exists: results.filter((r) => r.status === "exists").length,
      error: results.filter((r) => r.status === "error").length,
    },
    results,
  })
}

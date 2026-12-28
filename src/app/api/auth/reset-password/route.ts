import { NextRequest, NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase-admin"
import { isEmailConfigured, passwordResetEmail, sendEmail } from "@/lib/email"

export const runtime = "nodejs"

const RESEND_AFTER_MS = 60_000

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => ({}))
  const email = String(body?.email ?? "").trim().toLowerCase()
  if (!email) return NextResponse.json({ error: "Email is required" }, { status: 400 })

  if (!isEmailConfigured()) {
    return NextResponse.json(
      { error: "Password reset is unavailable right now. Ask your event organizer for help." },
      { status: 503 }
    )
  }

  try {
    await sendReset(email)
  } catch (e) {
    console.error("Password reset failed", e instanceof Error ? e.message : e)
  }

  // Same answer whatever happened, so this can't be used to find accounts.
  return NextResponse.json({ success: true })
}

async function sendReset(email: string) {
  const admin = createAdminClient()

  // Older accounts may hold mixed-case emails; escape LIKE wildcards.
  const pattern = email.replace(/[\\%_]/g, "\\$&")
  const matches = await Promise.all(
    ["passmark_vendor_profiles", "passmark_admins", "passmark_printers", "passmark_guards"].map((table) =>
      admin.from(table).select("id").ilike("username", pattern).maybeSingle()
    )
  )
  const id = matches.find((m) => m.data)?.data?.id
  if (!id) return

  // generateLink has no limit of its own, so stop repeat requests flooding an inbox.
  const { data: { user } } = await admin.auth.admin.getUserById(id)
  if (!user?.email) return
  const lastSent = user.recovery_sent_at ? Date.parse(user.recovery_sent_at) : 0
  if (Date.now() - lastSent < RESEND_AFTER_MS) return

  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email: user.email })
  if (error) throw error

  const token = data.properties.hashed_token
  await sendEmail(passwordResetEmail(user.email, token), `password-reset/${token}`)
}

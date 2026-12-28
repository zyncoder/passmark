import { NextRequest, NextResponse } from "next/server"
import { assertCaller, createAdminClient } from "@/lib/supabase-admin"
import { isValidEmail, sendEmail, welcomeEmail } from "@/lib/email"
import { generateTempPassword } from "@/lib/temp-password"

export const runtime = "nodejs"


export async function POST(request: NextRequest) {
  const caller = await assertCaller(request.headers.get("Authorization"), "admin")
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const email = (body?.email ?? "").trim().toLowerCase()
  const eventId: string | null = body?.eventId ?? null
  if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })

  const admin = createAdminClient()
  const tempPassword = generateTempPassword()

  const { data: created, error: createErr } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
  })

  if (createErr) {
    return NextResponse.json(
      { error: createErr.message ?? "Failed to create user" },
      { status: 400 }
    )
  }
  if (!created.user) {
    return NextResponse.json({ error: "Create returned no user" }, { status: 500 })
  }

  const { error: insertErr } = await admin.from("passmark_printers").insert({
    id: created.user.id,
    username: email,
    event_id: eventId,
    is_active: true,
  })

  if (insertErr) {
    await admin.auth.admin.deleteUser(created.user.id)
    return NextResponse.json({ error: insertErr.message }, { status: 500 })
  }

  const emailSent = await sendEmail(
    welcomeEmail("printer", email, tempPassword),
    `welcome/${created.user.id}`
  )

  // The password only goes back to the admin when they have to pass it on.
  return NextResponse.json({
    success: true,
    userId: created.user.id,
    emailSent,
    ...(emailSent ? {} : { tempPassword }),
  })
}

import { NextRequest, NextResponse } from "next/server"
import { isValidEmail, sendEmail, welcomeEmail } from "@/lib/email"
import { assertAdmin, createAdminClient } from "@/lib/supabase-admin"
import { generateTempPassword } from "@/lib/temp-password"

export const runtime = "nodejs"

/** Client names and logins only. The owner can't open a client's events from here. */
export async function GET(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller?.isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const { data, error } = await createAdminClient()
    .from("passmark_organizers")
    .select("id, name, created_at, admins:passmark_admins ( username ), events:passmark_events ( id )")
    .order("created_at", { ascending: false })
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({
    organizers: data.map(({ events, admins, ...o }) => ({
      ...o,
      eventCount: events.length,
      admins: admins.map((a) => a.username),
      isYou: o.id === caller.organizerId,
    })),
  })
}

export async function POST(request: NextRequest) {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller?.isOwner) return NextResponse.json({ error: "Forbidden" }, { status: 403 })

  const body = await request.json().catch(() => ({}))
  const name = String(body?.name ?? "").trim()
  const email = String(body?.email ?? "").trim().toLowerCase()
  if (!name) return NextResponse.json({ error: "Enter the client's name" }, { status: 400 })
  if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })

  const admin = createAdminClient()
  const tempPassword = generateTempPassword()
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
  })
  if (createError || !created.user) {
    const taken = createError?.message?.includes("already been registered")
    return NextResponse.json(
      { error: taken ? "This email already has a login. Use a different one." : createError?.message ?? "Could not create the login" },
      { status: taken ? 409 : 500 }
    )
  }

  const userId = created.user.id
  const { data: organizer, error: organizerError } = await admin
    .from("passmark_organizers")
    .insert({ name })
    .select("id")
    .single()
  const { error: adminError } = organizer
    ? await admin.from("passmark_admins").insert({ id: userId, username: email, organizer_id: organizer.id })
    : { error: organizerError }
  if (adminError) {
    if (organizer) await admin.from("passmark_organizers").delete().eq("id", organizer.id)
    await admin.auth.admin.deleteUser(userId)
    return NextResponse.json({ error: adminError.message }, { status: 500 })
  }

  const emailSent = await sendEmail(welcomeEmail("admin", email, tempPassword), `welcome/${userId}`)
  return NextResponse.json({ success: true, emailSent, ...(emailSent ? {} : { tempPassword }) })
}

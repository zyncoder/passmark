import { NextRequest, NextResponse } from "next/server"
import { addAccount, setGuardZones } from "@/lib/accounts"
import { isValidEmail, sendEmail, welcomeEmail } from "@/lib/email"
import { assertAdmin, createAdminClient, ownsEvent } from "@/lib/supabase-admin"

/** Shared by the routes that add one vendor, printer or guard to an event. */
export async function addAccountRoute(request: NextRequest, role: "vendor" | "printer" | "guard") {
  const caller = await assertAdmin(request.headers.get("Authorization"))
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const body = await request.json().catch(() => ({}))
  const email = String(body?.email ?? "").trim().toLowerCase()
  const orgName = String(body?.orgName ?? "").trim()
  if (!isValidEmail(email)) return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 })
  if (role === "vendor" && !orgName) return NextResponse.json({ error: "Enter the organisation name" }, { status: 400 })

  const admin = createAdminClient()
  if (!(await ownsEvent(admin, caller.organizerId, body?.eventId))) {
    return NextResponse.json({ error: "Event not found" }, { status: 404 })
  }

  const account = await addAccount(admin, {
    role,
    email,
    eventId: body.eventId,
    organizerId: caller.organizerId,
    values: role === "vendor" ? { org_name: orgName, quota: parseInt(body.quota, 10) || 5 } : undefined,
  })
  if ("reason" in account) {
    return NextResponse.json({ error: account.reason }, { status: 409 })
  }

  if (role === "guard") {
    const zoneIds = Array.isArray(body?.zoneIds) ? body.zoneIds : []
    const error = await setGuardZones(admin, account.userId, body.eventId, zoneIds)
    if (error) return NextResponse.json({ error: `The guard was added without zones: ${error}` }, { status: 500 })
  }

  if (account.status === "moved") {
    return NextResponse.json({ success: true, userId: account.userId, moved: true })
  }
  const emailSent = await sendEmail(welcomeEmail(role, email, account.tempPassword), `welcome/${account.userId}`)
  // The password only goes back to the admin when they have to pass it on.
  return NextResponse.json({
    success: true,
    userId: account.userId,
    emailSent,
    ...(emailSent ? {} : { tempPassword: account.tempPassword }),
  })
}

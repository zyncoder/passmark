import type { SupabaseClient } from "@supabase/supabase-js"
import { generateTempPassword } from "@/lib/temp-password"

const TABLES = {
  vendor: "passmark_vendor_profiles",
  printer: "passmark_printers",
  guard: "passmark_guards",
} as const

export type AddedAccount =
  | { status: "created"; userId: string; tempPassword: string }
  /** The person already had a login for an earlier event. Their password is unchanged. */
  | { status: "moved"; userId: string }
  | { status: "exists" | "error"; reason: string }

const EMAIL_TAKEN = "This email already has a login that can't be used here. Ask for a different email address."

/**
 * Gives someone access to an event. Accounts work for one event at a time, so
 * one from this organizer's closed event is moved instead of created. The
 * caller must have checked that the organizer owns `eventId`.
 */
export async function addAccount(
  admin: SupabaseClient,
  input: {
    role: keyof typeof TABLES
    email: string
    eventId: string
    organizerId: string
    /** Columns specific to the role, such as a vendor's quota. */
    values?: Record<string, unknown>
  }
): Promise<AddedAccount> {
  const { role, email, eventId, organizerId, values } = input
  const table = TABLES[role]
  const tempPassword = generateTempPassword()

  const { data: created, error } = await admin.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
  })
  if (!error && created.user) {
    const userId = created.user.id
    const { error: rowError } = await admin
      .from(table)
      .insert({ ...values, id: userId, username: email, event_id: eventId, is_active: true })
    if (rowError) {
      await admin.auth.admin.deleteUser(userId)
      return { status: "error", reason: rowError.message }
    }
    return { status: "created", userId, tempPassword }
  }
  if (!error?.message?.includes("already been registered")) {
    return { status: "error", reason: error?.message ?? "Could not create the account" }
  }

  const { data: existing } = await admin
    .from(table)
    .select("id, event_id, events:passmark_events ( name, is_active, organizer_id )")
    .eq("username", email)
    .maybeSingle()
  const current = existing?.events as unknown as { name: string; is_active: boolean; organizer_id: string } | null
  if (!existing || (current && current.organizer_id !== organizerId)) {
    return { status: "error", reason: EMAIL_TAKEN }
  }
  if (existing.event_id === eventId) {
    return { status: "exists", reason: "This account is already on this event." }
  }
  if (current?.is_active) {
    return { status: "error", reason: `This account is still on "${current.name}". Close that event first, or use a different email address.` }
  }

  const { error: moveError } = await admin
    .from(table)
    .update({ ...values, event_id: eventId, is_active: true })
    .eq("id", existing.id)
  if (moveError) return { status: "error", reason: moveError.message }
  return { status: "moved", userId: existing.id }
}

/** Replaces a guard's zones. Zones of other events are ignored. */
export async function setGuardZones(admin: SupabaseClient, guardId: string, eventId: string, zoneIds: string[]): Promise<string | null> {
  const { data: zones, error } = await admin.from("passmark_zones").select("id").eq("event_id", eventId)
  if (error) return error.message
  const wanted = (zones ?? []).filter((z) => zoneIds.includes(z.id))
  const { error: clearError } = await admin.from("passmark_guard_zones").delete().eq("guard_id", guardId)
  if (clearError) return clearError.message
  if (wanted.length === 0) return null
  const { error: addError } = await admin
    .from("passmark_guard_zones")
    .insert(wanted.map((z) => ({ guard_id: guardId, zone_id: z.id })))
  return addError?.message ?? null
}

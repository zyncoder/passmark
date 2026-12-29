import { createClient, type SupabaseClient } from "@supabase/supabase-js"

/**
 * Server-only Supabase client that bypasses RLS using the service role key.
 * NEVER import this from a client component or route file that ships to the browser.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    throw new Error(
      "Supabase admin client misconfigured: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY required"
    )
  }
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false },
  })
}

interface Caller {
  userId: string
  email: string | null
}

async function getUser(authHeader: string | null): Promise<Caller | null> {
  const token = authHeader?.replace(/^Bearer\s+/i, "")
  if (!token) return null
  const { data: { user } } = await createAdminClient().auth.getUser(token)
  return user ? { userId: user.id, email: user.email ?? null } : null
}

/**
 * The signed-in admin, or null (answer 401). The admin client bypasses row level
 * security, so every query for an event's data must also be limited to
 * `organizerId`, or one client could reach another client's data.
 */
export async function assertAdmin(authHeader: string | null) {
  const user = await getUser(authHeader)
  if (!user) return null
  const { data } = await createAdminClient()
    .from("passmark_admins")
    .select("organizer_id, is_owner")
    .eq("id", user.userId)
    .maybeSingle()
  if (!data) return null
  return { ...user, organizerId: data.organizer_id as string, isOwner: data.is_owner as boolean }
}

/** The signed-in printer or guard, or null (answer 401). Check `isActive` and limit queries to `eventId`. */
export async function assertStaff(authHeader: string | null, role: "printer" | "guard") {
  const user = await getUser(authHeader)
  if (!user) return null
  const { data } = await createAdminClient()
    .from(role === "printer" ? "passmark_printers" : "passmark_guards")
    .select("event_id, is_active")
    .eq("id", user.userId)
    .maybeSingle()
  if (!data) return null
  return { ...user, eventId: data.event_id as string | null, isActive: data.is_active as boolean }
}

/** Whether the event exists and belongs to this organizer. */
export async function ownsEvent(admin: SupabaseClient, organizerId: string, eventId: unknown): Promise<boolean> {
  if (typeof eventId !== "string") return false
  const { data } = await admin
    .from("passmark_events")
    .select("id")
    .eq("id", eventId)
    .eq("organizer_id", organizerId)
    .maybeSingle()
  return !!data
}

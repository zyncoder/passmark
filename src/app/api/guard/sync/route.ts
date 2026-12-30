import { NextRequest, NextResponse } from "next/server"
import { assertStaff, createAdminClient } from "@/lib/supabase-admin"
import { fetchAll } from "@/lib/fetch-all"

export const runtime = "nodejs"

/**
 * Pre-event credential sync for the Guard PWA. Returns:
 *   - eventId        — the event the guard is bound to
 *   - assignedZones  — zones this guard can validate
 *   - credentials    — all active credentials in this event with the zones they grant
 *   - revoked        — cancelled ones, so the guard is told why a pass is refused
 *
 * The Guard app caches this in IndexedDB and uses it for offline lookups.
 */
export async function GET(request: NextRequest) {
  const caller = await assertStaff(request.headers.get("Authorization"), "guard")
  if (!caller) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  if (!caller.isActive) return NextResponse.json({ error: "Guard inactive" }, { status: 403 })
  const eventId = caller.eventId
  if (!eventId) return NextResponse.json({ error: "Guard not assigned to an event" }, { status: 409 })

  const admin = createAdminClient()

  let credentials, assignedZones, zones, revoked
  try {
    const [assigned, all, passes, cancelled] = await Promise.all([
      admin.from("passmark_guard_zones").select("zone_id, zones:passmark_zones!inner ( name )").eq("guard_id", caller.userId).eq("zones.event_id", eventId),
      admin.from("passmark_zones").select("id, name").eq("event_id", eventId),
      fetchAll<any>(() =>
        admin
          .from("passmark_credentials")
          .select(`
            id, event_id, application_id, serial_number, is_active,
            applications:passmark_applications!inner ( first_name, last_name, designation, photo_path, vendor_profiles:passmark_vendor_profiles ( org_name ) ),
            credential_zones:passmark_credential_zones ( zone_id )
          `)
          .eq("event_id", eventId)
          .eq("is_active", true)
          .eq("applications.status", "APPROVED")
      ),
      fetchAll<any>(() =>
        admin
          .from("passmark_credentials")
          .select("id, application_id, applications:passmark_applications ( first_name, last_name )")
          .eq("event_id", eventId)
          .eq("is_active", false)
      ),
    ])
    if (assigned.error || all.error) throw new Error((assigned.error ?? all.error)!.message)
    assignedZones = assigned.data
    zones = all.data
    credentials = passes
    revoked = cancelled
  } catch (e) {
    // A partial list would turn away people with valid passes. Failing instead
    // leaves the guard's phone on its last complete list.
    console.error("guard sync failed", e)
    return NextResponse.json({ error: "Could not load the pass list. Try again." }, { status: 500 })
  }

  const out = credentials.map((c: any) => ({
    credentialId: c.id,
    eventId: c.event_id,
    applicationId: c.application_id,
    applicantName: `${c.applications?.first_name ?? ""} ${c.applications?.last_name ?? ""}`.trim(),
    designation: c.applications?.designation ?? null,
    photoPath: c.applications?.photo_path ?? null,
    orgName: c.applications?.vendor_profiles?.org_name ?? null,
    serialNumber: c.serial_number,
    isActive: c.is_active,
    zones: (c.credential_zones ?? []).map((z: any) => z.zone_id),
  }))

  return NextResponse.json({
    eventId,
    assignedZones: (assignedZones ?? []).map((z: any) => ({
      id: z.zone_id,
      name: z.zones?.name,
    })),
    zones: (zones ?? []).map((z: any) => ({
      id: z.id,
      name: z.name,
      eventId,
    })),
    credentials: out,
    revoked: revoked.map((c: any) => ({
      credentialId: c.id,
      applicationId: c.application_id,
      applicantName: `${c.applications?.first_name ?? ""} ${c.applications?.last_name ?? ""}`.trim(),
    })),
    syncedAt: new Date().toISOString(),
  })
}

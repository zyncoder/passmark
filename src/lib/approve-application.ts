import "server-only"
import { randomUUID } from "node:crypto"
import type { SupabaseClient } from "@supabase/supabase-js"

import { logActivity } from "@/lib/activity"
import { lockApprovedPhoto } from "@/lib/approved-photo"
import { PHOTO_BUCKET } from "@/lib/photos"
import { mintCredentialQr } from "@/lib/qr"

/**
 * Approves an application and issues its pass. `submittedAt` is the version the
 * admin was looking at: the database refuses if the application was withdrawn or
 * resubmitted since. The caller must have checked that the admin owns the event.
 * Throws with a message for the admin if it can't be approved.
 */
export async function approveApplication(
  supabase: SupabaseClient,
  app: { id: string; event_id: string; photo_path: string | null; first_name: string | null; last_name: string | null },
  { submittedAt, adminId }: { submittedAt: string; adminId: string }
) {
  const credentialId = randomUUID()
  const qr = await mintCredentialQr({
    credentialId,
    eventId: app.event_id,
    applicationId: app.id,
    ts: Date.now(),
  })
  const { photo_path } = await lockApprovedPhoto(supabase, app)

  const { error } = await supabase.rpc("passmark_approve_application", {
    p_application: app.id,
    p_submitted_at: submittedAt,
    p_admin: adminId,
    p_photo_path: photo_path ?? null,
    p_credential: credentialId,
    p_qr_payload: qr.payload,
    p_qr_signature: qr.signature,
    p_qr_data_url: qr.dataUrl,
  })
  if (error) {
    if (photo_path) await supabase.storage.from(PHOTO_BUCKET).remove([photo_path])
    throw new Error(error.message)
  }

  const common = { eventId: app.event_id, actorId: adminId, actorRole: "admin" }
  await logActivity(supabase, {
    ...common,
    action: "FORM_APPROVED",
    subjectType: "application",
    subjectId: app.id,
    metadata: { applicant: `${app.first_name ?? ""} ${app.last_name ?? ""}`.trim() },
  })
  await logActivity(supabase, {
    ...common,
    action: "CREDENTIAL_MINTED",
    subjectType: "credential",
    subjectId: credentialId,
    metadata: { applicationId: app.id },
  })
  return { credentialId, qrDataUrl: qr.dataUrl }
}

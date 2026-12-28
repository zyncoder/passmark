import { randomUUID } from "node:crypto"
import type { SupabaseClient } from "@supabase/supabase-js"

const BUCKET = "application-photos"

/**
 * Copies the applicant's photo to a path vendors cannot write to, so the photo
 * on the pass stays the one that was approved. Returns the columns to save with
 * the approval. Throws if the copy fails: don't approve in that case.
 */
export async function lockApprovedPhoto(
  supabase: SupabaseClient,
  app: { id: string; photo_path: string | null }
): Promise<{ photo_path?: string; photo_url?: string }> {
  if (!app.photo_path) return {}
  const ext = app.photo_path.split(".").pop()
  const photo_path = `approved/${app.id}/${randomUUID()}.${ext}`
  const bucket = supabase.storage.from(BUCKET)
  const { error } = await bucket.copy(app.photo_path, photo_path)
  if (error) throw new Error(`Could not save the approved photo: ${error.message}`)
  return { photo_path, photo_url: bucket.getPublicUrl(photo_path).data.publicUrl }
}

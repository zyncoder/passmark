import type { SupabaseClient } from "@supabase/supabase-js"
import { decisionEmail, sendEmail, sendEmails } from "@/lib/email"

interface DecidedApplication {
  id: string
  user_id: string | null
  first_name: string | null
  last_name: string | null
}

const applicantName = (app: DecidedApplication) =>
  `${app.first_name ?? ""} ${app.last_name ?? ""}`.trim()

/** Emails the vendor who submitted the application, not the applicant. */
export async function emailVendorDecision(
  supabase: SupabaseClient,
  app: DecidedApplication & {
    decision: Parameters<typeof decisionEmail>[0]
    decidedAt: string
    remarks?: string
  }
): Promise<boolean> {
  if (!app.user_id) return false
  const { data } = await supabase
    .from("passmark_vendor_profiles")
    .select("username")
    .eq("id", app.user_id)
    .maybeSingle()
  if (!data) return false
  return sendEmail(
    decisionEmail(app.decision, data.username, applicantName(app), app.remarks),
    `decision/${app.id}/${app.decidedAt}`
  )
}

/** Returns how many vendors could not be emailed. */
export async function emailVendorsApproved(
  supabase: SupabaseClient,
  apps: DecidedApplication[]
): Promise<number> {
  if (apps.length === 0) return 0
  const { data } = await supabase
    .from("passmark_vendor_profiles")
    .select("id, username")
    .in("id", [...new Set(apps.map((a) => a.user_id).filter(Boolean))])
  const emailOf = new Map((data ?? []).map((v) => [v.id, v.username]))

  const emails = apps
    .filter((a) => emailOf.has(a.user_id))
    .map((a) => decisionEmail("approved", emailOf.get(a.user_id), applicantName(a)))
  const sent = await sendEmails(emails, `bulk-approve/${crypto.randomUUID()}`)
  return apps.length - sent.filter(Boolean).length
}

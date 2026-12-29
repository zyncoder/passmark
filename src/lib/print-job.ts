import type { SupabaseClient } from "@supabase/supabase-js"

/** What a print station sees of a pass. Contact details and ID numbers are left out. */
export interface PrintJob {
  id: string
  print_status: "PENDING" | "PRINTING" | "PRINTED" | "MAPPED"
  is_active: boolean
  serial_number: string | null
  qr_data_url: string | null
  created_at: string
  printed_at: string | null
  printed_by: string | null
  first_name: string | null
  last_name: string | null
  designation: string | null
  photo_path: string | null
  org_name: string | null
  zone_names: string[]
}

/** Passes of the signed-in printer's event. */
export const printJobs = (supabase: SupabaseClient) => supabase.rpc("passmark_print_jobs")

export async function getPrintJob(supabase: SupabaseClient, id: string): Promise<PrintJob | null> {
  const { data } = await printJobs(supabase).eq("id", id).maybeSingle()
  return data as PrintJob | null
}

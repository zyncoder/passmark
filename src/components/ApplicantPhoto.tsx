"use client"

import * as React from "react"
import type { SupabaseClient } from "@supabase/supabase-js"
import { cn } from "@/lib/utils"
import { PHOTO_BUCKET } from "@/lib/photos"
import { createClient } from "@/utils/supabase/client"

type State = { path: string; url?: string; failed?: boolean }

interface ApplicantPhotoProps {
  path: string | null | undefined
  alt: string
  className?: string
  /** Shown when there is no photo or it can't be loaded. */
  fallback?: (message: string) => React.ReactNode
  /** Called once the photo is on screen, or it is clear that there won't be one. */
  onSettled?: (shown: boolean) => void
}

/** Photos are private: this asks for a link that expires after a few minutes. */
export function ApplicantPhoto({ path, alt, className, fallback, onSettled }: ApplicantPhotoProps) {
  const supabase: SupabaseClient = createClient()
  const [state, setState] = React.useState<State | null>(null)
  const settled = React.useRef(onSettled)
  React.useEffect(() => {
    settled.current = onSettled
  })

  React.useEffect(() => {
    if (!path) {
      settled.current?.(false)
      return
    }
    let stale = false
    supabase.storage.from(PHOTO_BUCKET).createSignedUrl(path, 300).then(({ data }) => {
      if (stale) return
      setState(data ? { path, url: data.signedUrl } : { path, failed: true })
      if (!data) settled.current?.(false)
    })
    return () => { stale = true }
  }, [path, supabase])

  const current = state?.path === path ? state : null
  if (!path || current?.failed) return fallback?.(path ? "Photo couldn't load" : "No photo") ?? null
  // Holds the space until the link arrives.
  if (!current?.url) return <div className={className} />
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={current.url}
      alt={alt}
      className={cn(className)}
      onLoad={() => settled.current?.(true)}
      onError={() => {
        setState({ path, failed: true })
        settled.current?.(false)
      }}
    />
  )
}

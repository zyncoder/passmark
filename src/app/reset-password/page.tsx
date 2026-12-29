"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button, buttonClass } from "@/components/ui/button"
import { PasswordInput } from "@/components/ui/input"
import { Logo } from "@/components/ui/logo"
import { useToast } from "@/hooks/use-toast"
import { dashboardForRole, resolveRole } from "@/lib/roles"
import { createClient } from "@/utils/supabase/client"

const MIN_LENGTH = 8

export default function ResetPasswordPage() {
  const router = useRouter()
  const { addToast } = useToast()
  const [password, setPassword] = React.useState("")
  const [error, setError] = React.useState<string>()
  const [linkInvalid, setLinkInvalid] = React.useState(false)
  const [saving, setSaving] = React.useState(false)
  // The link works once, so a retry after a rejected password must not reuse it.
  const verified = React.useRef(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < MIN_LENGTH) {
      setError(`Use at least ${MIN_LENGTH} characters.`)
      return
    }
    setError(undefined)
    setSaving(true)
    const supabase = createClient()
    try {
      if (!verified.current) {
        // Checked on submit, not on load: mail scanners that open the link
        // would otherwise use it up.
        const token = new URLSearchParams(window.location.hash.slice(1)).get("token")
        const { error: linkError } = token
          ? await supabase.auth.verifyOtp({ token_hash: token, type: "recovery" })
          : { error: true }
        if (linkError) {
          setLinkInvalid(true)
          return
        }
        verified.current = true
      }
      const { data, error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) {
        setError(updateError.message)
        return
      }
      const role = await resolveRole(supabase, data.user.id)
      addToast("Password changed", "success")
      router.replace(dashboardForRole(role))
    } catch {
      setError("Something went wrong. Check your connection and try again.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="min-h-dvh flex items-center justify-center p-6 sm:p-8 bg-white">
      <div className="w-full max-w-md">
        <Logo size={30} className="mb-10" />
        {linkInvalid ? (
          <div role="alert">
            <h1 className="text-3xl font-semibold tracking-[-0.03em]">This link no longer works</h1>
            <p className="mt-2 mb-8 text-[15px] text-neutral-600">
              Reset links work once and expire. Request a new one from the login page.
            </p>
            <Link href="/login" className={buttonClass()}>Go to login</Link>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-semibold tracking-[-0.03em]">Choose a new password</h1>
            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
              <PasswordInput
                label="New password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                error={error}
                helperText={`At least ${MIN_LENGTH} characters.`}
                disabled={saving}
              />
              <Button type="submit" className="w-full" disabled={saving}>
                {saving ? "Saving..." : "Save password"}
              </Button>
            </form>
          </>
        )}
      </div>
    </main>
  )
}

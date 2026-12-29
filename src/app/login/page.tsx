"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Dialog } from "@/components/ui/dialog"
import { LoginForm } from "@/components/LoginForm"
import { AuthLayout } from "@/components/AuthLayout"
import { useToast } from "@/hooks/use-toast"

export default function LoginPage() {
  const [showResetDialog, setShowResetDialog] = React.useState(false)
  const [resetEmail, setResetEmail] = React.useState("")
  const [isResetting, setIsResetting] = React.useState(false)
  const { addToast } = useToast()

  const handleResetPassword = async () => {
    setIsResetting(true)
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: resetEmail }),
      })
      const result = await res.json()
      if (res.ok) {
        addToast("If an account exists, a reset link has been sent to your email.", "success")
        setShowResetDialog(false)
        setResetEmail("")
      } else {
        addToast(result.error || "Failed to send reset email", "error")
      }
    } catch {
      addToast("Something went wrong. Please try again.", "error")
    } finally {
      setIsResetting(false)
    }
  }

  return (
    <AuthLayout title="Welcome back" description="Log in with the credentials sent to your email.">
          <LoginForm redirectTo="/dashboard" emailPlaceholder="name@organization.com">
            <div className="flex justify-end -mt-2">
              <button
                type="button"
                onClick={() => setShowResetDialog(true)}
                className="py-1 text-[14px] font-medium text-brand hover:text-brand-dark underline-offset-4 hover:underline"
              >
                Forgot password?
              </button>
            </div>
          </LoginForm>

      <Dialog
        isOpen={showResetDialog}
        onClose={() => setShowResetDialog(false)}
        title="Reset your password"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowResetDialog(false)} disabled={isResetting}>Cancel</Button>
            <Button onClick={handleResetPassword} disabled={isResetting || !resetEmail}>
              {isResetting ? "Sending..." : "Send reset link"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-[14px] text-neutral-600">
            Enter your email address and we&apos;ll send you a link to reset your password.
          </p>
          <Input
            label="Email address"
            type="email"
            placeholder="name@organization.com"
            value={resetEmail}
            onChange={(e) => setResetEmail(e.target.value)}
            disabled={isResetting}
          />
        </div>
      </Dialog>
    </AuthLayout>
  )
}

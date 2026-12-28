"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Logo } from "@/components/ui/logo"
import { Dialog } from "@/components/ui/dialog"
import { LoginForm } from "@/components/LoginForm"
import { PassCard } from "@/components/PassCard"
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
    <div className="flex min-h-dvh bg-white">
      <div className="hidden md:flex flex-col w-1/2 bg-brand p-10 lg:p-12 text-white gap-10">
        <Logo size={32} />
        <div className="flex-1 flex items-center justify-center">
          <PassCard />
        </div>
        <p className="text-3xl font-bold tracking-tight leading-tight">
          Credentials,<br />without the complexity.
        </p>
      </div>

      <main className="flex w-full md:w-1/2 items-center justify-center p-6 sm:p-8">
        <div className="w-full max-w-md">
          <Logo size={30} className="md:hidden mb-10" />
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 mb-8 text-[15px] text-neutral-600">
            Log in with the credentials sent to your email.
          </p>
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
        </div>
      </main>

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
    </div>
  )
}

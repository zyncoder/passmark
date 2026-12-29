import { AuthLayout } from "@/components/AuthLayout"
import { LoginForm } from "@/components/LoginForm"
import { InstallPrompt } from "@/components/InstallPrompt"

export default function GuardLoginPage() {
  return (
    <AuthLayout title="Guard login" description="Sign in to scan passes at your checkpoint.">
      <LoginForm
        redirectTo="/guard/zone"
        emailPlaceholder="guard@event.in"
        role={{ table: "passmark_guards", mustBeActive: true, error: "This isn't an active guard account." }}
      />
      <InstallPrompt context="guard" />
    </AuthLayout>
  )
}

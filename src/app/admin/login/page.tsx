import { LoginForm } from "@/components/LoginForm"
import { AuthLayout } from "@/components/AuthLayout"

export default function AdminLoginPage() {
  return (
    <AuthLayout title="Admin login" description="Sign in to access the control panel.">
      <LoginForm
        redirectTo="/admin/dashboard"
        emailPlaceholder="you@company.com"
        role={{ table: "passmark_admins", error: "This account isn't an admin account." }}
      />
    </AuthLayout>
  )
}

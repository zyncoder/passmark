import { LoginForm } from "@/components/LoginForm"
import { Logo } from "@/components/ui/logo"

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200">
        <Logo size={32} />
        <h1 className="text-2xl font-bold tracking-tight mt-8">Admin login</h1>
        <p className="text-[14px] text-neutral-600 mt-1 mb-6">Sign in to access the control panel.</p>
        <LoginForm
          redirectTo="/admin/dashboard"
          emailPlaceholder="admin@passmark.in"
          role={{ table: "passmark_admins", error: "This account isn't an admin account." }}
        />
      </div>
    </main>
  )
}

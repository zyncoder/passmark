import { LoginForm } from "@/components/LoginForm"
import { InstallPrompt } from "@/components/InstallPrompt"
import { Logo } from "@/components/ui/logo"

export default function GuardLoginPage() {
  return (
    // Dark like the scanner it opens; field errors are lightened to stay readable on it.
    <main className="min-h-dvh bg-neutral-900 text-white flex items-center justify-center p-6 [--color-danger:#FCA5A5]">
      <div className="w-full max-w-sm">
        <Logo size={32} />
        <h1 className="text-2xl font-bold tracking-tight mt-8">Guard login</h1>
        <p className="text-[14px] text-white/70 mt-1 mb-6">Sign in to scan passes at your checkpoint.</p>
        <LoginForm
          redirectTo="/guard/zone"
          emailPlaceholder="guard@event.in"
          role={{ table: "passmark_guards", mustBeActive: true, error: "This isn't an active guard account." }}
        />
      </div>
      <InstallPrompt context="guard" />
    </main>
  )
}

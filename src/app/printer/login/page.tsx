import { LoginForm } from "@/components/LoginForm"
import { Logo } from "@/components/ui/logo"

export default function PrinterLoginPage() {
  return (
    <main className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-6 sm:p-8 rounded-2xl border border-neutral-200">
        <Logo size={32} />
        <h1 className="text-2xl font-bold tracking-tight mt-8">Print station login</h1>
        <p className="text-[14px] text-neutral-600 mt-1 mb-6">Sign in to open the print queue.</p>
        <LoginForm
          redirectTo="/printer/queue"
          emailPlaceholder="printer@event.in"
          role={{ table: "passmark_printers", error: "This account isn't a printer account." }}
        />
      </div>
    </main>
  )
}

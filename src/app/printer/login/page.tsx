import { LoginForm } from "@/components/LoginForm"
import { AuthLayout } from "@/components/AuthLayout"

export default function PrinterLoginPage() {
  return (
    <AuthLayout title="Print station login" description="Sign in to open the print queue.">
      <LoginForm
        redirectTo="/printer/queue"
        emailPlaceholder="printer@event.in"
        role={{ table: "passmark_printers", error: "This account isn't a printer account." }}
      />
    </AuthLayout>
  )
}

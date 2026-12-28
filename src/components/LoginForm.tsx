"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { AlertCircle } from "lucide-react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input, PasswordInput } from "@/components/ui/input"
import { createClient } from "@/utils/supabase/client"

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
})

type LoginFormValues = z.infer<typeof loginSchema>

interface LoginFormProps {
  redirectTo: string
  emailPlaceholder: string
  /** Only accounts with a row in this table may continue. */
  role?: { table: "passmark_admins" | "passmark_printers" | "passmark_guards"; mustBeActive?: boolean; error: string }
  /** Rendered between the password field and the submit button. */
  children?: React.ReactNode
}

export function LoginForm({ redirectTo, emailPlaceholder, role, children }: LoginFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const [isLoading, setIsLoading] = React.useState(false)
  const [formError, setFormError] = React.useState<string | null>(null)

  const { register, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  })

  /** Returns a message when sign-in fails, null when the user may continue. */
  const signIn = async (values: LoginFormValues): Promise<string | null> => {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    })
    const result = await res.json().catch(() => ({}))
    if (!res.ok) return result.error || "We couldn't log you in. Please try again."
    if (!role) return null

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return "We couldn't log you in. Please try again."
    const { data } = await supabase
      .from(role.table)
      .select(role.mustBeActive ? "id, is_active" : "id")
      .eq("id", user.id)
      .maybeSingle()
    const row = data as { id: string; is_active?: boolean } | null
    if (!row || (role.mustBeActive && !row.is_active)) {
      await supabase.auth.signOut()
      return role.error
    }
    return null
  }

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true)
    setFormError(null)
    const error = await signIn(data).catch(
      () => "We couldn't reach Passmark. Check your connection and try again."
    )
    if (error) {
      setFormError(error)
      setIsLoading(false)
      return
    }
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Input
        label="Email address"
        type="email"
        autoComplete="username"
        placeholder={emailPlaceholder}
        error={errors.email?.message}
        {...register("email")}
        disabled={isLoading}
      />
      <PasswordInput
        label="Password"
        error={errors.password?.message}
        {...register("password")}
        disabled={isLoading}
      />
      {children}
      {formError && (
        <p role="alert" className="flex items-start gap-2 rounded-xl bg-red-50 text-red-800 px-4 py-3 text-[14px]">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden />
          {formError}
        </p>
      )}
      <Button type="submit" className="w-full" disabled={isLoading}>
        {isLoading ? "Logging in..." : "Log in"}
      </Button>
    </form>
  )
}

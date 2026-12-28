"use client"

import { AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <AlertTriangle className="w-10 h-10 text-danger mb-6" aria-hidden />
      <h1 className="text-3xl font-bold tracking-tight">Something went wrong</h1>
      <p className="text-neutral-600 max-w-md mt-3 mb-8">
        This page hit an unexpected error. Try again, and contact support if it keeps happening.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  )
}

import Link from "next/link"
import { buttonClass } from "@/components/ui/button"
import { Logo } from "@/components/ui/logo"

export default function NotFound() {
  return (
    <main className="min-h-dvh flex flex-col items-center justify-center px-6 text-center">
      <Logo size={36} className="mb-10" />
      <h1 className="text-3xl font-semibold tracking-[-0.03em]">Page not found</h1>
      <p className="text-neutral-600 max-w-md mt-3 mb-8">
        This page doesn&apos;t exist or has moved. Check the address, or start again from one of these.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonClass()}>Back to home</Link>
        <Link href="/login" className={buttonClass("secondary")}>Go to login</Link>
      </div>
    </main>
  )
}

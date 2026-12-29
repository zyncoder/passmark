import * as React from "react"
import Link from "next/link"
import { Lanyard, PassCard } from "@/components/PassCard"
import { Logo } from "@/components/ui/logo"

/** Sign-in screens: the form, and the pass hanging beside it on wide screens. */
export function AuthLayout({ title, description, children }: { title: string; description: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-white p-3 grid lg:grid-cols-2">
      <main className="flex flex-col px-4 sm:px-10 py-5">
        <Link href="/" aria-label="Zonepass home" className="self-start"><Logo size={32} /></Link>
        <div className="flex-1 flex items-center justify-center py-12">
          <div className="w-full max-w-[400px]">
            <h1 className="display text-[40px]">{title}</h1>
            <p className="mt-3 mb-8 text-[16px] text-neutral-600">{description}</p>
            {children}
          </div>
        </div>
      </main>
      <div aria-hidden className="mesh-vivid relative hidden lg:block rounded-[32px] overflow-hidden min-h-[640px]">
        <div className="absolute left-1/2 top-[34%] -translate-x-[96%]">
          <Lanyard className="h-[600px]" />
          <PassCard tone="ink" className="-rotate-2" />
        </div>
        <div className="absolute left-1/2 top-[22%] -translate-x-[4%]">
          <Lanyard className="h-[600px]" />
          <PassCard className="rotate-2" />
        </div>
      </div>
    </div>
  )
}

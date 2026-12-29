"use client"

import * as React from "react"
import { CheckCircle2, XCircle } from "lucide-react"
import { SwingingPass } from "@/components/marketing/SwingingPass"
import { SAMPLE_HOLDER, Portrait } from "@/components/PassCard"
import { cn } from "@/lib/utils"

const GATES = ["Backstage", "Main Arena", "Control Room", "VIP Lounge"]

/**
 * A pass and the guard's phone. Picking a gate shows the answer the real app
 * gives, in the same words as src/app/guard/scan/page.tsx.
 */
export function GateDemo() {
  const [gate, setGate] = React.useState(GATES[0])
  const [cancelled, setCancelled] = React.useState(false)
  const allowed = !cancelled && SAMPLE_HOLDER.zones.includes(gate)
  const reason = cancelled ? "Credential revoked" : allowed ? null : `${gate} not in credential`
  const Icon = allowed ? CheckCircle2 : XCircle

  return (
    <div className="relative mx-auto w-full max-w-[540px] flex flex-col">
      <div className="relative h-[540px] sm:h-[560px]">
        <SwingingPass scan={`${gate}-${cancelled}`} className="absolute left-0 sm:left-2 bottom-0" />

        <div className="absolute right-0 top-0 sm:top-8 w-[196px] sm:w-[256px] lg:max-xl:w-[212px] rounded-[36px] bg-neutral-900 p-2 sm:p-2.5 shadow-[0_30px_50px_-18px_rgba(18,48,26,0.55)]">
          <div className="rounded-[28px] overflow-hidden h-[292px] sm:h-[500px] flex flex-col">
            <p className="px-4 py-3 text-center text-[13px] sm:text-[14px] font-semibold text-white">Gate: {gate}</p>
            <div
              key={`${gate}-${cancelled}`}
              className={cn("scan-answer flex-1 flex flex-col items-center justify-center text-center text-white px-3", allowed ? "bg-green-700" : "bg-red-700")}
            >
              <div className="flex items-center gap-3" aria-hidden>
                <Portrait className="w-16 h-20 sm:w-20 sm:h-26 rounded-xl" />
                <Icon className="w-11 h-11 sm:w-16 sm:h-16" />
              </div>
              <p className="mt-4 sm:mt-5 text-[20px] sm:text-[27px] lg:max-xl:text-[22px] whitespace-nowrap font-bold tracking-tight leading-tight">{allowed ? "Access granted" : "Access denied"}</p>
              <p className="mt-2 text-[15px] sm:text-[17px] font-semibold">{SAMPLE_HOLDER.name}</p>
              <p className="text-[13px] sm:text-[14px]">{SAMPLE_HOLDER.org}</p>
              <p className="mt-1.5 sm:mt-3 min-h-10 text-[13px] sm:text-[14px] font-medium">{reason}</p>
            </div>
          </div>
        </div>
        <p role="status" className="sr-only">{gate}: {allowed ? "access granted" : `access denied. ${reason}`}</p>
      </div>

      <fieldset className="max-sm:order-first max-sm:mb-7 sm:mt-7">
        <legend className="text-[16px] font-semibold">Try it: scan this pass at a gate</legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {GATES.map((g) => (
            <label key={g} className="cursor-pointer">
              <input type="radio" name="gate" value={g} checked={gate === g} onChange={() => setGate(g)} className="peer sr-only" />
              <span className="inline-flex items-center h-11 px-4 rounded-lg border-2 border-ink text-[15px] font-semibold transition-colors peer-not-checked:hover:bg-ink/10 peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink">
                {g}
              </span>
            </label>
          ))}
        </div>
        <label className="mt-2 inline-flex items-center gap-3 min-h-11 text-[15px] font-medium cursor-pointer">
          <input type="checkbox" checked={cancelled} onChange={(e) => setCancelled(e.target.checked)} className="w-5 h-5 accent-ink focus-visible:outline-ink" />
          Cancel this pass, as if it was lost
        </label>
      </fieldset>
    </div>
  )
}

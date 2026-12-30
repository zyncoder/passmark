"use client"

import * as React from "react"
import { CheckCircle2, XCircle } from "lucide-react"
import { Android } from "@/components/ui/android"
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
  const reason = cancelled ? "This pass was cancelled" : allowed ? null : `${gate} not in credential`
  const Icon = allowed ? CheckCircle2 : XCircle

  return (
    <div className="mesh-vivid relative mt-14 sm:mt-16 mx-auto max-w-[1240px] rounded-[32px] sm:rounded-[40px] overflow-hidden grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.05fr)] lg:h-[600px]">
      <div className="relative h-[500px] sm:h-[560px] lg:h-full lg:col-span-2">
        <SwingingPass scan={`${gate}-${cancelled}`} className="absolute left-2 sm:left-[8%] top-[116px] sm:top-[132px]" />

        <Android className="absolute right-3 sm:right-[8%] lg:right-[6%] top-8 sm:top-5 w-[184px] sm:w-[240px] lg:w-[250px] drop-shadow-[0_30px_30px_rgba(17,17,40,0.45)]">
          <div className="h-full flex flex-col bg-ink">
            <p className="pt-7 pb-3 sm:pt-9 text-center text-[13px] sm:text-[14px] font-medium text-white">Gate: {gate}</p>
            <div
              key={`${gate}-${cancelled}`}
              className={cn("scan-answer flex-1 flex flex-col items-center justify-center text-center text-white px-2", allowed ? "bg-green-700" : "bg-red-700")}
            >
              <Portrait className="w-20 h-24 sm:w-24 sm:h-28 rounded-2xl" />
              <Icon className="mt-4 w-11 h-11 sm:w-14 sm:h-14" aria-hidden />
              <p className="mt-3 text-[21px] sm:text-[27px] whitespace-nowrap font-semibold tracking-[-0.03em] leading-tight">{allowed ? "Access granted" : "Access denied"}</p>
              <p className="mt-2 text-[15px] sm:text-[17px] font-semibold">{SAMPLE_HOLDER.name}</p>
              <p className="text-[13px] sm:text-[14px]">{SAMPLE_HOLDER.org}</p>
              <p className="mt-2 min-h-10 text-[13px] sm:text-[14px] font-medium">{reason}</p>
            </div>
          </div>
        </Android>
        <p role="status" className="sr-only">{gate}: {allowed ? "access granted" : `access denied. ${reason}`}</p>
      </div>

      <div className="relative z-10 p-3 sm:p-6 lg:pl-0 lg:self-center max-lg:order-first">
        <fieldset className="rounded-[28px] bg-white p-5 sm:p-6 text-left">
          <legend className="float-left w-full text-[22px] sm:text-[24px] font-semibold tracking-[-0.03em] leading-tight">Try it: scan this <br className="sm:hidden" />pass at a gate</legend>
          <div className="clear-both pt-4 grid grid-cols-2 lg:grid-cols-1 gap-2">
            {GATES.map((g) => (
              <label key={g} className="cursor-pointer">
                <input type="radio" name="gate" value={g} checked={gate === g} onChange={() => setGate(g)} className="peer sr-only" />
                <span className="flex items-center h-12 px-5 rounded-full bg-neutral-100 text-[15px] font-medium transition-colors peer-not-checked:hover:bg-neutral-200 peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand">
                  {g}
                </span>
              </label>
            ))}
          </div>
          <label className="mt-3 flex items-center gap-3 min-h-11 px-1 text-[15px] font-medium cursor-pointer">
            <input type="checkbox" checked={cancelled} onChange={(e) => setCancelled(e.target.checked)} className="w-5 h-5 accent-ink" />
            Cancel this pass, as if it was lost
          </label>
        </fieldset>
      </div>
    </div>
  )
}

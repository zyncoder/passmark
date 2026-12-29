"use client"

import * as React from "react"
import Link from "next/link"
import { animate, useReducedMotion } from "framer-motion"
import { Lanyard, PassCard } from "@/components/PassCard"
import { cheapestPlan, LARGE_EVENT_FROM, MAX_LISTED_PASSES, PLANS, planCost, rupees } from "@/lib/pricing"

export function PassCalculator() {
  const [text, setText] = React.useState("300")
  const passes = Math.max(0, Math.floor(Number(text)) || 0)
  const large = passes > MAX_LISTED_PASSES
  const plan = cheapestPlan(passes)
  const slider = Math.min(Math.max(passes, 50), MAX_LISTED_PASSES)
  const extra = Math.max(0, passes - plan.passes)

  // The quote form is further down this page and keeps its own values.
  const fillQuote = () => {
    const field = document.getElementById("quote-passes") as HTMLInputElement | null
    if (field && passes > 0) field.value = String(passes)
  }

  return (
    <div className="mesh-vivid rounded-[32px] sm:rounded-[40px] p-3 sm:p-10 lg:p-14">
      <div className="mx-auto max-w-[980px] rounded-[28px] bg-white p-5 sm:p-7 grid md:grid-cols-[220px_minmax(0,1fr)] gap-7">
        <div aria-hidden className="hidden md:block relative overflow-hidden rounded-[20px] bg-neutral-100">
          <div className="absolute left-1/2 top-[84px] origin-top -translate-x-1/2 scale-[0.6]">
            <Lanyard className="h-[300px]" />
            <PassCard />
          </div>
        </div>
        <div>
          <div role="group" aria-label="Plans" className="grid grid-cols-3 gap-2">
            {PLANS.map((p) => (
              <button
                key={p.name}
                type="button"
                aria-pressed={!large && plan.name === p.name}
                onClick={() => setText(String(p.passes))}
                className="h-12 rounded-full bg-neutral-100 text-[15px] font-medium hover:bg-neutral-200 transition-colors aria-pressed:bg-brand-light aria-pressed:text-brand-dark"
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="mt-6 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-6 items-center">
            <div>
              <label htmlFor="passes" className="block text-[16px] font-medium">How many passes do you need?</label>
              <input
                id="passes"
                type="number"
                inputMode="numeric"
                min={1}
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-2 w-full h-16 rounded-2xl border border-neutral-300 px-4 text-[34px] font-semibold tracking-[-0.03em] tabular-nums"
              />
              <input
                type="range"
                aria-label="Number of passes"
                min={50}
                max={MAX_LISTED_PASSES}
                step={10}
                value={slider}
                onChange={(e) => setText(e.target.value)}
                style={{ "--fill": `${((slider - 50) / (MAX_LISTED_PASSES - 50)) * 100}%` } as React.CSSProperties}
                className="pass-range mt-3 block w-full h-11 cursor-pointer"
              />
            </div>
            <div className="rounded-3xl bg-mint-light p-5 sm:p-6 sm:min-h-[196px]">
              <p className="text-[16px] font-medium">{large ? "Larger events" : `${plan.name} is your lowest price`}</p>
              <p className="mt-2 text-[44px] leading-none font-semibold tracking-[-0.04em] tabular-nums">
                {large && <span className="text-[24px]">From </span>}<RollingPrice value={large ? LARGE_EVENT_FROM : planCost(plan, passes)} />
              </p>
              <p className="mt-3 text-[14px] leading-relaxed tabular-nums">
                {large
                  ? "per event, quoted for your size. Excludes GST."
                  : extra > 0
                    ? `per event: ${rupees(plan.price)} for ${plan.passes.toLocaleString("en-IN")} passes, plus ${extra.toLocaleString("en-IN")} extra at ${rupees(plan.extra)} each. Excludes GST.`
                    : `per event, for up to ${plan.passes.toLocaleString("en-IN")} passes. Excludes GST.`}
              </p>
            </div>
          </div>
          <Link href="#quote" onClick={fillQuote} className="mt-6 flex items-center justify-center h-14 rounded-full bg-ink text-white text-[17px] font-medium hover:bg-neutral-700 transition-colors">
            Get this quote
          </Link>
        </div>
      </div>
    </div>
  )
}

/** Counts to a new price instead of jumping. Screen readers get the final price only. */
function RollingPrice({ value }: { value: number }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  const shown = React.useRef(value)
  const reduced = useReducedMotion()

  React.useEffect(() => {
    const controls = animate(shown.current, value, {
      duration: reduced ? 0 : 0.45,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        shown.current = n
        if (ref.current) ref.current.textContent = rupees(Math.round(n))
      },
    })
    return () => controls.stop()
  }, [value, reduced])

  // React renders the first price only; the animation owns the text after that.
  const [initial] = React.useState(() => rupees(value))
  return (
    <>
      <span ref={ref} aria-hidden>{initial}</span>
      <span className="sr-only" role="status">{rupees(value)}</span>
    </>
  )
}

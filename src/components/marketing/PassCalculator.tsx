"use client"

import * as React from "react"
import Link from "next/link"
import { animate, useReducedMotion } from "framer-motion"
import { cheapestPlan, LARGE_EVENT_FROM, MAX_LISTED_PASSES, planCost, rupees } from "@/lib/pricing"

export function PassCalculator() {
  const [text, setText] = React.useState("300")
  const passes = Math.max(0, Math.floor(Number(text)) || 0)
  const large = passes > MAX_LISTED_PASSES
  const plan = cheapestPlan(passes)
  const extra = Math.max(0, passes - plan.passes)

  // The quote form is further down this page and keeps its own values.
  const fillQuote = () => {
    const field = document.getElementById("quote-passes") as HTMLInputElement | null
    if (field && passes > 0) field.value = String(passes)
  }

  return (
    <div className="rounded-2xl bg-marigold p-6 sm:p-10 grid md:grid-cols-2 gap-8 md:gap-14 md:items-center">
      <div>
        <label htmlFor="passes" className="block text-[19px] font-bold">How many passes do you need?</label>
        <input
          id="passes"
          type="number"
          inputMode="numeric"
          min={1}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="display mt-3 w-full max-w-[260px] h-20 rounded-lg border-2 border-ink bg-white px-4 text-[52px] tabular-nums focus-visible:outline-ink"
        />
        <input
          type="range"
          aria-label="Number of passes"
          min={50}
          max={MAX_LISTED_PASSES}
          step={10}
          value={Math.min(passes, MAX_LISTED_PASSES)}
          onChange={(e) => setText(e.target.value)}
          className="pass-range mt-4 block w-full h-11 cursor-pointer"
        />
      </div>
      <div>
        <div>
          <p className="text-[19px] font-bold">{large ? "Larger events" : `${plan.name} is your lowest price`}</p>
          <p className="display mt-3 text-[60px] sm:text-[76px] tabular-nums">
            {large && <span className="text-[32px]">From </span>}<RollingPrice value={large ? LARGE_EVENT_FROM : planCost(plan, passes)} />
          </p>
          <p className="mt-1 text-[16px] leading-relaxed tabular-nums">
            {large
              ? "per event, quoted for your size. Excludes GST."
              : extra > 0
                ? `per event: ${rupees(plan.price)} for ${plan.passes.toLocaleString("en-IN")} passes, plus ${extra.toLocaleString("en-IN")} extra at ${rupees(plan.extra)} each. Excludes GST.`
                : `per event, for up to ${plan.passes.toLocaleString("en-IN")} passes. Excludes GST.`}
          </p>
        </div>
        <Link href="#quote" onClick={fillQuote} className="mt-6 inline-flex items-center h-14 px-8 rounded-lg bg-ink text-white text-[17px] font-semibold hover:bg-brand-dark transition-colors focus-visible:outline-ink">
          Get this quote
        </Link>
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

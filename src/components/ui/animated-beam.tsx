"use client"

// Animated Beam from Magic UI by Dillion Verma
// Copyright (c) Magic UI. Licensed under MIT: https://github.com/magicuidesign/magicui/blob/main/LICENSE.md
// Source: https://github.com/magicuidesign/magicui (d7207e5), via craftwork.design
// Changed for Zonepass: left to right only, over the gap instead of the whole panel, brand colours, joins facing edges
// instead of centres, and stands still when reduced motion is on.

import * as React from "react"
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion"
import { cn } from "@/lib/utils"

export function AnimatedBeam({ containerRef, fromRef, toRef, at = 0.5, curvature = 0, delay = 0, duration = 1.8, className }: {
  containerRef: React.RefObject<HTMLElement | null>
  fromRef: React.RefObject<HTMLElement | null>
  toRef: React.RefObject<HTMLElement | null>
  /** Height of both ends, from 0 (top) to 1 (bottom) of each element. */
  at?: number
  curvature?: number
  delay?: number
  duration?: number
  className?: string
}) {
  const id = React.useId()
  const still = useReducedMotion()
  const [box, setBox] = React.useState({ d: "", x1: 0, x2: 0, w: 0, h: 0 })

  React.useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const update = () => {
      if (!fromRef.current || !toRef.current) return
      const c = el.getBoundingClientRect()
      const a = fromRef.current.getBoundingClientRect()
      const b = toRef.current.getBoundingClientRect()
      const x1 = a.right - c.left
      const x2 = b.left - c.left
      const y1 = a.top - c.top + a.height * at
      const y2 = b.top - c.top + b.height * at
      setBox({ x1, x2, d: `M ${x1},${y1} Q ${(x1 + x2) / 2},${(y1 + y2) / 2 - curvature} ${x2},${y2}`, w: c.width, h: c.height })
    }
    const observer = new ResizeObserver(update)
    observer.observe(el)
    update()
    return () => observer.disconnect()
  }, [containerRef, fromRef, toRef, at, curvature])

  // The pulse is as long as the gap and only crosses the gap.
  const gap = box.x2 - box.x1

  return (
    <svg aria-hidden fill="none" width={box.w} height={box.h} viewBox={`0 0 ${box.w} ${box.h}`} className={cn("pointer-events-none absolute left-0 top-0", className)}>
      <path d={box.d} stroke="white" strokeOpacity="0.28" strokeWidth="2" strokeLinecap="round" />
      {!still && box.w > 0 && (
        <LazyMotion features={domAnimation}>
          <path d={box.d} stroke={`url(#${id})`} strokeWidth="3" strokeLinecap="round" />
          <defs>
            <m.linearGradient
              id={id}
              gradientUnits="userSpaceOnUse"
              key={`${box.x1}-${box.x2}`}
              y1={0}
              y2={0}
              initial={{ x1: box.x1, x2: box.x1 - gap }}
              animate={{ x1: box.x2 + gap, x2: box.x2 }}
              transition={{ delay, duration, ease: [0.45, 0, 0.55, 1], repeat: Infinity, repeatDelay: 0.6 }}
            >
              <stop stopColor="var(--color-mint)" stopOpacity="0" />
              <stop stopColor="var(--color-mint)" />
              <stop offset="32.5%" stopColor="var(--color-mint)" />
              <stop offset="100%" stopColor="var(--color-mint)" stopOpacity="0" />
            </m.linearGradient>
          </defs>
        </LazyMotion>
      )}
    </svg>
  )
}

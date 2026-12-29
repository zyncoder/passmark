"use client"

import * as React from "react"
import { animate, domAnimation, LazyMotion, m, useMotionValue, useReducedMotion, useTransform } from "framer-motion"
import { PassCard } from "@/components/PassCard"
import { cn } from "@/lib/utils"

const SETTLE = { type: "spring", stiffness: 60, damping: 5, mass: 1.1 } as const

/**
 * The pass on its lanyard. It swings in once, tips towards the phone on each
 * scan, and can be pulled aside and let go. On wide screens the lanyard runs up behind the header.
 */
export function SwingingPass({ scan, className }: { scan: string; className?: string }) {
  const swing = useMotionValue(0)
  const twist = useTransform(swing, [-24, 24], [-26, 26])
  const reduced = useReducedMotion()
  const start = React.useRef<number | null>(null)
  const scanned = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (reduced || scanned.current === scan) return
    const first = scanned.current === null
    scanned.current = scan
    // Velocity, not position, so the pass never jumps from where it hangs.
    animate(swing, 0, { ...SETTLE, velocity: first ? 60 : -45 })
  }, [scan, swing, reduced])

  const release = () => {
    if (start.current === null) return
    start.current = null
    animate(swing, 0, SETTLE)
  }

  return (
    <LazyMotion features={domAnimation} strict>
      <div className={cn("origin-bottom-left max-sm:scale-[0.84] lg:max-xl:scale-[0.88]", className)}>
        <m.div
          style={{ rotate: swing, rotateY: twist, transformPerspective: 900, transformOrigin: "50% -420px" }}
          className="touch-pan-y select-none cursor-grab active:cursor-grabbing"
          onPointerDown={(e) => {
            if (reduced) return
            e.currentTarget.setPointerCapture(e.pointerId)
            swing.stop()
            start.current = e.clientX + swing.get() * 9
          }}
          onPointerMove={(e) => {
            // Hung from above, so pulling right turns the pass anticlockwise.
            if (start.current !== null) swing.set(Math.max(-24, Math.min(24, (start.current - e.clientX) / 9)))
          }}
          onPointerUp={release}
          onPointerCancel={release}
        >
          <div aria-hidden className="absolute left-1/2 -translate-x-1/2 bottom-[calc(100%-18px)] h-[270px] lg:h-[900px] w-7 max-lg:rounded-t-full bg-brand-dark" />
          <PassCard className="relative" />
        </m.div>
      </div>
    </LazyMotion>
  )
}

"use client"

// Tilt Card from BeUI by Saurabh Chauhan
// Copyright (c) 2026 Saurabh Chauhan. Licensed under MIT: https://github.com/starc007/ui-components/blob/main/LICENSE
// Source: https://github.com/starc007/ui-components (9f19813), via craftwork.design
// Changed for Zonepass: no glare, so the screenshots stay readable, and touch
// is filtered by pointer type instead of a media query.

import * as React from "react"
import { LazyMotion, domAnimation, m, useMotionTemplate, useReducedMotion, useSpring } from "framer-motion"

const SPRING = { stiffness: 200, damping: 15, mass: 0.3 }

/** Leans towards the mouse. Does nothing on touch or with reduced motion. */
export function TiltCard({ children, max = 6, className }: { children: React.ReactNode; max?: number; className?: string }) {
  const still = useReducedMotion()
  const rx = useSpring(0, SPRING)
  const ry = useSpring(0, SPRING)
  const transform = useMotionTemplate`perspective(1000px) rotateX(${rx}deg) rotateY(${ry}deg)`

  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={className}
        style={{ transform }}
        onPointerMove={(e) => {
          if (still || e.pointerType !== "mouse") return
          const r = e.currentTarget.getBoundingClientRect()
          ry.set(((e.clientX - r.left) / r.width - 0.5) * max)
          rx.set((0.5 - (e.clientY - r.top) / r.height) * max)
        }}
        onPointerLeave={() => { rx.set(0); ry.set(0) }}
      >
        {children}
      </m.div>
    </LazyMotion>
  )
}

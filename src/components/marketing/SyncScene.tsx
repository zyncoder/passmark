"use client"

import * as React from "react"
import { Android } from "@/components/ui/android"
import { AnimatedBeam } from "@/components/ui/animated-beam"
import { Screen } from "@/components/marketing/Screen"

/** Scans waiting on a guard's phone, then arriving in the organizer's report. */
export function SyncScene() {
  const scene = React.useRef<HTMLDivElement>(null)
  const phone = React.useRef<HTMLDivElement>(null)
  const report = React.useRef<HTMLDivElement>(null)

  return (
    <div ref={scene} className="relative mt-12 md:mt-16 grid lg:grid-cols-[270px_minmax(0,1fr)] gap-8 lg:gap-20 xl:gap-32 items-center">
      <div ref={phone} className="w-[250px] lg:w-[270px] max-lg:mx-auto">
        <Android>
          <Screen name="offline-log" width={600} height={1334} alt="A guard's phone with no signal: six scans saved on the phone, waiting to sync" />
        </Android>
      </div>
      <div ref={report} className="min-w-0 rounded-[22px] bg-white p-1.5"><div className="overflow-hidden rounded-[16px]">
        <Screen name="report" width={1400} height={622} className="max-sm:w-[165%] max-w-none" alt="The organizer's report: scans at Main Arena, Backstage and Media Centre, split into allowed, repeat and refused" /></div>
      </div>
      {[0.42, 0.5, 0.58].map((at, i) => (
        <AnimatedBeam key={at} containerRef={scene} fromRef={phone} toRef={report} at={at} curvature={(1 - i) * 36} delay={i * 0.5} className="max-lg:hidden" />
      ))}
    </div>
  )
}

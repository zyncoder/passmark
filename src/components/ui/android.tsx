// Android from Magic UI by Dillion Verma
// Copyright (c) Magic UI. Licensed under MIT: https://github.com/magicuidesign/magicui/blob/main/LICENSE.md
// Source: https://github.com/magicuidesign/magicui (d7207e5), via craftwork.design
// Changed for Zonepass: dark body, and the screen is HTML so it can hold live
// content or a lazy-loaded image.

import * as React from "react"
import { cn } from "@/lib/utils"

/** A phone. Set its width with className; the height follows. */
export function Android({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("relative aspect-[380/830]", className)}>
      <svg viewBox="0 0 380 830" fill="none" className="absolute inset-0 size-full" aria-hidden>
        <path d="M376 153H378C379.105 153 380 153.895 380 155V249C380 250.105 379.105 251 378 251H376V153Z" className="fill-neutral-700" />
        <path d="M376 301H378C379.105 301 380 301.895 380 303V351C380 352.105 379.105 353 378 353H376V301Z" className="fill-neutral-700" />
        <path d="M0 42C0 18.8041 18.804 0 42 0H336C359.196 0 378 18.804 378 42V788C378 811.196 359.196 830 336 830H42C18.804 830 0 811.196 0 788V42Z" className="fill-neutral-700" />
        <path d="M2 43C2 22.0132 19.0132 5 40 5H338C358.987 5 376 22.0132 376 43V787C376 807.987 358.987 825 338 825H40C19.0132 825 2 807.987 2 787V43Z" className="fill-ink" />
      </svg>
      <div className="absolute left-[2.37%] top-[1.69%] w-[94.74%] h-[96.39%] overflow-hidden rounded-[9.2%/4.1%]">{children}</div>
      <span aria-hidden className="absolute left-[47.4%] top-[2.3%] w-[4.8%] aspect-square rounded-full bg-ink ring-1 ring-white/15" />
    </div>
  )
}

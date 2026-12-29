import { cn } from "@/lib/utils"

const tints = ["bg-lilac", "bg-sky", "bg-peach", "bg-aqua"]

/** A name with its initials. The tint depends on the name, so a person keeps theirs. */
export function Person({ name }: { name: string }) {
  const initials = name.split(/\s+/).filter(Boolean).map((w) => w[0].toUpperCase())
  const tint = tints[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % tints.length]
  return (
    <span className="inline-flex items-center gap-3 min-w-0">
      <span aria-hidden className={cn("w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-[12px] font-semibold", tint)}>
        {[initials[0], initials.length > 1 ? initials[initials.length - 1] : ""].join("")}
      </span>
      <span className="truncate max-w-[200px]">{name}</span>
    </span>
  )
}

import { cn } from "@/lib/utils"

interface TabsProps<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; count?: number }[]
}

/** Segmented view switcher used above data tables. */
export function Tabs<T extends string>({ label, value, onChange, options }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex max-w-full overflow-x-auto gap-1 rounded-full bg-white p-1.5 shadow-[0_1px_2px_rgba(30,24,70,0.06)]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "px-4 sm:px-5 h-10 shrink-0 rounded-full text-[14px] font-medium transition-colors",
            value === o.value
              ? "bg-ink text-white"
              : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900"
          )}
        >
          {o.label}
          {o.count !== undefined && <span className={cn("ml-1.5 tabular-nums", value === o.value ? "text-white/75" : "text-neutral-500")}>{o.count.toLocaleString("en-IN")}</span>}
        </button>
      ))}
    </div>
  )
}

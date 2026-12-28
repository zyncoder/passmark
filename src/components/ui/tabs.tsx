import { cn } from "@/lib/utils"

interface TabsProps<T extends string> {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string }[]
}

/** Underlined view switcher used above data tables. */
export function Tabs<T extends string>({ label, value, onChange, options }: TabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 border-b border-neutral-200">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "px-4 h-11 -mb-px text-[14px] font-medium border-b-2 transition-colors",
            value === o.value
              ? "border-brand text-brand"
              : "border-transparent text-neutral-600 hover:text-neutral-900"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

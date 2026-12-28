import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"
import { Field, fieldClass, fieldErrorClass } from "./input"

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, error, options, id, ...props }, ref) => {
    const autoId = React.useId()
    const fieldId = id ?? autoId
    return (
      <Field id={fieldId} label={label} error={error}>
        <div className="relative">
          <select
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${fieldId}-note` : undefined}
            className={cn(fieldClass, "h-11 appearance-none pr-10", error && fieldErrorClass, className)}
            ref={ref}
            {...props}
          >
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown aria-hidden className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-500 pointer-events-none" />
        </div>
      </Field>
    )
  }
)
Select.displayName = "Select"

export { Select }

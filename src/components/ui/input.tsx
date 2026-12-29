import * as React from "react"
import { Eye, EyeOff } from "lucide-react"
import { cn } from "@/lib/utils"

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** Control placed inside the field's right edge. */
  trailing?: React.ReactNode;
}

/** Shared by Input, Select and Textarea so every field looks the same. */
export const fieldClass =
  "w-full rounded-2xl border border-neutral-300 bg-white px-4 text-[15px] text-neutral-900 placeholder:text-neutral-500 transition-colors hover:border-neutral-400 focus-visible:outline-none focus-visible:border-brand focus-visible:ring-[3px] focus-visible:ring-brand/20 disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-700 disabled:border-neutral-200"

export const fieldErrorClass =
  "border-danger hover:border-danger focus-visible:border-danger focus-visible:ring-danger/20"

interface FieldProps {
  id: string
  label?: string
  error?: string
  helperText?: string
  children: React.ReactNode
}

export function Field({ id, label, error, helperText, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      {label && <label htmlFor={id} className="text-[13px] font-medium">{label}</label>}
      {children}
      {error ? (
        <span id={`${id}-note`} className="text-[13px] text-danger font-medium">{error}</span>
      ) : helperText ? (
        <span id={`${id}-note`} className="text-[13px] text-neutral-600">{helperText}</span>
      ) : null}
    </div>
  )
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, trailing, ...props }, ref) => {
    const autoId = React.useId()
    const fieldId = id ?? autoId
    return (
      <Field id={fieldId} label={label} error={error} helperText={helperText}>
        <div className="relative">
          <input
            id={fieldId}
            aria-invalid={error ? true : undefined}
            aria-describedby={error || helperText ? `${fieldId}-note` : undefined}
            aria-label={label ? undefined : props.placeholder}
            className={cn(fieldClass, "h-11", trailing && "pr-12", error && fieldErrorClass, className)}
            ref={ref}
            {...props}
          />
          {trailing}
        </div>
      </Field>
    )
  }
)
Input.displayName = "Input"

const PasswordInput = React.forwardRef<HTMLInputElement, Omit<InputProps, "type" | "trailing">>(
  (props, ref) => {
    const [visible, setVisible] = React.useState(false)
    const Icon = visible ? EyeOff : Eye
    return (
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        autoComplete="current-password"
        trailing={
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-0 top-0 h-11 w-11 flex items-center justify-center rounded-xl text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            <Icon className="w-5 h-5" aria-hidden />
          </button>
        }
        {...props}
      />
    )
  }
)
PasswordInput.displayName = "PasswordInput"

export { Input, PasswordInput }

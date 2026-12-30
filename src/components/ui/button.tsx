import * as React from "react"
import { cn } from "@/lib/utils"

type Variant = "default" | "secondary" | "danger" | "ghost"

const variants: Record<Variant, string> = {
  default: "bg-ink text-white hover:bg-neutral-700",
  secondary: "border border-neutral-300 text-neutral-800 bg-white hover:bg-neutral-50 hover:border-neutral-400",
  danger: "bg-danger text-white hover:bg-red-700",
  ghost: "bg-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900",
}

/** Button styling for elements that aren't buttons, such as a navigating Link. */
export function buttonClass(variant: Variant = "default", className?: string) {
  return cn(
    "inline-flex items-center justify-center rounded-full px-5 h-11 text-[14px] font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 active:not-disabled:scale-[0.96] disabled:opacity-50 disabled:cursor-not-allowed",
    variants[variant],
    className
  )
}

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  // type defaults to "button" so secondary actions never submit a parent form.
  ({ className, variant, type = "button", ...props }, ref) => (
    <button ref={ref} type={type} className={buttonClass(variant, className)} {...props} />
  )
)
Button.displayName = "Button"

export { Button }

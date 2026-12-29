import * as React from "react"
import { cn } from "@/lib/utils"

const neutral = "bg-neutral-100 text-neutral-700"
const info = "bg-sky-50 text-sky-800"
const warning = "bg-amber-50 text-amber-800"
const success = "bg-green-100 text-green-800"
const danger = "bg-red-50 text-red-800"

const statusConfig = {
  // Applications
  DRAFT: { label: "Draft", className: neutral },
  SUBMITTED: { label: "Submitted", className: info },
  UNDER_REVIEW: { label: "Under review", className: warning },
  APPROVED: { label: "Approved", className: success },
  REJECTED: { label: "Rejected", className: danger },
  // Card printing
  PENDING: { label: "To print", className: warning },
  PRINTING: { label: "Printing", className: info },
  PRINTED: { label: "Printed", className: success },
  MAPPED: { label: "Mapped", className: success },
  // Accounts and credentials
  OPEN: { label: "Open", className: success },
  CLOSED: { label: "Closed", className: neutral },
  ACTIVE: { label: "Active", className: success },
  INACTIVE: { label: "Inactive", className: neutral },
  REVOKED: { label: "Revoked", className: danger },
} as const

export type BadgeStatus = keyof typeof statusConfig

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  status: BadgeStatus
}

function Badge({ className, status, ...props }: BadgeProps) {
  const config = statusConfig[status] ?? { label: status, className: neutral }

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-semibold leading-none whitespace-nowrap",
        config.className,
        className
      )}
      {...props}
    >
      {config.label}
    </span>
  )
}

export { Badge }

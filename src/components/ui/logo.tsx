import Image from "next/image"
import { cn } from "@/lib/utils"

interface LogoProps {
  size?: number
  className?: string
  showText?: boolean
  textClassName?: string
}

export function Logo({ size = 32, className, showText = true, textClassName }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <Image
        src="/logo.png"
        alt={showText ? "" : "Zonepass"}
        width={size}
        height={size}
        className="rounded-lg"
        priority
      />
      {showText && (
        <span className={cn("font-semibold text-xl tracking-[-0.03em]", textClassName)}>
          Zonepass
        </span>
      )}
    </div>
  )
}

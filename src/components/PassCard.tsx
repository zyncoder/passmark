import { User } from "lucide-react"
import { cn } from "@/lib/utils"
import { Logo } from "@/components/ui/logo"

// A real QR code (it encodes https://passmark.in), generated once with the
// `qrcode` package and inlined so the pass stays a static component.
const QR_SIZE = 25
const QR_PATH = "M0 0h7v1h-7zM9 0h3v1h-3zM13 0h1v1h-1zM16 0h1v1h-1zM18 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM12 1h1v1h-1zM15 1h1v1h-1zM18 1h1v1h-1zM24 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM8 2h1v1h-1zM10 2h2v1h-2zM14 2h1v1h-1zM16 2h1v1h-1zM18 2h1v1h-1zM20 2h3v1h-3zM24 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM8 3h1v1h-1zM10 3h2v1h-2zM13 3h2v1h-2zM18 3h1v1h-1zM20 3h3v1h-3zM24 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM8 4h1v1h-1zM11 4h3v1h-3zM18 4h1v1h-1zM20 4h3v1h-3zM24 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM8 5h2v1h-2zM11 5h1v1h-1zM13 5h4v1h-4zM18 5h1v1h-1zM24 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h7v1h-7zM8 7h1v1h-1zM10 7h2v1h-2zM0 8h1v1h-1zM2 8h5v1h-5zM9 8h3v1h-3zM18 8h5v1h-5zM1 9h1v1h-1zM3 9h1v1h-1zM5 9h1v1h-1zM8 9h2v1h-2zM12 9h2v1h-2zM16 9h1v1h-1zM19 9h1v1h-1zM23 9h1v1h-1zM1 10h1v1h-1zM6 10h1v1h-1zM8 10h2v1h-2zM12 10h4v1h-4zM18 10h1v1h-1zM21 10h1v1h-1zM23 10h2v1h-2zM3 11h2v1h-2zM8 11h3v1h-3zM13 11h1v1h-1zM17 11h2v1h-2zM24 11h1v1h-1zM0 12h1v1h-1zM3 12h2v1h-2zM6 12h5v1h-5zM12 12h1v1h-1zM14 12h7v1h-7zM22 12h3v1h-3zM0 13h2v1h-2zM5 13h1v1h-1zM9 13h1v1h-1zM16 13h2v1h-2zM19 13h1v1h-1zM21 13h1v1h-1zM23 13h1v1h-1zM0 14h1v1h-1zM2 14h2v1h-2zM5 14h2v1h-2zM8 14h1v1h-1zM11 14h2v1h-2zM15 14h2v1h-2zM18 14h4v1h-4zM23 14h2v1h-2zM0 15h1v1h-1zM2 15h3v1h-3zM9 15h1v1h-1zM11 15h1v1h-1zM14 15h2v1h-2zM17 15h1v1h-1zM19 15h2v1h-2zM24 15h1v1h-1zM0 16h1v1h-1zM3 16h2v1h-2zM6 16h3v1h-3zM11 16h1v1h-1zM15 16h6v1h-6zM22 16h1v1h-1zM8 17h1v1h-1zM12 17h5v1h-5zM20 17h2v1h-2zM0 18h7v1h-7zM9 18h2v1h-2zM13 18h2v1h-2zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM22 18h3v1h-3zM0 19h1v1h-1zM6 19h1v1h-1zM8 19h1v1h-1zM10 19h1v1h-1zM12 19h2v1h-2zM16 19h1v1h-1zM20 19h2v1h-2zM23 19h1v1h-1zM0 20h1v1h-1zM2 20h3v1h-3zM6 20h1v1h-1zM8 20h2v1h-2zM12 20h1v1h-1zM14 20h7v1h-7zM22 20h1v1h-1zM24 20h1v1h-1zM0 21h1v1h-1zM2 21h3v1h-3zM6 21h1v1h-1zM8 21h2v1h-2zM17 21h2v1h-2zM20 21h5v1h-5zM0 22h1v1h-1zM2 22h3v1h-3zM6 22h1v1h-1zM8 22h1v1h-1zM10 22h3v1h-3zM16 22h2v1h-2zM21 22h2v1h-2zM24 22h1v1h-1zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM11 23h1v1h-1zM14 23h3v1h-3zM18 23h4v1h-4zM24 23h1v1h-1zM0 24h7v1h-7zM8 24h1v1h-1zM10 24h2v1h-2zM17 24h1v1h-1zM19 24h6v1h-6z"

/** The physical pass, used as Passmark's signature image. Sample data. */
export function PassCard({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Sample Passmark pass with holder photo, access zones and QR code"
      className={cn(
        "w-[272px] rounded-2xl bg-white text-neutral-900 border border-neutral-200 shadow-[0_24px_48px_-16px_rgba(26,26,24,0.28)] overflow-hidden",
        className
      )}
    >
      <div className="bg-brand pt-3 pb-4 px-5 text-white">
        <div className="mx-auto h-2 w-12 rounded-full bg-brand-dark" />
        <div className="mt-4 flex items-center justify-between">
          <Logo size={22} textClassName="text-[15px]" />
          <span className="text-[13px] font-semibold">Accredited</span>
        </div>
      </div>
      <div className="p-5">
        <div className="flex gap-4">
          <div className="w-[72px] h-[88px] shrink-0 rounded-lg bg-brand-light text-brand flex items-end justify-center overflow-hidden">
            <User className="w-16 h-16 translate-y-2" strokeWidth={1.25} />
          </div>
          <div className="min-w-0 pt-1">
            <p className="text-lg font-bold leading-tight">Ananya Rao</p>
            <p className="text-[13px] text-neutral-600 mt-1">Camera Operator</p>
            <p className="text-[13px] text-neutral-600">Northlight Films</p>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4">
          <div className="text-[13px] font-medium space-y-1">
            <p>Media Centre</p>
            <p>Main Arena</p>
            <p>Backstage</p>
          </div>
          <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className="w-24 h-24" shapeRendering="crispEdges" aria-hidden>
            <path d={QR_PATH} fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  )
}

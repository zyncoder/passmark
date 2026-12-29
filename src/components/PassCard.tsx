import { cn } from "@/lib/utils"
import { Logo } from "@/components/ui/logo"

// A real QR code (it encodes the site address), generated once with the
// `qrcode` package and inlined so the pass stays a static component.
const QR_SIZE = 29
const QR_PATH = "M0 0h7v1h-7zM8 0h4v1h-4zM13 0h1v1h-1zM17 0h1v1h-1zM22 0h7v1h-7zM0 1h1v1h-1zM6 1h1v1h-1zM11 1h2v1h-2zM14 1h1v1h-1zM17 1h1v1h-1zM19 1h1v1h-1zM22 1h1v1h-1zM28 1h1v1h-1zM0 2h1v1h-1zM2 2h3v1h-3zM6 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM13 2h2v1h-2zM16 2h1v1h-1zM18 2h3v1h-3zM22 2h1v1h-1zM24 2h3v1h-3zM28 2h1v1h-1zM0 3h1v1h-1zM2 3h3v1h-3zM6 3h1v1h-1zM10 3h2v1h-2zM13 3h2v1h-2zM17 3h1v1h-1zM20 3h1v1h-1zM22 3h1v1h-1zM24 3h3v1h-3zM28 3h1v1h-1zM0 4h1v1h-1zM2 4h3v1h-3zM6 4h1v1h-1zM10 4h5v1h-5zM16 4h2v1h-2zM19 4h1v1h-1zM22 4h1v1h-1zM24 4h3v1h-3zM28 4h1v1h-1zM0 5h1v1h-1zM6 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM13 5h2v1h-2zM18 5h1v1h-1zM20 5h1v1h-1zM22 5h1v1h-1zM28 5h1v1h-1zM0 6h7v1h-7zM8 6h1v1h-1zM10 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM16 6h1v1h-1zM18 6h1v1h-1zM20 6h1v1h-1zM22 6h7v1h-7zM8 7h2v1h-2zM12 7h3v1h-3zM16 7h1v1h-1zM18 7h2v1h-2zM0 8h2v1h-2zM3 8h2v1h-2zM6 8h1v1h-1zM9 8h1v1h-1zM12 8h1v1h-1zM14 8h4v1h-4zM19 8h1v1h-1zM22 8h1v1h-1zM28 8h1v1h-1zM0 9h4v1h-4zM5 9h1v1h-1zM7 9h2v1h-2zM10 9h1v1h-1zM14 9h2v1h-2zM17 9h3v1h-3zM21 9h1v1h-1zM23 9h2v1h-2zM26 9h2v1h-2zM1 10h3v1h-3zM6 10h1v1h-1zM8 10h2v1h-2zM12 10h1v1h-1zM15 10h2v1h-2zM20 10h2v1h-2zM24 10h1v1h-1zM26 10h1v1h-1zM0 11h1v1h-1zM3 11h2v1h-2zM7 11h2v1h-2zM15 11h3v1h-3zM19 11h1v1h-1zM22 11h1v1h-1zM24 11h2v1h-2zM28 11h1v1h-1zM4 12h3v1h-3zM9 12h2v1h-2zM16 12h1v1h-1zM20 12h1v1h-1zM22 12h2v1h-2zM28 12h1v1h-1zM1 13h3v1h-3zM7 13h1v1h-1zM10 13h1v1h-1zM12 13h6v1h-6zM22 13h7v1h-7zM0 14h2v1h-2zM3 14h1v1h-1zM6 14h1v1h-1zM10 14h1v1h-1zM13 14h4v1h-4zM18 14h5v1h-5zM26 14h1v1h-1zM28 14h1v1h-1zM0 15h3v1h-3zM7 15h4v1h-4zM12 15h1v1h-1zM15 15h2v1h-2zM20 15h4v1h-4zM26 15h1v1h-1zM28 15h1v1h-1zM2 16h3v1h-3zM6 16h3v1h-3zM11 16h3v1h-3zM15 16h2v1h-2zM20 16h1v1h-1zM23 16h1v1h-1zM25 16h1v1h-1zM0 17h1v1h-1zM2 17h2v1h-2zM7 17h1v1h-1zM10 17h2v1h-2zM14 17h2v1h-2zM17 17h1v1h-1zM19 17h3v1h-3zM24 17h1v1h-1zM26 17h2v1h-2zM0 18h2v1h-2zM3 18h1v1h-1zM5 18h2v1h-2zM9 18h2v1h-2zM12 18h1v1h-1zM15 18h1v1h-1zM17 18h1v1h-1zM19 18h4v1h-4zM25 18h1v1h-1zM28 18h1v1h-1zM0 19h3v1h-3zM5 19h1v1h-1zM11 19h1v1h-1zM13 19h4v1h-4zM20 19h4v1h-4zM25 19h2v1h-2zM0 20h2v1h-2zM4 20h1v1h-1zM6 20h6v1h-6zM13 20h1v1h-1zM16 20h2v1h-2zM19 20h9v1h-9zM8 21h2v1h-2zM12 21h4v1h-4zM17 21h4v1h-4zM24 21h2v1h-2zM0 22h7v1h-7zM10 22h2v1h-2zM13 22h1v1h-1zM15 22h2v1h-2zM19 22h2v1h-2zM22 22h1v1h-1zM24 22h2v1h-2zM0 23h1v1h-1zM6 23h1v1h-1zM9 23h1v1h-1zM11 23h3v1h-3zM15 23h1v1h-1zM17 23h4v1h-4zM24 23h1v1h-1zM27 23h2v1h-2zM0 24h1v1h-1zM2 24h3v1h-3zM6 24h1v1h-1zM8 24h1v1h-1zM10 24h4v1h-4zM15 24h1v1h-1zM19 24h7v1h-7zM27 24h1v1h-1zM0 25h1v1h-1zM2 25h3v1h-3zM6 25h1v1h-1zM8 25h3v1h-3zM13 25h7v1h-7zM21 25h1v1h-1zM28 25h1v1h-1zM0 26h1v1h-1zM2 26h3v1h-3zM6 26h1v1h-1zM11 26h3v1h-3zM15 26h2v1h-2zM18 26h1v1h-1zM20 26h1v1h-1zM23 26h2v1h-2zM26 26h3v1h-3zM0 27h1v1h-1zM6 27h1v1h-1zM8 27h1v1h-1zM11 27h1v1h-1zM15 27h1v1h-1zM22 27h1v1h-1zM25 27h2v1h-2zM28 27h1v1h-1zM0 28h7v1h-7zM8 28h3v1h-3zM14 28h1v1h-1zM18 28h1v1h-1zM20 28h1v1h-1zM22 28h2v1h-2zM25 28h1v1h-1z"

/** The invented person on the sample pass. */
export const SAMPLE_HOLDER = {
  name: "Ananya Rao",
  role: "Camera Operator",
  org: "Northlight Films",
  zones: ["Media Centre", "Main Arena", "Backstage"],
}

/** A drawn stand-in for the holder's photo. */
export function Portrait({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 72 88" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path fill="#F3D9A4" d="M0 0h72v88H0z" />
      <path fill="#2B1A14" d="M36 12c-15 0-21 10-21 24 0 15-4 24-6 32h54c-2-8-6-17-6-32 0-14-6-24-21-24z" />
      <path fill="#96583A" d="M29 48h14v18H29z" />
      <path fill="#1A5D1A" d="M4 88c1-15 9-22 23-25 3 5 15 5 18 0 14 3 22 10 23 25z" />
      <path fill="#B36F49" d="M22 34c0-10 6-15 14-15s14 5 14 15c0 13-6 22-14 22s-14-9-14-22z" />
      <path fill="#2B1A14" d="M21 37c0-14 7-20 16-20 8 0 14 6 14 20-3-8-8-12-13-14-4 5-11 7-17 14z" />
      <path fill="none" stroke="#2B1A14" strokeWidth="1.6" strokeLinecap="round" d="M28 35.5h4M40 35.5h4M32.500 47q3.500 2.500 7 0" />
    </svg>
  )
}

/** The physical pass, used as Zonepass's signature image. Sample data. */
export function PassCard({ className }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="Sample Zonepass pass with holder photo, access zones and QR code"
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
          <Portrait className="w-[72px] h-[88px] shrink-0 rounded-lg" />
          <div className="min-w-0 pt-1">
            <p className="text-lg font-bold leading-tight">{SAMPLE_HOLDER.name}</p>
            <p className="text-[13px] text-neutral-600 mt-1">{SAMPLE_HOLDER.role}</p>
            <p className="text-[13px] text-neutral-600">{SAMPLE_HOLDER.org}</p>
          </div>
        </div>
        <div className="mt-5 flex items-end justify-between gap-4">
          <div className="text-[13px] font-medium space-y-1">
            {SAMPLE_HOLDER.zones.map((zone) => <p key={zone}>{zone}</p>)}
          </div>
          <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className="w-24 h-24" shapeRendering="crispEdges" aria-hidden>
            <path d={QR_PATH} fill="currentColor" />
          </svg>
        </div>
      </div>
    </div>
  )
}

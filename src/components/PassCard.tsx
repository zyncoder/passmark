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
      <path fill="#CDB9FF" d="M0 0h72v88H0z" />
      <path fill="#2B1A14" d="M36 12c-15 0-21 10-21 24 0 15-4 24-6 32h54c-2-8-6-17-6-32 0-14-6-24-21-24z" />
      <path fill="#96583A" d="M29 48h14v18H29z" />
      <path fill="#111116" d="M4 88c1-15 9-22 23-25 3 5 15 5 18 0 14 3 22 10 23 25z" />
      <path fill="#B36F49" d="M22 34c0-10 6-15 14-15s14 5 14 15c0 13-6 22-14 22s-14-9-14-22z" />
      <path fill="#2B1A14" d="M21 37c0-14 7-20 16-20 8 0 14 6 14 20-3-8-8-12-13-14-4 5-11 7-17 14z" />
      <path fill="none" stroke="#2B1A14" strokeWidth="1.6" strokeLinecap="round" d="M28 35.5h4M40 35.5h4M32.500 47q3.500 2.500 7 0" />
    </svg>
  )
}

export function QrCode({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} className={className} shapeRendering="crispEdges" aria-hidden>
      <path d={QR_PATH} fill="currentColor" />
    </svg>
  )
}

/** A warped grid, like the security print on a pass. */
const GRID = (() => {
  const at = (x: number, y: number) =>
    `${(x + 5 * Math.sin(y / 23) + 3 * Math.sin(x / 17 + y / 41)).toFixed(1)} ${(y + 5 * Math.sin(x / 29 + 1) + 3 * Math.sin(y / 19 + x / 37)).toFixed(1)}`
  const steps = Array.from({ length: 27 }, (_, i) => i * 10)
  const lines = Array.from({ length: 14 }, (_, i) => i * 20)
  return [
    ...lines.map((x) => `M${steps.map((y) => at(x, y)).join("L")}`),
    ...lines.map((y) => `M${steps.map((x) => at(x, y)).join("L")}`),
  ].join("")
})()

/** The physical pass, used as Zonepass's signature image. Sample data. */
export function PassCard({ tone = "mint", className }: { tone?: "mint" | "ink"; className?: string }) {
  const dark = tone === "ink"
  return (
    <div
      role="img"
      aria-label="Sample Zonepass pass with holder photo, access zones and QR code"
      className={cn(
        "relative w-[272px] h-[400px] rounded-[22px] overflow-hidden p-5 flex flex-col shadow-[0_30px_50px_-20px_rgba(17,17,40,0.55)]",
        dark ? "bg-ink text-white" : "bg-mint text-ink",
        className
      )}
    >
      <svg viewBox="0 0 260 260" className={cn("absolute inset-x-2 top-16 w-[256px] h-[256px]", dark ? "opacity-20" : "opacity-25")} aria-hidden>
        <path d={GRID} fill="none" stroke="currentColor" strokeWidth="0.8" />
      </svg>
      <div className={cn("relative mx-auto h-3 w-12 rounded-full", dark ? "bg-white/85" : "bg-ink/85")} />
      <div className="relative mt-4 flex items-center justify-between">
        <Logo size={22} textClassName="text-[15px]" />
        <span className="text-[13px] font-medium">Accredited</span>
      </div>
      <Portrait className="relative mt-5 w-[84px] h-[100px] rounded-2xl" />
      <p className="relative mt-4 text-[32px] leading-[1.02] font-semibold tracking-[-0.03em] max-w-[5ch]">{SAMPLE_HOLDER.name}</p>
      <p className="relative mt-1.5 text-[13px] font-medium">{SAMPLE_HOLDER.role}</p>
      <div className="relative mt-auto text-[13px] leading-snug font-medium">
        {SAMPLE_HOLDER.zones.map((zone) => <p key={zone}>{zone}</p>)}
      </div>
      <div className="absolute right-5 bottom-5 rounded-xl bg-white p-2 text-ink">
        <QrCode className="w-[84px] h-[84px]" />
      </div>
    </div>
  )
}

/** Black strap and metal clip. Its bottom edge meets the slot of a PassCard. */
export function Lanyard({ className }: { className?: string }) {
  return (
    <div aria-hidden className={cn("absolute left-1/2 -translate-x-1/2 bottom-[calc(100%-32px)] flex flex-col items-center", className)}>
      <div className="flex-1 w-9 bg-gradient-to-r from-[#0b0b0e] via-[#2a2a31] to-[#0b0b0e]" />
      <svg viewBox="0 0 80 104" className="w-20 h-26 -mt-1 shrink-0" fill="none">
        <defs>
          <linearGradient id="clip-metal" x1="0" x2="1">
            <stop offset="0" stopColor="#8d8d97" />
            <stop offset=".45" stopColor="#fbfbfd" />
            <stop offset="1" stopColor="#84848e" />
          </linearGradient>
        </defs>
        <path d="M16 4h48c6 0 9 5 7 11-4 14-16 24-31 24S13 29 9 15C7 9 10 4 16 4z" stroke="#6d6d77" strokeWidth="6" />
        <path d="M16 4h48c6 0 9 5 7 11-4 14-16 24-31 24S13 29 9 15C7 9 10 4 16 4z" stroke="url(#clip-metal)" strokeWidth="4" />
        <rect x="29" y="36" width="22" height="9" rx="3" fill="url(#clip-metal)" stroke="#6d6d77" />
        <path d="M34 45h12l4 28H30z" fill="url(#clip-metal)" stroke="#6d6d77" />
        <path d="M33 70c-6 14-2 28 7 28s12-9 10-20" stroke="#6d6d77" strokeWidth="7" strokeLinecap="round" />
        <path d="M33 70c-6 14-2 28 7 28s12-9 10-20" stroke="url(#clip-metal)" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  )
}

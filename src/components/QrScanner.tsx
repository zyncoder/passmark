"use client"

import * as React from "react"
import { Zap, ZapOff } from "lucide-react"
import { BrowserMultiFormatReader, type IScannerControls } from "@zxing/browser"
import { DecodeHintType, BarcodeFormat } from "@zxing/library"
import { cn } from "@/lib/utils"

interface Props {
  onDecode: (text: string) => void
  onError?: (e: Error) => void
  active?: boolean
  className?: string
  /** Instruction under the frame. */
  hint?: string
  preferredFacingMode?: "environment" | "user"
}

/**
 * Camera-driven QR reader. Mounts a <video> element and starts the decode
 * loop on mount. Calls `onDecode` for each successful decode.
 *
 * The caller decides what to do with each scan and should typically disable
 * `active` after the first successful read (or after a result modal is shown).
 */
export function QrScanner({
  onDecode,
  onError,
  active = true,
  className,
  hint,
  preferredFacingMode = "environment",
}: Props) {
  const videoRef = React.useRef<HTMLVideoElement | null>(null)
  const controlsRef = React.useRef<IScannerControls | null>(null)
  const torchRef = React.useRef(false)
  const [permissionDenied, setPermissionDenied] = React.useState(false)
  const [hasTorch, setHasTorch] = React.useState(false)
  const [torchOn, setTorchOn] = React.useState(false)

  React.useEffect(() => {
    if (!active) return
    let cancelled = false

    const hints = new Map()
    hints.set(DecodeHintType.POSSIBLE_FORMATS, [BarcodeFormat.QR_CODE])
    const reader = new BrowserMultiFormatReader(hints)

    async function start() {
      try {
        const video = videoRef.current
        if (!video) return
        const controls = await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: preferredFacingMode } } },
          video,
          (result) => {
            if (cancelled) return
            if (result) onDecode(result.getText())
          }
        )
        if (cancelled) return controls.stop()
        controlsRef.current = controls
        setHasTorch(Boolean(controls.switchTorch))
        // The camera restarts after every scan, which turns the light off.
        if (torchRef.current) controls.switchTorch?.(true).catch(() => {})
      } catch (e) {
        const err = e as { name?: string }
        if (err.name === "NotAllowedError" || err.name === "PermissionDeniedError") {
          setPermissionDenied(true)
        }
        onError?.(e as Error)
      }
    }
    start()

    return () => {
      cancelled = true
      controlsRef.current?.stop()
      controlsRef.current = null
    }
  }, [active, onDecode, onError, preferredFacingMode])

  const toggleTorch = async () => {
    const next = !torchOn
    try {
      await controlsRef.current?.switchTorch?.(next)
      torchRef.current = next
      setTorchOn(next)
    } catch {
      setHasTorch(false)
    }
  }

  return (
    <div className={cn("relative w-full aspect-square bg-ink rounded-3xl overflow-hidden", className)}>
      <video ref={videoRef} muted playsInline className="absolute inset-0 w-full h-full object-cover" />
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <div className="relative w-[64%] max-w-[280px] aspect-square rounded-[28px] shadow-[0_0_0_9999px_rgba(17,17,22,0.5)]">
          <div className="absolute inset-0 rounded-[28px] overflow-hidden">
            <div className="scan-sweep absolute inset-x-0 top-0 h-1/2 border-b-2 border-white bg-gradient-to-b from-transparent to-[#7C9CFF]/60" />
          </div>
          <svg viewBox="0 0 100 100" className="absolute -inset-1 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
            <path d="M2 20V12A10 10 0 0 1 12 2h8M80 2h8a10 10 0 0 1 10 10v8M98 80v8a10 10 0 0 1-10 10h-8M20 98h-8A10 10 0 0 1 2 88v-8" />
          </svg>
        </div>
        {hint && <p className="relative mt-6 px-8 text-center text-[14px] text-white text-balance">{hint}</p>}
      </div>
      {hasTorch && (
        <button
          type="button"
          aria-pressed={torchOn}
          aria-label="Phone light"
          onClick={toggleTorch}
          className={cn(
            "absolute right-4 bottom-4 w-12 h-12 rounded-full flex items-center justify-center transition-colors focus-visible:outline-white",
            torchOn ? "bg-white text-ink" : "bg-ink/60 text-white"
          )}
        >
          {torchOn ? <ZapOff className="w-5 h-5" aria-hidden /> : <Zap className="w-5 h-5" aria-hidden />}
        </button>
      )}
      {permissionDenied && (
        <div role="alert" className="absolute inset-0 flex items-center justify-center bg-ink text-center text-white p-8 text-[15px]">
          Camera permission denied. Enable it in your browser settings and reload.
        </div>
      )}
    </div>
  )
}

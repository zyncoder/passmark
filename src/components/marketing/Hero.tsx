import Link from "next/link"
import { GateDemo } from "@/components/marketing/GateDemo"

export function Hero() {
  return (
    <section className="bg-marigold overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-26 lg:pt-16 pb-16 lg:pb-20 grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] gap-12 lg:gap-8 items-center">
        <div className="lg:pt-16">
          <h1 className="display text-[52px] sm:text-[72px] xl:text-[84px]">
            Event accreditation software that knows who belongs at every gate
          </h1>
          <p className="mt-6 max-w-[46ch] text-[18px] sm:text-[20px] leading-relaxed">
            Vendors apply, you approve, and guards scan. Everyone gets a photo pass that only works in the zones you allow, even when the venue has no signal.
          </p>
          <div className="mt-8 flex max-sm:flex-col max-sm:items-start sm:items-center gap-x-7 gap-y-4">
            <Link href="#quote" className="inline-flex items-center h-14 px-8 rounded-lg bg-ink text-white text-[17px] font-semibold hover:bg-brand-dark transition-colors">
              Get a quote
            </Link>
            <Link href="#pricing" className="py-2 text-[17px] font-semibold underline underline-offset-[6px] decoration-2 decoration-ink/40 hover:decoration-ink">
              See prices from ₹14,999
            </Link>
          </div>
        </div>
        <GateDemo />
      </div>
    </section>
  )
}

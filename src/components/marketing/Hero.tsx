import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { GateDemo } from "@/components/marketing/GateDemo"
import { Portrait, QrCode } from "@/components/PassCard"

const chip = "inline-block align-[-0.12em] h-[0.92em] w-[0.92em] mx-[0.06em] rounded-[0.24em] border-[0.045em] border-white shadow-[0_8px_18px_-6px_rgba(40,30,90,0.45)] overflow-hidden"

export function Hero() {
  return (
    <section className="mesh-soft px-3 sm:px-6 pt-32 sm:pt-40">
      <div className="max-w-[1080px] mx-auto text-center px-2">
        {/* Fixed line breaks: the page would jump if the lines changed when the font loads. */}
        <h1 className="display whitespace-nowrap text-[min(43px,11.9vw)] sm:text-[min(64px,8.4vw)] lg:text-[80px]">
          Event <br className="sm:hidden" />accreditation <br />
          software for <br className="sm:hidden" />every{" "}
          <span aria-hidden className={`${chip} chip-pop -rotate-6`}><Portrait className="w-full h-full" /></span>{" "}
          <br className="hidden sm:inline" />
          person <br className="sm:hidden" />at every{" "}
          <span aria-hidden className={`${chip} chip-pop rotate-6 bg-mint p-[0.12em]`}><QrCode className="w-full h-full" /></span>{" "}
          gate
        </h1>
        <p className="mt-6 mx-auto max-w-[740px] text-[18px] sm:text-[20px] leading-relaxed text-neutral-800">
          Vendors apply, you approve, and guards scan. Everyone gets a photo pass that only works in the zones you allow, even when the venue has no signal.
        </p>
        <div className="mt-8 flex max-sm:flex-col items-center justify-center gap-3">
          <Link href="#quote" className="group inline-flex items-center h-14 pl-8 pr-7 rounded-full bg-ink text-white text-[17px] font-medium hover:bg-neutral-700 transition-[background-color,transform] duration-200 active:scale-[0.96]">
            Get a quote
            <ArrowRight aria-hidden className="ml-2 w-5 h-5 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
          <Link href="#pricing" className="inline-flex items-center h-14 px-7 rounded-full bg-white text-ink text-[17px] font-medium shadow-[0_8px_20px_-12px_rgba(40,30,90,0.4)] hover:bg-neutral-100 transition-[background-color,transform] duration-200 active:scale-[0.96]">
            Prices from ₹14,999
          </Link>
        </div>
      </div>
      <GateDemo />
    </section>
  )
}

import { Check } from "lucide-react"
import { QuoteForm } from "@/components/marketing/QuoteForm"

const next = [
  ["We confirm the price", "Based on how many passes you need. There's nothing to pay now."],
  ["You set up your event", "Add the dates and name the zones people can enter."],
  ["Your vendors apply", "Each one gets a login and the pass limit you choose."],
]

export function Quote() {
  return (
    <section id="quote" className="mesh-soft-full py-24 md:py-32">
      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
        <div className="lg:pt-6">
          <h2 className="display text-[44px] md:text-[64px]">Tell us about your event</h2>
          <p className="mt-6 max-w-[44ch] text-[18px] leading-relaxed text-neutral-800">
            Send us the basics and we&apos;ll come back with a price and what you need to get started.
          </p>
          <ul className="mt-10 space-y-6">
            {next.map(([title, body]) => (
              <li key={title} className="flex gap-4">
                <Check className="w-5 h-5 mt-1 shrink-0" aria-hidden />
                <div>
                  <h3 className="text-[18px] font-semibold tracking-[-0.01em]">{title}</h3>
                  <p className="mt-1 text-[16px] leading-relaxed text-neutral-700">{body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <QuoteForm />
      </div>
    </section>
  )
}

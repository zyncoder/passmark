import { QuoteForm } from "@/components/marketing/QuoteForm"

export function Quote() {
  return (
    <section id="quote" className="bg-marigold py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        <div className="lg:sticky lg:top-28">
          <h2 className="display text-[46px] md:text-[80px]">Tell us about your event</h2>
          <p className="mt-6 max-w-[46ch] text-[19px] leading-relaxed">
            Send us the basics and we&apos;ll confirm the price and what you need to get started. There&apos;s nothing to pay now.
          </p>
        </div>
        <QuoteForm />
      </div>
    </section>
  )
}

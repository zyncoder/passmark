import { Check } from "lucide-react"
import { PassCalculator } from "@/components/marketing/PassCalculator"
import { LARGE_EVENT_FROM, PLANS, rupees } from "@/lib/pricing"

// Every plan gets the same product. List only what the app does today.
const included = [
  "Vendor logins, each with its own pass limit",
  "Application forms with photo upload and drafts",
  "Review one by one or approve in bulk",
  "Notes to vendors on what to fix",
  "QR passes limited to approved zones",
  "Print queue for your badge desk",
  "Gate scanning that works offline",
  "Cancel a lost or misused pass",
  "Vendor import and report export as CSV",
]

export function Pricing() {
  return (
    <section id="pricing" className="pb-24 md:pb-32">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <h2 className="display text-[40px] md:text-[60px] max-w-[18ch]">Pay per event, by number of passes</h2>
        <p className="mt-5 mb-10 max-w-[60ch] text-[18px] leading-relaxed text-neutral-700">No subscription, and every plan includes every feature.</p>
        <PassCalculator />

        <dl className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map((p) => (
            <div key={p.name} className="rounded-[28px] bg-neutral-50 p-6 sm:p-7">
              <dt className="flex items-baseline justify-between gap-4 text-[21px] font-semibold"><span>{p.name}</span><span>{rupees(p.price)}</span></dt>
              <dd className="mt-3 text-[16px] leading-relaxed text-neutral-700">
                <p>{p.description}</p>
                <p className="mt-2 font-semibold text-ink">Up to {p.passes.toLocaleString("en-IN")} passes, then {rupees(p.extra)} each</p>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 text-[16px] text-neutral-700">Larger events start at {rupees(LARGE_EVENT_FROM)}, quoted for your size. All prices are per event and exclude GST.</p>

        <h3 className="mt-14 text-[21px] font-semibold">Included in every plan</h3>
        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-3.5">
          {included.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-[16px] leading-snug">
              <Check className="w-[18px] h-[18px] mt-0.5 shrink-0 text-green-700" strokeWidth={3} aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

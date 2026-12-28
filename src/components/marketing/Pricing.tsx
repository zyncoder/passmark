import Link from "next/link"
import { Check } from "lucide-react"
import { buttonClass } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Starter",
    price: "14,999",
    passes: "150",
    extra: "100",
    description: "For conferences and small events.",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "34,999",
    passes: "500",
    extra: "80",
    description: "For events with many vendors and restricted zones.",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "74,999",
    passes: "1,500",
    extra: "50",
    description: "For festivals, expos and tournaments.",
    highlighted: false,
  },
]

// Every plan gets the same product. List only what the app does today.
const included = [
  "Vendor accounts, each with its own quota",
  "Application forms with photo upload and drafts",
  "Review one by one or approve in bulk",
  "Email updates to vendors on every decision",
  "QR passes limited to approved zones",
  "Print queue for your badge desk",
  "Gate scanning that works offline",
  "Cancel a lost or misused pass",
  "Vendor import and report export as CSV",
]

export function Pricing() {
  return (
    <section id="pricing" className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl md:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-balance">
            Pay per event, by number of passes.
          </h2>
          <p className="mt-4 text-[17px] text-neutral-600 leading-relaxed">
            Every plan includes every feature. No subscription. Prices exclude GST.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-neutral-200">
            {plans.map((plan) => {
              const on = plan.highlighted
              const muted = on ? "text-white/90" : "text-neutral-600"
              return (
                <div key={plan.name} className={cn("flex flex-col p-6 lg:p-8", on && "bg-brand text-white")}>
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  <p className={cn("text-[14px] mt-1 md:min-h-[42px]", muted)}>{plan.description}</p>

                  <p className="mt-6 text-4xl font-bold tracking-tight tabular-nums">₹{plan.price}</p>
                  <p className={cn("text-[14px] mt-1", muted)}>per event</p>

                  <p className="mt-6 text-[16px] font-semibold tabular-nums">Up to {plan.passes} passes</p>
                  <p className={cn("text-[14px] mt-1 mb-8 tabular-nums", muted)}>₹{plan.extra} for each extra pass</p>

                  <Link
                    href="/login"
                    className={buttonClass("secondary", cn("w-full mt-auto", on && "border-transparent text-brand-dark focus-visible:outline-white"))}
                  >
                    Get started
                  </Link>
                </div>
              )
            })}
          </div>
          <div className="border-t border-neutral-200 bg-neutral-50 px-6 lg:px-8 py-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
            <h3 className="text-[16px] font-semibold">Larger events</h3>
            <p className="text-[15px] text-neutral-600 tabular-nums">From ₹1,50,000 per event, quoted for your size.</p>
          </div>
        </div>

        <h3 className="mt-14 text-xl font-semibold">Included in every plan</h3>
        <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3.5">
          {included.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-[15px] leading-snug">
              <Check className="w-4 h-4 mt-0.5 shrink-0 text-brand" strokeWidth={2.5} aria-hidden />
              {feature}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

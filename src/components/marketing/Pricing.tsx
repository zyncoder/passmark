import Link from "next/link"
import { Check } from "lucide-react"
import { buttonClass } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const plans = [
  {
    name: "Starter",
    price: "4,999",
    credentials: "100",
    description: "Perfect for small events and conferences.",
    features: [
      "Up to 100 credentials per event",
      "Vendor self-serve portal",
      "ID verification & photo upload",
      "Admin review dashboard",
      "Email notifications",
      "CSV export",
    ],
    cta: "Get started",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "9,999",
    credentials: "300",
    description: "For mid-size events with multiple vendor organizations.",
    features: [
      "Up to 300 credentials per event",
      "Everything in Starter",
      "Multi-zone access control",
      "Quota management per vendor",
      "Priority email support",
      "Custom branding",
    ],
    cta: "Get started",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "14,999",
    credentials: "500",
    description: "Enterprise-grade for large-scale events and expos.",
    features: [
      "Up to 500 credentials per event",
      "Everything in Growth",
      "Bulk import & export",
      "API access",
      "Dedicated account manager",
      "On-site support available",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
]

export function Pricing() {
  return (
    <section id="pricing" className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl mb-12">
          <h2 className="text-3xl md:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-balance">
            Simple, transparent pricing.
          </h2>
          <p className="mt-4 text-[17px] text-neutral-600 leading-relaxed">
            Pay per event. No subscriptions. No hidden fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 rounded-2xl border border-neutral-200 divide-y md:divide-y-0 md:divide-x divide-neutral-200 overflow-hidden">
          {plans.map((plan) => {
            const on = plan.highlighted
            return (
              <div key={plan.name} className={cn("flex flex-col p-6 lg:p-8", on && "bg-brand text-white")}>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-semibold">{plan.name}</h3>
                  {on && (
                    <span className="bg-white text-brand-dark text-[12px] font-semibold px-2.5 py-1 rounded-full">
                      Most popular
                    </span>
                  )}
                </div>
                <p className={cn("text-[14px] mt-1 md:min-h-[42px]", on ? "text-white/90" : "text-neutral-600")}>
                  {plan.description}
                </p>

                <p className="mt-6 text-4xl font-bold tracking-tight tabular-nums">₹{plan.price}</p>
                <p className={cn("text-[14px] mt-1", on ? "text-white/90" : "text-neutral-600")}>
                  per event, up to {plan.credentials} credentials
                </p>

                <ul className="mt-6 mb-8 space-y-3 flex-1">
                  {plan.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[15px] leading-snug">
                      <Check className={cn("w-4 h-4 mt-0.5 shrink-0", on ? "text-white" : "text-brand")} strokeWidth={2.5} aria-hidden />
                      {feature}
                    </li>
                  ))}
                </ul>

                <Link
                  href="/login"
                  className={buttonClass("secondary", cn("w-full", on && "border-transparent text-brand-dark focus-visible:outline-white"))}
                >
                  {plan.cta}
                </Link>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

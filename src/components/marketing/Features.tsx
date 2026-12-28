import { ShieldCheck, Zap, Users, Clock } from "lucide-react"

const features = [
  {
    icon: Zap,
    title: "Instant setup",
    description: "Launch your accreditation portal in minutes. Add vendors, set quotas, and start collecting applications immediately.",
  },
  {
    icon: ShieldCheck,
    title: "Secure verification",
    description: "Built-in ID uploads and strict validation rules ensure only authenticated personnel receive event access.",
  },
  {
    icon: Users,
    title: "Vendor autonomy",
    description: "Give vendors a self-serve dashboard to track quotas, save drafts, and manage their own team's passes.",
  },
  {
    icon: Clock,
    title: "Fast turnaround",
    description: "Reduce approval times from days to hours with our streamlined admin review panel and bulk actions.",
  },
]

export function Features() {
  return (
    <section id="features" className="py-20 md:py-28 bg-white">
      <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-20">
        <div className="lg:sticky lg:top-28 self-start">
          <h2 className="text-3xl md:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-balance">
            Everything you need to manage event access.
          </h2>
          <p className="mt-4 text-[17px] text-neutral-600 leading-relaxed">
            Replace messy spreadsheets and expensive enterprise tools with a purpose-built platform.
          </p>
        </div>
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {features.map((f) => (
            <li key={f.title} className="flex gap-5 py-7">
              <f.icon className="w-6 h-6 mt-0.5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden />
              <div>
                <h3 className="text-lg font-semibold">{f.title}</h3>
                <p className="mt-1 text-[16px] text-neutral-600 leading-relaxed max-w-[60ch]">{f.description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

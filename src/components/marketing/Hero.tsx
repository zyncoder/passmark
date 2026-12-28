import Link from "next/link"
import { Badge, type BadgeStatus } from "@/components/ui/badge"
import { buttonClass } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { PassCard } from "@/components/PassCard"

const queue: { name: string; org: string; status: BadgeStatus }[] = [
  { name: "Ananya Rao", org: "Northlight Films", status: "APPROVED" },
  { name: "Raj Patel", org: "Lakeside Catering", status: "UNDER_REVIEW" },
  { name: "Emily Zhang", org: "Kite Stage & Rigging", status: "SUBMITTED" },
  { name: "Imran Sheikh", org: "Saffron Print House", status: "APPROVED" },
  { name: "Lata Bose", org: "Northlight Films", status: "SUBMITTED" },
]

/** The review queue with the pass it produces hanging in front. Sample data. */
function HeroProduct() {
  return (
    <div className="relative mx-auto w-full max-w-[560px] pb-24 sm:pb-16">
      <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden" aria-hidden>
        <p className="px-5 py-4 text-[15px] font-semibold border-b border-neutral-200">Applications</p>
        <ul className="divide-y divide-neutral-200 pb-60 sm:pb-0">
          {queue.map((app, i) => (
            <li key={app.name} className={cn("flex items-center gap-4 px-5 py-3.5", i > 2 && "max-sm:hidden")}>
              <div className="flex-1 sm:flex-none sm:w-44 min-w-0">
                <p className="text-[14px] font-medium truncate">{app.name}</p>
                <p className="text-[13px] text-neutral-600 truncate">{app.org}</p>
              </div>
              <Badge status={app.status} />
            </li>
          ))}
        </ul>
      </div>
      <PassCard className="pass-settle absolute right-1/2 translate-x-1/2 sm:translate-x-0 sm:right-[-12px] bottom-0" />
    </div>
  )
}

export function Hero() {
  return (
    <section className="bg-neutral-50 border-b border-neutral-200 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 pt-28 pb-16 md:pt-36 md:pb-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-12 lg:gap-16 items-center">
        <div className="max-w-xl">
          <h1 className="text-[40px] sm:text-[50px] lg:text-[56px] font-bold tracking-[-0.03em] leading-[1.05] text-balance">
            Event accreditation software for vendor and crew passes
          </h1>
          <p className="mt-6 text-[17px] sm:text-lg text-neutral-600 leading-relaxed">
            Collect applications, approve them, print passes and check them at the gate. Built for event organizers in India.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/login" className={buttonClass("default", "h-12 px-7 text-[15px]")}>Get started</Link>
            <Link href="/admin/login" className={buttonClass("secondary", "h-12 px-7 text-[15px]")}>Organizer login</Link>
          </div>
        </div>
        <HeroProduct />
      </div>
    </section>
  )
}

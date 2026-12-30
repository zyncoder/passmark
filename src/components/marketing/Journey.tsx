import * as React from "react"
import Link from "next/link"
import { cn } from "@/lib/utils"
import { Android } from "@/components/ui/android"
import { TiltCard } from "@/components/ui/tilt-card"
import { Screen } from "@/components/marketing/Screen"

function Phone({ className, children }: { className: string; children: React.ReactNode }) {
  return <Android className={cn("mx-auto w-[248px] sm:w-[280px] drop-shadow-[0_24px_28px_rgba(40,30,90,0.28)]", className)}>{children}</Android>
}

/** Runs off the card's right and bottom edges, like a window half pulled in. */
function Window({ children }: { children: React.ReactNode }) {
  return (
    <TiltCard className="max-sm:w-[165%] sm:-mr-14 -mb-4 rounded-tl-[22px] bg-white pt-1.5 pl-1.5 shadow-[0_24px_48px_-20px_rgba(40,30,90,0.45)]">
      <div className="overflow-hidden rounded-tl-[16px]">{children}</div>
    </TiltCard>
  )
}

const steps = [
  {
    title: "Vendors apply",
    card: "bg-lilac lg:col-span-5",
    body: <>Give each vendor a login and a pass limit. They add their own crew, with a photo and ID number, and can&apos;t go over the limit. See how <Link href="/vendor-pass-management">vendor pass management</Link> works.</>,
    screen: <Phone className="-mb-[220px] sm:-mb-[230px]"><Screen name="apply" width={600} height={1334} alt="The application form on a vendor's phone, filled in for Ananya Rao" /></Phone>,
  },
  {
    title: "You approve",
    card: "bg-sky lg:col-span-7",
    body: "Review every application in one list. Approve one by one or in bulk, choose the zones, or send it back with a note saying what to fix.",
    screen: <Window><Screen name="review" width={1400} height={776} alt="Reviewing Ananya Rao's application: photo, ID, requested zones, and buttons to approve or reject" /></Window>,
  },
  {
    title: "Your desk prints",
    card: "bg-peach lg:col-span-7",
    body: "Approved passes land in a print queue with the photo, zones and QR code already on them. Your badge desk prints and hands them over.",
    screen: <Window><Screen name="print" width={1400} height={918} alt="The print queue, with passes to print, printing and printed" /></Window>,
  },
  {
    title: "Guards scan",
    card: "bg-aqua lg:col-span-5",
    body: <>A guard opens Zonepass on their phone, picks their gate and scans. One clear answer fills the screen. More on <Link href="/event-access-control">event access control</Link>.</>,
    screen: <Phone className="-mb-[130px] sm:-mb-[150px]"><Screen name="granted" width={600} height={1334} alt="The guard's phone after a scan: access granted, with Ananya Rao's photo" /></Phone>,
  },
]

export function Journey() {
  return (
    <section id="how-it-works" className="py-24 md:py-32">
      <div className="max-w-[1240px] mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-2 gap-x-16 gap-y-5 items-end">
          <h2 className="display text-[40px] md:text-[60px]">One record, from application to gate</h2>
          <p className="max-w-[54ch] text-[18px] leading-relaxed text-neutral-700">
            No spreadsheet to merge the night before, and no WhatsApp photos to match to names. The details a vendor enters are the ones your guard sees.
          </p>
        </div>
        <ol className="mt-12 md:mt-16 grid lg:grid-cols-12 gap-4">
          {steps.map((s) => (
            <li key={s.title} className={cn("min-w-0 rounded-[32px] overflow-hidden p-6 pb-0 sm:p-9 sm:pb-0 flex flex-col", s.card)}>
              <h3 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.035em] leading-tight">{s.title}</h3>
              <p className="mt-3 mb-9 max-w-[48ch] text-[17px] leading-relaxed text-neutral-800 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4 [&_a]:decoration-ink/30 [&_a]:transition-colors [&_a:hover]:decoration-ink">{s.body}</p>
              <div className="mt-auto">{s.screen}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

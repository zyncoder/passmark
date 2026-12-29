import * as React from "react"
import Link from "next/link"
import { Check, Printer } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"

/** Fragments of the app's own screens. Sample data. */
function Panel({ children }: { children: React.ReactNode }) {
  return <div aria-hidden className="rounded-2xl bg-white text-neutral-900 text-[14px] overflow-hidden shadow-[0_16px_32px_-22px_rgba(40,30,90,0.45)]">{children}</div>
}

const steps = [
  {
    title: "Vendors apply",
    tint: "bg-lilac",
    body: <>Give each vendor a login and a pass limit. They add their own crew, with a photo and ID number, and can&apos;t go over the limit. See how <Link href="/vendor-pass-management">vendor pass management</Link> works.</>,
    panel: (
      <Panel>
        <div className="flex justify-between px-4 py-3 border-b border-neutral-200 font-semibold"><span>Lakeside Catering</span><span>18 of 20 passes</span></div>
        <div className="px-4 pt-4"><div className="h-2 rounded-full bg-neutral-200"><div className="h-2 w-[90%] rounded-full bg-lilac-strong" /></div></div>
        <div className="px-4 py-4 flex justify-between text-neutral-600"><span>Raj Patel, Head Chef</span><span>Photo added</span></div>
      </Panel>
    ),
  },
  {
    title: "You approve",
    tint: "bg-sky",
    body: "Review every application in one list. Approve one by one or in bulk, choose the zones, or send it back with a note saying what to fix.",
    panel: (
      <Panel>
        {([["Ananya Rao", "APPROVED"], ["Raj Patel", "SUBMITTED"], ["Emily Zhang", "SUBMITTED"]] as const).map(([name, status]) => (
          <div key={name} className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 last:border-0">
            <span className="w-5 h-5 rounded-md bg-ink text-white flex items-center justify-center"><Check className="w-3.5 h-3.5" strokeWidth={3} /></span>
            <span className="flex-1 font-medium">{name}</span>
            <Badge status={status} />
          </div>
        ))}
      </Panel>
    ),
  },
  {
    title: "Your desk prints",
    tint: "bg-peach",
    body: "Approved passes land in a print queue with the photo, zones and QR code already on them. Your badge desk prints and hands them over.",
    panel: (
      <Panel>
        {([["Ananya Rao", "PRINTED"], ["Imran Sheikh", "PRINTING"], ["Lata Bose", "PENDING"]] as const).map(([name, status]) => (
          <div key={name} className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 last:border-0">
            <Printer className="w-5 h-5 text-neutral-500" strokeWidth={1.75} />
            <span className="flex-1 font-medium">{name}</span>
            <Badge status={status} />
          </div>
        ))}
      </Panel>
    ),
  },
  {
    title: "Guards scan",
    tint: "bg-aqua",
    body: <>A guard opens Zonepass on their phone, picks their gate and scans. One clear answer fills the screen. More on <Link href="/event-access-control">event access control</Link>.</>,
    panel: (
      <Panel>
        {([["Ananya Rao", "Backstage", true], ["Raj Patel", "Backstage", false], ["Imran Sheikh", "Main Arena", true]] as const).map(([name, zone, ok]) => (
          <div key={name} className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 last:border-0">
            <span className="flex-1 font-medium">{name}</span>
            <span className="text-neutral-600">{zone}</span>
            <span className={ok ? "w-16 text-right font-semibold text-green-700" : "w-16 text-right font-semibold text-red-700"}>{ok ? "Allowed" : "Denied"}</span>
          </div>
        ))}
      </Panel>
    ),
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
        <ol className="mt-12 md:mt-16 grid md:grid-cols-2 gap-4">
          {steps.map((s) => (
            <li key={s.title} className={cn("rounded-[32px] p-6 sm:p-9 flex flex-col", s.tint)}>
              <h3 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.035em] leading-tight">{s.title}</h3>
              <p className="mt-3 mb-8 max-w-[48ch] text-[17px] leading-relaxed text-neutral-800 [&_a]:font-medium [&_a]:text-ink [&_a]:underline [&_a]:underline-offset-4">{s.body}</p>
              <div className="mt-auto">{s.panel}</div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

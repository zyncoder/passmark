import * as React from "react"
import Link from "next/link"
import { Plus } from "lucide-react"

const questions: [string, React.ReactNode][] = [
  ["What is event accreditation software?", <>It manages who may enter the working areas of an event: vendors, crew, media and staff. It collects their details, records your approval, issues a pass and checks it at the gate. Our guide explains <Link href="/guides/what-is-event-accreditation">how accreditation differs from ticketing</Link>.</>],
  ["Do we need to rent scanners?", "No. Guards sign in on their own phones and scan with the camera."],
  ["Does it work without internet?", "Scanning does. Each phone keeps its own copy of the pass list, so sync before gates open. Applying, approving and printing need a connection."],
  ["Can someone copy a pass?", "A made-up QR code is refused, because it isn't on your approved list. A photocopy of a real pass would still scan, so the holder's photo is printed on the pass for the guard to compare."],
  ["Do you print the badges?", "Your team prints them from the print queue. Each pass comes out with its photo, zones and QR code in place."],
  ["What do we ask vendors for?", <>Usually a name, role, photo, ID number and the zones they need. Copy our <Link href="/guides/vendor-accreditation-form">vendor accreditation form checklist</Link>.</>],
  ["Who can see our applicants' details?", "Your own admins, and the vendor who entered them. Your badge desk and guards see what they need for printing and scanning. Other organizers can't see your events."],
]

export function Questions() {
  return (
    <section id="questions" className="border-t border-neutral-300 py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] gap-8 lg:gap-16">
        <h2 className="display text-[42px] md:text-[64px]">Questions organizers ask</h2>
        <div className="border-t-2 border-ink">
          {questions.map(([q, a]) => (
            <details key={q} className="group border-b border-neutral-300">
              <summary className="flex items-center justify-between gap-6 py-5 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <h3 className="text-[19px] font-bold leading-snug">{q}</h3>
                <Plus className="w-6 h-6 shrink-0 transition-transform group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-6 max-w-[66ch] text-[17px] leading-relaxed text-neutral-700 [&_a]:font-semibold [&_a]:text-brand-dark [&_a]:underline [&_a]:underline-offset-4">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

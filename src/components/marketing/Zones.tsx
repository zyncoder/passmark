import Link from "next/link"
import { Check } from "lucide-react"

const zones = ["Main Arena", "Media Centre", "Backstage", "Control Room"]
const roles: [string, boolean[]][] = [
  ["Camera crew", [true, true, true, false]],
  ["Catering", [true, false, false, false]],
  ["Stage and rigging", [true, false, true, false]],
  ["Broadcast engineer", [true, true, false, true]],
]

export function Zones() {
  return (
    <section id="zones" className="bg-marigold-light py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] gap-10 lg:gap-16 items-center">
        <div>
          <h2 className="display text-[42px] md:text-[64px]">A caterer has no reason to be in the control room</h2>
          <p className="mt-5 max-w-[52ch] text-[18px] leading-relaxed">
            Name the zones at your venue, then choose which ones each person can enter. The pass is refused everywhere else.
          </p>
          <p className="mt-4 text-[17px]">
            <Link href="/guides/event-accreditation-zones" className="font-semibold text-brand-dark underline underline-offset-4">Plan your accreditation zones</Link>
          </p>
        </div>
        <table className="w-full border-separate border-spacing-1 sm:border-spacing-1.5 text-left">
          <caption className="sr-only">Example of which roles can enter which zones</caption>
          <thead>
            <tr className="text-[13px] sm:text-[15px] leading-tight align-bottom">
              <th scope="col" className="pb-2 font-semibold">Example event</th>
              {zones.map((z) => <th key={z} scope="col" className="w-[17%] pb-2 text-center font-semibold">{z}</th>)}
            </tr>
          </thead>
          <tbody>
            {roles.map(([role, access]) => (
              <tr key={role}>
                <th scope="row" className="pr-2 text-[14px] sm:text-[17px] leading-tight font-semibold">{role}</th>
                {access.map((ok, i) => (
                  <td key={zones[i]} className={ok ? "draw-in h-14 sm:h-[76px] rounded-md bg-brand-dark text-white" : "h-14 sm:h-[76px] rounded-md bg-marigold/35"}>
                    {ok && <Check className="mx-auto w-6 h-6 sm:w-7 sm:h-7" strokeWidth={3} aria-hidden />}
                    <span className="sr-only">{ok ? "Allowed" : "Not allowed"}</span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

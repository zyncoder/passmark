import Link from "next/link"
import { ContentPage, DataTable } from "@/components/marketing/ContentPage"
import { pageMetadata } from "@/lib/site"

const path = "/guides/event-accreditation-zones"
const title = "How to plan event accreditation zones"
const description =
  "Plan event accreditation zones step by step, with an example access matrix for crew, vendors, media and security, and what to print on the accreditation card."

export const metadata = pageMetadata({ title: "Event Accreditation Zones: Access Matrix Example", description, path, type: "article" })

export default function Page() {
  return (
    <ContentPage
      article
      path={path}
      title={title}
      description={description}
      intro="An accreditation zone is an area only some pass holders may enter. Good zones are few, easy to guard and easy to read on a badge."
      related={["/event-access-control", "/guides/what-is-event-accreditation", "/guides/vendor-accreditation-form"]}
    >
      <h2>Step 1: Walk the venue and mark the risks</h2>
      <p>Take a floor plan and circle the places where the wrong person could cause harm: injure themselves, stop the show, reach a performer, or see something confidential. Those circles are your zones. Areas that are merely private, like a store room, can have a lock instead.</p>

      <h2>Step 2: Merge until you have few enough</h2>
      <p>For most mid-size events, four to six zones are enough. Merge two areas if nearly the same people need both. Drop a zone if you cannot put a guard or a locked door at its entrance, because a zone nobody checks is only a label.</p>

      <h2>Step 3: Build an access matrix</h2>
      <p>List pass categories down the side and zones across the top. This example is for a one-stage music or film event. Treat it as a starting point and change it to fit your venue.</p>
      <DataTable
        caption="Example access matrix by pass category and zone"
        head={["Category", "Front of house", "Backstage", "Production", "Media centre", "Loading"]}
        rows={[
          ["Production crew", "Yes", "Yes", "Yes", "–", "Yes"],
          ["Artist team", "Yes", "Yes", "–", "–", "–"],
          ["Catering", "Yes", "Yes", "–", "–", "Yes"],
          ["Stall vendor", "Yes", "–", "–", "–", "Yes"],
          ["Media", "Yes", "–", "–", "Yes", "–"],
          ["Security", "Yes", "Yes", "Yes", "Yes", "Yes"],
        ]}
      />
      <p>Then question every &ldquo;yes&rdquo;. Ask what that person would be unable to do without it. If nobody can answer, remove it.</p>

      <h2>Step 4: Give access by role, not by request</h2>
      <p>Vendors usually ask for more zones than they need, to be safe. Approve against the matrix, and treat anything beyond it as an exception that one named person signs off. That keeps your decisions consistent and easy to explain.</p>

      <h2>What to print on the accreditation card</h2>
      <ul>
        <li><strong>Photo</strong>, large enough to compare at arm&apos;s length</li>
        <li><strong>Name, role and organisation</strong></li>
        <li><strong>Zones</strong>, as short names or numbers in large type</li>
        <li><strong>Category colour</strong>, with a text label too, since some people cannot tell colours apart</li>
        <li><strong>QR code</strong>, for checking the pass is genuine and still active</li>
        <li><strong>Event name and dates</strong></li>
      </ul>
      <p>Leave off phone numbers, ID numbers and home addresses. Badges are photographed, posted online and lost.</p>

      <h2>Check it at the gate</h2>
      <p>A matrix only works if somebody applies it. With <Link href="/event-access-control">zone-based access control</Link>, the guard picks their zone once and each scan says yes or no, so they do not have to memorise the chart. If you check by eye instead, put a poster of the valid badges for that zone at each gate.</p>

      <h2>Quick checklist</h2>
      <ul>
        <li>Every zone has a guarded or locked entrance</li>
        <li>There are six zones or fewer, or a clear reason for more</li>
        <li>Each category&apos;s access is written down and approved</li>
        <li>One person signs off exceptions</li>
        <li>Guards know where to send someone who is refused</li>
      </ul>
    </ContentPage>
  )
}

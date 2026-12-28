import Link from "next/link"
import { ContentPage, DataTable } from "@/components/marketing/ContentPage"
import { pageMetadata } from "@/lib/site"

const path = "/event-access-control"
const title = "Event access control that works without internet"
const description =
  "Guards scan QR passes on a phone and see at once if the holder is allowed in that zone, even offline. Every scan is logged for your report."

export const metadata = pageMetadata({ title: "Event Access Control with Offline QR Scanning", description, path })

export default function Page() {
  return (
    <ContentPage
      path={path}
      title={title}
      description={description}
      intro="Venue networks tend to fail when the crowd arrives. Passmark keeps the pass list on the guard's phone, so backstage, media and production gates keep working."
      related={["/guides/event-accreditation-zones", "/vendor-pass-management", "/guides/what-is-event-accreditation"]}
    >
      <h2>What a guard sees</h2>
      <p>The guard logs in on their phone, picks the zone they are standing at, and scans. There is no separate scanner to rent. Each scan gives one clear answer:</p>
      <DataTable
        caption="Scan results shown to a guard"
        head={["Situation", "Result"]}
        rows={[
          ["Valid pass, right zone", "Allowed, with the holder's name and role"],
          ["Valid pass, wrong zone", "Denied, with the zone named as the reason"],
          ["Same pass scanned twice here", "Warning, with the time of the first scan"],
          ["Cancelled pass", "Denied once the phone has synced"],
          ["Pass not on the list", "Denied"],
        ]}
      />
      <p>When the phone is online, the guard also sees the holder&apos;s photo and can compare it with the person in front of them. The photo is printed on the pass too, so they can still check it when the network is down.</p>

      <h2>How offline scanning works</h2>
      <ol>
        <li><strong>Before gates open</strong>, the phone downloads the list of active passes and their zones.</li>
        <li><strong>At the gate</strong>, each scan is checked against that list on the phone. No connection is needed.</li>
        <li><strong>When the network returns</strong>, saved scans are uploaded to your log.</li>
      </ol>
      <p><strong>One limit to plan for:</strong> a phone that is offline cannot know about a pass you cancelled a minute ago. Sync every phone just before opening, and again after cancelling a pass that matters.</p>

      <h2>Can someone fake a pass?</h2>
      <p>Anyone can make a QR code, but each Passmark pass has its own ID that must match the approved list on the phone. A made-up code is not on the list, so it is refused. A photocopy of a genuine pass would still match, which is why the photo matters: the code says the pass is real, and the photo says it belongs to this person.</p>

      <h2>Setting up your gates</h2>
      <ul>
        <li><strong>Start with zones, not gates.</strong> Decide which areas need protecting first. Our guide to <Link href="/guides/event-accreditation-zones">accreditation zones</Link> has a worked example.</li>
        <li><strong>Assign guards to zones.</strong> A guard should only be able to check the areas they are responsible for.</li>
        <li><strong>Plan for no signal.</strong> Test each gate with the phone in flight mode the day before.</li>
        <li><strong>Agree what happens on a denial.</strong> Send people to one accreditation desk rather than letting them argue at the gate.</li>
        <li><strong>Carry power banks.</strong> A flat phone is a more common failure than a bad network.</li>
      </ul>
    </ContentPage>
  )
}

import Link from "next/link"
import { ContentPage, DataTable } from "@/components/marketing/ContentPage"
import { pageMetadata } from "@/lib/site"

const path = "/guides/what-is-event-accreditation"
const title = "What is event accreditation?"
const description =
  "Event accreditation decides who may work at an event and which areas they can enter. Learn the process, who needs it, and how it differs from registration."

export const metadata = pageMetadata({ title: "What Is Event Accreditation? Process and Examples", description, path, type: "article" })

export default function Page() {
  return (
    <ContentPage
      article
      path={path}
      title={title}
      description={description}
      intro="Event accreditation is the process of checking and approving the people who work at an event, then giving each one a pass that sets where they can go."
      related={["/guides/event-accreditation-zones", "/guides/vendor-accreditation-form", "/vendor-pass-management"]}
    >
      <p>Ticket holders buy their way in. Accredited people are approved: crew, vendors, performers, officials, volunteers, security and press. They often arrive before the public, leave after it, and enter areas the public never sees. That is why someone has to say yes to each of them.</p>

      <h2>Accreditation, registration and ticketing</h2>
      <p>The three words get mixed up, but they answer different questions.</p>
      <DataTable
        caption="Accreditation compared with registration and ticketing"
        head={["", "Question it answers", "Who it is for", "Who decides"]}
        rows={[
          ["Ticketing", "Has this person paid?", "The public", "The buyer"],
          ["Registration", "Who is attending?", "Delegates and visitors", "Usually automatic"],
          ["Accreditation", "Should this person be here, and where?", "Crew, vendors, media, officials", "The organizer, one by one"],
        ]}
      />
      <p>Many events need all three. A trade expo might register visitors, sell tickets to a conference track, and accredit stall contractors.</p>

      <h2>How the process works</h2>
      <ol>
        <li><strong>Define zones and categories.</strong> List the restricted areas and the kinds of people who need them. See our guide to <Link href="/guides/event-accreditation-zones">accreditation zones</Link>.</li>
        <li><strong>Set quotas.</strong> Agree how many passes each company or department gets before anyone applies.</li>
        <li><strong>Collect applications.</strong> Each organisation submits its people&apos;s details and photos using a standard <Link href="/guides/vendor-accreditation-form">accreditation form</Link>.</li>
        <li><strong>Review.</strong> Approve, reject, or send back with a reason. Check the person&apos;s role matches the zones requested.</li>
        <li><strong>Print and hand out.</strong> Issue a pass with a photo, name, role, organisation and zones. Check ID at collection.</li>
        <li><strong>Check at the gate.</strong> Guards confirm the pass is valid for that area.</li>
        <li><strong>Handle changes.</strong> Cancel lost passes and replace people who drop out.</li>
      </ol>

      <h2>Which events need it?</h2>
      <p>Size matters less than the number of restricted areas. A 300-person product launch with a backstage, a demo room and a press area may need accreditation more than a 5,000-person open fair. You probably need it if:</p>
      <ul>
        <li>several outside companies are sending staff</li>
        <li>there are areas the public must not enter</li>
        <li>the venue, police or a sponsor wants a list of who is on site</li>
        <li>people need to get in before opening or stay after closing</li>
      </ul>

      <h2>When to start</h2>
      <p>Work back from the day the first contractor arrives, not the day the public does. As a rough plan for a mid-size event:</p>
      <DataTable
        caption="Example accreditation timeline"
        head={["Before build-up", "What to finish"]}
        rows={[
          ["6 weeks", "Zones, categories and quotas agreed"],
          ["5 weeks", "Applications open to vendors"],
          ["2 weeks", "Applications close"],
          ["1 week", "Reviews done, badges printed"],
          ["1 day", "Accreditation desk open, gate phones tested"],
        ]}
      />
      <p>Keep a small reserve of quota for late changes. There will be some.</p>

      <h2>Common mistakes</h2>
      <ul>
        <li><strong>Too many zones.</strong> If guards need a chart to read a pass, they will stop reading it.</li>
        <li><strong>All-access as a favour.</strong> Each one weakens every gate you have.</li>
        <li><strong>No photo on the pass.</strong> Without one, a pass can be handed to anybody.</li>
        <li><strong>No way to cancel.</strong> A lost pass stays valid until every gate knows about it.</li>
      </ul>
    </ContentPage>
  )
}

import Link from "next/link"
import { ContentPage, DataTable } from "@/components/marketing/ContentPage"
import { pageMetadata } from "@/lib/site"

const path = "/vendor-pass-management"
const title = "Vendor pass management for events and exhibitions"
const description =
  "Give each vendor a quota, collect their team's details and photos online, approve in bulk, and issue QR passes. Built for events and exhibitions in India."

export const metadata = pageMetadata({ title: "Vendor Pass Management for Events & Exhibitions", description, path })

export default function Page() {
  return (
    <ContentPage
      path={path}
      title={title}
      description={description}
      intro="Caterers, stall builders, AV crews and exhibitors all need passes, and their lists change until the last night. Passmark lets each vendor manage their own team while you keep control of the numbers."
      related={["/guides/vendor-accreditation-form", "/event-access-control", "/guides/event-accreditation-zones"]}
    >
      <h2>Why vendor passes go wrong</h2>
      <p>Most organizers collect vendor staff lists over email, WhatsApp and spreadsheets. The same problems turn up at almost every event:</p>
      <ul>
        <li><strong>Nobody knows the real count.</strong> A vendor asks for 10 passes, then 14, then sends two more names on the morning of the event.</li>
        <li><strong>Details arrive incomplete.</strong> Photos are missing, names are misspelt, and someone on your team chases each one.</li>
        <li><strong>Passes get shared.</strong> A badge without a photo works for whoever is wearing it.</li>
        <li><strong>Every pass opens every door.</strong> The person delivering water can walk into the production office.</li>
      </ul>

      <h2>How it works in Passmark</h2>
      <h3>1. Set a quota for each vendor</h3>
      <p>Add vendors one at a time or import them from a CSV. Each vendor organisation gets its own login and a number of applications it can submit. When the quota is used up, the vendor has to ask you for more.</p>
      <h3>2. Vendors enter their own team</h3>
      <p>Each vendor fills in an application for every person: name, role, contact and ID details, photo, and the zones they need. They can save drafts and see where each application stands. Our <Link href="/guides/vendor-accreditation-form">vendor accreditation form checklist</Link> covers what to ask for and what to leave out.</p>
      <h3>3. Approve, reject or ask for changes</h3>
      <p>Your team reviews everything in one list and can approve many applications at once. If a photo is unclear or a detail is wrong, send it back with a remark. The vendor is emailed about each decision.</p>
      <h3>4. Print and hand over</h3>
      <p>Approved people go to a print queue for your badge desk. Each pass carries a photo and a QR code, which guards check at the gate using <Link href="/event-access-control">zone-based access control</Link>.</p>

      <h2>Spreadsheet or pass system?</h2>
      <DataTable
        caption="Vendor passes on a spreadsheet compared with Passmark"
        head={["Task", "Spreadsheet and email", "Passmark"]}
        rows={[
          ["Limit passes per vendor", "Count rows by hand", "Quota checked on every submission"],
          ["Collect photos", "Loose attachments to match to names", "Uploaded with each application"],
          ["Fix a mistake", "Email back and forth", "Sent back with a remark"],
          ["Cancel a lost pass", "Tell every gate", "Cancelled once, then synced to guards' phones"],
          ["Know who entered", "Paper register", "Scan log you can download as CSV"],
        ]}
      />
      <p>If you have three vendors and one entrance, a spreadsheet is fine. A system starts to pay off when you have many vendor companies, restricted areas, or more than one gate.</p>

      <h2>Exhibitions and trade shows</h2>
      <p>Exhibitions add a build-up and breakdown crew who are never seen by visitors but need early access. A simple way to handle them is to give stall contractors their own quota, separate from the exhibitor they work for. You can then see exactly who is on site under which company.</p>
    </ContentPage>
  )
}

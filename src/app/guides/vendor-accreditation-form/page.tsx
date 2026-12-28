import Link from "next/link"
import { ContentPage, DataTable } from "@/components/marketing/ContentPage"
import { pageMetadata } from "@/lib/site"

const path = "/guides/vendor-accreditation-form"
const title = "Vendor accreditation form: what to ask for"
const description =
  "A field-by-field checklist for an event vendor accreditation form: company details, staff details, photo rules, ID numbers and a vendor message you can copy."

export const metadata = pageMetadata({ title: "Vendor Accreditation Form Checklist for Events", description, path, type: "article" })

export default function Page() {
  return (
    <ContentPage
      article
      path={path}
      title={title}
      description={description}
      intro="A good form collects enough to approve a person and print their pass, and nothing more. Here is what to include, field by field."
      related={["/vendor-pass-management", "/guides/event-accreditation-zones", "/guides/what-is-event-accreditation"]}
    >
      <h2>Ask once for each company</h2>
      <ul>
        <li>Registered company name, and the name to print on badges</li>
        <li>What they are supplying</li>
        <li>One coordinator with a mobile number and email</li>
        <li>Dates they need to be on site, including build-up and breakdown</li>
        <li>Agreement to your site rules</li>
      </ul>
      <p>Naming a single coordinator matters most. Without one, three people from the same company will send you three different lists.</p>

      <h2>Ask for each person</h2>
      <DataTable
        caption="Fields to collect for each person"
        head={["Field", "Why you need it", "Tip"]}
        rows={[
          ["Full name", "Printed on the pass", "Ask for it as shown on their ID"],
          ["Role", "Decides which zones make sense", "Offer a short list, not free text"],
          ["Photo", "Lets guards match pass and person", "Give clear photo rules"],
          ["Mobile number", "Reaching them on the day", "Theirs, not the coordinator's"],
          ["ID type and number", "Checked when the pass is collected", "Accept several kinds of ID"],
          ["Zones needed", "Sets their access", "Compare it with your access matrix"],
        ]}
      />
      <p>If you have not set your zones yet, do that first. Our guide to <Link href="/guides/event-accreditation-zones">accreditation zones</Link> includes an example matrix.</p>

      <h2>Photo rules that save you rework</h2>
      <ul>
        <li>Face looking straight at the camera, filling most of the frame</li>
        <li>Plain background and even light</li>
        <li>No sunglasses, caps or group photos</li>
        <li>Taken recently, in colour, as a JPG or PNG</li>
      </ul>

      <h2>Be careful with ID details</h2>
      <p>ID numbers are sensitive, and in India the Digital Personal Data Protection Act, 2023 sets rules for handling personal data. Some sensible habits:</p>
      <ul>
        <li><strong>Collect the least you can.</strong> If you only check ID at the desk, you may not need to store the number at all.</li>
        <li><strong>Offer a choice of ID.</strong> Do not make Aadhaar the only option, and if someone uses it, ask only for the last four digits.</li>
        <li><strong>Say why.</strong> Put one line on the form explaining what the data is for and when it will be deleted.</li>
        <li><strong>Delete it afterwards.</strong> Set a date, and stick to it.</li>
      </ul>
      <p>This is general guidance, not legal advice. Check your own obligations before collecting ID details.</p>

      <h2>A message you can send to vendors</h2>
      <blockquote className="mt-6 rounded-xl bg-neutral-50 border border-neutral-200 px-6 py-5 text-[16px]">
        <p className="!mt-0">Hello [name],</p>
        <p>Accreditation for [event] is open. You have [number] passes for your team.</p>
        <p>Please submit each person&apos;s details and photo by [date]. We cannot promise passes for applications received after that.</p>
        <p>Passes can be collected from [place] from [date]. Each person must bring the ID they applied with.</p>
        <p>For extra passes or changes, contact [name and number].</p>
      </blockquote>

      <h2>Form, spreadsheet or system?</h2>
      <p>An online form works for a handful of vendors. It gets harder when you need to limit how many people each company sends, return a bad photo, or show a vendor where things stand. That is the point where <Link href="/vendor-pass-management">vendor pass management</Link> saves time.</p>
    </ContentPage>
  )
}

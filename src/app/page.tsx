import { Header } from "@/components/marketing/Header"
import { Hero } from "@/components/marketing/Hero"
import { Features } from "@/components/marketing/Features"
import { HowItWorks } from "@/components/marketing/HowItWorks"
import { Pricing } from "@/components/marketing/Pricing"
import { Footer } from "@/components/marketing/Footer"
import { JsonLd } from "@/components/marketing/JsonLd"
import { pageMetadata, SITE_URL } from "@/lib/site"

const description =
  "Event accreditation software for organizers in India. Take vendor and crew applications, approve in bulk, issue QR passes and scan them offline. From ₹14,999."

export const metadata = {
  ...pageMetadata({ title: "Event Accreditation Software in India", description, path: "/" }),
  title: { absolute: "Event Accreditation Software in India | Zonepass" },
}

const schema = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "Zonepass", url: SITE_URL, logo: `${SITE_URL}/logo.png` },
    { "@type": "WebSite", name: "Zonepass", url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` } },
    {
      "@type": "SoftwareApplication",
      name: "Zonepass",
      description,
      url: SITE_URL,
      applicationCategory: "BusinessApplication",
      operatingSystem: "Web",
      offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: 14999, highPrice: 74999, offerCount: 3 },
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <JsonLd data={schema} />
      <Header />
      <main>
        <Hero />
        <Features />
        <HowItWorks />
        <Pricing />
      </main>
      <Footer />
    </div>
  )
}

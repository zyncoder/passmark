import { MarketingPage } from "@/components/marketing/MarketingPage"
import { Hero } from "@/components/marketing/Hero"
import { Journey } from "@/components/marketing/Journey"
import { Zones } from "@/components/marketing/Zones"
import { Offline } from "@/components/marketing/Offline"
import { Comparison } from "@/components/marketing/Comparison"
import { Pricing } from "@/components/marketing/Pricing"
import { Questions } from "@/components/marketing/Questions"
import { Quote } from "@/components/marketing/Quote"
import { JsonLd } from "@/components/marketing/JsonLd"
import { PLANS } from "@/lib/pricing"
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
      offers: { "@type": "AggregateOffer", priceCurrency: "INR", lowPrice: PLANS[0].price, highPrice: PLANS[PLANS.length - 1].price, offerCount: PLANS.length },
      publisher: { "@id": `${SITE_URL}/#org` },
    },
  ],
}

export default function LandingPage() {
  return (
    <MarketingPage>
      <JsonLd data={schema} />
      <Hero />
      <Journey />
      <Zones />
      <Offline />
      <Comparison />
      <Pricing />
      <Questions />
      <Quote />
    </MarketingPage>
  )
}

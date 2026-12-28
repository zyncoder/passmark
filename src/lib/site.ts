import type { Metadata } from "next"

/**
 * The site's public address, used in canonical links, the sitemap and emails.
 * Change it here once a custom domain points at the Worker. A canonical link to
 * an address that doesn't serve this site keeps pages out of search results.
 */
export const SITE_URL = "https://passmark.rajeevroyuni.workers.dev"

/** Public pages other than the homepage. Drives the sitemap and footer. */
export const PAGES = [
  { path: "/vendor-pass-management", label: "Vendor pass management", group: "Product" },
  { path: "/event-access-control", label: "Event access control", group: "Product" },
  { path: "/guides/what-is-event-accreditation", label: "What is event accreditation?", group: "Guides" },
  { path: "/guides/event-accreditation-zones", label: "Accreditation zones", group: "Guides" },
  { path: "/guides/vendor-accreditation-form", label: "Vendor accreditation form", group: "Guides" },
] as const

export type PagePath = (typeof PAGES)[number]["path"]

export function pageMetadata({ title, description, path, type = "website" }: {
  title: string
  description: string
  path: string
  type?: "website" | "article"
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type, siteName: "Passmark", locale: "en_IN", images: ["/og.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/og.png"] },
  }
}

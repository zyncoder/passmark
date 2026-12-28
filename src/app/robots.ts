import type { MetadataRoute } from "next"
import { SITE_URL } from "@/lib/site"

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/dashboard$", "/form/", "/profile", "/register", "/reset-password", "/admin", "/printer", "/guard/", "/api/", "/offline"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}

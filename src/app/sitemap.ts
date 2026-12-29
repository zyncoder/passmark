import type { MetadataRoute } from "next"
import { PAGES, SITE_URL } from "@/lib/site"

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...PAGES.map((p) => p.path)].map((path) => ({ url: SITE_URL + path, lastModified: "2026-12-29" }))
}

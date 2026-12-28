import * as React from "react"
import Link from "next/link"
import { Header } from "@/components/marketing/Header"
import { Footer } from "@/components/marketing/Footer"
import { JsonLd } from "@/components/marketing/JsonLd"
import { buttonClass } from "@/components/ui/button"
import { PAGES, SITE_URL, type PagePath } from "@/lib/site"

const PUBLISHED = "2026-12-28"

const prose = [
  "text-[17px] leading-relaxed text-neutral-700",
  "[&_h2]:text-2xl md:[&_h2]:text-[28px] [&_h2]:font-bold [&_h2]:tracking-[-0.02em] [&_h2]:leading-tight [&_h2]:text-neutral-900 [&_h2]:mt-14 [&_h2]:mb-4 [&_h2]:text-balance",
  "[&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-neutral-900 [&_h3]:mt-8 [&_h3]:mb-2",
  "[&_p]:mt-4 [&_strong]:font-semibold [&_strong]:text-neutral-900",
  "[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-2 [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-2 [&_li]:marker:text-brand",
  "[&_a]:text-brand [&_a]:font-medium [&_a]:underline [&_a]:underline-offset-4 hover:[&_a]:text-brand-dark",
].join(" ")

/** Layout shared by the product and guide pages. */
export function ContentPage({ path, title, description, intro, related, article, children }: {
  path: PagePath
  title: string
  description: string
  intro: string
  related: PagePath[]
  article?: boolean
  children: React.ReactNode
}) {
  const url = SITE_URL + path
  const publisher = { "@type": "Organization", name: "Zonepass", url: SITE_URL, logo: `${SITE_URL}/logo.png` }
  return (
    <div className="min-h-screen bg-white">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            article
              ? { "@type": "Article", headline: title, description, url, mainEntityOfPage: url, image: `${SITE_URL}/og.png`, datePublished: PUBLISHED, dateModified: PUBLISHED, author: publisher, publisher }
              : { "@type": "WebPage", name: title, description, url, publisher },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Zonepass", item: SITE_URL },
                { "@type": "ListItem", position: 2, name: title, item: url },
              ],
            },
          ],
        }}
      />
      <Header />
      <main>
        <div className="bg-neutral-50 border-b border-neutral-200">
          <div className="max-w-3xl mx-auto px-6 pt-28 pb-12 md:pt-36 md:pb-16">
            <h1 className="text-[34px] sm:text-[46px] font-bold tracking-[-0.03em] leading-[1.1] text-balance">{title}</h1>
            <p className="mt-5 text-lg text-neutral-600 leading-relaxed">{intro}</p>
          </div>
        </div>
        <article className="max-w-3xl mx-auto px-6 pb-16 md:pb-20">
          <div className={prose}>{children}</div>

          <div className="mt-16 rounded-2xl bg-brand-dark text-white p-7 md:p-9">
            <h2 className="text-2xl font-bold tracking-[-0.02em]">Run accreditation in one place</h2>
            <p className="mt-2 text-[16px] text-white/85 leading-relaxed">
              Zonepass takes vendor applications, approvals, badge printing and gate checks off spreadsheets. From ₹14,999 per event.
            </p>
            <Link href="/#pricing" className={buttonClass("secondary", "mt-6 border-transparent text-brand-dark focus-visible:outline-white")}>
              See pricing
            </Link>
          </div>

          <nav aria-label="Related pages" className="mt-14">
            <h2 className="text-lg font-semibold">Read next</h2>
            <ul className="mt-3 divide-y divide-neutral-200 border-y border-neutral-200">
              {related.map((r) => (
                <li key={r}>
                  <Link href={r} className="block py-3.5 text-[16px] font-medium text-brand hover:text-brand-dark hover:underline underline-offset-4">
                    {PAGES.find((p) => p.path === r)!.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </article>
      </main>
      <Footer />
    </div>
  )
}

/** A table that scrolls inside its own box on narrow screens. */
export function DataTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-neutral-200" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full min-w-[560px] text-left text-[15px] leading-snug">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-neutral-50 text-neutral-900">
          <tr>{head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-semibold">{h}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-neutral-200 border-t border-neutral-200">
          {rows.map((r) => (
            <tr key={r[0]}>
              {r.map((c, i) => i === 0
                ? <th key={i} scope="row" className="px-4 py-3 font-medium text-neutral-900 align-top">{c}</th>
                : <td key={i} className="px-4 py-3 align-top">{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

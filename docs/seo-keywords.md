# Keyword research

Researched December 2026 from 11 web searches. **Search volumes, difficulty scores and current positions were not measured** — they need Google Search Console or a paid keyword tool. "Competition" is a judgement from who appeared in the results.

## Built

| Target search | Intent | Competition | Page |
|---|---|---|---|
| event accreditation software india | Buying | Low–medium: mostly directories and general event tools | `/` |
| event accreditation system, accreditation software for events | Buying | High globally (Ticket Fairy, Accredit Solutions) | `/` |
| vendor pass management, vendor passes for events | Buying | Low: no dedicated product page appeared | `/vendor-pass-management` |
| exhibitor / contractor badge management | Buying | Medium: large trade show suites, none focused on contractors | `/vendor-pass-management` |
| event access control, offline QR scanning | Buying | Medium: Swapcard, Bizzabo, Zoho, Dreamcast | `/event-access-control` |
| what is event accreditation, accreditation vs registration | Learning | Medium for the first; results for the second are mostly about ISO | `/guides/what-is-event-accreditation` |
| event accreditation zones, accreditation card format, access matrix | Learning | Low–medium: PDFs from sports bodies, few usable examples | `/guides/event-accreditation-zones` |
| vendor accreditation form, vendor form for events | Learning | Medium: generic vendor form templates | `/guides/vendor-accreditation-form` |

The homepage questions section answers the short versions of the guide searches and links to each guide, so the guides stay the main result for them.

## Not built, and why

| Target search | Reason |
|---|---|
| sports event accreditation | Held by specialists (Accredit Solutions, SKIDATA, Sportity). Revisit with a sports client to write about. |
| film festival accreditation | Indian results are government media registration (IFFI, PIB), a different need. |
| media accreditation | The form is built for vendor organisations, not journalists. |
| event registration software, badge printing | Crowded, and not what Zonepass does. |

## Rules

- One page per search intent. Extend a page before adding one that competes with it.
- Only describe what the app does today.
- When adding a page, add it to `PAGES` in `src/lib/site.ts`. The sitemap and footer follow.
- When a custom domain is connected, change `SITE_URL` in the same file.

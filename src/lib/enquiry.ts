export interface Enquiry {
  name: string
  contact: string
  event: string
  passes: number | null
}

export type EnquiryErrors = Partial<Record<keyof Enquiry, string>>

/** Checks a quote request. Used by the form and again by the API. */
export function parseEnquiry(input: Record<string, unknown>): { enquiry: Enquiry; errors: EnquiryErrors } {
  const text = (key: string) => String(input[key] ?? "").trim()
  const enquiry: Enquiry = {
    name: text("name"),
    contact: text("contact"),
    event: text("event"),
    passes: text("passes") ? Number(text("passes")) : null,
  }
  const errors: EnquiryErrors = {}
  if (!enquiry.name || enquiry.name.length > 120) errors.name = "Enter your name"
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiry.contact)
  const isPhone = /^\+?[\d\s()-]+$/.test(enquiry.contact) && enquiry.contact.replace(/\D/g, "").length >= 10
  if ((!isEmail && !isPhone) || enquiry.contact.length > 200) {
    errors.contact = "Enter an email address, or a phone number with at least 10 digits"
  }
  if (enquiry.event.length > 1000) errors.event = "Keep this under 1,000 characters"
  if (enquiry.passes !== null && !(Number.isInteger(enquiry.passes) && enquiry.passes > 0 && enquiry.passes <= 1_000_000)) {
    errors.passes = "Enter a whole number, or leave this empty"
  }
  return { enquiry, errors }
}

"use client"

import * as React from "react"
import { CheckCircle2 } from "lucide-react"
import { Input, Field, fieldClass } from "@/components/ui/input"
import { parseEnquiry, type EnquiryErrors } from "@/lib/enquiry"

const field = "h-13 rounded-lg text-[16px] border-neutral-400"

export function QuoteForm() {
  const [errors, setErrors] = React.useState<EnquiryErrors>({})
  const [failure, setFailure] = React.useState<string | null>(null)
  const [state, setState] = React.useState<"idle" | "sending" | "sent">("idle")
  const sentRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (state === "sent") sentRef.current?.focus()
  }, [state])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const values = Object.fromEntries(new FormData(form))
    const { errors } = parseEnquiry(values)
    setErrors(errors)
    setFailure(null)
    const [first] = Object.keys(errors)
    if (first) {
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setState("sending")
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error)
      setState("sent")
    } catch (e) {
      setState("idle")
      const known = e instanceof Error && !(e instanceof TypeError) && e.message
      setFailure(known || "Your request wasn't sent. Check your connection and try again.")
    }
  }

  if (state === "sent") {
    return (
      <div ref={sentRef} tabIndex={-1} role="status" className="rounded-2xl bg-white p-8 sm:p-10 outline-none">
        <CheckCircle2 className="w-12 h-12 text-brand" aria-hidden />
        <p className="display mt-5 text-[40px]">We have your request</p>
        <p className="mt-3 text-[17px] leading-relaxed text-neutral-700">We&apos;ll contact you using the details you gave, to talk through your event and confirm the price.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="rounded-2xl bg-white p-6 sm:p-9 space-y-5 [&_label]:text-[15px] [&_label]:font-semibold">
      <Input label="Your name" name="name" autoComplete="name" maxLength={120} className={field} error={errors.name} />
      <Input label="Phone or email" name="contact" maxLength={200} className={field} error={errors.contact} />
      <Input id="quote-passes" label="Passes needed (optional)" name="passes" type="number" min={1} inputMode="numeric" className={field} error={errors.passes} />
      <Field id="quote-event" label="About your event (optional)" error={errors.event}>
        <textarea
          id="quote-event"
          name="event"
          rows={3}
          maxLength={1000}
          placeholder="Dates, city, and who needs passes"
          className={`${fieldClass} py-3 rounded-lg text-[16px] border-neutral-400`}
          aria-invalid={errors.event ? true : undefined}
          aria-describedby={errors.event ? "quote-event-note" : undefined}
        />
      </Field>
      {/* Hidden from people. Bots that fill in every field give themselves away. */}
      <div className="hidden" aria-hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {failure && <p role="alert" className="text-[15px] font-medium text-danger">{failure}</p>}
      <button type="submit" disabled={state === "sending"} className="w-full h-14 rounded-lg bg-ink text-white text-[17px] font-semibold hover:bg-brand-dark transition-colors disabled:opacity-60 focus-visible:outline-ink">
        {state === "sending" ? "Sending..." : "Get a quote"}
      </button>
      <p className="text-[14px] leading-relaxed text-neutral-600">We only use these details to reply to you about your event.</p>
    </form>
  )
}

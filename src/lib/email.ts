import "server-only"
import { SITE_URL } from "@/lib/site"

/**
 * Transactional email through Resend's HTTP API.
 *
 * Needs RESEND_API_KEY and EMAIL_FROM, whose domain must be verified in Resend.
 * Sending never throws: callers get `sent: false` and decide what to tell the
 * admin, because a failed email must not undo the action that triggered it.
 */

const BATCH_LIMIT = 100

export interface Email {
  to: string
  subject: string
  text: string
  html: string
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
}

export function siteUrl(path: string): string {
  return new URL(path, SITE_URL).toString()
}

async function post(path: string, body: unknown, idempotencyKey: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY
  if (!key || !process.env.EMAIL_FROM) {
    console.error("Email not sent: RESEND_API_KEY or EMAIL_FROM is not set")
    return false
  }
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt > 0) await new Promise((r) => setTimeout(r, 500 * 2 ** attempt))
    try {
      const res = await fetch(`https://api.resend.com${path}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(10_000),
      })
      if (res.ok) return true
      console.error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`)
      if (res.status !== 429 && res.status < 500) return false
    } catch (e) {
      console.error("Resend request failed", e instanceof Error ? e.message : e)
    }
  }
  return false
}

const payload = ({ to, ...rest }: Email) => ({
  from: process.env.EMAIL_FROM,
  to: [to],
  ...rest,
})

/** The key stops a retry from delivering the same email twice. */
export function sendEmail(email: Email, idempotencyKey: string): Promise<boolean> {
  return post("/emails", payload(email), idempotencyKey)
}

/** Sends in groups of 100. Returns whether each email was accepted, in order. */
export async function sendEmails(emails: Email[], idempotencyKey: string): Promise<boolean[]> {
  const sent: boolean[] = []
  for (let i = 0; i < emails.length; i += BATCH_LIMIT) {
    const chunk = emails.slice(i, i + BATCH_LIMIT)
    const ok = await post("/emails/batch", chunk.map(payload), `${idempotencyKey}/${i / BATCH_LIMIT}`)
    sent.push(...chunk.map(() => ok))
  }
  return sent
}

// ── Templates ───────────────────────────────────────────────

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

interface Content {
  heading: string
  intro: string
  details?: [label: string, value: string][]
  action: { label: string; url: string }
  footer?: string
}

function render({ heading, intro, details = [], action, footer }: Content): Pick<Email, "text" | "html"> {
  const text = [
    heading,
    intro,
    details.map(([label, value]) => `${label}: ${value}`).join("\n"),
    `${action.label}: ${action.url}`,
    footer,
  ].filter(Boolean).join("\n\n")

  const rows = details
    .map(([label, value]) =>
      `<p style="margin:0 0 12px"><span style="color:#686863">${escapeHtml(label)}</span><br><strong style="white-space:pre-wrap">${escapeHtml(value)}</strong></p>`)
    .join("")

  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:32px 16px;background:#f5f5f3;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#1a1a18">
<div style="max-width:520px;margin:0 auto;padding:32px;background:#ffffff;border-radius:8px">
<p style="margin:0 0 24px;font-weight:bold;color:#2D6A2E">Zonepass</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(heading)}</h1>
<p style="margin:0 0 20px">${escapeHtml(intro)}</p>
${rows}
<p style="margin:24px 0"><a href="${escapeHtml(action.url)}" style="display:inline-block;padding:12px 20px;background:#2D6A2E;color:#ffffff;text-decoration:none;border-radius:6px;font-weight:bold">${escapeHtml(action.label)}</a></p>
${footer ? `<p style="margin:0;font-size:14px;color:#686863">${escapeHtml(footer)}</p>` : ""}
</div></body></html>`

  return { text, html }
}

const WELCOME = {
  admin: { intro: "Your organizer account is ready. Log in to set up your event and its access zones, then invite your vendors.", path: "/admin/login" },
  vendor: {
    intro: "An event organizer has created a vendor account for you. Log in to complete your registration and submit applications.",
    path: "/login",
  },
  printer: { intro: "An event organizer has created a print station account for you.", path: "/printer/login" },
  guard: { intro: "An event organizer has created a guard account for you. Log in on the phone you will scan passes with.", path: "/guard/login" },
}

export function welcomeEmail(role: keyof typeof WELCOME, to: string, password: string): Email {
  return {
    to,
    subject: "Your Zonepass login",
    ...render({
      heading: "Your Zonepass account is ready",
      intro: WELCOME[role].intro,
      details: [["Email", to], ["Temporary password", password]],
      action: { label: "Log in", url: siteUrl(WELCOME[role].path) },
      footer: "Keep this password private. Zonepass will never ask you for it.",
    }),
  }
}

const DECISION = {
  approved: { subject: "Application approved", outcome: "has been approved. The pass is now queued for printing." },
  rejected: { subject: "Application rejected", outcome: "has been rejected." },
  "needs-info": { subject: "Application needs changes", outcome: "needs changes before it can be approved. Update it and submit it again." },
}

export function decisionEmail(
  decision: keyof typeof DECISION,
  to: string,
  applicant: string,
  remarks?: string
): Email {
  const { subject, outcome } = DECISION[decision]
  return {
    to,
    subject,
    ...render({
      heading: subject,
      intro: `The application for ${applicant || "your applicant"} ${outcome}`,
      details: remarks ? [["Organizer's remarks", remarks]] : [],
      action: { label: "Open dashboard", url: siteUrl("/dashboard") },
    }),
  }
}

export function passwordResetEmail(to: string, tokenHash: string): Email {
  // The token sits after the # so it never reaches server logs or referrers.
  return {
    to,
    subject: "Reset your Zonepass password",
    ...render({
      heading: "Reset your password",
      intro: "Use this link to choose a new password. It works once and expires soon.",
      action: { label: "Choose a new password", url: siteUrl(`/reset-password#token=${encodeURIComponent(tokenHash)}`) },
      footer: "If you did not ask for this, ignore this email. Your password stays the same.",
    }),
  }
}

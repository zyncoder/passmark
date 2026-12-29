"use client"

import { Button } from "@/components/ui/button"
import { Dialog } from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"

export interface UnsentLogin { email: string; password: string }

/** New accounts whose login email failed: the admin has to pass these on. */
export function UnsentLogins({ logins, onClose }: { logins: UnsentLogin[]; onClose: () => void }) {
  const { addToast } = useToast()

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(logins.map((l) => `${l.email}\t${l.password}`).join("\n"))
      addToast("Copied", "success")
    } catch {
      addToast("Copy failed. Select the text instead.", "error")
    }
  }

  return (
    <Dialog
      isOpen={logins.length > 0}
      onClose={onClose}
      title="Login email not sent"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Done</Button>
          <Button onClick={copy}>Copy</Button>
        </>
      }
    >
      <div className="space-y-4">
        <p className="text-[14px] text-neutral-600">
          {logins.length === 1 ? "The account was created" : `${logins.length} accounts were created`}, but we
          couldn&apos;t email the login details. Share them yourself. You won&apos;t see them here again.
        </p>
        <ul className="max-h-60 overflow-y-auto divide-y divide-neutral-200 border border-neutral-200 rounded-lg text-[14px]">
          {logins.map((l) => (
            <li key={l.email} className="px-3 py-2">
              <span className="block break-all text-neutral-600">{l.email}</span>
              <code className="break-all">{l.password}</code>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  )
}

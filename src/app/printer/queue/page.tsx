"use client"

import * as React from "react"
import Link from "next/link"
import { CheckCheck, ListOrdered, Printer, RefreshCw, type LucideIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { Tabs } from "@/components/ui/tabs"
import { useToast } from "@/hooks/use-toast"
import { byNewest, fetchAll } from "@/lib/fetch-all"
import { printJobs, type PrintJob } from "@/lib/print-job"
import { cn } from "@/lib/utils"
import { createClient } from "@/utils/supabase/client"

type ColumnId = "pending" | "printing" | "printed"

const COLUMNS: { id: ColumnId; label: string; icon: LucideIcon; tone: string; empty: string }[] = [
  { id: "pending", label: "To print", icon: ListOrdered, tone: "text-peach-strong", empty: "Nothing to print right now." },
  { id: "printing", label: "Printing", icon: Printer, tone: "text-brand", empty: "No cards are printing." },
  { id: "printed", label: "Printed", icon: CheckCheck, tone: "text-green-700", empty: "No cards printed yet." },
]

/** Cards drawn per column before "Show more". */
const STEP = 20
const HOUR = 3_600_000
const LATE = 24 * HOUR

function age(ms: number) {
  if (ms < 60_000) return "just now"
  if (ms < HOUR) return `${Math.floor(ms / 60_000)} min`
  if (ms < 2 * LATE) return `${Math.floor(ms / HOUR)} h`
  return `${Math.floor(ms / LATE)} days`
}

export default function PrinterQueuePage() {
  const supabase = createClient()
  const { addToast } = useToast()
  const [rows, setRows] = React.useState<PrintJob[]>([])
  const [loadedAt, setLoadedAt] = React.useState(0)
  const [busy, setBusy] = React.useState(true)
  const [query, setQuery] = React.useState("")
  // Phones and tablets show one column at a time.
  const [column, setColumn] = React.useState<ColumnId>("pending")

  const load = React.useCallback(async () => {
    try {
      const jobs = await fetchAll<PrintJob>(() => printJobs(supabase).eq("is_active", true))
      setRows(jobs)
      setLoadedAt(Date.now())
    } catch {
      addToast("The queue couldn't be loaded. Refresh the page.", "error")
    }
    setBusy(false)
  }, [supabase, addToast])

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
    load()
  }, [load])

  if (busy && loadedAt === 0) return <PageSkeleton label="Loading queue" />

  const needle = query.trim().toLowerCase()
  const found = needle
    ? rows.filter((r) => `${r.first_name} ${r.last_name} ${r.org_name}`.toLowerCase().includes(needle))
    : rows
  const jobs: Record<ColumnId, PrintJob[]> = {
    pending: found.filter((r) => r.print_status === "PENDING").sort(byNewest("created_at")).reverse(),
    printing: found.filter((r) => r.print_status === "PRINTING").sort(byNewest("created_at")).reverse(),
    printed: found.filter((r) => r.print_status === "PRINTED" || r.print_status === "MAPPED").sort(byNewest("printed_at")),
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Print Queue"
        description="Approved passes, oldest first."
        actions={
          <Button variant="secondary" disabled={busy} onClick={() => { setBusy(true); load() }}>
            <RefreshCw className={cn("w-4 h-4 mr-2", busy && "animate-spin")} aria-hidden />
            Refresh
          </Button>
        }
      />

      <div className="flex flex-col gap-4 sm:max-w-md">
        <Input
          label="Search"
          type="search"
          placeholder="Name or organisation"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <div className="lg:hidden">
          <Tabs
            label="Print status"
            value={column}
            onChange={setColumn}
            options={COLUMNS.map((c) => ({ value: c.id, label: c.label, count: jobs[c.id].length }))}
          />
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5 items-start">
        {COLUMNS.map((c) => (
          <Column
            key={`${c.id}-${needle}`}
            {...c}
            jobs={jobs[c.id]}
            now={loadedAt}
            empty={needle ? "No matches here." : c.empty}
            className={column === c.id ? "" : "max-lg:hidden"}
          />
        ))}
      </div>

      <p className="text-[13px] text-neutral-600">Passes that have waited more than a day are marked in orange.</p>
    </div>
  )
}

function Column({ id, label, icon: Icon, tone, empty, jobs, now, className }: (typeof COLUMNS)[number] & { jobs: PrintJob[]; now: number; className: string }) {
  const [limit, setLimit] = React.useState(STEP)
  return (
    <section aria-label={label} className={className}>
      <h2 className="flex max-lg:sr-only items-center gap-2.5 mb-3 px-1 text-[17px] font-semibold">
        <Icon className={cn("w-5 h-5", tone)} aria-hidden />
        {label} <span className="font-medium text-neutral-600 tabular-nums">({jobs.length.toLocaleString("en-IN")})</span>
      </h2>
      {jobs.length === 0 && (
        <p className="rounded-3xl border border-dashed border-neutral-300 px-5 py-8 text-center text-[14px] text-neutral-600">{empty}</p>
      )}
      <ul className="space-y-3">
        {jobs.slice(0, limit).map((job) => (
          <JobCard key={job.id} job={job} column={id} now={now} />
        ))}
      </ul>
      {jobs.length > limit && (
        <Button variant="secondary" className="w-full mt-3" onClick={() => setLimit(limit + STEP)}>
          Show {Math.min(STEP, jobs.length - limit)} more
        </Button>
      )}
    </section>
  )
}

function JobCard({ job, column, now }: { job: PrintJob; column: ColumnId; now: number }) {
  const since = column === "printed" ? job.printed_at : job.created_at
  const elapsed = since ? Math.max(0, now - new Date(since).getTime()) : null
  const late = column === "pending" && elapsed !== null && elapsed > LATE
  const verb = column === "pending" ? "Waiting" : column === "printing" ? "Approved" : "Printed"
  const time = elapsed === null ? null : column === "pending" && elapsed < 60_000 ? "New" : column === "pending" ? `${verb} ${age(elapsed)}` : `${verb} ${age(elapsed)}${elapsed < 60_000 ? "" : " ago"}`

  return (
    <li
      className={cn(
        "relative rounded-3xl bg-white p-5 shadow-[0_1px_2px_rgba(30,24,70,0.05),0_12px_32px_-20px_rgba(60,45,140,0.18)] transition-shadow hover:shadow-[0_1px_2px_rgba(30,24,70,0.05),0_18px_36px_-16px_rgba(60,45,140,0.32)]",
        late && "ring-2 ring-peach-strong/50"
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-[19px] font-semibold tracking-[-0.02em] leading-tight [overflow-wrap:anywhere]">{job.first_name} {job.last_name}</h3>
        {time && (
          <span
            className={cn(
              "shrink-0 rounded-full px-2.5 py-1 text-[12px] font-semibold",
              late ? "bg-peach text-[#8A3A08]" : column === "printed" ? "bg-green-100 text-green-800" : "bg-neutral-100 text-neutral-700"
            )}
          >
            {time}
          </span>
        )}
      </div>
      <p className="mt-1 text-[14px] text-neutral-600">{[job.designation, job.org_name].filter(Boolean).join(" · ")}</p>
      <div className="mt-3 flex items-end justify-between gap-3">
        <p className="text-[13px] text-neutral-600">{job.zone_names.join(", ") || "No zones"}</p>
        {/* The link covers the card, so all of it can be tapped. */}
        <Link href={`/printer/job/${job.id}`} className="shrink-0 text-[14px] font-medium text-brand after:absolute after:inset-0 after:rounded-3xl">
          Open<span className="sr-only"> {job.first_name} {job.last_name}</span>
        </Link>
      </div>
    </li>
  )
}

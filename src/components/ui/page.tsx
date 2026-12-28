import * as React from "react"

interface PageHeaderProps {
  title: React.ReactNode
  description?: React.ReactNode
  /** Status beside the title. */
  badge?: React.ReactNode
  /** Buttons on the right; they wrap below the title on phones. */
  actions?: React.ReactNode
}

export function PageHeader({ title, description, badge, actions }: PageHeaderProps) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 [overflow-wrap:anywhere]">{title}</h1>
          {badge}
        </div>
        {description && <p className="text-[14px] text-neutral-600 mt-1">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2 print:hidden">{actions}</div>}
    </div>
  )
}

/** One strip of related figures, split by hairlines. */
export function StatStrip({ stats }: { stats: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="flex flex-wrap gap-px rounded-2xl border border-neutral-200 bg-neutral-200 overflow-hidden">
      {stats.map((s) => (
        <div key={s.label} className="flex-1 basis-[30%] sm:basis-0 bg-white px-4 sm:px-5 py-4">
          <dt className="text-[13px] text-neutral-600">{s.label}</dt>
          <dd className="text-2xl font-bold tracking-tight text-neutral-900 mt-0.5">{s.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Placeholder with the shape of a typical page: heading, then rows. */
export function PageSkeleton({ label }: { label: string }) {
  return (
    <div role="status" className="space-y-6 motion-safe:animate-pulse">
      <span className="sr-only">{label}</span>
      <div className="space-y-2">
        <div className="h-7 w-48 rounded-lg bg-neutral-200" />
        <div className="h-4 w-64 max-w-full rounded bg-neutral-200" />
      </div>
      <div className="rounded-2xl border border-neutral-200 bg-white divide-y divide-neutral-100">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-6 px-6 py-5">
            <div className="h-4 flex-1 rounded bg-neutral-100" />
            <div className="h-4 w-24 rounded bg-neutral-100" />
          </div>
        ))}
      </div>
    </div>
  )
}

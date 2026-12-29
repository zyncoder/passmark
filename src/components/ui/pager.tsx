"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

const SIZE = 25

/** One page of a list that is already loaded. Goes back to page 1 when `resetKey` (the filters) changes. */
export function usePaged<T>(rows: T[], resetKey: string) {
  const [state, setState] = React.useState({ key: resetKey, page: 0 })
  const pages = Math.max(1, Math.ceil(rows.length / SIZE))
  const page = state.key === resetKey ? Math.min(state.page, pages - 1) : 0
  return {
    shown: rows.slice(page * SIZE, (page + 1) * SIZE),
    pager: { page, pages, total: rows.length, onChange: (p: number) => setState({ key: resetKey, page: p }) },
  }
}

export function Pager({ page, pages, total, noun, onChange }: { page: number; pages: number; total: number; noun: string; onChange: (page: number) => void }) {
  if (total === 0) return null
  const button = "w-11 h-11 rounded-full flex items-center justify-center bg-neutral-100 hover:bg-neutral-200 transition-colors disabled:opacity-40 disabled:pointer-events-none"
  return (
    <div className="flex items-center justify-between gap-4 px-4 sm:px-6 pt-2 pb-4 max-sm:pt-4 max-sm:border-t border-neutral-200">
      <p className="text-[14px] text-neutral-600 tabular-nums">
        Showing {(page * SIZE + 1).toLocaleString("en-IN")}–{Math.min(total, (page + 1) * SIZE).toLocaleString("en-IN")} of {total.toLocaleString("en-IN")} {noun}
      </p>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => onChange(page - 1)} className={button}>
            <ChevronLeft className="w-5 h-5" aria-hidden />
          </button>
          <span className="px-1 text-[14px] font-medium tabular-nums whitespace-nowrap">{page + 1} / {pages}</span>
          <button type="button" aria-label="Next page" disabled={page === pages - 1} onClick={() => onChange(page + 1)} className={button}>
            <ChevronRight className="w-5 h-5" aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}

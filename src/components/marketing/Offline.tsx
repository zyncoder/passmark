import { SyncScene } from "@/components/marketing/SyncScene"

const stages = [
  { title: "Before gates open", body: "Each guard's phone downloads the list of active passes and their zones." },
  { title: "While you're offline", body: "Every scan is checked on the phone itself, so the answer comes without a connection." },
  { title: "When signal returns", body: "Saved scans upload to your log, so you can see who went where and when." },
]

export function Offline() {
  return (
    <section className="px-3 sm:px-6">
      <div className="relative overflow-hidden max-w-[1360px] mx-auto rounded-[32px] sm:rounded-[40px] bg-ink bg-[radial-gradient(70%_60%_at_50%_115%,#5B3FD6_0%,transparent_100%)] text-white px-6 sm:px-14 py-16 md:py-24">
        <h2 className="display text-[44px] sm:text-[64px] md:text-[84px] max-w-[14ch]">The network drops. The gate keeps working.</h2>
        <SyncScene />
        <ol className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-y-8 md:gap-x-10">
          {stages.map((s) => (
            <li key={s.title}>
              <div aria-hidden className="draw-in mb-5 h-1 rounded-full bg-mint" />
              <h3 className="text-[21px] font-semibold">{s.title}</h3>
              <p className="mt-2 max-w-[42ch] text-[17px] leading-relaxed text-white/90">{s.body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-12 max-w-[68ch] text-[17px] leading-relaxed text-white/90">
          One limit to plan for: an offline phone can&apos;t know about a pass you cancelled a minute ago. Sync each phone just before opening, and again after cancelling a pass that matters.
        </p>
      </div>
    </section>
  )
}

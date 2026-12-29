const stages = [
  { title: "Before gates open", body: "Each guard's phone downloads the list of active passes and their zones." },
  { title: "While you're offline", body: "Every scan is checked on the phone itself, so the answer comes without a connection." },
  { title: "When signal returns", body: "Saved scans upload to your log, so you can see who went where and when." },
]

export function Offline() {
  return (
    <section className="bg-ink text-white py-20 md:py-28">
      <div className="max-w-7xl mx-auto px-5 sm:px-6">
        <h2 className="display text-[46px] sm:text-[64px] md:text-[88px] max-w-[15ch]">The network drops. The gate keeps working.</h2>
        <ol className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-y-8 md:gap-x-10">
          {stages.map((s) => (
            <li key={s.title} >
              <div aria-hidden className="draw-in mb-5 h-1 bg-marigold" />
              <h3 className="text-[21px] font-bold text-marigold">{s.title}</h3>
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

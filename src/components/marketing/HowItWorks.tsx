const steps = [
  {
    title: "Onboard vendors",
    description: "Admins create vendor accounts and set application quotas. Vendors receive automated login credentials via email."
  },
  {
    title: "Collect applications",
    description: "Vendors log in, complete their organizational profile, and submit accreditation forms with ID proofs and photos."
  },
  {
    title: "Review and approve",
    description: "Admins review from a centralized dashboard: request more info, approve, or reject with a single click."
  }
]

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 md:py-28 bg-brand-dark text-white">
      <div className="max-w-7xl mx-auto px-6">
        <h2 className="max-w-2xl text-3xl md:text-[42px] font-bold tracking-[-0.02em] leading-[1.15] text-balance">
          Three steps to streamlined accreditation.
        </h2>
        <ol className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
          {steps.map((step, i) => (
            <li key={step.title}>
              <div className="flex items-center gap-4" aria-hidden>
                <span className="w-10 h-10 rounded-full bg-white text-brand-dark text-[16px] font-bold flex items-center justify-center">
                  {i + 1}
                </span>
                {i < steps.length - 1 && <span className="hidden md:block flex-1 h-px bg-white/30" />}
              </div>
              <h3 className="text-xl font-semibold mt-5">{step.title}</h3>
              <p className="mt-2 text-[16px] text-white/85 leading-relaxed max-w-[44ch]">{step.description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

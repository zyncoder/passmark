import Link from "next/link"
import { Logo } from "@/components/ui/logo"
import { PAGES } from "@/lib/site"

const link = "inline-block py-1.5 hover:text-white underline-offset-4 hover:underline"

export function Footer() {
  return (
    <footer className="bg-ink bg-[radial-gradient(60%_70%_at_50%_120%,#5B3FD6_0%,transparent_100%)] text-white/85 pt-20 pb-24">
      <div className="max-w-[1240px] mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="col-span-1 md:col-span-2">
          <div className="mb-5">
            <Logo size={28} textClassName="text-white" />
          </div>
          <p className="max-w-sm text-sm leading-relaxed mb-8">
            Event accreditation software for organizers in India. Review vendor applications, issue passes, and check them at the gate.
          </p>
          <div className="text-[13px] text-white/75">
            &copy; {new Date().getFullYear()} Zonepass. All rights reserved.
          </div>
        </div>

        <div>
          <h2 className="text-white font-medium text-sm mb-3">Product</h2>
          <ul className="space-y-1 text-sm">
            <li><Link href="/#how-it-works" className={link}>How it works</Link></li>
            <li><Link href="/#pricing" className={link}>Pricing</Link></li>
            {PAGES.filter((p) => p.group === "Product").map((p) => (
              <li key={p.path}><Link href={p.path} className={link}>{p.label}</Link></li>
            ))}
            <li><Link href="/login" className={link}>Vendor login</Link></li>
            <li><Link href="/admin/login" className={link}>Organizer login</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="text-white font-medium text-sm mb-3">Guides</h2>
          <ul className="space-y-1 text-sm">
            {PAGES.filter((p) => p.group === "Guides").map((p) => (
              <li key={p.path}><Link href={p.path} className={link}>{p.label}</Link></li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}

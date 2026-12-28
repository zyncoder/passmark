import Link from "next/link"
import { Logo } from "@/components/ui/logo"
import { PAGES } from "@/lib/site"

const link = "inline-block py-1.5 hover:text-white underline-offset-4 hover:underline"

export function Footer() {
  return (
    <footer className="bg-neutral-900 text-neutral-300 py-14">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="col-span-1 md:col-span-2">
          <div className="mb-5">
            <Logo size={28} textClassName="text-white" />
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-neutral-300 mb-8">
            The modern accreditation platform for event organizers. Review vendor applications, issue passes, and check them at the gate.
          </p>
          <div className="text-[13px] text-neutral-400">
            &copy; {new Date().getFullYear()} Passmark Platform. All rights reserved.
          </div>
        </div>

        <div>
          <h2 className="text-white font-medium text-sm mb-3">Product</h2>
          <ul className="space-y-1 text-sm">
            <li><Link href="/#features" className={link}>Features</Link></li>
            <li><Link href="/#how-it-works" className={link}>How it works</Link></li>
            {PAGES.filter((p) => p.group === "Product").map((p) => (
              <li key={p.path}><Link href={p.path} className={link}>{p.label}</Link></li>
            ))}
            <li><Link href="/login" className={link}>Vendor login</Link></li>
            <li><Link href="/admin/login" className={link}>Admin login</Link></li>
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

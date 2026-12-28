"use client"

import { AccreditationForm } from "@/components/AccreditationForm"
import { Button } from "@/components/ui/button"
import { Printer } from "lucide-react"
import { use } from "react"

export default function ViewFormPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <div>
      <div className="max-w-3xl mx-auto flex justify-end px-4 pt-6 print:hidden">
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer className="w-4 h-4 mr-2" />
          Print application
        </Button>
      </div>
      <AccreditationForm applicationId={id} isReadOnly={true} />
    </div>
  )
}

import { PageSkeleton } from "@/components/ui/page"

export default function Loading() {
  return (
    <div className="p-4 sm:p-8 w-full max-w-6xl mx-auto">
      <PageSkeleton label="Loading" />
    </div>
  )
}

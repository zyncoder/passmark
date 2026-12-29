"use client"

import * as React from "react"
import Link from "next/link"
import { createClient } from "@/utils/supabase/client"
import { useRouter } from "next/navigation"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button, buttonClass } from "@/components/ui/button"
import { PageHeader, PageSkeleton, StatStrip } from "@/components/ui/page"
import { Person } from "@/components/ui/person"
import { formatDate } from "@/lib/utils"

export default function DashboardPage() {
  const router = useRouter()
  const supabase = createClient()
  const [profile, setProfile] = React.useState<any>(null)
  const [applications, setApplications] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    async function loadDashboard() {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const [{ data: profileData }, { data: appsData }] = await Promise.all([
        supabase.from('passmark_vendor_profiles').select('*, events:passmark_events ( name, is_active )').eq('id', user.id).single(),
        supabase.from('passmark_applications').select('*').eq('user_id', user.id).order('updated_at', { ascending: false })
      ])

      // First login: the profile has to be completed before anything else.
      if (profileData && !profileData.is_registered) {
        router.replace('/register')
        return
      }

      setProfile(profileData)
      setApplications(appsData || [])
      setLoading(false)
    }
    loadDashboard()
  }, [supabase, router])

  if (loading) {
    return <div className="p-4 sm:p-8 max-w-6xl mx-auto"><PageSkeleton label="Loading dashboard" /></div>
  }

  // Applications from earlier events stay listed but don't use up this event's slots.
  const current = applications.filter(a => a.event_id === profile?.event_id)
  const submittedCount = current.filter(a => a.status !== 'DRAFT').length
  const savedCount = current.filter(a => a.status === 'DRAFT').length
  const isOpen = !!profile?.events?.is_active
  const quota = profile?.quota || 0
  const remaining = Math.max(0, quota - submittedCount)

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto">
      <PageHeader
        title="Dashboard"
        description={profile?.events ? `Your applications for ${profile.events.name}.` : "Manage your accreditation applications."}
        actions={
          <Button onClick={() => router.push('/form/new')} disabled={remaining <= 0 || !isOpen}>
            New application
          </Button>
        }
      />

      <div className="space-y-3">
        <StatStrip
          stats={[
            { label: "Remaining", value: <>{remaining} <span className="text-[14px] font-medium tracking-normal text-neutral-600">of {quota}</span></> },
            { label: "Submitted", value: submittedCount },
            { label: "Saved drafts", value: savedCount },
          ]}
        />
        {!isOpen ? (
          <p className="text-[14px] text-neutral-700">
            {profile?.events
              ? "This event is closed to new applications."
              : "Your account isn't linked to an event yet. Contact your event organizer."}
          </p>
        ) : remaining <= 0 && (
          <p className="text-[14px] text-neutral-700">
            You have used all your application slots. Ask your event organizer for a higher quota.
          </p>
        )}
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="stack-table w-full text-left text-[14px] whitespace-nowrap">
            <thead className="text-neutral-600">
              <tr>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Applicant Name</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Status</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium">Last Updated</th>
                <th className="px-4 lg:px-6 py-3.5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="max-sm:divide-y max-sm:divide-neutral-200">
              {applications.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-neutral-600">
                    <p>No applications yet. Start by filling your first form.</p>
                    {remaining > 0 && isOpen && (
                      <Link href="/form/new" className={buttonClass("secondary", "mt-4")}>Start an application</Link>
                    )}
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr key={app.id} className="hover:bg-neutral-50 transition-colors">
                    <td data-primary className="px-4 lg:px-6 py-3.5 font-medium text-neutral-900">
                      {app.first_name ? <Person name={`${app.first_name} ${app.last_name}`} /> : <span className="text-neutral-500">Name not added yet</span>}
                    </td>
                    <td data-label="Status" className="px-4 lg:px-6 py-3.5">
                      <Badge status={app.status as any} />
                    </td>
                    <td data-label="Last Updated" className="px-4 lg:px-6 py-3.5 text-neutral-600">
                      {formatDate(app.updated_at)}
                    </td>
                    <td className="px-4 lg:px-6 py-3.5 text-right">
                      <Link 
                        href={`/form/${app.id}/${['DRAFT', 'SUBMITTED'].includes(app.status) ? 'edit' : 'view'}`}
                        className="text-brand hover:text-brand-dark font-medium"
                      >
                        {['DRAFT', 'SUBMITTED'].includes(app.status) ? 'Edit' : 'View'}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )
}

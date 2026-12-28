"use client"

import * as React from "react"
import { useRouter } from "next/navigation"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { FileUpload } from "@/components/ui/file-upload"
import { Card, CardContent } from "@/components/ui/card"
import { Dialog } from "@/components/ui/dialog"
import { createClient } from "@/utils/supabase/client"
import { useToast } from "@/hooks/use-toast"
import { Badge, type BadgeStatus } from "@/components/ui/badge"
import { PageHeader, PageSkeleton } from "@/components/ui/page"
import { enqueuePending } from "@/lib/vendor-outbox"
import { idTypeOptions } from "@/lib/utils"

// The schema is flexible enough to allow saving partial drafts
const formSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  designation: z.string().optional(),
  mobile: z.string().optional(),
  email: z.string().optional(),
  idType: z.string().optional(),
  idNumber: z.string().optional(),
  zones: z.array(z.string()).optional(),
  tcAccepted: z.boolean().optional(),
})

type FormValues = z.infer<typeof formSchema>

interface Props {
  applicationId?: string;
  isReadOnly?: boolean;
}

export function AccreditationForm({ applicationId, isReadOnly = false }: Props) {
  const router = useRouter()
  const supabase = createClient()
  const { addToast } = useToast()
  
  const [isLoading, setIsLoading] = React.useState(true)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [showPrompt, setShowPrompt] = React.useState(false)
  const [zones, setZones] = React.useState<any[]>([])
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [existingPhotoUrl, setExistingPhotoUrl] = React.useState<string | null>(null)
  const [photoError, setPhotoError] = React.useState<string | undefined>()
  const createdId = React.useRef<string | undefined>(undefined)
  const [wasQueued, setWasQueued] = React.useState(false)
  const [review, setReview] = React.useState<{ status: BadgeStatus; remarks: string | null } | null>(null)

  const { register, handleSubmit, setValue, setError, clearErrors, setFocus, reset, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { zones: [], tcAccepted: false }
  })

  React.useEffect(() => {
    async function init() {
      // Load zones
      const { data: zonesData } = await supabase.from('passmark_zones').select('*')
      if (zonesData) setZones(zonesData)

      if (applicationId) {
        // Load application
        const { data: appData } = await supabase.from('passmark_applications').select('*').eq('id', applicationId).single()
        if (appData) {
          setReview({ status: appData.status, remarks: appData.admin_remarks })
          setValue('firstName', appData.first_name || '')
          setValue('lastName', appData.last_name || '')
          setValue('designation', appData.designation || '')
          setValue('mobile', appData.mobile || '')
          setValue('email', appData.email || '')
          setValue('idType', appData.id_type || '')
          setValue('idNumber', appData.id_number || '')
          if (appData.photo_url) setExistingPhotoUrl(appData.photo_url)

          // Load app zones
          const { data: appZones } = await supabase.from('passmark_application_zones').select('zone_id').eq('application_id', applicationId)
          if (appZones) {
            setValue('zones', appZones.map((z: any) => z.zone_id))
          }
        }
      }
      setIsLoading(false)
    }
    init()
  }, [applicationId, supabase, setValue])

  const validateForSubmit = (data: FormValues) => {
    clearErrors()
    const missing: [keyof FormValues, string][] = []
    if (!data.firstName) missing.push(["firstName", "Enter the applicant's first name."])
    if (!data.lastName) missing.push(["lastName", "Enter the applicant's last name."])
    if (!data.mobile || !/^[0-9]{10}$/.test(data.mobile)) missing.push(["mobile", "Enter a 10-digit mobile number."])
    if (!data.email || !/^\S+@\S+\.\S+$/.test(data.email)) missing.push(["email", "Enter a valid email address."])
    if (!data.idType) missing.push(["idType", "Choose an ID type."])
    if (!data.idNumber) missing.push(["idNumber", "Enter the ID card number."])
    if (!data.tcAccepted) missing.push(["tcAccepted", "Accept the Terms and Conditions to submit."])
    const photoMissing = !photoFile && !existingPhotoUrl

    missing.forEach(([field, message]) => setError(field, { message }))
    setPhotoError(photoMissing ? "Add a photo of the applicant." : undefined)

    const count = missing.length + (photoMissing ? 1 : 0)
    if (count === 0) return true
    addToast(count === 1 ? "1 field needs attention" : `${count} fields need attention`, "error")
    if (missing.length > 0) setFocus(missing[0][0])
    return false
  }

  const saveApplication = async (data: FormValues, status: 'DRAFT' | 'SUBMITTED') => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return null

    // Get active event
    const { data: eventData } = await supabase.from('passmark_events').select('id').eq('is_active', true).single()
    const eventId = eventData?.id

    const appPayload = {
      event_id: eventId,
      user_id: user.id,
      status,
      first_name: data.firstName || null,
      last_name: data.lastName || null,
      designation: data.designation || null,
      mobile: data.mobile || null,
      email: data.email || null,
      id_type: data.idType || null,
      id_number: data.idNumber || null,
      updated_at: new Date().toISOString(),
      ...(status === 'SUBMITTED' ? { submitted_at: new Date().toISOString() } : {})
    }

    // On a retry, update the draft the first attempt created.
    const existingId = applicationId ?? createdId.current
    let savedAppId = existingId

    if (existingId) {
      const { error } = await supabase.from('passmark_applications').update(appPayload).eq('id', existingId)
      if (error) throw error
    } else {
      const { data: newApp, error } = await supabase.from('passmark_applications').insert(appPayload).select().single()
      if (error) throw error
      savedAppId = newApp.id
      createdId.current = newApp.id
    }

    if (!savedAppId) throw new Error("Failed to save application")

    // Save Zones
    if (existingId) {
      await supabase.from('passmark_application_zones').delete().eq('application_id', savedAppId)
    }
    if (data.zones && data.zones.length > 0) {
      const zoneInserts = data.zones.map(z => ({ application_id: savedAppId, zone_id: z }))
      await supabase.from('passmark_application_zones').insert(zoneInserts)
    }

    if (photoFile) {
      const ext = photoFile.type === 'image/png' ? 'png' : 'jpg'
      const filePath = `${eventId}/${savedAppId}/photo.${ext}`
      const { error: uploadError } = await supabase.storage.from('application-photos').upload(filePath, photoFile, { upsert: true })
      
      const { data: urlData } = supabase.storage.from('application-photos').getPublicUrl(filePath)
      const { error: photoError } = uploadError
        ? { error: uploadError }
        : await supabase.from('passmark_applications').update({ photo_url: urlData.publicUrl, photo_path: filePath }).eq('id', savedAppId)
      if (photoError) {
        console.error('Photo upload failed', photoError.message)
        throw new Error('The photo could not be uploaded. The other details are saved, so try again.')
      }
    }

    return savedAppId
  }

  const handleSaveDraft = async (data: FormValues) => {
    setIsSaving(true)
    try {
      const newId = await saveApplication(data, 'DRAFT')
      addToast("Draft saved successfully", "success")
      if (!applicationId && newId) {
        router.push(`/form/${newId}/edit`)
      }
    } catch (e: any) {
      addToast(e.message || "Failed to save draft", "error")
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmitFinal = async (data: FormValues) => {
    if (!validateForSubmit(data)) return

    setIsSubmitting(true)
    setWasQueued(false)
    try {
      // Save as DRAFT first so the application row exists even if the submit
      // round-trip fails offline. Then attempt to finalise on the server.
      const id = await saveApplication(data, 'DRAFT')
      if (!id) throw new Error("Save failed")

      try {
        const res = await fetch(`/api/vendor/applications/${id}/submit`, { method: "POST" })
        if (res.status === 409) {
          // Refused, not offline: the draft is saved, so say why and stay on it.
          const { error } = await res.json().catch(() => ({}))
          addToast(`${error || "This application can't be submitted."} Your draft is saved.`, "error")
          setIsSubmitting(false)
          if (!applicationId) router.push(`/form/${id}/edit`)
          return
        }
        if (!res.ok) throw new Error("submit failed")
      } catch (err) {
        // Network down or server errored — queue the submission and tell
        // the SW to retry it via Background Sync.
        await enqueuePending(id)
        try {
          const reg = await navigator.serviceWorker?.ready
          const sync = (reg as unknown as { sync?: { register(tag: string): Promise<void> } })?.sync
          if (sync) await sync.register("passmark-form-sync")
        } catch {}
        setWasQueued(true)
      }

      setShowPrompt(true)
    } catch (e: any) {
      addToast(e.message || "Failed to submit application", "error")
      setIsSubmitting(false)
    }
  }

  const handlePromptChoice = (fillAnother: boolean) => {
    setShowPrompt(false)
    if (fillAnother) {
      // Already on /form/new the component stays mounted, so clear it by hand.
      reset()
      createdId.current = undefined
      setPhotoFile(null)
      setExistingPhotoUrl(null)
      setIsSubmitting(false)
      router.push("/form/new")
      router.refresh()
    } else {
      router.push("/dashboard")
      router.refresh()
    }
  }

  const selectedZones = watch("zones") || []

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-6 sm:py-8"><PageSkeleton label="Loading form" /></div>

  return (
    <>
    <div className="max-w-3xl mx-auto space-y-8 px-4 py-6 sm:py-8">
      <PageHeader
        title={isReadOnly ? "View application" : applicationId ? "Edit application" : "New application"}
        description={applicationId && `Ref: ${applicationId.split('-')[0].toUpperCase()}`}
        badge={review && <Badge status={review.status} />}
      />

      {review?.remarks && (review.status === "DRAFT" || review.status === "REJECTED") && (
        <div className="rounded-xl bg-amber-50 border border-amber-200 text-amber-950 px-4 py-3">
          <p className="text-[14px] font-semibold">
            {review.status === "DRAFT" ? "The organizer asked for changes" : "Reason for rejection"}
          </p>
          <p className="text-[14px] mt-0.5 whitespace-pre-line">{review.remarks}</p>
        </div>
      )}

      <form className="space-y-8" onSubmit={(e) => e.preventDefault()}>
        {/* Section 1: Personal */}
        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-neutral-900">Personal Information</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="First Name" disabled={isReadOnly} error={errors.firstName?.message} {...register("firstName")} />
                <Input label="Last Name" disabled={isReadOnly} error={errors.lastName?.message} {...register("lastName")} />
              </div>
              <Input label="Designation" disabled={isReadOnly} {...register("designation")} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input label="Mobile Number" type="tel" inputMode="numeric" placeholder="10-digit number" disabled={isReadOnly} error={errors.mobile?.message} {...register("mobile")} />
                <Input label="Email ID" type="email" disabled={isReadOnly} error={errors.email?.message} {...register("email")} />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section 2: ID */}
        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-neutral-900">Identification</h2>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Select
                  label="ID Type"
                  disabled={isReadOnly} error={errors.idType?.message}
                  options={[{ value: "", label: "Select ID Type" }, ...idTypeOptions]}
                  {...register("idType")}
                />
                <Input label="ID Card Number" disabled={isReadOnly} error={errors.idNumber?.message} {...register("idNumber")} />
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section 3: Zones */}
        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-neutral-900">Access Zones Request</h2>
          <Card>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {zones.map(z => (
                  <Checkbox
                    key={z.id}
                    label={z.name}
                    disabled={isReadOnly}
                    checked={selectedZones.includes(z.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setValue("zones", [...selectedZones, z.id])
                      } else {
                        setValue("zones", selectedZones.filter(id => id !== z.id))
                      }
                    }}
                  />
                ))}
                {zones.length === 0 && <p className="text-[13px] text-neutral-600">No zones available.</p>}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Section 4: Photo */}
        <section className="space-y-3">
          <h2 className="text-[18px] font-semibold text-neutral-900">Applicant Photo</h2>
          <Card>
            <CardContent className="p-6">
              {existingPhotoUrl && !photoFile ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="w-32 h-40 bg-neutral-100 border border-neutral-300 rounded-lg overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={existingPhotoUrl} alt="Applicant" className="w-full h-full object-cover" />
                  </div>
                  {!isReadOnly && (
                    <Button variant="secondary" onClick={() => setExistingPhotoUrl(null)}>Change photo</Button>
                  )}
                </div>
              ) : isReadOnly ? (
                <p className="text-[14px] text-neutral-600">No photo provided.</p>
              ) : (
                <FileUpload
                  value={photoFile}
                  onChange={(file) => {
                    setPhotoFile(file)
                    setPhotoError(undefined)
                  }}
                  error={photoError}
                  disabled={isReadOnly}
                  accept="image/jpeg, image/png"
                  maxSizeMB={2}
                />
              )}
            </CardContent>
          </Card>
        </section>

        {/* Section 5: T&C */}
        {!isReadOnly && (
          <section className="space-y-3">
            <Card>
              <CardContent className="p-6">
                <Checkbox
                  label="I agree to the Terms and Conditions and confirm the provided information is correct."
                  checked={watch("tcAccepted")}
                  onChange={(e) => setValue("tcAccepted", e.target.checked, { shouldValidate: true })}
                />
                <p className="text-[13px] text-neutral-600 mt-2 pl-[30px]">Needed to submit. You can save a draft without it.</p>
              </CardContent>
            </Card>
          </section>
        )}
      </form>
    </div>

      {/* Sticky Bottom Bar */}
      {!isReadOnly && (
        <div className="sticky bottom-0 z-40 bg-white border-t border-neutral-200">
          <div className="max-w-3xl mx-auto px-4 py-3 flex justify-end gap-3">
          <Button variant="secondary" onClick={handleSubmit(handleSaveDraft)} disabled={isSaving || isSubmitting}>
            {isSaving ? "Saving..." : "Save draft"}
          </Button>
          <Button onClick={handleSubmit(handleSubmitFinal)} disabled={isSaving || isSubmitting || !watch("tcAccepted")}>
            {isSubmitting ? "Submitting..." : "Submit application"}
          </Button>
          </div>
        </div>
      )}

      {/* Post-Submit Prompt */}
      <Dialog
        isOpen={showPrompt}
        onClose={() => handlePromptChoice(false)}
        title={wasQueued ? "Waiting for a connection" : "Application submitted"}
        footer={
          <>
            <Button variant="secondary" onClick={() => handlePromptChoice(false)}>Back to dashboard</Button>
            <Button onClick={() => handlePromptChoice(true)}>Fill another</Button>
          </>
        }
      >
        <p className="text-[14px] text-neutral-600">
          {wasQueued
            ? "Your application is saved as a draft and will be submitted automatically once the connection is back. Don't clear this browser's data before then."
            : "The organizer will review it next. Do you want to fill another application?"}
        </p>
      </Dialog>
    </>
  )
}

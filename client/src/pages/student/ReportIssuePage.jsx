import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Card from '@/components/ui/Card.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Select from '@/components/ui/Select.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { ISSUE_STATUS, MAX_OPEN_REPORTS, PHOTO_LIMITS } from '@/domain/constants.js'
import { reportIssueSchema } from '@/domain/schemas.js'
import { useCreateIssue, useIssues, useSimilarIssues, useToggleMeToo } from '@/hooks/useIssues.js'
import { useCategories, useLocations } from '@/hooks/useMeta.js'
import DetailsSection from '@/pages/student/report/DetailsSection.jsx'
import LeaveDialog from '@/pages/student/report/LeaveDialog.jsx'
import { DEFAULT_VALUES, DIRTY, findRoomLabel } from '@/pages/student/report/reportForm.js'
import ReviewSection from '@/pages/student/report/ReviewSection.jsx'
import SuccessScreen from '@/pages/student/report/SuccessScreen.jsx'
import { useLeaveGuard } from '@/pages/student/report/useLeaveGuard.js'
import WhereSection from '@/pages/student/report/WhereSection.jsx'
import { downscaleImage } from '@/utils/downscaleImage.js'

/** Report an issue: five numbered sections, mandatory photos (README §7, §13.1). */
export default function ReportIssuePage() {
  const navigate = useNavigate()
  const showToast = useToast()
  const { data: categories = [] } = useCategories()
  const { data: locations = [] } = useLocations()
  const { data: openReportsRes } = useIssues({
    scope: 'mine',
    status: ISSUE_STATUS.REPORTED,
    pageSize: 10,
  })
  const createMutation = useCreateIssue()
  const meTooMutation = useToggleMeToo()
  const [submittedIssue, setSubmittedIssue] = useState(null)
  const [submitError, setSubmitError] = useState(null)
  const [processingPhotos, setProcessingPhotos] = useState(false)

  const openCount = openReportsRes?.meta?.total ?? 0
  const atLimit = openCount >= MAX_OPEN_REPORTS

  const { register, handleSubmit, setValue, setError, control, formState } = useForm({
    resolver: zodResolver(reportIssueSchema),
    shouldFocusError: true,
    defaultValues: DEFAULT_VALUES,
  })
  const { errors, isDirty } = formState
  const form = { register, setValue, errors }
  const watched = useWatch({ control })
  const photos = watched.photos ?? []

  const { data: similarIssues = [] } = useSimilarIssues(watched.categoryId, watched.roomId)
  const categoryName = categories.find((c) => c.id === watched.categoryId)?.name ?? ''
  const roomLabel = findRoomLabel(locations, watched.roomId)

  const blocker = useLeaveGuard(isDirty && !submittedIssue && !createMutation.isPending)

  const handleAddPhotos = async (added) => {
    setProcessingPhotos(true)
    try {
      const processed = []
      for (const file of added) {
        // Invalid files are kept as they are so zod reports the exact reason inline.
        const valid = PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
        processed.push(valid ? await downscaleImage(file) : file)
      }
      setValue('photos', [...photos, ...processed].slice(0, PHOTO_LIMITS.MAX), DIRTY)
    } finally {
      setProcessingPhotos(false)
    }
  }

  const handleMeToo = async (issue) => {
    try {
      await meTooMutation.mutateAsync(issue.code)
      showToast(`Added "Me too" on ${issue.code}.`)
      navigate(studentComplaintPath(issue.code))
    } catch (err) {
      showToast(err?.message ?? 'Could not add "Me too".', { tone: 'error' })
    }
  }

  const onSubmit = async (values) => {
    setSubmitError(null)
    try {
      const created = await createMutation.mutateAsync(values)
      setSubmittedIssue(created)
      showToast(`Submitted ${created.code}.`)
    } catch (err) {
      for (const [field, message] of Object.entries(err?.fields ?? {})) {
        setError(field, { type: 'server', message })
      }
      setSubmitError(err?.message ?? 'Could not submit your complaint. Please try again.')
    }
  }

  if (submittedIssue) return <SuccessScreen issue={submittedIssue} />

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        eyebrow="New report"
        title="Report an issue"
        subtitle="Include a clear photo and exact campus room so the coordinator can verify it quickly."
      />

      {atLimit && (
        <div
          role="alert"
          className="rounded-md border border-warning bg-surface px-4 py-3 text-sm text-ink"
        >
          You already have {openCount} reports in <span className="font-medium">Reported</span>{' '}
          status (the maximum is {MAX_OPEN_REPORTS}). Wait for a coordinator to verify one before
          submitting another.
        </div>
      )}

      {submitError && (
        <div
          role="alert"
          className="rounded-md border border-danger bg-surface px-4 py-3 text-sm font-medium text-danger"
        >
          {submitError}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex max-w-3xl flex-col gap-6">
        <Card title="1. What is the problem?">
          <FormField label="Category" error={errors.categoryId?.message}>
            {(field) => (
              <Select
                {...field}
                {...register('categoryId')}
                placeholder="Select category"
                options={categories.map((c) => ({ value: c.id, label: c.name }))}
              />
            )}
          </FormField>
        </Card>

        <WhereSection
          form={form}
          locations={locations}
          location={{ blockId: watched.blockId, floorId: watched.floorId, roomId: watched.roomId }}
          duplicates={{
            issues: similarIssues,
            categoryName,
            roomLabel,
            onMeToo: handleMeToo,
            pending: meTooMutation.isPending,
          }}
        />

        <DetailsSection
          form={form}
          descriptionLength={watched.description?.length ?? 0}
          urgency={watched.urgency}
        />

        <Card title="4. Photos">
          <FileDrop
            label="Photos (required)"
            hint={`${PHOTO_LIMITS.MIN} to ${PHOTO_LIMITS.MAX} images, JPG, PNG or WebP, up to ${PHOTO_LIMITS.MAX_BYTES / (1024 * 1024)} MB each. Large images are automatically resized.`}
            accept={PHOTO_LIMITS.TYPES}
            maxFiles={PHOTO_LIMITS.MAX}
            files={photos}
            error={errors.photos?.message}
            onAdd={handleAddPhotos}
            onRemove={(index) =>
              setValue(
                'photos',
                photos.filter((_, i) => i !== index),
                DIRTY,
              )
            }
          />
        </Card>

        <ReviewSection
          summary={{ categoryName, roomLabel, title: watched.title, photoCount: photos.length }}
          consent={watched.consent}
          consentError={errors.consent?.message}
          onConsent={(checked) => setValue('consent', checked, DIRTY)}
          submit={{ disabled: atLimit || processingPhotos, loading: createMutation.isPending }}
          onCancel={() => navigate(ROUTES.STUDENT_HOME)}
        />
      </form>

      <LeaveDialog blocker={blocker} />
    </div>
  )
}

import { zodResolver } from '@hookform/resolvers/zod'
import { CheckCircle2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { Link, useBlocker, useNavigate } from 'react-router'
import { ROUTES, studentComplaintPath } from '@/app/routes.js'
import DuplicateWarning from '@/components/issue/DuplicateWarning.jsx'
import LocationPicker from '@/components/issue/LocationPicker.jsx'
import PageHeader from '@/components/layout/PageHeader.jsx'
import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Checkbox from '@/components/ui/Checkbox.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import SegmentedControl from '@/components/ui/SegmentedControl.jsx'
import Select from '@/components/ui/Select.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import {
  ISSUE_STATUS,
  MAX_OPEN_REPORTS,
  PHOTO_LIMITS,
  PRIORITIES,
  PRIORITY,
  PRIORITY_LABEL,
  TEXT_LIMITS,
} from '@/domain/constants.js'
import { reportIssueSchema } from '@/domain/schemas.js'
import { useCreateIssue, useIssues, useSimilarIssues, useToggleMeToo } from '@/hooks/useIssues.js'
import { useCategories, useLocations } from '@/hooks/useMeta.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

const URGENCY_OPTIONS = PRIORITIES.map((value) => ({ value, label: PRIORITY_LABEL[value] }))

function findRoomLabel(locations, roomId) {
  for (const block of locations ?? []) {
    for (const floor of block.floors ?? []) {
      const room = floor.rooms.find((r) => r.id === roomId)
      if (room) return room.name ? `${room.code} · ${room.name}` : room.code
    }
  }
  return ''
}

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

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    control,
    formState: { errors, isDirty },
  } = useForm({
    resolver: zodResolver(reportIssueSchema),
    shouldFocusError: true,
    defaultValues: {
      categoryId: '',
      blockId: '',
      floorId: '',
      roomId: '',
      locationDetail: '',
      title: '',
      description: '',
      urgency: PRIORITY.MEDIUM,
      photos: [],
      consent: false,
    },
  })

  const categoryId = useWatch({ control, name: 'categoryId' })
  const blockId = useWatch({ control, name: 'blockId' })
  const floorId = useWatch({ control, name: 'floorId' })
  const roomId = useWatch({ control, name: 'roomId' })
  const title = useWatch({ control, name: 'title' })
  const description = useWatch({ control, name: 'description' })
  const urgency = useWatch({ control, name: 'urgency' })
  const photos = useWatch({ control, name: 'photos' }) ?? []
  const consent = useWatch({ control, name: 'consent' })

  const { data: similarIssues = [] } = useSimilarIssues(categoryId, roomId)
  const categoryName = categories.find((c) => c.id === categoryId)?.name ?? ''
  const roomLabel = findRoomLabel(locations, roomId)

  const shouldBlock = isDirty && !submittedIssue && !createMutation.isPending
  const blocker = useBlocker(shouldBlock)

  useEffect(() => {
    if (!shouldBlock) return undefined
    const onBeforeUnload = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [shouldBlock])

  const handleAddPhotos = async (added) => {
    setProcessingPhotos(true)
    try {
      const processed = []
      for (const file of added) {
        if (PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES) {
          processed.push(await downscaleImage(file))
        } else {
          // Keep invalid files so zod reports the exact inline reason.
          processed.push(file)
        }
      }
      const next = [...photos, ...processed].slice(0, PHOTO_LIMITS.MAX)
      setValue('photos', next, { shouldValidate: true, shouldDirty: true })
    } finally {
      setProcessingPhotos(false)
    }
  }

  const handleRemovePhoto = (index) => {
    const next = photos.filter((_, i) => i !== index)
    setValue('photos', next, { shouldValidate: true, shouldDirty: true })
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
      if (err?.fields) {
        for (const [field, message] of Object.entries(err.fields)) {
          setError(field, { type: 'server', message })
        }
      }
      setSubmitError(err?.message ?? 'Could not submit your complaint. Please try again.')
    }
  }

  if (submittedIssue) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-6 py-6">
        <Card>
          <div className="flex items-start gap-3">
            <CheckCircle2
              aria-hidden="true"
              className="mt-0.5 size-6 shrink-0 text-status-resolved"
            />
            <div>
              <p className="label-caps">Complaint submitted</p>
              <h1 className="mt-1 font-display text-2xl font-semibold text-ink">
                <span className="font-mono">{submittedIssue.code}</span>
              </h1>
              <p className="mt-2 text-sm text-ink">{submittedIssue.title}</p>
              <p className="mt-2 text-sm text-ink-2">
                A coordinator will verify this within 24 h and set the final priority and deadline.
              </p>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to={studentComplaintPath(submittedIssue.code)}
              className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-4 font-medium text-accent-ink hover:bg-accent/90"
            >
              View complaint
            </Link>
            <Link
              to={ROUTES.STUDENT_COMPLAINTS}
              className="inline-flex min-h-11 items-center rounded-sm border border-rule-strong bg-surface px-4 font-medium text-ink hover:bg-surface-2"
            >
              My complaints
            </Link>
          </div>
        </Card>
      </div>
    )
  }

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

        <Card title="2. Where is it?">
          <div className="flex flex-col gap-4">
            <LocationPicker
              locations={locations}
              value={{ blockId, floorId, roomId }}
              onChange={(next) => {
                setValue('blockId', next.blockId, { shouldValidate: true, shouldDirty: true })
                setValue('floorId', next.floorId, { shouldValidate: true, shouldDirty: true })
                setValue('roomId', next.roomId, { shouldValidate: true, shouldDirty: true })
              }}
              errors={{
                blockId: errors.blockId?.message,
                floorId: errors.floorId?.message,
                roomId: errors.roomId?.message,
              }}
            />
            <FormField
              label="Location detail (optional)"
              hint="For example: near the window, third bench."
              error={errors.locationDetail?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register('locationDetail')}
                  maxLength={TEXT_LIMITS.LOCATION_DETAIL_MAX}
                  placeholder="Optional extra spot hint"
                />
              )}
            </FormField>
          </div>
          <DuplicateWarning
            issues={similarIssues}
            categoryName={categoryName}
            roomLabel={roomLabel}
            onMeToo={handleMeToo}
            pending={meTooMutation.isPending}
          />
        </Card>

        <Card title="3. Details">
          <div className="flex flex-col gap-4">
            <FormField
              label="Title"
              hint={`${TEXT_LIMITS.TITLE_MIN}–${TEXT_LIMITS.TITLE_MAX} characters.`}
              error={errors.title?.message}
            >
              {(field) => (
                <Input
                  {...field}
                  {...register('title')}
                  maxLength={TEXT_LIMITS.TITLE_MAX}
                  placeholder="e.g. Ceiling fan wobbling in C-204"
                />
              )}
            </FormField>
            <FormField
              label="Description"
              hint="Describe what happened and whether it affects safety or classes."
              error={errors.description?.message}
            >
              {(field) => (
                <Textarea
                  {...field}
                  {...register('description')}
                  maxLength={TEXT_LIMITS.DESCRIPTION_MAX}
                  count={description?.length ?? 0}
                  rows={5}
                />
              )}
            </FormField>
            <SegmentedControl
              legend="Suggested urgency"
              name="urgency"
              options={URGENCY_OPTIONS}
              value={urgency}
              onChange={(value) =>
                setValue('urgency', value, { shouldValidate: true, shouldDirty: true })
              }
              hint={
                urgency === PRIORITY.CRITICAL
                  ? 'Use Critical only for safety hazards.'
                  : 'The coordinator sets the final priority when verifying.'
              }
            />
          </div>
        </Card>

        <Card title="4. Photos">
          <FileDrop
            label="Photos (required)"
            hint={`${PHOTO_LIMITS.MIN} to ${PHOTO_LIMITS.MAX} images, JPG, PNG or WebP, up to ${PHOTO_LIMITS.MAX_BYTES / (1024 * 1024)} MB each. Large images are automatically resized.`}
            accept={PHOTO_LIMITS.TYPES}
            maxFiles={PHOTO_LIMITS.MAX}
            files={photos}
            error={errors.photos?.message}
            onAdd={handleAddPhotos}
            onRemove={handleRemovePhoto}
          />
        </Card>

        <Card title="5. Review and submit">
          <dl className="mb-4 grid gap-3 border-b border-rule pb-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-ink-2">Category</dt>
              <dd className="font-medium text-ink">{categoryName || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-2">Location</dt>
              <dd className="font-medium text-ink">{roomLabel || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-2">Title</dt>
              <dd className="font-medium text-ink">{title || '—'}</dd>
            </div>
            <div>
              <dt className="text-ink-2">Photos attached</dt>
              <dd className="font-medium text-ink">{photos.length}</dd>
            </div>
          </dl>
          <Checkbox
            label="I confirm this report is accurate."
            checked={Boolean(consent)}
            error={errors.consent?.message}
            onChange={(event) =>
              setValue('consent', event.target.checked, { shouldValidate: true, shouldDirty: true })
            }
          />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              type="submit"
              disabled={atLimit || processingPhotos}
              loading={createMutation.isPending}
            >
              Submit report
            </Button>
            <Button type="button" variant="secondary" onClick={() => navigate(ROUTES.STUDENT_HOME)}>
              Cancel
            </Button>
          </div>
        </Card>
      </form>

      <Dialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        title="Discard unsaved report?"
      >
        <p className="text-sm text-ink-2">
          You have unsaved changes in this report. If you leave now, your text and selected photos
          will be lost.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => blocker.reset?.()}>
            Keep editing
          </Button>
          <Button variant="danger" onClick={() => blocker.proceed?.()}>
            Leave page
          </Button>
        </div>
      </Dialog>
    </div>
  )
}

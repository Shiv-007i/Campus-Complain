import { useState } from 'react'
import Dialog from '@/components/ui/Dialog.jsx'
import FileDrop from '@/components/ui/FileDrop.jsx'
import { ACTION, ISSUE_STATUS as S, PHOTO_LIMITS, TEXT_LIMITS } from '@/domain/constants.js'
import { TRANSITION_SCHEMAS, toFieldErrors } from '@/domain/schemas.js'
import ActionForm from '@/pages/shared/issue/ActionForm.jsx'
import { throwFirstError } from '@/pages/shared/issue/parseOrThrow.js'
import { downscaleImage } from '@/utils/downscaleImage.js'

function ResolveForm({ onClose, onTransition, pending }) {
  const [photos, setPhotos] = useState([])
  const [photoError, setPhotoError] = useState(null)

  // Same downscaling as report photos (§7.2); an invalid file is kept so zod explains why.
  const addPhoto = async ([file]) => {
    if (!file) return
    const valid = PHOTO_LIMITS.TYPES.includes(file.type) && file.size <= PHOTO_LIMITS.MAX_BYTES
    setPhotos([valid ? await downscaleImage(file) : file])
  }

  return (
    <ActionForm
      noteLabel="Resolution note"
      noteHint={`At least ${TEXT_LIMITS.RESOLUTION_NOTE_MIN} characters.`}
      submitLabel="Mark resolved"
      pending={pending}
      onCancel={onClose}
      onSubmit={async (note) => {
        const checked = TRANSITION_SCHEMAS[ACTION.RESOLVE].safeParse({ note, photo: photos[0] })
        const { photo, ...others } = toFieldErrors(checked.error)
        setPhotoError(photo ?? null)
        if (photo && Object.keys(others).length === 0) return
        const data = throwFirstError(checked)
        await onTransition({ to: S.RESOLVED, note: data.note, photo: data.photo })
        onClose()
      }}
      after={
        <FileDrop
          label="Optional resolution photo"
          hint="JPG, PNG or WebP, up to 5 MB."
          accept={PHOTO_LIMITS.TYPES}
          maxFiles={1}
          files={photos}
          onAdd={addPhoto}
          onRemove={() => {
            setPhotos([])
            setPhotoError(null)
          }}
          error={photoError}
        />
      }
    />
  )
}

/** Mark an IN_PROGRESS issue RESOLVED with a note and an optional "after" photo (§4.2). */
export default function ResolveDialog({ open, onClose, ...props }) {
  return (
    <Dialog open={open} onClose={onClose} title="Mark issue resolved">
      {open && <ResolveForm onClose={onClose} {...props} />}
    </Dialog>
  )
}

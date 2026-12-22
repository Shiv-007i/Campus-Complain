import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Dialog from '@/components/ui/Dialog.jsx'
import DialogForm from '@/components/ui/DialogForm.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { PLACE_SCHEMAS } from '@/domain/adminSchemas.js'
import { useRemovePlace, useSavePlace } from '@/hooks/useAdmin.js'
import { showFormError } from '@/utils/showFormError.js'

const WORD = { blocks: 'block', floors: 'floor', rooms: 'room' }
const FIELDS = {
  blocks: [
    ['code', 'Code', 'Such as A or LIB.'],
    ['name', 'Name'],
  ],
  floors: [['label', 'Floor label', 'Such as G, 1 or 2.']],
  rooms: [
    ['code', 'Room code', 'Such as C-204.'],
    ['name', 'Name', 'Such as Data Science Lab.'],
  ],
}
// A place can be renamed but not moved, so only new ones say where they belong.
const RENAME_SCHEMAS = {
  blocks: PLACE_SCHEMAS.blocks,
  floors: PLACE_SCHEMAS.floors.omit({ blockId: true }),
  rooms: PLACE_SCHEMAS.rooms.omit({ floorId: true }),
}

/** `target` is { kind, place } to rename a place, or { kind, parent } to add one. */
function PlaceForm({ target: { kind, place, parent }, onClose }) {
  const showToast = useToast()
  const save = useSavePlace()
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver((place ? RENAME_SCHEMAS : PLACE_SCHEMAS)[kind]),
    defaultValues: {
      ...parent,
      ...Object.fromEntries(FIELDS[kind].map(([name]) => [name, place?.[name] ?? ''])),
    },
  })
  const { errors } = formState
  return (
    <DialogForm
      error={errors.root?.message}
      submitLabel={place ? 'Save changes' : `Add ${WORD[kind]}`}
      pending={save.isPending}
      onCancel={onClose}
      onSubmit={handleSubmit(async (values) => {
        try {
          await save.mutateAsync({ ...values, kind, id: place?.id })
          showToast(`Saved ${values.name ?? `floor ${values.label}`}.`)
          onClose()
        } catch (err) {
          showFormError(err, setError)
        }
      })}
    >
      {FIELDS[kind].map(([name, label, hint]) => (
        <FormField key={name} label={label} hint={hint} error={errors[name]?.message}>
          {(aria) => <Input {...aria} {...register(name)} />}
        </FormField>
      ))}
    </DialogForm>
  )
}

export function PlaceDialog({ target, onClose }) {
  return (
    <Dialog
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `${target.place ? 'Edit' : 'Add a'} ${WORD[target.kind]}` : ''}
    >
      {target && <PlaceForm target={target} onClose={onClose} />}
    </Dialog>
  )
}

function RemoveForm({ target: { kind, place }, onClose }) {
  const showToast = useToast()
  const remove = useRemovePlace()
  const [error, setError] = useState(null)
  return (
    <DialogForm
      danger
      error={error}
      submitLabel={`Remove ${WORD[kind]}`}
      pending={remove.isPending}
      onCancel={onClose}
      onSubmit={async (event) => {
        event.preventDefault()
        try {
          await remove.mutateAsync({ kind, id: place.id })
          showToast(`Removed ${place.name ?? `floor ${place.label}`}.`)
          onClose()
        } catch (err) {
          setError(err?.message ?? 'Could not remove this place.')
        }
      }}
    >
      <p className="text-ink-2">
        Students will no longer be able to report issues here. Only places with no issue history can
        be removed.
      </p>
    </DialogForm>
  )
}

export function RemovePlaceDialog({ target, onClose }) {
  return (
    <Dialog
      open={Boolean(target)}
      onClose={onClose}
      title={target ? `Remove ${target.place.name ?? `floor ${target.place.label}`}?` : ''}
    >
      {target && <RemoveForm target={target} onClose={onClose} />}
    </Dialog>
  )
}

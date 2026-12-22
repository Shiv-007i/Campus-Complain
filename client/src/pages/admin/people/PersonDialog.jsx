import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import Checkbox from '@/components/ui/Checkbox.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import DialogForm from '@/components/ui/DialogForm.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import Select from '@/components/ui/Select.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { PASSWORD_MIN, createUserSchema, updateUserSchema } from '@/domain/adminSchemas.js'
import { ROLE } from '@/domain/constants.js'
import { useSaveUser } from '@/hooks/useAdmin.js'
import { useCategories } from '@/hooks/useMeta.js'
import { showFormError } from '@/utils/showFormError.js'

const ROLE_OPTIONS = [
  { value: ROLE.STUDENT, label: 'Student' },
  { value: ROLE.COORDINATOR, label: 'Coordinator' },
  { value: ROLE.STAFF, label: 'Maintenance staff' },
  { value: ROLE.ADMIN, label: 'Admin' },
]
const ID_HINT = {
  [ROLE.STUDENT]: '13-digit roll number.',
  [ROLE.COORDINATOR]: 'Such as CRD-006.',
  [ROLE.STAFF]: 'Such as STF-011.',
  [ROLE.ADMIN]: 'Such as ADM-002.',
}

function PersonForm({ person, startRole, onClose }) {
  const showToast = useToast()
  const save = useSaveUser()
  const { data: categories = [] } = useCategories()
  const [chosen, setChosen] = useState(() => person?.categories.map((c) => c.id) ?? [])
  const { register, handleSubmit, setError, control, formState } = useForm({
    resolver: zodResolver(person ? updateUserSchema : createUserSchema),
    shouldUnregister: true, // only the fields on screen are checked and sent
    defaultValues: {
      role: startRole,
      identifier: '',
      password: '',
      name: person?.name ?? '',
      email: person?.email ?? '',
      section: person?.section ?? '',
      hostelRoom: person?.hostelRoom ?? '',
      trade: person?.trade ?? '',
    },
  })
  const { errors } = formState
  const watchedRole = useWatch({ control, name: 'role' })
  const role = person?.role ?? watchedRole

  const field = (name, label, props, hint) => (
    <FormField label={label} hint={hint} error={errors[name]?.message}>
      {(aria) => <Input {...aria} {...register(name)} {...props} />}
    </FormField>
  )

  return (
    <DialogForm
      error={errors.root?.message}
      submitLabel={person ? 'Save changes' : 'Add account'}
      pending={save.isPending}
      onCancel={onClose}
      onSubmit={handleSubmit(async (values) => {
        try {
          const saved = await save.mutateAsync({
            ...values,
            id: person?.id,
            ...(role === ROLE.STAFF && { categoryIds: chosen }),
          })
          showToast(person ? `Saved ${saved.name}.` : `Added ${saved.name} (${saved.identifier}).`)
          onClose()
        } catch (err) {
          showFormError(err, setError)
        }
      })}
    >
      {!person && (
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Role" error={errors.role?.message}>
            {(aria) => <Select {...aria} {...register('role')} options={ROLE_OPTIONS} />}
          </FormField>
          {field('identifier', 'Login ID', { className: 'font-mono' }, ID_HINT[role])}
        </div>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', 'Full name')}
        {field('email', 'Email', { type: 'email' })}
      </div>
      {role === ROLE.STUDENT && (
        <div className="grid gap-4 sm:grid-cols-2">
          {field('section', 'Section')}
          {field('hostelRoom', 'Hostel room (optional)')}
        </div>
      )}
      {role === ROLE.STAFF && (
        <>
          {field('trade', 'Trade', {}, 'Such as Electrician or Plumber.')}
          <fieldset>
            <legend className="mb-1 text-sm font-medium text-ink">Works on</legend>
            <div className="grid sm:grid-cols-2">
              {categories.map(({ id, name }) => (
                <Checkbox
                  key={id}
                  label={name}
                  checked={chosen.includes(id)}
                  onChange={(event) =>
                    setChosen(
                      event.target.checked ? [...chosen, id] : chosen.filter((c) => c !== id),
                    )
                  }
                />
              ))}
            </div>
          </fieldset>
        </>
      )}
      {role === ROLE.COORDINATOR && (
        <p className="text-sm text-ink-2">
          Choose which categories a coordinator handles under Campus setup.
        </p>
      )}
      {!person &&
        field(
          'password',
          'First password',
          { type: 'password', autoComplete: 'new-password' },
          `At least ${PASSWORD_MIN} characters. Give it to the person; they can change it.`,
        )}
    </DialogForm>
  )
}

/** Add an account, or edit one when `person` is given (P4-02). */
export default function PersonDialog({ open, person, startRole, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title={person ? `Edit ${person.name}` : 'Add an account'}>
      {open && <PersonForm person={person} startRole={startRole} onClose={onClose} />}
    </Dialog>
  )
}

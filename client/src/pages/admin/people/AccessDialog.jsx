import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'
import DialogForm from '@/components/ui/DialogForm.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { PASSWORD_MIN, resetPasswordSchema } from '@/domain/adminSchemas.js'
import { useResetUserPassword, useSaveUser } from '@/hooks/useAdmin.js'
import { showFormError } from '@/utils/showFormError.js'

function AccessForm({ person, onClose }) {
  const showToast = useToast()
  const reset = useResetUserPassword()
  const save = useSaveUser()
  const [switchError, setSwitchError] = useState(null)
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '' },
  })
  const { errors } = formState

  const toggleActive = async () => {
    setSwitchError(null)
    try {
      await save.mutateAsync({ id: person.id, active: !person.active })
      showToast(`${person.name} can ${person.active ? 'no longer' : 'now'} sign in.`)
      onClose()
    } catch (err) {
      setSwitchError(err?.message ?? 'Could not change this account.')
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <DialogForm
        error={errors.root?.message}
        submitLabel="Set password"
        pending={reset.isPending}
        onCancel={onClose}
        onSubmit={handleSubmit(async ({ password }) => {
          try {
            await reset.mutateAsync({ id: person.id, password })
            showToast(`New password set for ${person.name}.`)
            onClose()
          } catch (err) {
            showFormError(err, setError)
          }
        })}
      >
        <FormField
          label="New password"
          hint={`At least ${PASSWORD_MIN} characters. ${person.name} is signed out everywhere.`}
          error={errors.password?.message}
        >
          {(aria) => (
            <Input
              {...aria}
              {...register('password')}
              type="password"
              autoComplete="new-password"
            />
          )}
        </FormField>
      </DialogForm>

      <section className="border-t border-rule pt-4">
        <h3 className="font-medium text-ink">
          {person.active ? 'Switch this account off' : 'This account is switched off'}
        </h3>
        <p className="mt-1 text-sm text-ink-2">
          {person.active
            ? 'They cannot sign in, and their past reports and work stay in the records.'
            : 'Switch it on to let them sign in again.'}
        </p>
        {switchError && (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {switchError}
          </p>
        )}
        <Button
          size="sm"
          className="mt-3"
          variant={person.active ? 'danger' : 'secondary'}
          loading={save.isPending}
          onClick={toggleActive}
        >
          {person.active ? 'Switch off' : 'Switch on'}
        </Button>
      </section>
    </div>
  )
}

/** Reset a password, or switch an account off or on (P4-02). */
export default function AccessDialog({ person, onClose }) {
  return (
    <Dialog open={Boolean(person)} onClose={onClose} title={person ? `Access: ${person.name}` : ''}>
      {person && <AccessForm person={person} onClose={onClose} />}
    </Dialog>
  )
}

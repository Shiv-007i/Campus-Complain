import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import Dialog from '@/components/ui/Dialog.jsx'
import DialogForm from '@/components/ui/DialogForm.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Input from '@/components/ui/Input.jsx'
import { useToast } from '@/components/ui/toastContext.js'
import { PASSWORD_MIN, changePasswordSchema } from '@/domain/adminSchemas.js'
import { changePassword } from '@/services/api/auth.js'
import { showFormError } from '@/utils/showFormError.js'

/** Change your own password, from the account menu. */
export default function PasswordDialog({ onClose }) {
  const showToast = useToast()
  const mutation = useMutation({ mutationFn: changePassword })
  const { register, handleSubmit, setError, formState } = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '' },
  })
  const { errors } = formState
  return (
    <Dialog open onClose={onClose} title="Change password">
      <DialogForm
        error={errors.root?.message}
        submitLabel="Change password"
        pending={mutation.isPending}
        onCancel={onClose}
        onSubmit={handleSubmit(async (values) => {
          try {
            await mutation.mutateAsync(values)
            showToast('Password changed. Your other devices were signed out.')
            onClose()
          } catch (err) {
            showFormError(err, setError)
          }
        })}
      >
        <FormField label="Current password" error={errors.currentPassword?.message}>
          {(aria) => (
            <Input
              {...aria}
              {...register('currentPassword')}
              type="password"
              autoComplete="current-password"
            />
          )}
        </FormField>
        <FormField
          label="New password"
          hint={`At least ${PASSWORD_MIN} characters.`}
          error={errors.newPassword?.message}
        >
          {(aria) => (
            <Input
              {...aria}
              {...register('newPassword')}
              type="password"
              autoComplete="new-password"
            />
          )}
        </FormField>
      </DialogForm>
    </Dialog>
  )
}

import Button from '@/components/ui/Button.jsx'

/** The body of a form in a Dialog: an error that fits no field, the fields, and the buttons. */
export default function DialogForm({
  error,
  submitLabel,
  pending,
  danger,
  onCancel,
  onSubmit,
  children,
}) {
  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {error && (
        <p role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {children}
      <div className="mt-2 flex flex-wrap gap-3">
        <Button type="submit" variant={danger ? 'danger' : 'primary'} loading={pending}>
          {submitLabel}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  )
}

import { useId } from 'react'

/**
 * Label, optional hint and error around one control (README §14.6, §14.8).
 * `children` is a function that receives the props the control needs, so the
 * label, hint and error are always linked with id / aria-describedby.
 *
 *   <FormField label="Title" error={errors.title}>
 *     {(field) => <Input {...field} />}
 *   </FormField>
 */
export default function FormField({ label, hint, error, children }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children({ id, 'aria-describedby': describedBy, 'aria-invalid': error ? true : undefined })}
      {hint && (
        <p id={hintId} className="text-sm text-ink-3">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

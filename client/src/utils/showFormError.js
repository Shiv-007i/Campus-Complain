/** Puts an API error on the matching form fields, or at the top of the form (`errors.root`). */
export function showFormError(err, setError) {
  const fields = Object.entries(err?.fields ?? {})
  for (const [name, message] of fields) setError(name, { type: 'server', message })
  if (fields.length === 0) {
    setError('root', { message: err?.message ?? 'Could not save. Please try again.' })
  }
}

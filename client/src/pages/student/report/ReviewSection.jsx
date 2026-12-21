import Button from '@/components/ui/Button.jsx'
import Card from '@/components/ui/Card.jsx'
import Checkbox from '@/components/ui/Checkbox.jsx'

/** Section 5 of the report form: a summary, the consent box and submit (README §7.1). */
export default function ReviewSection({
  summary,
  consent,
  consentError,
  onConsent,
  submit,
  onCancel,
}) {
  const rows = [
    ['Category', summary.categoryName || '—'],
    ['Location', summary.roomLabel || '—'],
    ['Title', summary.title || '—'],
    ['Photos attached', summary.photoCount],
  ]
  return (
    <Card title="5. Review and submit">
      <dl className="mb-4 grid gap-3 border-b border-rule pb-4 text-sm sm:grid-cols-2">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-ink-2">{label}</dt>
            <dd className="font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <Checkbox
        label="I confirm this report is accurate."
        checked={Boolean(consent)}
        error={consentError}
        onChange={(event) => onConsent(event.target.checked)}
      />
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="submit" disabled={submit.disabled} loading={submit.loading}>
          Submit report
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </Card>
  )
}

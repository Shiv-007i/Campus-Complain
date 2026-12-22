import Button from '@/components/ui/Button.jsx'
import SectionHead from '@/components/ui/SectionHead.jsx'

/** Shown when a page's data could not be loaded: what happened, and a way to try again. */
export default function LoadError({ title, error, onRetry }) {
  return (
    <section role="alert">
      <SectionHead title={title} />
      <p className="text-ink-2">{error?.message ?? 'Please try again.'}</p>
      <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
        Try again
      </Button>
    </section>
  )
}

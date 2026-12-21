import Button from '@/components/ui/Button.jsx'

/** Previous / next pager for list pages (README §13.1: 20 per page). Hidden for one page. */
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null
  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-between border-t border-rule pt-4"
    >
      <Button variant="secondary" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </Button>
      <span className="font-mono text-xs text-ink-2">
        Page {page} of {totalPages}
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </Button>
    </nav>
  )
}

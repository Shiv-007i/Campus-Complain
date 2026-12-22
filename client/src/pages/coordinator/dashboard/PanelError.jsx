import LoadError from '@/components/ui/LoadError.jsx'

/** The error state of one block, so the rest of the page keeps working. */
export default function PanelError({ title, query }) {
  return (
    <div className="panel p-5 sm:p-6">
      <LoadError title={title} error={query.error} onRetry={() => query.refetch()} />
    </div>
  )
}

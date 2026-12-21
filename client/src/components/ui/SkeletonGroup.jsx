/** Wraps loading placeholders and tells screen readers what is loading. */
export default function SkeletonGroup({ label = 'Loading', className, children }) {
  return (
    <div role="status" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

import { clsx } from 'clsx'

/**
 * A grey placeholder block while data loads (README §11 rule 4). It pulses with
 * opacity only and stops when reduced motion is on (§14.7). Size it with
 * className. It is hidden from screen readers: wrap a group of skeletons in
 * SkeletonGroup, which announces "Loading" once.
 */
export default function Skeleton({ className }) {
  return (
    <span
      aria-hidden="true"
      className={clsx('block animate-pulse rounded-sm bg-surface-2', className)}
    />
  )
}

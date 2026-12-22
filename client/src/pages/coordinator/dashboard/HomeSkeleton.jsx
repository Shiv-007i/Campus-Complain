import Skeleton from '@/components/ui/Skeleton.jsx'
import SkeletonGroup from '@/components/ui/SkeletonGroup.jsx'

/** Loading shape of the coordinator and admin home pages: four figures, then panels. */
export default function HomeSkeleton() {
  return (
    <SkeletonGroup className="flex flex-col gap-6">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-28 w-full" />
        ))}
      </div>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-64 w-full" />
    </SkeletonGroup>
  )
}

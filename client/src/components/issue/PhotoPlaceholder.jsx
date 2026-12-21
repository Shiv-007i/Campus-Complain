import CategoryIcon from '@/components/issue/CategoryIcon.jsx'
import { CATEGORIES } from '@/domain/constants.js'

/**
 * The neutral "Demo photo" image for seeded issues (README §7.2): the category
 * icon and a caption, drawn with tokens instead of a stock or AI image.
 */
export default function PhotoPlaceholder({ categoryId }) {
  const category = CATEGORIES.find((c) => c.id === categoryId)
  return (
    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center gap-3 border border-rule bg-surface-2 text-ink-3">
      <CategoryIcon categoryId={categoryId} className="size-12" />
      <p className="text-sm text-ink-2">Demo photo · {category?.name}</p>
    </div>
  )
}

import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import PhotoPlaceholder from '@/components/issue/PhotoPlaceholder.jsx'
import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'

const KIND_LABEL = {
  REPORT: 'Report photo',
  RESOLUTION: 'Resolution photo',
}

/** True when the photo should render our neutral token placeholder (§7.2). */
const isPlaceholderUrl = (url) => !url || url.startsWith('demo:')

function PhotoFrame({ photo, categoryId, alt, className }) {
  if (isPlaceholderUrl(photo?.url)) {
    return <PhotoPlaceholder categoryId={categoryId} />
  }
  return (
    <img
      src={photo.url}
      alt={alt}
      className={clsx(
        'aspect-[4/3] w-full rounded-sm border border-rule bg-surface-2 object-cover',
        className,
      )}
    />
  )
}

/**
 * Photo gallery for Issue detail (README §7.2, §13.1, §14.6).
 * Thumbnails open in a keyboard-accessible Dialog with Previous / Next controls.
 */
export default function PhotoGallery({ photos = [], categoryId }) {
  const [selectedIndex, setSelectedIndex] = useState(null)

  if (photos.length === 0) {
    return (
      <p className="rounded-md border border-rule bg-surface-2 px-4 py-6 text-sm text-ink-2">
        No photos attached.
      </p>
    )
  }

  const activePhoto = selectedIndex !== null ? photos[selectedIndex] : null
  const total = photos.length
  const goPrev = () => setSelectedIndex((current) => (current - 1 + total) % total)
  const goNext = () => setSelectedIndex((current) => (current + 1) % total)

  const handleDialogKeyDown = (event) => {
    if (total < 2) return
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      goPrev()
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault()
      goNext()
    }
  }

  return (
    <>
      <ul
        className={clsx(
          'grid gap-3',
          total === 1 ? 'max-w-lg grid-cols-1 lg:max-w-none' : 'grid-cols-2 sm:grid-cols-3',
        )}
      >
        {photos.map((photo, index) => {
          const kindLabel = KIND_LABEL[photo.kind] ?? 'Photo'
          return (
            <li key={photo.id ?? index}>
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Enlarge ${kindLabel.toLowerCase()} ${index + 1} of ${total}`}
                className="group block w-full overflow-hidden rounded-sm text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <PhotoFrame
                  photo={photo}
                  categoryId={categoryId}
                  alt={`${kindLabel} ${index + 1}`}
                  className="transition-transform duration-150 ease-out group-hover:scale-[1.02]"
                />
                {photo.kind === 'RESOLUTION' && (
                  <span className="mt-1 block text-xs text-ink-2">Resolution photo</span>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <Dialog
        open={activePhoto !== null}
        onClose={() => setSelectedIndex(null)}
        title={
          activePhoto
            ? `${KIND_LABEL[activePhoto.kind] ?? 'Photo'} ${selectedIndex + 1} of ${total}`
            : 'Photo'
        }
      >
        {activePhoto && (
          <div onKeyDown={handleDialogKeyDown} className="flex flex-col gap-4">
            <PhotoFrame
              photo={activePhoto}
              categoryId={categoryId}
              alt={`${KIND_LABEL[activePhoto.kind] ?? 'Photo'} ${selectedIndex + 1}`}
              className="max-h-[70vh] object-contain"
            />
            {total > 1 && (
              <div className="flex items-center justify-between gap-3">
                <Button variant="secondary" size="sm" onClick={goPrev}>
                  <ChevronLeft aria-hidden="true" className="size-4" />
                  Previous
                </Button>
                <span className="font-mono text-xs text-ink-2">
                  {selectedIndex + 1} / {total}
                </span>
                <Button variant="secondary" size="sm" onClick={goNext}>
                  Next
                  <ChevronRight aria-hidden="true" className="size-4" />
                </Button>
              </div>
            )}
          </div>
        )}
      </Dialog>
    </>
  )
}

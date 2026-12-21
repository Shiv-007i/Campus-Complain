import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'

/**
 * A thumbnail of a chosen image with a remove button (README §7.2). The object
 * URL is created in an effect and set straight on the <img>, then revoked when
 * the file changes or the thumbnail unmounts, so previews do not leak memory.
 */
export default function FilePreview({ file, index, onRemove }) {
  const imageRef = useRef(null)

  useEffect(() => {
    const objectUrl = URL.createObjectURL(file)
    imageRef.current.src = objectUrl
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  return (
    <li className="relative w-28">
      <div className="aspect-square overflow-hidden rounded-sm border border-rule bg-surface-2">
        <img
          ref={imageRef}
          alt={`Photo ${index + 1}: ${file.name}`}
          className="size-full object-cover"
        />
      </div>
      <p className="mt-1 truncate text-xs text-ink-2" title={file.name}>
        {file.name}
      </p>
      <button
        type="button"
        onClick={() => onRemove(index)}
        aria-label={`Remove photo ${index + 1}, ${file.name}`}
        className="absolute -top-2 -right-2 inline-flex size-8 items-center justify-center rounded-sm border border-rule-strong bg-surface text-ink hover:bg-surface-2"
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    </li>
  )
}

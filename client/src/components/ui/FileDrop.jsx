import { clsx } from 'clsx'
import { ImagePlus } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import FilePreview from '@/components/ui/FilePreview.jsx'

/**
 * Pick or drop image files, with thumbnails and remove buttons (README §7.1, §7.2).
 * The real <input type="file"> stays in the page (visually hidden), so the
 * keyboard and screen readers use it like any file input; the dashed box is its
 * label. This component only collects files: type and size rules live in
 * domain/schemas.js, and downscaling is added with the report form (P1-18).
 *
 * files: File[] the caller keeps; onAdd(File[]) and onRemove(index) change it.
 */
export default function FileDrop({
  label,
  hint,
  error,
  accept,
  maxFiles,
  files,
  onAdd,
  onRemove,
  disabled = false,
}) {
  const id = useId()
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef(null)
  // A removed thumbnail takes its focused button with it, so focus would fall to
  // the page. Move it to the file input once the shorter list has rendered.
  const focusAfterRemove = useRef(false)
  useEffect(() => {
    if (!focusAfterRemove.current) return
    focusAfterRemove.current = false
    inputRef.current?.focus()
  }, [files.length])
  const remove = (index) => {
    focusAfterRemove.current = true
    onRemove(index)
  }
  const full = maxFiles !== undefined && files.length >= maxFiles
  const inactive = disabled || full
  const describedBy = [`${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')

  const add = (fileList) => {
    const added = Array.from(fileList ?? [])
    if (added.length > 0) onAdd(added)
  }

  const onDrop = (event) => {
    event.preventDefault()
    setDragging(false)
    if (!inactive) add(event.dataTransfer.files)
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-ink">{label}</span>
      <label
        htmlFor={id}
        onDragOver={(event) => {
          event.preventDefault()
          if (!inactive) setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={clsx(
          'flex min-h-32 flex-col items-center justify-center gap-2 rounded-sm border border-dashed px-4 py-6 text-center',
          'has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent',
          error ? 'border-danger' : 'border-rule-strong',
          dragging ? 'bg-surface-2' : 'bg-surface',
          inactive
            ? 'cursor-not-allowed text-ink-3'
            : 'cursor-pointer text-ink-2 hover:bg-surface-2',
        )}
      >
        <ImagePlus aria-hidden="true" className="size-6" />
        <span>
          {full ? (
            `${maxFiles} of ${maxFiles} added. Remove one to add another.`
          ) : (
            <>
              <span className="font-medium text-accent underline underline-offset-4">
                Choose photos
              </span>{' '}
              or drag them here
            </>
          )}
        </span>
        <input
          ref={inputRef}
          id={id}
          type="file"
          accept={accept?.join(',')}
          multiple={maxFiles !== 1}
          disabled={inactive}
          aria-label={label}
          aria-describedby={describedBy}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            add(event.target.files)
            // Clear it so choosing the same file again still fires onChange.
            event.target.value = ''
          }}
          className="sr-only"
        />
      </label>
      <p id={`${id}-hint`} className="text-sm text-ink-2">
        {hint}
        {maxFiles !== undefined && ` ${files.length} of ${maxFiles} added.`}
      </p>
      {error && (
        <p id={`${id}-error`} role="alert" className="text-sm font-medium text-danger">
          {error}
        </p>
      )}
      {files.length > 0 && (
        <ul aria-label="Chosen photos" className="mt-2 flex flex-wrap gap-4">
          {files.map((file, index) => (
            <FilePreview
              key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
              file={file}
              index={index}
              onRemove={remove}
            />
          ))}
        </ul>
      )}
    </div>
  )
}

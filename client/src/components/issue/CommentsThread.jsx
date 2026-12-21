import { useRef, useState } from 'react'
import Timestamp from '@/components/issue/Timestamp.jsx'
import Button from '@/components/ui/Button.jsx'
import FormField from '@/components/ui/FormField.jsx'
import Textarea from '@/components/ui/Textarea.jsx'
import { ROLE_LABEL, TEXT_LIMITS } from '@/domain/constants.js'
import { commentSchema, toFieldErrors } from '@/domain/schemas.js'

/**
 * Comments below the timeline (README §13.1). Validates with the shared
 * commentSchema. When `onSubmitComment` is provided, calls the API; otherwise
 * keeps posted comments in local state (used by the static /_design/issue mockup).
 */
export default function CommentsThread({
  comments,
  viewer,
  canComment,
  now = new Date(),
  onSubmitComment,
  isSubmitting = false,
}) {
  const [localPosted, setLocalPosted] = useState([])
  const items = onSubmitComment ? comments : [...comments, ...localPosted]
  const fieldRef = useRef(null)
  const [body, setBody] = useState('')
  const [error, setError] = useState(null)

  const submit = async (event) => {
    event.preventDefault()
    const result = commentSchema.safeParse({ body })
    if (!result.success) {
      setError(toFieldErrors(result.error).body)
      fieldRef.current?.focus()
      return
    }
    setError(null)
    if (onSubmitComment) {
      try {
        await onSubmitComment(result.data.body)
        setBody('')
      } catch (err) {
        setError(err?.fields?.body ?? err?.message ?? 'Could not post comment.')
      }
      return
    }
    const comment = {
      id: `local-${items.length}`,
      author: viewer,
      body: result.data.body,
      createdAt: new Date().toISOString(),
    }
    setLocalPosted([...localPosted, comment])
    setBody('')
  }

  return (
    <section aria-labelledby="comments-heading">
      <h2 id="comments-heading" className="label-caps">
        Comments ({items.length})
      </h2>
      {items.length > 0 ? (
        <ul className="mt-3 flex flex-col divide-y divide-rule border-y border-rule">
          {items.map((comment) => (
            <li key={comment.id} className="py-3">
              <p className="text-sm">
                <span className="font-medium text-ink">{comment.author.name}</span>
                <span className="text-ink-2"> · {ROLE_LABEL[comment.author.role]}</span>
              </p>
              <p className="mt-1 text-ink">{comment.body}</p>
              <Timestamp iso={comment.createdAt} now={now} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-2">No comments yet.</p>
      )}
      {canComment && (
        <form onSubmit={submit} className="mt-4 flex flex-col gap-3" noValidate>
          <FormField label="Add a comment" error={error}>
            {(field) => (
              <Textarea
                {...field}
                ref={fieldRef}
                rows={3}
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={TEXT_LIMITS.COMMENT_MAX}
              />
            )}
          </FormField>
          <Button type="submit" variant="secondary" loading={isSubmitting} className="self-start">
            Post comment
          </Button>
        </form>
      )}
    </section>
  )
}

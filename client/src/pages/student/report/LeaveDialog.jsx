import Button from '@/components/ui/Button.jsx'
import Dialog from '@/components/ui/Dialog.jsx'

/** "Discard unsaved report?" shown while the leave guard holds a navigation. */
export default function LeaveDialog({ blocker }) {
  return (
    <Dialog
      open={blocker.state === 'blocked'}
      onClose={() => blocker.reset?.()}
      title="Discard unsaved report?"
    >
      <p className="text-sm text-ink-2">
        You have unsaved changes in this report. If you leave now, your text and selected photos
        will be lost.
      </p>
      <div className="mt-5 flex justify-end gap-3">
        <Button variant="secondary" onClick={() => blocker.reset?.()}>
          Keep editing
        </Button>
        <Button variant="danger" onClick={() => blocker.proceed?.()}>
          Leave page
        </Button>
      </div>
    </Dialog>
  )
}
